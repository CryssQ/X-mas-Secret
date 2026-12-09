
import type {
  VercelRequest,
  VercelResponse,
} from "@vercel/node";

import { sql } from "./_lib/db.js";
import { verifyTelegramInitData } from "./_lib/telegram.js";

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed",
    });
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

  const mode =
    req.query.mode === "referrals"
      ? "referrals"
      : "global";

  const requestedPage = Number(req.query.page ?? 1);

  const page = Number.isSafeInteger(requestedPage)
    ? Math.min(10000, Math.max(1, requestedPage))
    : 1;

  const limit = 20;
  const offset = (page - 1) * limit;

  try {
    const result = await sql`
      WITH participants AS (
        SELECT
          u.telegram_id,
          u.secret_id,
          u.username,
          u.first_name,
          u.last_name,
          u.photo_url,
          u.score,
          u.created_at,

          b.code AS badge_code,
          b.title AS badge_title,

          COALESCE(r.total, 0)::int AS referrals

        FROM users u

        LEFT JOIN (
          SELECT
            inviter_id,
            COUNT(*)::int AS total
          FROM referrals
          GROUP BY inviter_id
        ) r
          ON r.inviter_id = u.telegram_id

        LEFT JOIN user_badges ub
          ON ub.user_id = u.telegram_id
          AND ub.badge_code = u.selected_badge

        LEFT JOIN badges b
          ON b.code = ub.badge_code

        WHERE u.is_public = TRUE
      ),

      ranked AS (
        SELECT
          *,

          ROW_NUMBER() OVER (
            ORDER BY
              CASE
                WHEN ${mode} = 'referrals'
                  THEN referrals
                ELSE score
              END DESC,

              created_at ASC,
              telegram_id ASC
          )::int AS rank

        FROM participants
      )

      SELECT
        (
          SELECT COUNT(*)::int
          FROM ranked
        ) AS total,

        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'rank', p.rank,
                'secretId', p.secret_id,
                'username', p.username,
                'firstName', p.first_name,
                'lastName', p.last_name,
                'photoUrl', p.photo_url,
                'score', p.score,
                'referrals', p.referrals,
                'badgeCode', p.badge_code,
                'badgeTitle', p.badge_title,
                'isMe',
                  p.telegram_id = ${telegramUser.id}
              )
              ORDER BY p.rank
            )
            FROM (
              SELECT *
              FROM ranked
              ORDER BY rank
              LIMIT ${limit}
              OFFSET ${offset}
            ) p
          ),
          '[]'::json
        ) AS entries,

        (
          SELECT json_build_object(
            'rank', rank,
            'secretId', secret_id,
            'username', username,
            'firstName', first_name,
            'lastName', last_name,
            'photoUrl', photo_url,
            'score', score,
            'referrals', referrals,
            'badgeCode', badge_code,
            'badgeTitle', badge_title,
            'isMe', TRUE
          )
          FROM ranked
          WHERE telegram_id = ${telegramUser.id}
          LIMIT 1
        ) AS me
    `;

    const data = result[0];
    const total = Number(data.total);

    return res.status(200).json({
      success: true,
      mode,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
      entries: data.entries,
      me: data.me,
    });
  } catch (error) {
    console.error("Ranking error:", error);

    return res.status(500).json({
      error: "Failed to load ranking",
    });
  }
}
