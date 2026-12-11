BEGIN;
INSERT INTO ornament_collections (code, title, season, description)
VALUES ('genesis-2026', 'Genesis Collection', 2026, 'The beginning of a Christmas legacy.')
ON CONFLICT (code) DO NOTHING;

INSERT INTO ornament_types (collection_id, code, title, description, image_path, rarity, edition_limit, is_active)
SELECT c.id, v.code, v.title, v.description, NULL, v.rarity, v.edition_limit, false
FROM ornament_collections c
CROSS JOIN (VALUES
  ('winter-pearl', 'Winter Pearl', 'A pearl-white glass bauble.', 'common', NULL::integer),
  ('evergreen', 'Evergreen', 'An emerald glass ornament.', 'uncommon', NULL::integer),
  ('frozen-bell', 'Frozen Bell', 'A silver bell covered in frost.', 'rare', 5000),
  ('midnight-star', 'Midnight Star', 'A deep-blue star with golden edges.', 'epic', 1000),
  ('the-first-snow', 'The First Snow', 'An intricate golden snowflake.', 'legendary', 100),
  ('christmas-heart', 'Christmas Heart', 'A ruby-red heart with golden details.', 'mythic', 25)
) AS v(code, title, description, rarity, edition_limit)
WHERE c.code = 'genesis-2026'
ON CONFLICT (code) DO NOTHING;
COMMIT;
