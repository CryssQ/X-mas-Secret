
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
  const result = await sql`SELECT xs_recalculate_score(${telegramId}) AS score`;
  return Number(result[0]?.score ?? 0);
}
