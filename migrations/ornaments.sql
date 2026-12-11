BEGIN;
CREATE TABLE IF NOT EXISTS ornament_collections (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  season INTEGER NOT NULL CHECK (season >= 2026),
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS ornament_types (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  collection_id BIGINT NOT NULL REFERENCES ornament_collections(id),
  code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_path TEXT,
  rarity TEXT NOT NULL CHECK (rarity IN ('common','uncommon','rare','epic','legendary','mythic','unique')),
  edition_limit INTEGER CHECK (edition_limit > 0),
  is_active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (rarity <> 'unique' OR edition_limit IS NOT DISTINCT FROM 1)
);
CREATE TABLE IF NOT EXISTS ornament_instances (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  type_id BIGINT NOT NULL REFERENCES ornament_types(id),
  serial_number INTEGER NOT NULL CHECK (serial_number > 0),
  owner_id TEXT REFERENCES users(telegram_id) ON DELETE SET NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (type_id, serial_number)
);
CREATE TABLE IF NOT EXISTS ornament_history (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  instance_id BIGINT NOT NULL REFERENCES ornament_instances(id),
  event_type TEXT NOT NULL CHECK (event_type IN ('issued','gifted','traded')),
  from_owner_id TEXT REFERENCES users(telegram_id) ON DELETE SET NULL,
  to_owner_id TEXT REFERENCES users(telegram_id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ornament_owner ON ornament_instances(owner_id);
CREATE INDEX IF NOT EXISTS idx_ornament_collection ON ornament_types(collection_id);
CREATE INDEX IF NOT EXISTS idx_ornament_history ON ornament_history(instance_id, id);
-- Reject serials outside a limited edition. Issuance API must allocate serials atomically.
CREATE OR REPLACE FUNCTION xs_check_ornament_serial() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE cap INTEGER;
BEGIN
  SELECT edition_limit INTO cap FROM ornament_types WHERE id = NEW.type_id FOR UPDATE;
  IF cap IS NOT NULL AND NEW.serial_number > cap THEN
    RAISE EXCEPTION 'Ornament edition limit exceeded';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS xs_ornament_serial_guard ON ornament_instances;
CREATE TRIGGER xs_ornament_serial_guard BEFORE INSERT OR UPDATE OF type_id, serial_number ON ornament_instances FOR EACH ROW EXECUTE FUNCTION xs_check_ornament_serial();
COMMIT;
