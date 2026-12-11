BEGIN;
CREATE TABLE IF NOT EXISTS ornament_daily_claims (
 user_id TEXT PRIMARY KEY REFERENCES users(telegram_id) ON DELETE CASCADE,
 last_claim_at TIMESTAMPTZ NOT NULL,
 claim_count INTEGER NOT NULL CHECK (claim_count > 0)
);
UPDATE ornament_types SET is_active=true WHERE code IN ('winter-pearl','evergreen') AND collection_id IN (SELECT id FROM ornament_collections WHERE code='genesis-2026');
CREATE OR REPLACE FUNCTION xs_claim_daily(p_user TEXT) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE last_at timestamptz; n integer; t ornament_types%ROWTYPE; item ornament_instances%ROWTYPE; stamp timestamptz;
BEGIN
 PERFORM 1 FROM users WHERE telegram_id=p_user FOR UPDATE;
 IF NOT FOUND THEN RETURN jsonb_build_object('error','USER_NOT_FOUND'); END IF;
 stamp := clock_timestamp();
 SELECT last_claim_at,claim_count INTO last_at,n FROM ornament_daily_claims WHERE user_id=p_user;
 IF last_at IS NOT NULL AND last_at + interval '24 hours' > stamp THEN
 RETURN jsonb_build_object('error','COOLDOWN','nextClaimAt',last_at+interval '24 hours'); END IF;
 SELECT * INTO t FROM ornament_types WHERE code=CASE WHEN mod(coalesce(n,0),2)=0 THEN 'winter-pearl' ELSE 'evergreen' END AND is_active AND collection_id IN (SELECT id FROM ornament_collections WHERE code='genesis-2026') FOR UPDATE;
 IF NOT FOUND THEN RETURN jsonb_build_object('error','GIFT_UNAVAILABLE'); END IF;
 INSERT INTO ornament_instances(type_id,serial_number,owner_id) SELECT t.id,coalesce(max(serial_number),0)+1,p_user FROM ornament_instances WHERE type_id=t.id RETURNING * INTO item;
 INSERT INTO ornament_history(instance_id,event_type,to_owner_id) VALUES(item.id,'issued',p_user);
 INSERT INTO ornament_daily_claims VALUES(p_user,stamp,1) ON CONFLICT(user_id) DO UPDATE SET last_claim_at=excluded.last_claim_at,claim_count=ornament_daily_claims.claim_count+1;
 RETURN jsonb_build_object('item',jsonb_build_object('id',item.id::text,'code',t.code,'title',t.title,'rarity',t.rarity,'serialNumber',item.serial_number,'imagePath',t.image_path),'nextClaimAt',stamp+interval '24 hours');
END; $$;
COMMIT;
