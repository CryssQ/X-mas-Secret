CREATE TABLE IF NOT EXISTS passport_images (
  user_id TEXT PRIMARY KEY REFERENCES users(telegram_id) ON DELETE CASCADE,
  token TEXT UNIQUE NOT NULL,
  png TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_passport_created ON passport_images(created_at);
