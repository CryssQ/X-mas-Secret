import { sql } from "./db.js";

// Main season starts December 14, 2026, midnight Kyiv time.
export const EARLY_BIRD_CUTOFF = "2026-12-14T00:00:00+02:00";

export async function syncAchievements(telegramId: string): Promise<void> {
  await sql`
    INSERT INTO user_badges (user_id, badge_code)
    SELECT u.telegram_id, eligible.code
    FROM users u
    CROSS JOIN LATERAL (
      SELECT 'first_snow'::text AS code
      UNION ALL
      SELECT 'early_bird' WHERE u.created_at < ${EARLY_BIRD_CUTOFF}::timestamptz
      UNION ALL
      SELECT milestone.code
      FROM (VALUES ('first_friend', 1), ('snow_recruiter', 10),
                   ('christmas_ambassador', 100), ('christmas_legend', 1000))
           AS milestone(code, required_count)
      WHERE (SELECT COUNT(*) FROM referrals r WHERE r.inviter_id = u.telegram_id)
            >= milestone.required_count
    ) eligible
    JOIN badges b ON b.code = eligible.code
    WHERE u.telegram_id = ${telegramId}
    ON CONFLICT (user_id, badge_code) DO NOTHING
  `;
}
