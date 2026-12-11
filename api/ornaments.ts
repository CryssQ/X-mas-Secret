import { syncQuests } from "./_lib/quests.js";
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from './_lib/db.js';
import { verifyTelegramInitData } from './_lib/telegram.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Allow', 'GET, POST');
  try {
    const auth = req.headers.authorization;
    const user = auth?.startsWith('tma ') ? verifyTelegramInitData(auth.slice(4)) : null;
    if (!user) return res.status(401).json({error:'UNAUTHORIZED'});
    if (req.method === 'GET' && req.query.action === 'catalog') {
      const items = await sql`SELECT t.code,t.title,t.description,t.rarity,t.image_path AS "imagePath",t.edition_limit AS "editionLimit",t.is_active AS "isActive",c.title AS collection,c.season FROM ornament_types t JOIN ornament_collections c ON c.id=t.collection_id ORDER BY t.id`;
      return res.status(200).json({items});
    }
    if (req.method === 'GET' && req.query.action === 'inventory') {
      const rows = await sql`SELECT i.id::text AS id,t.code,t.title,t.rarity,t.image_path AS "imagePath",i.serial_number AS "serialNumber",i.issued_at AS "issuedAt",t.edition_limit AS "editionLimit" FROM ornament_instances i JOIN ornament_types t ON t.id=i.type_id WHERE i.owner_id=${user.id} ORDER BY i.id DESC LIMIT 100`;
      const state = await sql`SELECT last_claim_at + interval '24 hours' AS "nextClaimAt", claim_count AS "claimCount" FROM ornament_daily_claims WHERE user_id=${user.id}`;
      return res.status(200).json({items:rows,nextClaimAt:state[0]?.nextClaimAt ?? null,claimCount:state[0]?.claimCount ?? 0,serverTime:new Date().toISOString()});
    }
    if (req.method === 'POST' && req.body?.action === 'claim_daily') {
      const rows = await sql`SELECT xs_claim_daily(${user.id}::text) AS result`;
      const result = rows[0].result;
      if (!result.error) await syncQuests(user.id);
      return res.status(result.error === 'COOLDOWN' ? 409 : result.error === 'USER_NOT_FOUND' ? 404 : result.error ? 503 : 200).json(result);
    }
    return res.status(req.method === 'GET' || req.method === 'POST' ? 400 : 405).json({error:'INVALID_OPERATION'});
  } catch {
    return res.status(500).json({error:'ORNAMENT_REQUEST_FAILED'});
  }
}
