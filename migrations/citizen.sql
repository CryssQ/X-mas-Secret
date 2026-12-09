BEGIN;
CREATE SEQUENCE IF NOT EXISTS citizen_number_seq;
ALTER TABLE users ADD COLUMN IF NOT EXISTS citizen_number bigint;
ALTER TABLE users ALTER COLUMN citizen_number SET DEFAULT nextval('citizen_number_seq');
UPDATE users SET citizen_number=nextval('citizen_number_seq') WHERE citizen_number IS NULL;
ALTER TABLE users ALTER COLUMN citizen_number SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS users_citizen_number_unique ON users(citizen_number);
COMMIT;
