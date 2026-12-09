
import { useEffect, useState } from "react";
import { Button } from "@telegram-apps/telegram-ui";
import ProfilePage from "./pages/ProfilePage";
import HomePage from "./pages/HomePage";
import XNavigation, {
  type NavigationTab,
} from "./components/navigation/XNavigation";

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

const badgeCatalog = [
  {
    code: "first_snow",
    icon: "❄️",
    name: "First Snow",
    description: "Joined Xmas Secret",
  },
  {
    code: "first_friend",
    icon: "🎁",
    name: "First Friend",
    description: "Invite your first friend",
  },
  {
    code: "snow_recruiter",
    icon: "⭐",
    name: "Snow Recruiter",
    description: "Invite 10 friends",
  },
  {
    code: "christmas_ambassador",
    icon: "👑",
    name: "Christmas Ambassador",
    description: "Invite 100 friends",
  },
  {
    code: "christmas_legend",
    icon: "🏆",
    name: "Christmas Legend",
    description: "Invite 1,000 friends",
  },
  {
    code: "early_bird",
    icon: "🌟",
    name: "Early Bird",
    description: "Join during Pre-Season",
  },
];

function App() {
  const [tab, setTab] = useState<Tab>("home");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
            data.error || "Telegram authentication failed."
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
      await navigator.clipboard.writeText(referralLink);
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
          <div
            className="panel"
            style={{
              textAlign: "center",
              padding: 32,
            }}
          >
            <div className="eyebrow">
              XMAS SECRET
            </div>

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
          <div
            className="panel"
            style={{
              textAlign: "center",
              padding: 32,
            }}
          >
            <div className="eyebrow">
              XMAS SECRET
            </div>

            <h2>Unable to open your profile</h2>

            <p>
              {error || "User profile not available."}
            </p>

            <Button
              className="primary-button"
              size="l"
              mode="filled"
              stretched
              onClick={() => window.location.reload()}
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
        unlockedCodes.has(badge.code)
    ) || badges.find((badge) => badge.unlocked);

  const unlockedAchievements = badges.filter(
    (badge) => badge.unlocked
  ).length;

  // Referral Milestones

  const nextMilestone =
    user.referrals < 1
      ? {
          title: "First Friend",
          target: 1,
        }
      : user.referrals < 10
        ? {
            title: "Snow Recruiter",
            target: 10,
          }
        : user.referrals < 100
          ? {
              title: "Christmas Ambassador",
              target: 100,
            }
          : user.referrals < 1000
            ? {
                title: "Christmas Legend",
                target: 1000,
              }
            : null;

  const progress = nextMilestone
    ? Math.min(
        100,
        (user.referrals / nextMilestone.target) * 100
      )
    : 100;

  // Application Layout

  return (
    <main className="app">
      <div className="content">

        {/* Home */}

        {tab === "home" && (
          <HomePage
            score={user.score}
            referrals={user.referrals}
            achievements={unlockedAchievements}
            onOpenProfile={() => setTab("profile")}
          />
        )}

        {/* Profile */}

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

        {/* Ranking */}

        {tab === "ranking" && (
          <section className="page">
            <PageHeading
              eyebrow="THE COMMUNITY"
              title="Global ranking"
            />

            <p className="page-description">
              The players shaping the Xmas Secret universe.
            </p>

            <div className="panel your-rank">
              <div>
                <span className="eyebrow">
                  YOUR XMAS SCORE
                </span>

                <strong>{user.score}</strong>
              </div>

              <div className="rank-score">
                <strong>—</strong>
                <span>GLOBAL RANK</span>
              </div>
            </div>

            <div
              className="panel"
              style={{
                padding: 24,
                textAlign: "center",
              }}
            >
              <h3>The leaderboard is coming</h3>

              <p>
                Your profile is connected. Global rankings
                will appear here once the ranking system
                is enabled.
              </p>
            </div>
          </section>
        )}
      </div>

      {/* Bottom Navigation */}

      <XNavigation
        activeTab={tab}
        onTabChange={setTab}
        photoUrl={user.photoUrl}
      />
    </main>
  );
}

function PageHeading({
  eyebrow,
  title,
}: {
  eyebrow: string;
  title: string;
}) {
  return (
    <div className="page-heading">
      <span className="eyebrow">
        {eyebrow}
      </span>

      <h1>{title}</h1>
    </div>
  );
}

export default App;
