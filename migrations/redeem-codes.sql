BEGIN;
CREATE TABLE IF NOT EXISTS redeem_codes (
 code text PRIMARY KEY CHECK(code ~ '^[A-Z0-9-]{3,64}$'),
 kind text NOT NULL CHECK(kind IN ('test','secret','promo','event','community','collector')),
 quest_code text REFERENCES quests(code),
 is_active boolean NOT NULL DEFAULT false,
 CHECK ((kind='test' AND quest_code IS NULL) OR (kind<>'test' AND quest_code IS NOT NULL))
);
CREATE TABLE IF NOT EXISTS redeem_code_uses (
 user_id text REFERENCES users(telegram_id) ON DELETE CASCADE,
 code text REFERENCES redeem_codes(code),
 redeemed_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(user_id,code)
);
CREATE TABLE IF NOT EXISTS redeem_code_limits (
 user_id text PRIMARY KEY REFERENCES users(telegram_id) ON DELETE CASCADE,
 window_start timestamptz NOT NULL, attempts integer NOT NULL CHECK(attempts>0)
);
CREATE OR REPLACE FUNCTION xs_redeem_code(p_user text,p_code text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE c redeem_codes%ROWTYPE; q quests%ROWTYPE; n integer;
BEGIN
 PERFORM 1 FROM users WHERE telegram_id=p_user FOR UPDATE;
 IF NOT FOUND THEN RETURN 'profile_missing'; END IF;
 INSERT INTO redeem_code_limits VALUES(p_user,now(),1)
 ON CONFLICT(user_id) DO UPDATE SET
 attempts=CASE WHEN redeem_code_limits.window_start <= now()-interval '1 minute' THEN 1 ELSE least(redeem_code_limits.attempts+1,11) END,
 window_start=CASE WHEN redeem_code_limits.window_start <= now()-interval '1 minute' THEN now() ELSE redeem_code_limits.window_start END
 RETURNING attempts INTO n;
 IF n>10 THEN RETURN 'rate_limited'; END IF;
 SELECT * INTO c FROM redeem_codes WHERE code=p_code AND is_active FOR SHARE;
 IF NOT FOUND THEN RETURN 'invalid'; END IF;
 IF EXISTS(SELECT 1 FROM redeem_code_uses WHERE user_id=p_user AND code=c.code) THEN RETURN 'already_redeemed'; END IF;
 IF c.quest_code IS NOT NULL THEN
 SELECT * INTO q FROM quests WHERE code=c.quest_code AND is_active AND recurrence='once' AND event_type='secret_code' FOR SHARE;
 IF NOT FOUND THEN RETURN 'invalid'; END IF;
 IF EXISTS(SELECT 1 FROM user_quests WHERE user_id=p_user AND quest_code=q.code AND period_key='once' AND completed_at IS NOT NULL) THEN RETURN 'already_redeemed'; END IF;
 PERFORM xs_quest_progress(p_user,q.code,'once',q.target);
 END IF;
 INSERT INTO redeem_code_uses(user_id,code) VALUES(p_user,c.code);
 RETURN 'redeemed';
END; $$;
INSERT INTO redeem_codes(code,kind,is_active) VALUES('XMAS-TEST','test',true) ON CONFLICT DO NOTHING;
COMMIT;
