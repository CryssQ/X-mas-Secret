
import { useEffect, useState } from "react";
import { Button } from "@telegram-apps/telegram-ui";

import ProfilePage from "./pages/ProfilePage";
import HomePage from "./pages/HomePage";
import RankingPage from "./pages/RankingPage";

import XNavigation, {
  type NavigationTab,
} from "./components/navigation/XNavigation";

import { XAsset } from "./components/assets";

import { ASSETS } from "./config/assets";
import { ACHIEVEMENTS } from "./config/achievements";

type Tab = NavigationTab;

type UserBadge = {
  code: string;
  title: string;
  description: string;
  icon: string;
  category: string;
};

type User = {
  telegramId: string;
  secretId: string;
  referralCode: string;
  username: string | null;
  firstName: string;
  lastName: string | null;
  photoUrl: string | null;
  score: number;
  selectedBadge: string | null;
  isPublic: boolean;
  createdAt: string;
  referrals: number;
  badges: UserBadge[];
};

type SafeAreaInset = {
  top: number;
  bottom: number;
  left: number;
  right: number;
};

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        initData: string;

        initDataUnsafe: {
          user?: {
            id: number;
            first_name: string;
            last_name?: string;
            username?: string;
            photo_url?: string;
          };
        };

        ready: () => void;
        expand: () => void;

        safeAreaInset?: SafeAreaInset;
        contentSafeAreaInset?: SafeAreaInset;

        onEvent?: (
          event: string,
          callback: () => void
        ) => void;

        offEvent?: (
          event: string,
          callback: () => void
        ) => void;
      };
    };
  }
}

// Centralized achievement catalog

const badgeCatalog = Object.entries(
  ACHIEVEMENTS
).map(([code, achievement]) => ({
  code,
  ...achievement,

  // Temporary compatibility with ProfilePage
  icon: achievement.image,
}));

// Referral milestones

const REFERRAL_MILESTONES = [
  {
    title: ACHIEVEMENTS.first_friend.name,
    target: 1,
  },
  {
    title: ACHIEVEMENTS.snow_recruiter.name,
    target: 10,
  },
  {
    title: ACHIEVEMENTS.christmas_ambassador.name,
    target: 100,
  },
  {
    title: ACHIEVEMENTS.christmas_legend.name,
    target: 1000,
  },
];

function App() {
  const [tab, setTab] = useState<Tab>("home");

  const [user, setUser] =
    useState<User | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  // Telegram Safe Area

  useEffect(() => {
    const telegram = window.Telegram?.WebApp;

    if (!telegram) return;

    const updateSafeArea = () => {
      const root = document.documentElement;

      const safe = telegram.safeAreaInset;
      const content = telegram.contentSafeAreaInset;

      root.style.setProperty(
        "--app-safe-top",
        `${(safe?.top ?? 0) + (content?.top ?? 0)}px`
      );

      root.style.setProperty(
        "--app-safe-bottom",
        `${(safe?.bottom ?? 0) + (content?.bottom ?? 0)}px`
      );
    };

    updateSafeArea();

    telegram.onEvent?.(
      "safeAreaChanged",
      updateSafeArea
    );

    telegram.onEvent?.(
      "contentSafeAreaChanged",
      updateSafeArea
    );

    telegram.onEvent?.(
      "viewportChanged",
      updateSafeArea
    );

    return () => {
      telegram.offEvent?.(
        "safeAreaChanged",
        updateSafeArea
      );

      telegram.offEvent?.(
        "contentSafeAreaChanged",
        updateSafeArea
      );

      telegram.offEvent?.(
        "viewportChanged",
        updateSafeArea
      );
    };
  }, []);

  // Telegram Authentication

  useEffect(() => {
    let cancelled = false;

    async function authenticate() {
      try {
        const telegram = window.Telegram?.WebApp;

        if (!telegram?.initData) {
          throw new Error(
            "Open Xmas Secret through Telegram to continue."
          );
        }

        telegram.ready();
        telegram.expand();

        const response = await fetch("/api/auth", {
          method: "POST",
          headers: {
            Authorization: `tma ${telegram.initData}`,
          },
        });

        const responseText = await response.text();

        let data;

        try {
          data = JSON.parse(responseText);
        } catch {
          throw new Error(
            `Server returned an invalid response (HTTP ${response.status}). Check Vercel Logs.`
          );
        }

        if (!response.ok || !data.success) {
          throw new Error(
            data.error ||
              "Telegram authentication failed."
          );
        }

        if (!cancelled) {
          setUser(data.user);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    authenticate();

    return () => {
      cancelled = true;
    };
  }, []);

  // Referral System

  const referralLink = user
    ? `https://t.me/xmas_secret_bot?startapp=ref_${user.referralCode}`
    : "";

  const copyReferral = async () => {
    try {
      await navigator.clipboard.writeText(
        referralLink
      );

      alert("Referral link copied!");
    } catch {
      alert("Could not copy the link.");
    }
  };

  // Loading Screen

  if (loading) {
    return (
      <main className="app">
        <div className="content">
          <div className="app-status-screen">
            <XAsset
              src={ASSETS.brand.symbol}
              size={88}
              className="app-status-symbol"
              alt="Xmas Secret"
            />

            <span className="app-status-brand">
              XMAS SECRET
            </span>

            <div
              className="app-status-spinner"
              aria-hidden="true"
            />

            <h2>Opening your secret...</h2>

            <p>
              Connecting to your Telegram profile.
            </p>
          </div>
        </div>
      </main>
    );
  }

  // Error Screen

  if (error || !user) {
    return (
      <main className="app">
        <div className="content">
          <div className="app-status-screen">
            <XAsset
              src={ASSETS.brand.symbol}
              size={88}
              alt="Xmas Secret"
            />

            <span className="app-status-brand">
              XMAS SECRET
            </span>

            <h2>
              Unable to open your profile
            </h2>

            <p>
              {error ||
                "User profile not available."}
            </p>

            <Button
              className="primary-button"
              size="l"
              mode="filled"
              stretched
              onClick={() =>
                window.location.reload()
              }
            >
              Try again
            </Button>
          </div>
        </div>
      </main>
    );
  }

  // User Profile

  const displayName =
    [user.firstName, user.lastName]
      .filter(Boolean)
      .join(" ") ||
    user.username ||
    "Christmas Player";

  // Achievements

  const unlockedCodes = new Set(
    user.badges.map((badge) => badge.code)
  );

  const badges = badgeCatalog.map((badge) => ({
    ...badge,
    unlocked: unlockedCodes.has(badge.code),
  }));

  const selectedBadge =
    badges.find(
      (badge) =>
        badge.code === user.selectedBadge &&
        badge.unlocked
    ) ||
    badges.find(
      (badge) => badge.unlocked
    );

  const unlockedAchievements = badges.filter(
    (badge) => badge.unlocked
  ).length;

  // Referral Milestones

  const nextMilestone =
    REFERRAL_MILESTONES.find(
      (milestone) =>
        user.referrals < milestone.target
    ) ?? null;

  const progress = nextMilestone
    ? Math.max(
        0,
        Math.min(
          100,
          (user.referrals /
            nextMilestone.target) *
            100
        )
      )
    : 100;

  // Application Layout

  return (
    <main className="app">
      <div className="content">

        {tab === "home" && (
          <HomePage
            score={user.score}
            referrals={user.referrals}
            achievements={unlockedAchievements}
            onOpenProfile={() =>
              setTab("profile")
            }
          />
        )}

        {tab === "profile" && (
          <ProfilePage
            user={user}
            displayName={displayName}
            selectedBadge={selectedBadge}
            nextMilestone={nextMilestone}
            progress={progress}
            referralLink={referralLink}
            achievements={badges}
            onCopyReferral={copyReferral}
          />
        )}

        {tab === "ranking" && (
          <RankingPage
            isPublic={user.isPublic}
          />
        )}

      </div>

      <XNavigation
        activeTab={tab}
        onTabChange={setTab}
        photoUrl={user.photoUrl}
      />
    </main>
  );
}

export default App;
