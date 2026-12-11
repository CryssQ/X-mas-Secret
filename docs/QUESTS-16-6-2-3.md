# Hidden Star integration
Run migrations/hidden-star.sql in Neon before deployment. No new dependencies. Existing TGS/JSON assets required.
The server checks authenticated account, passport quest, angle and active quest; client angle is not proof of physical interaction. Reward and badge are idempotent via existing quest engine. Reverse export uses existing 60-second media upload cooldown and replaces previous media token. Test both sides, retry after network failure, new device, simultaneous requests, one claim, and reduced motion.
