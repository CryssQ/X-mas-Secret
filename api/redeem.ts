import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from './_lib/db.js';
import { verifyTelegramInitData } from './_lib/telegram.js';
export default async function handler(req: VercelRequest,res: VercelResponse) {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Allow','POST');
  if(req.method!=='POST') return res.status(405).json({status:'method_not_allowed'});
  const auth=req.headers.authorization;
  const user=auth?.startsWith('tma ')?verifyTelegramInitData(auth.slice(4)):null;
  if(!user) return res.status(401).json({status:'unauthorized'});
  const raw=req.body?.code;
  if(typeof raw!=='string'||raw.length>128) return res.status(400).json({status:'invalid'});
  const code=raw.trim().toUpperCase();
  if(!/^[A-Z0-9-]{3,64}$/.test(code)) return res.status(400).json({status:'invalid'});
  try {
    const rows=await sql`SELECT xs_redeem_code(${user.id},${code}) AS status`;
    const status=rows[0]?.status;
    const http=status==='redeemed'?200:status==='already_redeemed'?409:status==='rate_limited'?429:status==='profile_missing'?404:400;
    if(status==='redeemed') {
      const discoveries=await sql`SELECT q.code,q.title,uq.period_key AS "periodKey",uq.completed_at AS "completedAt",
        COALESCE((SELECT sum(amount) FROM quest_rewards WHERE quest_code=q.code AND kind='score' AND delivery='claim'),0) AS score,
        (SELECT jsonb_build_object('code',b.code,'title',b.title,'description',b.description,'icon',b.icon,'category',b.category)
         FROM quest_rewards r JOIN badges b ON b.code=r.asset_code JOIN user_badges ub ON ub.badge_code=b.code AND ub.user_id=uq.user_id
         WHERE r.quest_code=q.code AND r.kind='badge' AND r.delivery='completion' ORDER BY r.reward_code LIMIT 1) AS badge
        FROM redeem_code_uses u JOIN redeem_codes c ON c.code=u.code JOIN quests q ON q.code=c.quest_code
        JOIN user_quests uq ON uq.user_id=u.user_id AND uq.quest_code=q.code AND uq.period_key='once'
        WHERE u.user_id=${user.id} AND u.code=${code} AND q.category='secret' AND uq.completed_at IS NOT NULL`;
      const discovery=discoveries[0];
      return res.status(200).json({status,discovery:discovery?{...discovery,score:Number(discovery.score)}:null});
    }
    return res.status(http).json({status});
  } catch { return res.status(500).json({status:'unavailable'}); }
}
