# Quests 16.1 — schema foundation
Run migrations/quests.sql in Neon SQL Editor BEFORE deploying score.ts. Existing tables users, badges and user_badges required. Run on a branch first. Migration is transactional and repeatable; seed conflicts preserve existing configuration. No historical score backfill needed: ledger contains only new quest rewards.

28 definitions; seasonal reserved. Active means eligible once engine is implemented, not currently executable. Secret quests disabled until handlers exist. Social intent is not verified sharing and has no score. Milestones are progress-only until cosmetic rewards are approved. No cash value. First Surprise and Daily Surprise may both reward the first claim (one-time onboarding plus daily); Common Collector is a separate one-time milestone.

## Engine contract (16.2, not implemented here)
Use authenticated Telegram ID only. Period key `once` or server-derived YYYY-MM-DD in Europe/Kyiv. Use actual daily claim timestamp, not client time. Historical facts may backfill one-time progress. Never accept client-provided completion or reward amounts. Lock users row first in all reward transactions, then user_quests row; validate completion and reward configuration. Insert quest_reward_claims and score_ledger in same transaction, recalculate score from existing rules plus ledger before commit. Unique keys prevent duplicate delivery. Preserve unclaimed past periods. No-reward tasks need no Claim button. Badge delivery on completion uses user_badges ON CONFLICT DO NOTHING and a delivery record, atomically. Tree Whisperer: ten distinct authenticated tap events within rolling ten seconds of server receipt; deduplicate event IDs, rate limit, clear expired events, complete once. Server cannot prove physical taps. Event storage and handlers are deferred to 16.2. Hide secret conditions from public API. Badge icon mapping and art deferred to UI stage; do not enable quest before these exist. No client/API endpoints or actual reward delivery implemented in 16.1.

## Verify
SELECT category,count(*) FROM quests GROUP BY category; -- 4,4,8,6,6
SELECT * FROM quest_rewards WHERE quest_code='tree_whisperer'; -- score 25 claim, badge completion
SELECT count(*) FROM score_ledger; -- 0 on fresh migration
Run pnpm build after replacing score.ts. Test existing score recalculation and profile/ranking. Full DB execution and concurrency testing required before production. Rollback app score.ts before removing schema; never drop populated ledger.
