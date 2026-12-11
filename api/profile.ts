import { syncQuests } from "./_lib/quests.js";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { sql } from "./_lib/db.js";
import { verifyTelegramInitData } from "./_lib/telegram.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Allow", "GET, PATCH");
  if (req.method !== "GET" && req.method !== "PATCH") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const authorization = req.headers.authorization;
  const user = authorization?.startsWith("tma ")
    ? verifyTelegramInitData(authorization.slice(4)) : null;
  if (!user) return res.status(401).json({ error: "Invalid Telegram authentication" });
  try {
    if (req.method === "PATCH") {
      const body = req.body;
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return res.status(400).json({ error: "Invalid body" });
      }
      const keys = Object.keys(body);
      const hasBadge = keys.includes("selectedBadge");
      const hasPrivacy = keys.includes("isPublic");
      if (!keys.length || keys.some(k => k !== "selectedBadge" && k !== "isPublic") ||
          (hasPrivacy && typeof body.isPublic !== "boolean") ||
          (hasBadge && body.selectedBadge !== null && (typeof body.selectedBadge !== "string" || !/^[a-z0-9_]{1,64}$/.test(body.selectedBadge)))) {
        return res.status(400).json({ error: "Invalid settings" });
      }
      const badge = hasBadge ? body.selectedBadge : null;
      const privacy = hasPrivacy ? body.isPublic : false;
      const updated = await sql`
        UPDATE users u SET
          selected_badge = CASE WHEN ${hasBadge} THEN ${badge}::text ELSE u.selected_badge END,
          is_public = CASE WHEN ${hasPrivacy} THEN ${privacy}::boolean ELSE u.is_public END
        WHERE u.telegram_id = ${user.id}
          AND (${!hasBadge} OR ${badge}::text IS NULL OR EXISTS (
            SELECT 1 FROM user_badges ub WHERE ub.user_id = u.telegram_id AND ub.badge_code = ${badge}::text
          ))
        RETURNING telegram_id
      `;
      if (!updated.length) return res.status(409).json({ error: "Profile missing or badge not unlocked" });
    }
    await syncQuests(user.id);
    const rows = await sql`
      SELECT u.selected_badge AS "selectedBadge", u.is_public AS "isPublic",
        CASE WHEN u.is_public THEN (SELECT (COUNT(*) + 1)::int FROM users r
          WHERE r.is_public AND (r.score > u.score OR (r.score = u.score AND
            (r.created_at, r.telegram_id) < (u.created_at, u.telegram_id)))) ELSE NULL END AS "globalRank"
      FROM users u WHERE u.telegram_id = ${user.id}
    `;
    if (!rows.length) return res.status(404).json({ error: "Profile not found" });
    return res.status(200).json({ success: true, settings: rows[0] });
  } catch (error) {
    console.error("Profile API error", error);
    return res.status(500).json({ error: "Profile request failed" });
  }
}
