
export const iconPaths = {
  community: <path d="M3 10 21 3l-5 18-5-7-8-4zM11 14l10-11"/>,
  tree: <path d="M12 2 5 10h4l-6 8h8v4h2v-4h8l-6-8h4z" />,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6M17 2v6M3 10h18M8 15h3"/></>,
  share: <><path d="M12 15V3m-4 4 4-4 4 4M5 11v9h14v-9"/></>,
  gem: <path d="M3 8l4-5h10l4 5-9 13zM3 8h18M7 3l5 18 5-18"/>,
  collection: <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
  archive: <><rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v13h14V8M9 12h6"/></>,
  history: <><path d="M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2"/></>,
  home: (
    <>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 9v11h13V9" />
      <path d="M10 20v-6h4v6" />
    </>
  ),

  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21v-1a8 8 0 0 1 16 0v1" />
    </>
  ),

  users: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20v-2a6 6 0 0 1 12 0v2" />
      <path d="M16 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5" />
    </>
  ),

  identity: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <circle cx="8" cy="10" r="2" />
      <path d="M5 15c0-3 6-3 6 0M14 9h4M14 13h4" />
    </>
  ),

  score: (
    <path d="M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8L12 2z" />
  ),

  trophy: (
    <>
      <path d="M7 3h10v7a5 5 0 0 1-10 0V3z" />
      <path d="M7 5H3v3a4 4 0 0 0 4 4" />
      <path d="M17 5h4v3a4 4 0 0 1-4 4" />
      <path d="M12 15v5M8 21h8" />
    </>
  ),

  award: (
    <>
      <circle cx="12" cy="9" r="6" />
      <path d="M8 14l-2 8 6-3 6 3-2-8" />
    </>
  ),

  snow: (
    <>
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" />
      <path d="M8 4l4 4 4-4M8 20l4-4 4 4" />
      <path d="M3 11l4.5-1L6 5.5M18 18.5L16.5 14l4.5-1" />
      <path d="M3 13l4.5 1L6 18.5M18 5.5L16.5 10l4.5 1" />
    </>
  ),

  gift: (
    <>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <rect x="3" y="6" width="18" height="4" rx="1" />
      <path d="M12 6v15" />
      <path d="M12 6C5 6 5 0 9 2c2 1 3 4 3 4z" />
      <path d="M12 6c7 0 7-6 3-4-2 1-3 4-3 4z" />
    </>
  ),

  star: (
    <path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1L12 2z" />
  ),

  crown: (
    <>
      <path d="M3 6l5 5 4-7 4 7 5-5-2 13H5L3 6z" />
      <path d="M5 16h14" />
    </>
  ),

  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
      <path d="M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
    </>
  ),

  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M3 7l9 6 9-6" />
    </>
  ),

  quests: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <rect x="9" y="2" width="6" height="4" rx="1" fill="var(--color-surface, #171e1a)" />
      <path d="m8 11 1.5 1.5L12 10M14 11h2M8 16l1.5 1.5L12 15M14 16h2" />
    </>
  ),

  lock: (
    <>
      <rect x="5" y="10" width="14" height="11" rx="3" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
    </>
  ),

  shield: (
    <path d="M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3z" />
  ),

  copy: (
    <>
      <rect x="8" y="8" width="12" height="13" rx="2" />
      <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
    </>
  ),

  check: (
    <path d="M5 12l4 4L19 6" />
  ),

  close: (
    <path d="M6 6l12 12M18 6L6 18" />
  ),

  chevron: (
    <path d="M9 5l7 7-7 7" />
  ),
} as const;

export type XIconName = keyof typeof iconPaths;
