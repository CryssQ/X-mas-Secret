
import { useEffect, useState } from "react";
import { Button } from "@telegram-apps/telegram-ui";

type Tab = "home" | "profile" | "achievements" | "ranking";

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
  const [timeLeft, setTimeLeft] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const target = new Date("2026-12-11T00:00:00+02:00").getTime();

    const update = () => {
      const difference = target - Date.now();

      if (difference <= 0) {
        setTimeLeft("Pre-Season is open");
        return;
      }

      const days = Math.floor(difference / 86400000);
      const hours = Math.floor((difference % 86400000) / 3600000);
      const minutes = Math.floor((difference % 3600000) / 60000);
      const seconds = Math.floor((difference % 60000) / 1000);

      setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
    };

    update();
    const interval = window.setInterval(update, 1000);

    return () => window.clearInterval(interval);
  }, []);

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
            err instanceof Error ? err.message : "Something went wrong."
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

  if (loading) {
    return (
      <main className="app">
        <div className="content">
          <div className="panel" style={{ textAlign: "center", padding: 32 }}>
            <div className="eyebrow">XMAS SECRET</div>
            <h2>Opening your secret...</h2>
            <p>Connecting to your Telegram profile.</p>
          </div>
        </div>
      </main>
    );
  }

  if (error || !user) {
    return (
      <main className="app">
        <div className="content">
          <div className="panel" style={{ textAlign: "center", padding: 32 }}>
            <div className="eyebrow">XMAS SECRET</div>
            <h2>Unable to open your profile</h2>
            <p>{error || "User profile not available."}</p>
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

  const displayName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.username ||
    "Christmas Player";

  const unlockedCodes = new Set(user.badges.map((badge) => badge.code));

  const badges = badgeCatalog.map((badge) => ({
    ...badge,
    unlocked: unlockedCodes.has(badge.code),
  }));

  const selectedBadge =
    badges.find((badge) => badge.code === user.selectedBadge && unlockedCodes.has(badge.code)) ||
    badges.find((badge) => badge.unlocked);

  const nextMilestone =
    user.referrals < 1
      ? { title: "First Friend", target: 1 }
      : user.referrals < 10
        ? { title: "Snow Recruiter", target: 10 }
        : user.referrals < 100
          ? { title: "Christmas Ambassador", target: 100 }
          : user.referrals < 1000
            ? { title: "Christmas Legend", target: 1000 }
            : null;

  const progress = nextMilestone
    ? Math.min(100, (user.referrals / nextMilestone.target) * 100)
    : 100;

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">✳</span>
          <span>XMAS SECRET</span>
        </div>
        <div className="season-label">2026 EDITION</div>
      </header>

      <div className="content">
        {tab === "home" && (
          <section className="page">
            <div className="hero">
              <div className="hero-glow" />
              <span className="eyebrow">A CHRISTMAS MYSTERY</span>
              <h1>
                Something
                <br />
                <span>is coming.</span>
              </h1>
              <p className="hero-description">
                A new Christmas experience is about to begin.
                Become part of the story.
              </p>

              <div className="countdown">
                <span className="countdown-label">PRE-SEASON BEGINS IN</span>
                <strong>{timeLeft}</strong>
              </div>

              <div className="hero-bottom">
                <span>DECEMBER 11, 2026</span>
                <span className="live-dot">● PRE-SEASON</span>
              </div>
            </div>

            <div className="section-heading">
              <div>
                <span className="eyebrow">YOUR JOURNEY</span>
                <h2>Welcome, {user.firstName || "traveller"}</h2>
              </div>
              <span className="small-id">{user.secretId}</span>
            </div>

            <div className="stats-grid">
              <StatCard label="XMAS SCORE" value={user.score.toString()} icon="✧" />
              <StatCard label="REFERRALS" value={user.referrals.toString()} icon="↗" />
              <StatCard label="BADGES" value={user.badges.length.toString()} icon="♛" />
            </div>

            <div className="panel announcement">
              <div className="announcement-icon">✉</div>
              <div>
                <span className="eyebrow">LATEST NEWS</span>
                <h3>The invitation has arrived</h3>
                <p>Prepare yourself. The first chapter is almost here.</p>
              </div>
            </div>
          </section>
        )}

        {tab === "profile" && (
          <section className="page">
            <PageHeading eyebrow="YOUR IDENTITY" title="Profile" />

            <div className="panel profile-card">
              <div className="profile-top">
                {user.photoUrl ? (
                  <img
                    className="avatar"
                    src={user.photoUrl}
                    alt="Telegram profile"
                  />
                ) : (
                  <div className="avatar">🎄</div>
                )}

                <div className="profile-info">
                  <div className="name-line">
                    <h2>{displayName}</h2>
                    {selectedBadge && (
                      <span className="name-badge">{selectedBadge.icon}</span>
                    )}
                  </div>
                  <span className="username">
                    {user.username ? `@${user.username}` : "Telegram user"}
                  </span>
                  <span className="season-pill">PRE-SEASON 2026</span>
                </div>
              </div>

              <div className="profile-id">
                <span>SECRET ID</span>
                <strong>{user.secretId}</strong>
              </div>

              <div className="profile-score">
                <span className="eyebrow">YOUR XMAS SCORE</span>
                <strong>{user.score}</strong>
                <span className="score-caption">Your seasonal reputation</span>
              </div>

              <div className="profile-stats">
                <StatCard label="REFERRALS" value={user.referrals.toString()} />
                <StatCard label="BADGES" value={user.badges.length.toString()} />
                <StatCard label="GLOBAL RANK" value="—" />
              </div>
            </div>

            <div className="section-heading">
              <div>
                <span className="eyebrow">YOUR PROGRESS</span>
                <h2>Next achievement</h2>
              </div>
              <span className="muted">
                {nextMilestone
                  ? `${user.referrals} / ${nextMilestone.target}`
                  : "Completed"}
              </span>
            </div>

            <div className="panel progress-panel">
              <div className="progress-title">
                <span>
                  {nextMilestone
                    ? `🏆 ${nextMilestone.title}`
                    : "🏆 All referral milestones completed"}
                </span>
                <span>{Math.floor(progress)}%</span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p>
                {nextMilestone
                  ? `Invite ${nextMilestone.target - user.referrals} more friends to unlock this badge.`
                  : "You have reached the highest referral milestone."}
              </p>
            </div>

            <div className="section-heading">
              <div>
                <span className="eyebrow">INVITE YOUR FRIENDS</span>
                <h2>Your invitation</h2>
              </div>
            </div>

            <div className="panel referral-panel">
              <p>Every invitation brings you closer to your next achievement.</p>
              <div className="referral-link">{referralLink}</div>
<Button
  className="primary-button"
  size="l"
  mode="filled"
  stretched
  onClick={copyReferral}
>
  Copy invitation link ↗
</Button>
            </div>

            <div className="panel privacy-panel">
              <div>
                <h3>Profile visibility</h3>
                <p>
                  {user.isPublic
                    ? "Your profile is public."
                    : "Your profile is hidden from the ranking."}
                </p>
              </div>
              <span className="coming-soon">SETTINGS SOON</span>
            </div>
          </section>
        )}

        {tab === "achievements" && (
          <section className="page">
            <PageHeading eyebrow="YOUR COLLECTION" title="Achievements" />
            <p className="page-description">
              Every achievement tells a part of your Christmas story.
            </p>

            <div className="achievement-summary">
              <strong>
                {user.badges.length} <span>/ {badges.length}</span>
              </strong>
              <span>ACHIEVEMENTS UNLOCKED</span>
            </div>

            <div className="badge-list">
              {badges.map((badge) => (
                <div
                  className={`panel badge-card ${!badge.unlocked ? "locked" : ""}`}
                  key={badge.code}
                >
                  <div className="badge-icon">
                    {badge.unlocked ? badge.icon : "🔒"}
                  </div>
                  <div className="badge-info">
                    <h3>{badge.name}</h3>
                    <p>{badge.description}</p>
                  </div>
                  <span className="badge-status">
                    {badge.unlocked ? "UNLOCKED" : "LOCKED"}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === "ranking" && (
          <section className="page">
            <PageHeading eyebrow="THE COMMUNITY" title="Global ranking" />
            <p className="page-description">
              The players shaping the Xmas Secret universe.
            </p>

            <div className="panel your-rank">
              <div>
                <span className="eyebrow">YOUR XMAS SCORE</span>
                <strong>{user.score}</strong>
              </div>
              <div className="rank-score">
                <strong>—</strong>
                <span>GLOBAL RANK</span>
              </div>
            </div>

            <div className="panel" style={{ padding: 24, textAlign: "center" }}>
              <h3>The leaderboard is coming</h3>
              <p>
                Your profile is connected. Global rankings will appear here
                once the ranking system is enabled.
              </p>
            </div>
          </section>
        )}
      </div>

<nav className="bottom-nav" aria-label="Main navigation">
  <button
    className={`nav-item ${tab === "home" ? "active" : ""}`}
    onClick={() => setTab("home")}
  >
    <span className="nav-icon">⌂</span>
    <small>Home</small>
  </button>

  <button
    className={`nav-item ${tab === "profile" ? "active" : ""}`}
    onClick={() => setTab("profile")}
  >
    <span className="nav-avatar">
      {user.photoUrl ? <img src={user.photoUrl} alt="" /> : "♙"}
    </span>
    <small>Profile</small>
  </button>

  <button
    className={`nav-item ${tab === "achievements" ? "active" : ""}`}
    onClick={() => setTab("achievements")}
  >
    <span className="nav-icon">✧</span>
    <small>Badges</small>
  </button>

  <button
    className={`nav-item ${tab === "ranking" ? "active" : ""}`}
    onClick={() => setTab("ranking")}
  >
    <span className="nav-icon">♛</span>
    <small>Ranking</small>
  </button>
</nav>
    </main>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: string;
}) {
  return (
    <div className="panel stat-card">
      {icon && <span className="stat-icon">{icon}</span>}
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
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
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
    </div>
  );
}

export default App;
