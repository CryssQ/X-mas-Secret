
import "./XNavigation.css";
import { XAvatar } from "../ui";

export type NavigationTab =
  | "home"
  | "profile"
  | "ranking";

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

function NavigationIcon({ tab }: { tab: NavigationTab }) {
  const commonProps = {
    width: 25,
    height: 25,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (tab) {
    case "home":
      return (
        <svg {...commonProps}>
          <path d="m3 10 9-7 9 7" />
          <path d="M5 9v11h14V9" />
          <path d="M9 20v-7h6v7" />
        </svg>
      );

    case "ranking":
      return (
        <svg {...commonProps}>
          <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
          <path d="M8 6H4v2a4 4 0 0 0 4 4" />
          <path d="M16 6h4v2a4 4 0 0 1-4 4" />
          <path d="M12 13v5" />
          <path d="M8 21h8" />
          <path d="M9 18h6" />
        </svg>
      );

    case "profile":
      return (
        <svg {...commonProps}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </svg>
      );
  }
}

export default function XNavigation({
  activeTab,
  onTabChange,
  photoUrl,
}: XNavigationProps) {
  return (
    <nav className="x-navigation" aria-label="Main navigation">
      {navigationItems.map((item) => {
        const active = activeTab === item.id;

        return (
          <button
            key={item.id}
            type="button"
            className={`x-navigation__item ${
              active ? "is-active" : ""
            }`}
            onClick={() => onTabChange(item.id)}
            aria-current={active ? "page" : undefined}
            aria-label={item.label}
          >
            <span className="x-navigation__icon">
              {item.id === "profile" && photoUrl ? (
                <XAvatar
                  src={photoUrl}
                  alt=""
                  size="small"
                  className="x-navigation__avatar"
                />
              ) : (
                <NavigationIcon tab={item.id} />
              )}
            </span>

            <small>{item.label}</small>
          </button>
        );
      })}
    </nav>
  );
}
