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
    return res.status(http).json({status});
  } catch { return res.status(500).json({status:'unavailable'}); }
}
