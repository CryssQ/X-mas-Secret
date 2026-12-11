# Ranking Redesign 15.7
Apply over tested 15.6. No API/database changes. Existing Global/Referrals modes remain; no Friends endpoint exists. Participant sheet displays only existing public ranking fields, not private profile details. Top three are not repeated in the list. Own position always shown if public and ranked; private status otherwise. Public data is a snapshot from the last request; refresh to update it.

Place authorized crown.tgs, 1st-place-medal.tgs, 2nd-place-medal.tgs, 3rd-place-medal.tgs and glowing-star.tgs in public/assets/emoji. Existing prepare-motion script automatically converts them. They were not in the supplied archive; SVG fallbacks work without them. No graphics redistributed in this patch.

Run pnpm motion:prepare and pnpm build. Test both modes, empty ranking, 1–3 participants, 4+ participants, pagination, rapid mode changes, refresh, participant sheet, privacy toggles, reduced motion, and missing optional assets. Syntax checked with TypeScript transpileModule only; dependencies and live Telegram/Neon not available for integration testing.
