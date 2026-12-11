BEGIN;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active)
VALUES ('join_community','Join the Community','Join the official Xmas Secret channel.','getting_started','once','channel_membership',1,'{}',true) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards(quest_code,reward_code,kind,amount,asset_code,delivery) VALUES ('join_community','score','score',15,NULL,'claim') ON CONFLICT DO NOTHING;
COMMIT;
