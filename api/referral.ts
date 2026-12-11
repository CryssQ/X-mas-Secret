import type { VercelRequest, VercelResponse } from '@vercel/node';
import { randomUUID } from 'node:crypto';
import { sql } from './_lib/db.js';
import { verifyTelegramInitData } from './_lib/telegram.js';
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Allow', 'POST');
  if (req.method !== 'POST') return res.status(405).json({success:false});
  const auth = req.headers.authorization;
  const user = auth?.startsWith('tma ') ? verifyTelegramInitData(auth.slice(4)) : null;
  if (!user) return res.status(401).json({success:false});
  try {
    const rows = await sql`SELECT referral_code FROM users WHERE telegram_id=${user.id}`;
    const code = rows[0]?.referral_code;
    if (typeof code !== 'string' || !/^[A-Za-z0-9_-]{1,500}$/.test(code)) return res.status(404).json({success:false});
    const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
    if (!host || !/^[a-zA-Z0-9.-]+$/.test(host)) return res.status(503).json({success:false});
    const photo = `https://${host}/assets/referral/invitation-telegram.jpg?v=2`;
    const response = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/savePreparedInlineMessage`, {
      method:'POST', headers:{'Content-Type':'application/json'}, signal:AbortSignal.timeout(10000),
      body:JSON.stringify({user_id:Number(user.id), allow_user_chats:true, allow_group_chats:true,
        result:{type:'photo',id:randomUUID(),photo_url:photo,thumbnail_url:photo,photo_width:1280,photo_height:720,
          caption:'Christmas holds more than meets the eye.\n\nDiscover hidden secrets, collect festive ornaments and create your own Christmas identity.',
          reply_markup:{inline_keyboard:[[{text:'Open Xmas Secret',url:`https://t.me/xmas_secret_bot?startapp=ref_${code}`}]]}}})
    });
    const data = await response.json();
    if (!response.ok || !data.ok || typeof data.result?.id !== 'string') return res.status(502).json({success:false});
    return res.status(200).json({success:true,id:data.result.id});
  } catch { return res.status(500).json({success:false}); }
}
