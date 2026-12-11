# Design Foundation 2.0

Patch based on xmas(2).zip. No API, database, page JSX, dependencies or animation player changes.

Use existing color and spacing tokens. Keep existing legacy aliases for compatibility. Shared navigation geometry and safe-area padding use the same tokens. XActionDock is a new opt-in component, not mounted yet. Place it in a relative-positioned hero below the existing Telegram safe-area padding; reserve enough header width for the buttons. Pass actual callbacks and existing SVG icons. Do not expose quests until implemented. Keep third-party asset-review outside public and Git until rights are confirmed.

Next: Home redesign, then Collection and Profile. Existing page-specific CSS is intentionally retained until each page is redesigned. App.css is an unimported starter file; no deletion required.

Test: pnpm build; check Home, Daily Secret, animation replay, Collection, Profile, Passport, Ranking, dialog open/close and navigation on narrow screens and Telegram iOS/desktop. No new dependencies.
