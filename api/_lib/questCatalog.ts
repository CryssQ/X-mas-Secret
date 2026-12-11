import { sql } from './db.js';

export async function readQuests(userId: string) {
  const rows = await sql`
    WITH clock AS (
      SELECT to_char(now() AT TIME ZONE 'Europe/Kyiv','YYYY-MM-DD') AS day_key,
        ((date_trunc('day',now() AT TIME ZONE 'Europe/Kyiv') + interval '1 day') AT TIME ZONE 'Europe/Kyiv') AS next_reset
    ), daily AS (
      SELECT coalesce(d.last_claim_at + interval '24 hours', now()) AS ready_at,
        coalesce(d.claim_count,0) AS claim_count
      FROM users a LEFT JOIN ornament_daily_claims d ON d.user_id=a.telegram_id
      WHERE a.telegram_id=${userId}
    ), sources AS (
      -- Only the two types actually issued by xs_claim_daily are obtainable today.
      SELECT t.id,t.code,t.rarity FROM ornament_types t JOIN ornament_collections c ON c.id=t.collection_id
      WHERE c.code='genesis-2026' AND t.is_active AND t.code IN ('winter-pearl','evergreen')
        AND (t.edition_limit IS NULL OR t.edition_limit > (SELECT coalesce(max(i.serial_number),0) FROM ornament_instances i WHERE i.type_id=t.id))
    ), reachable AS (
      SELECT q.code FROM quests q CROSS JOIN daily d CROSS JOIN clock c
      WHERE q.is_active AND CASE q.event_type
        WHEN 'share_intent' THEN false
        WHEN 'story_intent' THEN false
        WHEN 'tree_tap' THEN false -- optional zero-reward daily; tree interaction remains functional
        WHEN 'daily_claim' THEN EXISTS(SELECT 1 FROM sources s WHERE s.code=CASE WHEN mod(d.claim_count,2)=0 THEN 'winter-pearl' ELSE 'evergreen' END)
          AND (q.recurrence='once' OR d.ready_at<c.next_reset)
        WHEN 'badge_selected' THEN EXISTS(SELECT 1 FROM user_badges b WHERE b.user_id=${userId})
        WHEN 'badge_count' THEN q.target <= (SELECT count(*) FROM badges)
        WHEN 'ornament_count' THEN (SELECT count(*) FROM sources)=2
        WHEN 'rarity_owned' THEN EXISTS(SELECT 1 FROM sources s WHERE s.rarity=q.conditions->>'rarity')
        WHEN 'collection_unique' THEN q.target <= (SELECT count(DISTINCT id) FROM (
          SELECT id FROM sources UNION SELECT i.type_id FROM ornament_instances i JOIN ornament_types t ON t.id=i.type_id JOIN ornament_collections oc ON oc.id=t.collection_id WHERE i.owner_id=${userId} AND oc.code='genesis-2026'
        ) obtainable)
        ELSE true END
    ), entries AS (
      SELECT q.code, q.title, q.description, q.category, q.recurrence,
        CASE WHEN q.recurrence='daily' THEN c.day_key ELSE 'once' END AS period_key,
        q.target, coalesce(u.progress,0) AS progress, u.completed_at,u.claimed_at
      FROM quests q CROSS JOIN clock c
      LEFT JOIN user_quests u ON u.user_id=${userId} AND u.quest_code=q.code
        AND u.period_key=CASE WHEN q.recurrence='daily' THEN c.day_key ELSE 'once' END
      WHERE u.completed_at IS NOT NULL OR (q.category<>'secret' AND EXISTS(SELECT 1 FROM reachable r WHERE r.code=q.code))
      UNION ALL
      SELECT q.code,q.title,q.description,q.category,q.recurrence,u.period_key,q.target,u.progress,u.completed_at,u.claimed_at
      FROM user_quests u JOIN quests q ON q.code=u.quest_code CROSS JOIN clock c
      WHERE u.user_id=${userId} AND u.completed_at IS NOT NULL AND u.claimed_at IS NULL
        AND EXISTS (SELECT 1 FROM quest_rewards r WHERE r.quest_code=q.code AND r.delivery='claim')
        AND q.recurrence='daily' AND u.period_key<>c.day_key
    ), visible AS (
      SELECT e.* FROM entries e JOIN quests q ON q.code=e.code
      WHERE e.completed_at IS NOT NULL OR q.event_type NOT IN ('badge_count','ornament_count','collection_unique')
        OR NOT EXISTS(SELECT 1 FROM entries earlier JOIN quests eq ON eq.code=earlier.code
          WHERE eq.event_type=q.event_type AND earlier.target<e.target AND earlier.completed_at IS NULL)
    ), payload AS (
      SELECT e.*, coalesce((SELECT jsonb_agg(jsonb_build_object('kind',r.kind,'amount',r.amount,'assetCode',r.asset_code,'delivery',r.delivery) ORDER BY r.reward_code) FROM quest_rewards r WHERE r.quest_code=e.code),'[]'::jsonb) AS rewards,
        coalesce((SELECT sum(r.amount) FROM quest_rewards r WHERE r.quest_code=e.code AND r.kind='score' AND r.delivery='claim' AND NOT EXISTS(SELECT 1 FROM quest_reward_claims x WHERE x.user_id=${userId} AND x.quest_code=e.code AND x.period_key=e.period_key AND x.reward_code=r.reward_code)),0) AS pending_score
      FROM visible e
    )
    SELECT c.day_key AS "dayKey", c.next_reset AS "nextResetAt", u.score, now() AS "serverTime",
      CASE WHEN now()<'2026-12-25T00:00:00+02:00'::timestamptz THEN 'preseason' ELSE 'main_season' END AS season,
      d.ready_at AS "dailyReadyAt",
      CASE WHEN u.is_public THEN (SELECT (count(*)+1)::int FROM users r WHERE r.is_public AND (r.score>u.score OR (r.score=u.score AND (r.created_at,r.telegram_id)<(u.created_at,u.telegram_id)))) ELSE NULL END AS "globalRank",
      coalesce((SELECT jsonb_agg(to_jsonb(h) ORDER BY h."receivedAt" DESC,h.code,h."periodKey",h."rewardCode") FROM (SELECT q.code,q.title,x.period_key AS "periodKey",x.reward_code AS "rewardCode",r.kind,coalesce(l.amount,r.amount) AS amount,x.delivered_at AS "receivedAt" FROM quest_reward_claims x JOIN quests q ON q.code=x.quest_code JOIN quest_rewards r ON r.quest_code=x.quest_code AND r.reward_code=x.reward_code LEFT JOIN score_ledger l ON l.user_id=x.user_id AND l.quest_code=x.quest_code AND l.period_key=x.period_key AND l.reward_code=x.reward_code WHERE x.user_id=${userId} ORDER BY x.delivered_at DESC,x.quest_code,x.period_key,x.reward_code LIMIT 50) h),'[]'::jsonb) AS history,
      (SELECT count(*)::int FROM quests q WHERE q.is_active AND q.category='secret' AND NOT EXISTS(SELECT 1 FROM user_quests x WHERE x.user_id=${userId} AND x.quest_code=q.code AND x.completed_at IS NOT NULL)) AS "hiddenSecrets",
      coalesce((SELECT jsonb_agg(jsonb_build_object('code',p.code,'title',p.title,'description',p.description,'category',p.category,'recurrence',p.recurrence,'periodKey',p.period_key,'target',p.target,'progress',p.progress,'completedAt',p.completed_at,'claimedAt',p.claimed_at,'status',CASE WHEN p.claimed_at IS NOT NULL THEN 'claimed' WHEN p.completed_at IS NOT NULL THEN 'completed' WHEN p.progress>0 THEN 'in_progress' ELSE 'available' END,'rewards',p.rewards,'pendingScore',CASE WHEN p.completed_at IS NOT NULL AND p.claimed_at IS NULL THEN p.pending_score ELSE 0 END) ORDER BY p.category,p.code,p.period_key) FROM payload p),'[]'::jsonb) AS quests
    FROM clock c CROSS JOIN daily d CROSS JOIN users u WHERE u.telegram_id=${userId}
  `;
  const row=rows[0];
  if(!row) throw new Error('User not found');
  const quests=row.quests as {status:string;pendingScore:number;rewards:{delivery:string}[]}[];
  return {season:row.season,dailyReadyAt:row.dailyReadyAt,history:row.history,serverTime:row.serverTime,globalRank:row.globalRank,dayKey:row.dayKey,nextResetAt:row.nextResetAt,score:Number(row.score),hiddenSecrets:Number(row.hiddenSecrets),quests,
    stats:{visible:quests.length,completed:quests.filter(q=>q.status==='completed'||q.status==='claimed').length,toClaim:quests.filter(q=>q.status==='completed'&&q.rewards.some(r=>r.delivery==='claim')).length,claimed:quests.filter(q=>q.status==='claimed').length,unclaimedScore:quests.reduce((sum,q)=>sum+Number(q.pendingScore),0)}};
}
