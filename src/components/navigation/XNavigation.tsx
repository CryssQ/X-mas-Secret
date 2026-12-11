
import { useEffect, useState } from "react";

import {
  XIcon,
  type XIconName,
} from "../icons";

import "./XNavigation.css";

export type NavigationTab =
  | "home"
  | "collection"
  | "profile"
  | "ranking";

type XNavigationProps = {
  activeTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
  photoUrl?: string | null;
};

type NavigationItem = {
  id: NavigationTab;
  label: string;
  icon: XIconName;
};

const navigationItems: NavigationItem[] = [
  {
    id: "home",
    label: "Home",
    icon: "home",
  },
  { id: "collection", label: "Collection", icon: "gift" },
  {
    id: "profile",
    label: "Profile",
    icon: "user",
  },
  {
    id: "ranking",
    label: "Ranking",
    icon: "trophy",
  },
];

export default function XNavigation({
  activeTab,
  onTabChange,
  photoUrl,
}: XNavigationProps) {
  const [avatarFailed, setAvatarFailed] =
    useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [photoUrl]);

  const activeIndex = Math.max(
    0,
    navigationItems.findIndex(
      (item) => item.id === activeTab
    )
  );

  function handleTabChange(tab: NavigationTab) {
    if (tab === activeTab) return;

    onTabChange(tab);

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }

  return (
    <nav
      className="x-navigation"
      aria-label="Main navigation"
    >
      <div
        className="x-navigation__indicator"
        style={{
          transform:
            `translateX(${activeIndex * 100}%)`,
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
            onClick={() =>
              handleTabChange(item.id)
            }
            aria-current={
              active ? "page" : undefined
            }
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
                  onError={() =>
                    setAvatarFailed(true)
                  }
                />
              ) : (
                <XIcon
                  name={item.icon}
                  size={24}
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
