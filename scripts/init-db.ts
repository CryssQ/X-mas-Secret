
import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is missing. Run: pnpm exec vercel env pull .env.local");
}

const sql = neon(databaseUrl);

async function initializeDatabase() {
  console.log("Connecting to Neon...");

  // Users
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      telegram_id TEXT PRIMARY KEY,
      secret_id TEXT UNIQUE NOT NULL,
      referral_code TEXT UNIQUE NOT NULL,
      username TEXT,
      first_name TEXT,
      last_name TEXT,
      photo_url TEXT,
      referred_by TEXT REFERENCES users(telegram_id),
      is_public BOOLEAN NOT NULL DEFAULT TRUE,
      selected_badge TEXT,
      joined_preseason BOOLEAN NOT NULL DEFAULT TRUE,
      score INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_active_at TIMESTAMPTZ
    )
  `;

  // Referrals
  await sql`
    CREATE TABLE IF NOT EXISTS referrals (
      id BIGSERIAL PRIMARY KEY,
      inviter_id TEXT NOT NULL REFERENCES users(telegram_id),
      invitee_id TEXT NOT NULL UNIQUE REFERENCES users(telegram_id),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CHECK (inviter_id <> invitee_id)
    )
  `;

  // Badges catalog
  await sql`
    CREATE TABLE IF NOT EXISTS badges (
      code TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      icon TEXT NOT NULL,
      category TEXT NOT NULL
    )
  `;

  // Badges owned by users
  await sql`
    CREATE TABLE IF NOT EXISTS user_badges (
      user_id TEXT NOT NULL REFERENCES users(telegram_id) ON DELETE CASCADE,
      badge_code TEXT NOT NULL REFERENCES badges(code),
      unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, badge_code)
    )
  `;

  // Helpful indexes
  await sql`
    CREATE INDEX IF NOT EXISTS idx_users_score
    ON users(score DESC)
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_referrals_inviter
    ON referrals(inviter_id)
  `;

  // Initial badges
  const initialBadges = [
    {
      code: "first_friend",
      title: "First Friend",
      description: "Invite your first friend",
      icon: "🎄",
      category: "referral",
    },
    {
      code: "snow_recruiter",
      title: "Snow Recruiter",
      description: "Invite 10 friends",
      icon: "❄️",
      category: "referral",
    },
    {
      code: "christmas_ambassador",
      title: "Christmas Ambassador",
      description: "Invite 100 friends",
      icon: "🎁",
      category: "referral",
    },
    {
      code: "christmas_legend",
      title: "Christmas Legend",
      description: "Invite 1000 friends",
      icon: "👑",
      category: "referral",
    },
    {
      code: "early_bird",
      title: "Early Bird",
      description: "Join during Pre-Season",
      icon: "🌟",
      category: "season",
    },
    {
      code: "first_snow",
      title: "First Snow",
      description: "Be among the first participants",
      icon: "☃️",
      category: "season",
    },
  ];

  for (const badge of initialBadges) {
    await sql`
      INSERT INTO badges (code, title, description, icon, category)
      VALUES (
        ${badge.code},
        ${badge.title},
        ${badge.description},
        ${badge.icon},
        ${badge.category}
      )
      ON CONFLICT (code) DO NOTHING
    `;
  }

  console.log("Database initialized successfully!");
  console.log("Created tables: users, referrals, badges, user_badges");
  console.log("Initial badges added.");
}

initializeDatabase().catch((error) => {
  console.error("Database initialization failed:", error);
  process.exitCode = 1;
});
