import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from './_lib/db.js';
import { verifyTelegramInitData } from './_lib/telegram.js';
import { readQuests } from './_lib/questCatalog.js';

export default async function handler(req: VercelRequest,res: VercelResponse) {
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('Vary','Authorization');
  if(req.method!=='GET' && req.method!=='POST') {
    res.setHeader('Allow','GET, POST');
    return res.status(405).json({error:'METHOD'});
  }
  const auth=req.headers.authorization;
  const user=auth?.startsWith('tma ')?verifyTelegramInitData(auth.slice(4)):null;
  if(!user) return res.status(401).json({error:'AUTH'});
  try {
    const account=await sql`SELECT 1 FROM users WHERE telegram_id=${user.id}`;
    if(!account.length) return res.status(404).json({error:'USER_NOT_FOUND'});
    if(req.method==='GET') {
      const action=req.query.action ?? 'progress';
      if(action!=='catalog' && action!=='progress' && action!=='stats') return res.status(400).json({error:'INVALID_ACTION'});
      await sql`SELECT xs_quest_sync(${user.id})`;
      const data=await readQuests(user.id);
      if(action==='stats') return res.status(200).json({success:true,stats:data.stats,dayKey:data.dayKey,nextResetAt:data.nextResetAt,score:data.score});
      return res.status(200).json({success:true,...data});
    }
    if(req.body?.action==='check_community') {
      const token=process.env.TELEGRAM_BOT_TOKEN;
      if(!token) return res.status(503).json({error:'CHANNEL_UNAVAILABLE'});
      const existing=await sql`SELECT completed_at FROM user_quests WHERE user_id=${user.id} AND quest_code='join_community' AND period_key='once'`;
      if(existing[0]?.completed_at) return res.status(200).json({success:true,member:true});
      try {
        const response=await fetch(`https://api.telegram.org/bot${token}/getChatMember`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:'@xmas_secret',user_id:Number(user.id)}),signal:AbortSignal.timeout(8000)});
        const payload=await response.json();
        if(!response.ok||!payload.ok||!payload.result) return res.status(503).json({error:'CHANNEL_UNAVAILABLE'});
        const member=['creator','administrator','member'].includes(payload.result.status)||(payload.result.status==='restricted'&&payload.result.is_member===true);
        if(member) await sql`SELECT xs_quest_progress(${user.id},'join_community','once',1)`;
        return res.status(200).json({success:true,member});
      } catch { return res.status(503).json({error:'CHANNEL_UNAVAILABLE'}); }
    }
    if(req.body?.action==='claim') {
      const {questCode,periodKey}=req.body;
      if(typeof questCode!=='string'||! /^[a-z][a-z0-9_]{0,79}$/.test(questCode)||typeof periodKey!=='string'||! /^(once|\d{4}-\d{2}-\d{2})$/.test(periodKey)) return res.status(400).json({error:'INVALID_CLAIM'});
      const rows=await sql`SELECT xs_quest_claim(${user.id},${questCode},${periodKey}) AS result`;
      const result=rows[0]?.result;
      if(!result || typeof result!=='object') throw new Error('Missing claim result');
      if(result.error) return res.status(result.error==='USER_NOT_FOUND'?404:409).json({error:result.error});
      return res.status(200).json({success:true,questCode,periodKey,score:Number(result.score),awarded:Number(result.awarded)});
    }
    if(req.body?.action!==undefined && req.body.action!=='event') return res.status(400).json({error:'INVALID_ACTION'});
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

  } catch(error) {
    console.error('Quest API failed',error);
    return res.status(500).json({error:'QUEST_API_FAILED'});
  }
}
