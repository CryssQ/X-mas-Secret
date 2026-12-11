BEGIN;
INSERT INTO badges(code,title,description,icon,category) VALUES ('hidden_star','Hidden Star','Some secrets lie on the other side.','hidden-star','secret') ON CONFLICT DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('hidden_star','Hidden Star','Some secrets lie on the other side.','secret','once','hidden_star',1,'{}',true) ON CONFLICT(code) DO UPDATE SET is_active=true;
INSERT INTO quest_rewards(quest_code,reward_code,kind,amount,asset_code,delivery) VALUES ('hidden_star','score','score',25,NULL,'claim'),('hidden_star','badge','badge',1,'hidden_star','completion') ON CONFLICT DO NOTHING;
CREATE OR REPLACE FUNCTION xs_hidden_star(p_user text,p_angle double precision) RETURNS boolean LANGUAGE plpgsql AS $$
BEGIN
 PERFORM 1 FROM users WHERE telegram_id=p_user FOR UPDATE;
 IF NOT FOUND THEN RETURN false; END IF;
 IF p_angle IS NULL OR NOT (p_angle BETWEEN -5 AND 5) THEN RETURN false; END IF;
 IF NOT EXISTS(SELECT 1 FROM quests WHERE code='hidden_star' AND is_active) THEN RETURN false; END IF;
 IF NOT EXISTS(SELECT 1 FROM user_quests WHERE user_id=p_user AND quest_code='your_identity' AND completed_at IS NOT NULL) THEN RETURN false; END IF;
 PERFORM xs_quest_progress(p_user,'hidden_star','once',1);
 RETURN true;
END; $$;
COMMIT;
