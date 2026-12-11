import { sql } from './db.js';

export async function readQuests(userId: string) {
  const rows = await sql`
    WITH clock AS (
      SELECT to_char(now() AT TIME ZONE 'Europe/Kyiv','YYYY-MM-DD') AS day_key,
        ((date_trunc('day',now() AT TIME ZONE 'Europe/Kyiv') + interval '1 day') AT TIME ZONE 'Europe/Kyiv') AS next_reset
    ), entries AS (
      SELECT q.code, q.title, q.description, q.category, q.recurrence,
        CASE WHEN q.recurrence='daily' THEN c.day_key ELSE 'once' END AS period_key,
        q.target, coalesce(u.progress,0) AS progress, u.completed_at,u.claimed_at
      FROM quests q CROSS JOIN clock c
      LEFT JOIN user_quests u ON u.user_id=${userId} AND u.quest_code=q.code
        AND u.period_key=CASE WHEN q.recurrence='daily' THEN c.day_key ELSE 'once' END
      WHERE q.is_active AND (q.category<>'secret' OR u.completed_at IS NOT NULL)
      UNION ALL
      SELECT q.code,q.title,q.description,q.category,q.recurrence,u.period_key,q.target,u.progress,u.completed_at,u.claimed_at
      FROM user_quests u JOIN quests q ON q.code=u.quest_code CROSS JOIN clock c
      WHERE u.user_id=${userId} AND u.completed_at IS NOT NULL AND u.claimed_at IS NULL
        AND EXISTS (SELECT 1 FROM quest_rewards r WHERE r.quest_code=q.code AND r.delivery='claim')
        AND (NOT q.is_active OR (q.recurrence='daily' AND u.period_key<>c.day_key))
    ), payload AS (
      SELECT e.*, coalesce((SELECT jsonb_agg(jsonb_build_object('kind',r.kind,'amount',r.amount,'assetCode',r.asset_code,'delivery',r.delivery) ORDER BY r.reward_code) FROM quest_rewards r WHERE r.quest_code=e.code),'[]'::jsonb) AS rewards,
        coalesce((SELECT sum(r.amount) FROM quest_rewards r WHERE r.quest_code=e.code AND r.kind='score' AND r.delivery='claim' AND NOT EXISTS(SELECT 1 FROM quest_reward_claims x WHERE x.user_id=${userId} AND x.quest_code=e.code AND x.period_key=e.period_key AND x.reward_code=r.reward_code)),0) AS pending_score
      FROM entries e
    )
    SELECT c.day_key AS "dayKey", c.next_reset AS "nextResetAt", u.score, now() AS "serverTime",
      CASE WHEN u.is_public THEN (SELECT (count(*)+1)::int FROM users r WHERE r.is_public AND (r.score>u.score OR (r.score=u.score AND (r.created_at,r.telegram_id)<(u.created_at,u.telegram_id)))) ELSE NULL END AS "globalRank",
      coalesce((SELECT jsonb_agg(to_jsonb(h) ORDER BY h."receivedAt" DESC,h.code,h."periodKey",h."rewardCode") FROM (SELECT q.code,q.title,x.period_key AS "periodKey",x.reward_code AS "rewardCode",r.kind,coalesce(l.amount,r.amount) AS amount,x.delivered_at AS "receivedAt" FROM quest_reward_claims x JOIN quests q ON q.code=x.quest_code JOIN quest_rewards r ON r.quest_code=x.quest_code AND r.reward_code=x.reward_code LEFT JOIN score_ledger l ON l.user_id=x.user_id AND l.quest_code=x.quest_code AND l.period_key=x.period_key AND l.reward_code=x.reward_code WHERE x.user_id=${userId} ORDER BY x.delivered_at DESC,x.quest_code,x.period_key,x.reward_code LIMIT 50) h),'[]'::jsonb) AS history,
      (SELECT count(*)::int FROM quests q WHERE q.is_active AND q.category='secret' AND NOT EXISTS(SELECT 1 FROM user_quests x WHERE x.user_id=${userId} AND x.quest_code=q.code AND x.completed_at IS NOT NULL)) AS "hiddenSecrets",
      coalesce((SELECT jsonb_agg(jsonb_build_object('code',p.code,'title',p.title,'description',p.description,'category',p.category,'recurrence',p.recurrence,'periodKey',p.period_key,'target',p.target,'progress',p.progress,'completedAt',p.completed_at,'claimedAt',p.claimed_at,'status',CASE WHEN p.claimed_at IS NOT NULL THEN 'claimed' WHEN p.completed_at IS NOT NULL THEN 'completed' WHEN p.progress>0 THEN 'in_progress' ELSE 'available' END,'rewards',p.rewards,'pendingScore',CASE WHEN p.completed_at IS NOT NULL AND p.claimed_at IS NULL THEN p.pending_score ELSE 0 END) ORDER BY p.category,p.code,p.period_key) FROM payload p),'[]'::jsonb) AS quests
    FROM clock c CROSS JOIN users u WHERE u.telegram_id=${userId}
  `;
  const row=rows[0];
  if(!row) throw new Error('User not found');
  const quests=row.quests as {status:string;pendingScore:number;rewards:{delivery:string}[]}[];
  return {history:row.history,serverTime:row.serverTime,globalRank:row.globalRank,dayKey:row.dayKey,nextResetAt:row.nextResetAt,score:Number(row.score),hiddenSecrets:Number(row.hiddenSecrets),quests,
    stats:{visible:quests.length,completed:quests.filter(q=>q.status==='completed'||q.status==='claimed').length,toClaim:quests.filter(q=>q.status==='completed'&&q.rewards.some(r=>r.delivery==='claim')).length,claimed:quests.filter(q=>q.status==='claimed').length,unclaimedScore:quests.reduce((sum,q)=>sum+Number(q.pendingScore),0)}};
}
