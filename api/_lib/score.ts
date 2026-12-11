
import { sql } from "./db.js";

export const SCORE_RULES = {
  registration: 10,
  referral: 25,

  badges: {
    first_friend: 10,
    snow_recruiter: 100,
    christmas_ambassador: 500,
    christmas_legend: 2500,
    early_bird: 50,
  },
} as const;

export async function recalculateUserScore(
  telegramId: string
): Promise<number> {
  const result = await sql`
    UPDATE users u
    SET score = (
      ${SCORE_RULES.registration}

      + (
        SELECT COUNT(*)::int
        FROM referrals r
        WHERE r.inviter_id = u.telegram_id
      ) * ${SCORE_RULES.referral}

      + COALESCE(
        (
          SELECT SUM(
            CASE ub.badge_code
              WHEN 'first_friend'
                THEN ${SCORE_RULES.badges.first_friend}

              WHEN 'snow_recruiter'
                THEN ${SCORE_RULES.badges.snow_recruiter}

              WHEN 'christmas_ambassador'
                THEN ${SCORE_RULES.badges.christmas_ambassador}

              WHEN 'christmas_legend'
                THEN ${SCORE_RULES.badges.christmas_legend}

              WHEN 'early_bird'
                THEN ${SCORE_RULES.badges.early_bird}

              ELSE 0
            END
          )
          FROM user_badges ub
          WHERE ub.user_id = u.telegram_id
        ),
        0
      )
      + COALESCE((SELECT SUM(sl.amount) FROM score_ledger sl
                  WHERE sl.user_id = u.telegram_id), 0)
    )
    WHERE u.telegram_id = ${telegramId}
    RETURNING score
  `;

  return Number(result[0]?.score ?? 0);
}
