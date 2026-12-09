-- Run once before enabling the privacy UI. Existing users had no opt-in control.
BEGIN;
ALTER TABLE users ALTER COLUMN is_public SET DEFAULT FALSE;
UPDATE users SET is_public = FALSE WHERE is_public = TRUE;
COMMIT;
