
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { randomBytes } from "node:crypto";
import { sql } from "./_lib/db.js";
import { verifyTelegramInitData } from "./_lib/telegram.js";

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const authorization = req.headers.authorization;
  const initData = authorization?.startsWith("tma ")
    ? authorization.slice(4)
    : "";

  if (!initData) {
    return res.status(401).json({ error: "Missing Telegram initData" });
  }

  const telegramUser = verifyTelegramInitData(initData);

  if (!telegramUser) {
    return res.status(401).json({ error: "Invalid Telegram authentication" });
  }

  try {
    const existing = await sql`
      SELECT telegram_id
      FROM users
      WHERE telegram_id = ${telegramUser.id}
      LIMIT 1
    `;

    let isNewUser = false;

    if (existing.length === 0) {
      const secretId = `XS-${randomBytes(4).toString("hex").toUpperCase()}`;
      const referralCode = randomBytes(9).toString("hex");

      const created = await sql`
        INSERT INTO users (
          telegram_id,
          secret_id,
          referral_code,
          username,
          first_name,
          last_name,
          photo_url
        )
        VALUES (
          ${telegramUser.id},
          ${secretId},
          ${referralCode},
          ${telegramUser.username},
          ${telegramUser.firstName},
          ${telegramUser.lastName},
          ${telegramUser.photoUrl}
        )
        ON CONFLICT (telegram_id) DO NOTHING
        RETURNING telegram_id
      `;

      isNewUser = created.length > 0;

      if (isNewUser) {
        await sql`
          INSERT INTO user_badges (user_id, badge_code)
          VALUES (${telegramUser.id}, 'early_bird')
          ON CONFLICT DO NOTHING
        `;
      }
    }

    await sql`
      UPDATE users
      SET username = ${telegramUser.username},
          first_name = ${telegramUser.firstName},
          last_name = ${telegramUser.lastName},
          photo_url = ${telegramUser.photoUrl},
          last_active_at = NOW()
      WHERE telegram_id = ${telegramUser.id}
    `;

    const profiles = await sql`
      SELECT
        telegram_id,
        secret_id,
        referral_code,
        username,
        first_name,
        last_name,
        photo_url,
        score,
        selected_badge,
        is_public,
        created_at
      FROM users
      WHERE telegram_id = ${telegramUser.id}
      LIMIT 1
    `;

    if (profiles.length === 0) {
      return res.status(500).json({ error: "Could not load user profile" });
    }

    const referralStats = await sql`
      SELECT COUNT(*)::int AS referral_count
      FROM referrals
      WHERE inviter_id = ${telegramUser.id}
    `;

    const userBadges = await sql`
      SELECT
        b.code,
        b.title,
        b.description,
        b.icon,
        b.category,
        ub.unlocked_at
      FROM user_badges ub
      JOIN badges b ON b.code = ub.badge_code
      WHERE ub.user_id = ${telegramUser.id}
      ORDER BY ub.unlocked_at ASC
    `;

    const profile = profiles[0];

    return res.status(200).json({
      success: true,
      isNewUser,
      user: {
        telegramId: profile.telegram_id,
        secretId: profile.secret_id,
        referralCode: profile.referral_code,
        username: profile.username,
        firstName: profile.first_name,
        lastName: profile.last_name,
        photoUrl: profile.photo_url,
        score: Number(profile.score),
        selectedBadge: profile.selected_badge,
        isPublic: profile.is_public,
        createdAt: profile.created_at,
        referrals: referralStats[0].referral_count,
        badges: userBadges,
      },
    });
  } catch (error) {
    console.error("Auth error:", error);
    return res.status(500).json({ error: "Authentication failed" });
  }
}
