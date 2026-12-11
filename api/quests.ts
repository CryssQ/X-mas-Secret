import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from './_lib/db.js';
import { verifyTelegramInitData } from './_lib/telegram.js';
export default async function handler(req: VercelRequest,res: VercelResponse) {
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST') return res.status(405).json({error:'METHOD'});
  const auth=req.headers.authorization;
  const user=auth?.startsWith('tma ')?verifyTelegramInitData(auth.slice(4)):null;
  if(!user) return res.status(401).json({error:'AUTH'});
  const {event,id}=req.body??{};
  if(!['tree_tap','passport_open'].includes(event)||typeof id!=='string'||! /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return res.status(400).json({error:'INVALID_EVENT'});
  try {
    await sql`SELECT xs_quest_event(${user.id},${event},${id}::uuid)`;
    const badges = event === 'tree_tap' ? await sql`
      SELECT b.code, b.title, b.description, b.icon, b.category
      FROM user_badges ub JOIN badges b ON b.code = ub.badge_code
      WHERE ub.user_id = ${user.id} AND b.code = 'tree_whisperer'
    ` : [];
    return res.status(200).json({success:true, badge: badges[0] ?? null});
  }
  catch(error){console.error('Quest event failed',error);return res.status(500).json({error:'EVENT_FAILED'});}
}
