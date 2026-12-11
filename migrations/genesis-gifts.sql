BEGIN;

UPDATE ornament_types
SET
    title = 'Xmas Stocking',
    description = 'A festive Christmas stocking.',
    image_path = '/assets/ornaments/genesis/xmas-stocking.webp',
    rarity = 'common',
    edition_limit = NULL,
    is_active = true
WHERE code = 'winter-pearl';

UPDATE ornament_types
SET
    title = 'Candy Cane',
    description = 'A classic Christmas candy cane.',
    image_path = '/assets/ornaments/genesis/candy-cane.webp',
    rarity = 'common',
    edition_limit = NULL,
    is_active = true
WHERE code = 'evergreen';

UPDATE ornament_types
SET
    code = 'ginger-cookie',
    title = 'Ginger Cookie',
    description = 'A festive gingerbread cookie.',
    image_path = '/assets/ornaments/genesis/ginger-cookie.webp',
    rarity = 'uncommon',
    edition_limit = NULL
WHERE code = 'frozen-bell';

UPDATE ornament_types
SET
    code = 'winter-wreath',
    title = 'Winter Wreath',
    description = 'A traditional Christmas wreath.',
    image_path = '/assets/ornaments/genesis/winter-wreath.webp',
    rarity = 'rare',
    edition_limit = 5000
WHERE code = 'midnight-star';

UPDATE ornament_types
SET
    code = 'snow-globe',
    title = 'Snow Globe',
    description = 'A miniature winter wonderland.',
    image_path = '/assets/ornaments/genesis/snow-globe.webp',
    rarity = 'epic',
    edition_limit = 1000
WHERE code = 'the-first-snow';

UPDATE ornament_types
SET
    code = 'jingle-bells',
    title = 'Jingle Bells',
    description = 'A pair of golden Christmas bells.',
    image_path = '/assets/ornaments/genesis/jingle-bells.webp',
    rarity = 'legendary',
    edition_limit = 500
WHERE code = 'christmas-heart';

INSERT INTO ornament_types (
    collection_id,
    code,
    title,
    description,
    image_path,
    rarity,
    edition_limit,
    is_active
)
SELECT
    id,
    'golden-star',
    'Golden Star',
    'A shining Christmas tree star.',
    '/assets/ornaments/genesis/golden-star.webp',
    'legendary',
    250,
    false
FROM ornament_collections
WHERE code = 'genesis-2026'
ON CONFLICT (code) DO NOTHING;

INSERT INTO ornament_types (
    collection_id,
    code,
    title,
    description,
    image_path,
    rarity,
    edition_limit,
    is_active
)
SELECT
    id,
    'golden-bell',
    'Golden Bell',
    'A golden bell with a festive ribbon.',
    '/assets/ornaments/genesis/golden-bell.webp',
    'mythic',
    100,
    false
FROM ornament_collections
WHERE code = 'genesis-2026'
ON CONFLICT (code) DO NOTHING;

COMMIT;