
import { useEffect, useState } from "react";
import "./index.css";

type Tab = "home" | "profile" | "achievements" | "ranking";

const demoUser = {
  name: "Christmas Player",
  username: "@player",
  id: "XS-00124",
  referrals: 24,
  score: 740,
  rank: 42,
};

const badges = [
  { icon: "❄️", name: "First Snow", description: "Joined Xmas Secret", unlocked: true },
  { icon: "🎁", name: "First Friend", description: "Invite your first friend", unlocked: true },
  { icon: "⭐", name: "Snow Recruiter", description: "Invite 10 friends", unlocked: true },
  { icon: "👑", name: "Christmas Ambassador", description: "Invite 100 friends", unlocked: false },
  { icon: "🏆", name: "Christmas Legend", description: "Invite 1,000 friends", unlocked: false },
];

const leaderboard = [
  { rank: 1, name: "SnowMaster", score: 985, badge: "👑" },
  { rank: 2, name: "WinterFox", score: 960, badge: "❄️" },
  { rank: 3, name: "Frosty", score: 940, badge: "⭐" },
  { rank: 4, name: "NorthStar", score: 920, badge: "🎁" },
  { rank: 5, name: "IceQueen", score: 895, badge: "❄️" },
];

function App() {
  const [tab, setTab] = useState<Tab>("home");
  const [timeLeft, setTimeLeft] = useState("");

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

  const referralLink = `https://t.me/xmas_secret_bot?start=ref_${demoUser.id}`;

  const copyReferral = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      alert("Referral link copied!");
    } catch {
      alert("Could not copy the link.");
    }
  };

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
                <h2>Welcome back</h2>
              </div>
              <span className="small-id">{demoUser.id}</span>
            </div>

            <div className="stats-grid">
              <StatCard label="XMAS SCORE" value={demoUser.score.toString()} icon="✧" />
              <StatCard label="REFERRALS" value={demoUser.referrals.toString()} icon="↗" />
              <StatCard label="GLOBAL RANK" value={`#${demoUser.rank}`} icon="♛" />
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
                <div className="avatar">🎄</div>
                <div className="profile-info">
                  <div className="name-line">
                    <h2>{demoUser.name}</h2>
                    <span className="name-badge">❄️</span>
                  </div>
                  <span className="username">{demoUser.username}</span>
                  <span className="season-pill">PRE-SEASON 2026</span>
                </div>
              </div>

              <div className="profile-id">
                <span>SECRET ID</span>
                <strong>{demoUser.id}</strong>
              </div>

              <div className="profile-score">
                <span className="eyebrow">YOUR XMAS SCORE</span>
                <strong>{demoUser.score}</strong>
                <span className="score-caption">Your seasonal reputation</span>
              </div>

              <div className="profile-stats">
                <StatCard label="REFERRALS" value={demoUser.referrals.toString()} />
                <StatCard label="BADGES" value="3" />
                <StatCard label="GLOBAL RANK" value={`#${demoUser.rank}`} />
              </div>
            </div>

            <div className="section-heading">
              <div>
                <span className="eyebrow">YOUR PROGRESS</span>
                <h2>Next achievement</h2>
              </div>
              <span className="muted">24 / 100</span>
            </div>

            <div className="panel progress-panel">
              <div className="progress-title">
                <span>👑 Christmas Ambassador</span>
                <span>24%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: "24%" }} />
              </div>
              <p>Invite 76 more friends to unlock this badge.</p>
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
              <button className="primary-button" onClick={copyReferral}>
                Copy invitation link ↗
              </button>
            </div>

            <div className="panel privacy-panel">
              <div>
                <h3>Profile visibility</h3>
                <p>Ranking privacy settings will be available here.</p>
              </div>
              <span className="coming-soon">SOON</span>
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
              <strong>3 <span>/ 5</span></strong>
              <span>ACHIEVEMENTS UNLOCKED</span>
            </div>

            <div className="badge-list">
              {badges.map((badge) => (
                <div
                  className={`panel badge-card ${!badge.unlocked ? "locked" : ""}`}
                  key={badge.name}
                >
                  <div className="badge-icon">{badge.unlocked ? badge.icon : "🔒"}</div>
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
                <span className="eyebrow">YOUR POSITION</span>
                <strong>#{demoUser.rank}</strong>
              </div>
              <div className="rank-score">
                <strong>{demoUser.score}</strong>
                <span>XMAS SCORE</span>
              </div>
            </div>

            <div className="ranking-header">
              <span>PLAYER</span>
              <span>XMAS SCORE</span>
            </div>

            <div className="leaderboard">
              {leaderboard.map((player) => (
                <div className="panel leaderboard-row" key={player.rank}>
                  <span className="rank-number">
                    {player.rank.toString().padStart(2, "0")}
                  </span>
                  <span className="leader-avatar">{player.badge}</span>
                  <strong>{player.name}</strong>
                  <span className="leader-score">{player.score}</span>
                </div>
              ))}
            </div>
            <p className="demo-note">
              Demonstration data. Real rankings will be connected to the database.
            </p>
          </section>
        )}
      </div>

      <nav className="bottom-nav">
        <NavItem icon="⌂" label="Home" active={tab === "home"} onClick={() => setTab("home")} />
        <NavItem icon="♙" label="Profile" active={tab === "profile"} onClick={() => setTab("profile")} />
        <NavItem icon="✧" label="Badges" active={tab === "achievements"} onClick={() => setTab("achievements")} />
        <NavItem icon="♛" label="Ranking" active={tab === "ranking"} onClick={() => setTab("ranking")} />
      </nav>
    </main>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon?: string }) {
  return (
    <div className="panel stat-card">
      {icon && <span className="stat-icon">{icon}</span>}
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function PageHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="page-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
    </div>
  );
}

function NavItem({
  icon,
  label,
  active,
  onClick,
}: {
  icon: string;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button className={`nav-item ${active ? "active" : ""}`} onClick={onClick}>
      <span>{icon}</span>
      <small>{label}</small>
    </button>
  );
}

export default App;
