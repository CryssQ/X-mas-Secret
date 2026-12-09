
import { useEffect, useState } from "react";
import "./XNavigation.css";

export type NavigationTab = "home" | "profile" | "ranking";

type XNavigationProps = {
  activeTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
  photoUrl?: string | null;
};

const navigationItems: {
  id: NavigationTab;
  label: string;
}[] = [
  { id: "home", label: "Home" },
  { id: "profile", label: "Profile" },
  { id: "ranking", label: "Ranking" },
];

function NavigationIcon({
  tab,
  active,
}: {
  tab: NavigationTab;
  active: boolean;
}) {
  const commonProps = {
    width: 24,
    height: 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: active ? 2 : 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (tab) {
    case "home":
      return (
        <svg {...commonProps}>
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5.5 9v11h13V9" />
          <path d="M10 20v-6h4v6" />
        </svg>
      );

    case "profile":
      return (
        <svg {...commonProps}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4.5 21v-1a7.5 7.5 0 0 1 15 0v1" />
        </svg>
      );

    case "ranking":
      return (
        <svg {...commonProps}>
          <path d="M7 4h10v6a5 5 0 0 1-10 0V4Z" />
          <path d="M7 6H3v2a4 4 0 0 0 4 4" />
          <path d="M17 6h4v2a4 4 0 0 1-4 4" />
          <path d="M12 15v5M8 21h8" />
        </svg>
      );
  }
}

export default function XNavigation({
  activeTab,
  onTabChange,
  photoUrl,
}: XNavigationProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [photoUrl]);

  const activeIndex = Math.max(
    0,
    navigationItems.findIndex(
      (item) => item.id === activeTab
    )
  );

  const handleTabChange = (tab: NavigationTab) => {
    if (tab === activeTab) return;

    onTabChange(tab);

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  };

  return (
    <nav
      className="x-navigation"
      aria-label="Main navigation"
    >
      <div
        className="x-navigation__indicator"
        style={{
          transform: `translateX(${activeIndex * 100}%)`,
        }}
        aria-hidden="true"
      />

      {navigationItems.map((item) => {
        const active = activeTab === item.id;

        return (
          <button
            key={item.id}
            type="button"
            className={`x-navigation__item ${
              active ? "is-active" : ""
            }`}
            onClick={() => handleTabChange(item.id)}
            aria-current={active ? "page" : undefined}
            aria-label={item.label}
          >
            <span className="x-navigation__icon">
              {item.id === "profile" &&
              photoUrl &&
              !avatarFailed ? (
                <img
                  className="x-navigation__avatar"
                  src={photoUrl}
                  alt=""
                  draggable={false}
                  onError={() => setAvatarFailed(true)}
                />
              ) : (
                <NavigationIcon
                  tab={item.id}
                  active={active}
                />
              )}
            </span>

            <span className="x-navigation__label">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
