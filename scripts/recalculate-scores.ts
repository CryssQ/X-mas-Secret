
import { sql } from "../api/_lib/db.js";
import { SCORE_RULES } from "../api/_lib/score.js";

async function recalculateScores() {
  console.log("Connecting to Neon...");
  console.log("Recalculating Xmas Scores...");

  const users = await sql`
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
    )
    RETURNING telegram_id
  `;

  console.log(
    `Successfully recalculated ${users.length} users.`
  );

  const leaderboard = await sql`
    SELECT
      first_name,
      username,
      score
    FROM users
    WHERE is_public = TRUE
    ORDER BY score DESC, created_at ASC
    LIMIT 10
  `;

  console.table(leaderboard);
}

recalculateScores().catch((error) => {
  console.error("Score recalculation failed:", error);
  process.exitCode = 1;
});
