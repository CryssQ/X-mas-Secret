# 15.8 — Final Visual Audit

Source: xmas(4).zip. Conservative patch; no API, database, assets or reward changes.

- Pause looping Lottie animations when the document is hidden; resume on visibility change. One-shot and hold behavior unchanged. Production playback info logs disabled.
- Mount Home quest illustration only while its sheet is open. Preserve Daily Secret state.
- Consolidate haptic implementation via compatibility export.
- Scope shared sheet header styles to direct header; wrap long titles; viewport fallback.
- Global reduced-motion CSS and keyboard focus for form controls and links.
- Collection filters have 44px minimum target; wrap long serials and details. Home stats wrap on narrow screens. Icon grid constrained to its declared size.
- Browser title corrected.

Validation: TGS preparation (20 resources); TypeScript syntax and CSS parsing; ZIP integrity. Full dependency build and device testing required locally. Existing unused legacy files retained intentionally; do not delete without checking external references. No claim of visual or performance benchmark.
