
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
  const initData = authorization?.replace(/^tma\s+/, "");

  if (!initData || initData === authorization) {
    return res.status(401).json({
      error: "Missing Telegram authentication data",
    });
  }

  const telegramUser = verifyTelegramInitData(initData);

  if (!telegramUser) {
    return res.status(401).json({
      error: "Invalid Telegram authentication",
    });
  }

  try {
    const existing = await sql`
      SELECT telegram_id
      FROM users
      WHERE telegram_id = ${telegramUser.id}
      LIMIT 1
    `;

    let isNewUser = existing.length === 0;

    if (isNewUser) {
      const secretId = `XS-${randomBytes(4)
        .toString("hex")
        .toUpperCase()}`;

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

      if (created.length > 0) {
        // Every new Pre-Season participant receives Early Bird.
        await sql`
          INSERT INTO user_badges (user_id, badge_code)
          VALUES (${telegramUser.id}, 'early_bird')
          ON CONFLICT DO NOTHING
        `;

        // Read the referral code from Telegram's verified start_param.
        const startParam = telegramUser.startParam ?? "";
        const incomingReferralCode = startParam.startsWith("ref_")
          ? startParam.slice(4)
          : "";

        // Referral codes are 18 hexadecimal characters.
        const isValidReferralCode = /^[a-f0-9]{18}$/i.test(
          incomingReferralCode
        );

        if (isValidReferralCode) {
          // Find the inviter. A user cannot invite themselves.
          const inviters = await sql`
            SELECT telegram_id
            FROM users
            WHERE referral_code = ${incomingReferralCode}
              AND telegram_id <> ${telegramUser.id}
            LIMIT 1
          `;

          if (inviters.length > 0) {
            const inviterId = inviters[0].telegram_id;

            // Each new user can be attributed only once.
            const referralCreated = await sql`
              INSERT INTO referrals (inviter_id, invitee_id)
              VALUES (${inviterId}, ${telegramUser.id})
              ON CONFLICT (invitee_id) DO NOTHING
              RETURNING id
            `;

            if (referralCreated.length > 0) {
              // Award every referral milestone the inviter has reached.
              const milestones = await sql`
                INSERT INTO user_badges (user_id, badge_code)
                SELECT
                  ${inviterId},
                  milestone.badge_code
                FROM (
                  VALUES
                    ('first_friend', 1),
                    ('snow_recruiter', 10),
                    ('christmas_ambassador', 100),
                    ('christmas_legend', 1000)
                ) AS milestone(badge_code, required_count)
                WHERE (
                  SELECT COUNT(*)
                  FROM referrals
                  WHERE inviter_id = ${inviterId}
                ) >= milestone.required_count
                ON CONFLICT DO NOTHING
                RETURNING badge_code
              `;

              console.log(
                `Referral registered for inviter ${inviterId}. New badges:`,
                milestones.map((badge) => badge.badge_code)
              );
            }
          }
        }
      } else {
        // Another request may have registered this user simultaneously.
        isNewUser = false;
      }
    }

    await sql`
      UPDATE users
      SET
        username = ${telegramUser.username},
        first_name = ${telegramUser.firstName},
        last_name = ${telegramUser.lastName},
        photo_url = ${telegramUser.photoUrl},
        last_active_at = NOW()
      WHERE telegram_id = ${telegramUser.id}
    `;

    const profiles = await sql`
      SELECT
        u.telegram_id,
        u.secret_id,
        u.referral_code,
        u.username,
        u.first_name,
        u.last_name,
        u.photo_url,
        u.score,
        u.selected_badge,
        u.is_public,
        u.created_at,

        (
          SELECT COUNT(*)::int
          FROM referrals r
          WHERE r.inviter_id = u.telegram_id
        ) AS referrals,

        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'code', b.code,
                'title', b.title,
                'description', b.description,
                'icon', b.icon,
                'category', b.category
              )
            )
            FROM user_badges ub
            JOIN badges b ON b.code = ub.badge_code
            WHERE ub.user_id = u.telegram_id
          ),
          '[]'::json
        ) AS badges

      FROM users u
      WHERE u.telegram_id = ${telegramUser.id}
      LIMIT 1
    `;

    if (profiles.length === 0) {
      return res.status(404).json({
        error: "User profile not found",
      });
    }

    const profile = profiles[0];

    return res.status(isNewUser ? 201 : 200).json({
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
        score: profile.score,
        selectedBadge: profile.selected_badge,
        isPublic: profile.is_public,
        createdAt: profile.created_at,
        referrals: profile.referrals,
        badges: profile.badges,
      },
    });
  } catch (error) {
    console.error("Authentication error:", error);

    return res.status(500).json({
      error: "Authentication failed",
    });
  }
}
