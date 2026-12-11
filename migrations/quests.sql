BEGIN;
CREATE TABLE IF NOT EXISTS quests (
 code text PRIMARY KEY, title text NOT NULL, description text NOT NULL,
 category text NOT NULL CHECK(category IN ('getting_started','daily','collection','milestone','secret','seasonal')),
 recurrence text NOT NULL CHECK(recurrence IN ('once','daily')),
 event_type text NOT NULL, target integer NOT NULL CHECK(target>0),
 conditions jsonb NOT NULL DEFAULT '{}', is_active boolean NOT NULL DEFAULT false
);
CREATE TABLE IF NOT EXISTS user_quests (
 user_id text REFERENCES users(telegram_id) ON DELETE CASCADE,
 quest_code text REFERENCES quests(code), period_key text NOT NULL,
 progress integer NOT NULL DEFAULT 0 CHECK(progress>=0), completed_at timestamptz, claimed_at timestamptz,
 PRIMARY KEY(user_id,quest_code,period_key),
 CHECK(claimed_at IS NULL OR (completed_at IS NOT NULL AND claimed_at>=completed_at))
);
CREATE TABLE IF NOT EXISTS quest_rewards (
 quest_code text REFERENCES quests(code), reward_code text NOT NULL,
 kind text NOT NULL CHECK(kind IN ('score','badge','ornament')),
 amount integer NOT NULL CHECK(amount>0), asset_code text,
 delivery text NOT NULL CHECK(delivery IN ('claim','completion')),
 PRIMARY KEY(quest_code,reward_code),
 CHECK((kind='score' AND asset_code IS NULL AND delivery='claim') OR (kind<>'score' AND asset_code IS NOT NULL AND amount=1))
);
CREATE TABLE IF NOT EXISTS quest_reward_claims (
 user_id text NOT NULL, quest_code text NOT NULL, period_key text NOT NULL, reward_code text NOT NULL,
 delivered_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,quest_code,period_key,reward_code),
 FOREIGN KEY(user_id,quest_code,period_key) REFERENCES user_quests ON DELETE CASCADE,
 FOREIGN KEY(quest_code,reward_code) REFERENCES quest_rewards
);
CREATE TABLE IF NOT EXISTS score_ledger (
 user_id text NOT NULL, quest_code text NOT NULL, period_key text NOT NULL, reward_code text NOT NULL,
 amount integer NOT NULL CHECK(amount>0), created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,quest_code,period_key,reward_code),
 FOREIGN KEY(user_id,quest_code,period_key,reward_code) REFERENCES quest_reward_claims ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_user_quests_pending ON user_quests(user_id) WHERE completed_at IS NOT NULL AND claimed_at IS NULL;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('christmas_spirit','Christmas Spirit','Add a Christmas tree to your Telegram name.','getting_started','once','telegram_name',1,'{"contains": "🎄"}'::jsonb,true) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards VALUES ('christmas_spirit','score','score',15,NULL,'claim') ON CONFLICT DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('your_identity','Your Identity','Open your Xmas Passport.','getting_started','once','passport_open',1,'{}'::jsonb,true) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards VALUES ('your_identity','score','score',10,NULL,'claim') ON CONFLICT DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('first_surprise','First Surprise','Open your first Daily Secret.','getting_started','once','daily_claim',1,'{}'::jsonb,true) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards VALUES ('first_surprise','score','score',10,NULL,'claim') ON CONFLICT DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('make_it_yours','Make It Yours','Select a badge.','getting_started','once','badge_selected',1,'{}'::jsonb,true) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards VALUES ('make_it_yours','score','score',10,NULL,'claim') ON CONFLICT DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('daily_surprise','Daily Surprise','Receive a Daily Secret.','daily','daily','daily_claim',1,'{}'::jsonb,true) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards VALUES ('daily_surprise','score','score',5,NULL,'claim') ON CONFLICT DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('christmas_moment','Christmas Moment','Interact with the tree.','daily','daily','tree_tap',1,'{}'::jsonb,true) ON CONFLICT(code) DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('share_magic','Share the Magic','Optionally share the app.','daily','daily','share_intent',1,'{}'::jsonb,true) ON CONFLICT(code) DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('show_identity','Show Your Identity','Optionally share your passport.','daily','daily','story_intent',1,'{}'::jsonb,true) ON CONFLICT(code) DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('common_collector','Common Collector','Obtain your first common ornament.','collection','once','rarity_owned',1,'{"rarity": "common"}'::jsonb,true) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards VALUES ('common_collector','score','score',5,NULL,'claim') ON CONFLICT DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('uncommon_collector','Uncommon Collector','Obtain your first uncommon ornament.','collection','once','rarity_owned',1,'{"rarity": "uncommon"}'::jsonb,false) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards VALUES ('uncommon_collector','score','score',10,NULL,'claim') ON CONFLICT DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('rare_collector','Rare Collector','Obtain your first rare ornament.','collection','once','rarity_owned',1,'{"rarity": "rare"}'::jsonb,false) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards VALUES ('rare_collector','score','score',25,NULL,'claim') ON CONFLICT DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('epic_collector','Epic Collector','Obtain your first epic ornament.','collection','once','rarity_owned',1,'{"rarity": "epic"}'::jsonb,false) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards VALUES ('epic_collector','score','score',50,NULL,'claim') ON CONFLICT DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('legendary_collector','Legendary Collector','Obtain your first legendary ornament.','collection','once','rarity_owned',1,'{"rarity": "legendary"}'::jsonb,false) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards VALUES ('legendary_collector','score','score',100,NULL,'claim') ON CONFLICT DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('mythic_collector','Mythic Collector','Obtain your first mythic ornament.','collection','once','rarity_owned',1,'{"rarity": "mythic"}'::jsonb,false) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards VALUES ('mythic_collector','score','score',150,NULL,'claim') ON CONFLICT DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('halfway_there','Halfway There','Collect 4 unique Genesis types.','collection','once','collection_unique',4,'{"collection": "genesis"}'::jsonb,false) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards VALUES ('halfway_there','score','score',50,NULL,'claim') ON CONFLICT DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('genesis_collector','Genesis Collector','Collect 8 unique Genesis types.','collection','once','collection_unique',8,'{"collection": "genesis"}'::jsonb,false) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards VALUES ('genesis_collector','score','score',150,NULL,'claim') ON CONFLICT DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('badge_hunter','Badge Hunter','Unlock 3 badges.','milestone','once','badge_count',3,'{}'::jsonb,true) ON CONFLICT(code) DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('badge_master','Badge Master','Unlock 5 badges.','milestone','once','badge_count',5,'{}'::jsonb,true) ON CONFLICT(code) DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('hall_of_fame','Hall of Fame','Unlock 10 badges.','milestone','once','badge_count',10,'{}'::jsonb,true) ON CONFLICT(code) DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('ornament_keeper','Ornament Keeper','Own 5 ornaments.','milestone','once','ornament_count',5,'{}'::jsonb,true) ON CONFLICT(code) DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('winter_collector','Winter Collector','Own 10 ornaments.','milestone','once','ornament_count',10,'{}'::jsonb,true) ON CONFLICT(code) DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('christmas_archivist','Christmas Archivist','Own 25 ornaments.','milestone','once','ornament_count',25,'{}'::jsonb,true) ON CONFLICT(code) DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('hidden_star','Hidden Star','Not everything shines in plain sight.','secret','once','hidden_star',1,'{}'::jsonb,false) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards VALUES ('hidden_star','score','score',25,NULL,'claim') ON CONFLICT DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('secret_code','Secret Code','Some secrets are written between the lines.','secret','once','secret_code',1,'{}'::jsonb,false) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards VALUES ('secret_code','score','score',50,NULL,'claim') ON CONFLICT DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('christmas_magic','Christmas Magic','The tree has more to tell.','secret','once','tree_secret',1,'{}'::jsonb,false) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards VALUES ('christmas_magic','score','score',15,NULL,'claim') ON CONFLICT DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('one_more_time','One More Time','Some moments are worth repeating.','secret','once','ornament_replay',1,'{}'::jsonb,false) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards VALUES ('one_more_time','score','score',10,NULL,'claim') ON CONFLICT DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('christmas_wish','Christmas Wish','Every Christmas begins with a wish.','secret','once','wish_created',1,'{}'::jsonb,false) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards VALUES ('christmas_wish','score','score',15,NULL,'claim') ON CONFLICT DO NOTHING;
INSERT INTO quests(code,title,description,category,recurrence,event_type,target,conditions,is_active) VALUES ('tree_whisperer','Tree Whisperer','The tree listens to those who believe.','secret','once','tree_tap_window',10,'{"window_seconds": 10}'::jsonb,false) ON CONFLICT(code) DO NOTHING;
INSERT INTO quest_rewards VALUES ('tree_whisperer','score','score',25,NULL,'claim') ON CONFLICT DO NOTHING;
INSERT INTO badges(code,title,description,icon,category) VALUES ('tree_whisperer','Tree Whisperer','The tree listens to those who believe.','tree-whisperer','secret') ON CONFLICT DO NOTHING;
INSERT INTO quest_rewards VALUES ('tree_whisperer','badge','badge',1,'tree_whisperer','completion') ON CONFLICT DO NOTHING;
COMMIT;
