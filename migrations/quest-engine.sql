BEGIN;
CREATE TABLE IF NOT EXISTS quest_tree_events (
 user_id text REFERENCES users(telegram_id) ON DELETE CASCADE,
 event_id uuid NOT NULL, received_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 PRIMARY KEY(user_id,event_id)
);
CREATE INDEX IF NOT EXISTS quest_tree_events_time ON quest_tree_events(user_id,received_at);
-- All engine entry points serialize per user. Only the trusted API calls these functions.
CREATE OR REPLACE FUNCTION xs_quest_progress(p_user text,p_code text,p_period text,p_value integer) RETURNS void LANGUAGE plpgsql AS $$
DECLARE q quests%ROWTYPE; r quest_rewards%ROWTYPE;
BEGIN
 SELECT * INTO q FROM quests WHERE code=p_code AND is_active;
 IF NOT FOUND OR p_value<=0 THEN RETURN; END IF;
 INSERT INTO user_quests(user_id,quest_code,period_key,progress,completed_at)
 VALUES(p_user,p_code,p_period,least(p_value,q.target),CASE WHEN p_value>=q.target THEN now() END)
 ON CONFLICT(user_id,quest_code,period_key) DO UPDATE SET
 progress=greatest(user_quests.progress,excluded.progress), completed_at=coalesce(user_quests.completed_at,excluded.completed_at);
 IF p_value>=q.target THEN
 FOR r IN SELECT * FROM quest_rewards WHERE quest_code=p_code AND delivery='completion' LOOP
 IF r.kind<>'badge' THEN RAISE EXCEPTION 'Unsupported completion reward'; END IF;
 INSERT INTO quest_reward_claims(user_id,quest_code,period_key,reward_code) VALUES(p_user,p_code,p_period,r.reward_code) ON CONFLICT DO NOTHING;
 INSERT INTO user_badges(user_id,badge_code) VALUES(p_user,r.asset_code) ON CONFLICT DO NOTHING;
 END LOOP;
 END IF;
END; $$;
CREATE OR REPLACE FUNCTION xs_quest_sync(p_user text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE q quests%ROWTYPE; v integer; day_key text := to_char(now() AT TIME ZONE 'Europe/Kyiv','YYYY-MM-DD');
BEGIN
 PERFORM 1 FROM users WHERE telegram_id=p_user FOR UPDATE;
 IF NOT FOUND THEN RETURN; END IF;
 FOR q IN SELECT * FROM quests WHERE is_active LOOP
 v:=0;
 CASE q.event_type
 WHEN 'telegram_name' THEN SELECT count(*) INTO v FROM users WHERE telegram_id=p_user AND strpos(concat_ws(' ',first_name,last_name),q.conditions->>'contains')>0;
 WHEN 'badge_selected' THEN SELECT count(*) INTO v FROM users WHERE telegram_id=p_user AND selected_badge IS NOT NULL;
 WHEN 'daily_claim' THEN SELECT count(*) INTO v FROM ornament_daily_claims WHERE user_id=p_user AND (q.recurrence='once' OR to_char(last_claim_at AT TIME ZONE 'Europe/Kyiv','YYYY-MM-DD')=day_key);
 WHEN 'badge_count' THEN SELECT count(*) INTO v FROM user_badges WHERE user_id=p_user;
 WHEN 'ornament_count' THEN SELECT count(*) INTO v FROM ornament_instances WHERE owner_id=p_user;
 WHEN 'rarity_owned' THEN SELECT count(*) INTO v FROM ornament_instances i JOIN ornament_types t ON t.id=i.type_id WHERE i.owner_id=p_user AND t.rarity=q.conditions->>'rarity';
 WHEN 'collection_unique' THEN SELECT count(DISTINCT i.type_id) INTO v FROM ornament_instances i JOIN ornament_types t ON t.id=i.type_id JOIN ornament_collections c ON c.id=t.collection_id WHERE i.owner_id=p_user AND c.code=CASE WHEN q.conditions->>'collection'='genesis' THEN 'genesis-2026' ELSE q.conditions->>'collection' END;
 ELSE CONTINUE;
 END CASE;
 PERFORM xs_quest_progress(p_user,q.code,CASE WHEN q.recurrence='daily' THEN day_key ELSE 'once' END,v);
 END LOOP;
END; $$;
CREATE OR REPLACE FUNCTION xs_quest_event(p_user text,p_event text,p_id uuid) RETURNS void LANGUAGE plpgsql AS $$
DECLARE stamp timestamptz; n integer; day_key text;
BEGIN
 PERFORM 1 FROM users WHERE telegram_id=p_user FOR UPDATE;
 IF NOT FOUND THEN RETURN; END IF;
 stamp:=clock_timestamp(); day_key:=to_char(stamp AT TIME ZONE 'Europe/Kyiv','YYYY-MM-DD');
 IF p_event='passport_open' THEN PERFORM xs_quest_progress(p_user,'your_identity','once',1);
 ELSIF p_event='tree_tap' THEN
 PERFORM xs_quest_progress(p_user,'christmas_moment',day_key,1);
 IF EXISTS(SELECT 1 FROM user_quests WHERE user_id=p_user AND quest_code='tree_whisperer' AND completed_at IS NOT NULL) THEN RETURN; END IF;
 IF EXISTS(SELECT 1 FROM quest_tree_events WHERE user_id=p_user AND received_at>stamp-interval '80 milliseconds') THEN RETURN; END IF;
 INSERT INTO quest_tree_events VALUES(p_user,p_id,stamp) ON CONFLICT DO NOTHING;
 IF NOT FOUND THEN RETURN; END IF;
 SELECT count(*) INTO n FROM quest_tree_events WHERE user_id=p_user AND received_at>=stamp-interval '10 seconds';
 IF n>=10 THEN PERFORM xs_quest_progress(p_user,'tree_whisperer','once',10); END IF;
 -- Keep recent IDs for replay protection; older IDs cannot prove a physical tap.
 DELETE FROM quest_tree_events WHERE user_id=p_user AND received_at<stamp-interval '1 day';
 END IF;
END; $$;
CREATE OR REPLACE FUNCTION xs_quest_claim(p_user text,p_code text,p_period text) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE r quest_rewards%ROWTYPE; delta integer:=0; total integer;
BEGIN
 PERFORM 1 FROM users WHERE telegram_id=p_user FOR UPDATE;
 IF NOT FOUND THEN RETURN jsonb_build_object('error','USER_NOT_FOUND'); END IF;
 IF NOT EXISTS(SELECT 1 FROM user_quests WHERE user_id=p_user AND quest_code=p_code AND period_key=p_period AND completed_at IS NOT NULL) THEN RETURN jsonb_build_object('error','NOT_COMPLETED'); END IF;
 FOR r IN SELECT * FROM quest_rewards WHERE quest_code=p_code AND delivery='claim' LOOP
 INSERT INTO quest_reward_claims(user_id,quest_code,period_key,reward_code) VALUES(p_user,p_code,p_period,r.reward_code) ON CONFLICT DO NOTHING;
 IF NOT FOUND THEN CONTINUE; END IF;
 IF r.kind='score' THEN
 INSERT INTO score_ledger(user_id,quest_code,period_key,reward_code,amount) VALUES(p_user,p_code,p_period,r.reward_code,r.amount);
 delta:=delta+r.amount;
 ELSIF r.kind='badge' THEN INSERT INTO user_badges(user_id,badge_code) VALUES(p_user,r.asset_code) ON CONFLICT DO NOTHING;
 ELSE RAISE EXCEPTION 'Unsupported claim reward'; END IF;
 END LOOP;
 UPDATE user_quests SET claimed_at=coalesce(claimed_at,clock_timestamp()) WHERE user_id=p_user AND quest_code=p_code AND period_key=p_period;
 SELECT xs_recalculate_score(p_user) INTO total;
 RETURN jsonb_build_object('score',total,'awarded',delta);
END; $$;
CREATE OR REPLACE FUNCTION xs_recalculate_score(p_user text) RETURNS integer LANGUAGE plpgsql AS $$
DECLARE total integer;
BEGIN
 PERFORM 1 FROM users WHERE telegram_id=p_user FOR UPDATE;
 UPDATE users u SET score=10+25*(SELECT count(*) FROM referrals WHERE inviter_id=p_user)
 +coalesce((SELECT sum(CASE badge_code WHEN 'first_friend' THEN 10 WHEN 'snow_recruiter' THEN 100 WHEN 'christmas_ambassador' THEN 500 WHEN 'christmas_legend' THEN 2500 WHEN 'early_bird' THEN 50 ELSE 0 END) FROM user_badges WHERE user_id=p_user),0)
 +coalesce((SELECT sum(amount) FROM score_ledger WHERE user_id=p_user),0)
 WHERE u.telegram_id=p_user RETURNING score INTO total;
 RETURN coalesce(total,0);
END; $$;
UPDATE quests SET is_active=true WHERE code='tree_whisperer';
COMMIT;
