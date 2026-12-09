
import { useEffect, useState } from "react";
import "./HomePage.css";

type HomePageProps = {
  score: number;
  referrals: number;
  achievements: number;
  onOpenProfile: () => void;
};

const SEASON_START = new Date(
  "2026-12-11T00:00:00+02:00"
).getTime();

function getCountdown() {
  const difference = Math.max(
    0,
    SEASON_START - Date.now()
  );

  return {
    days: Math.floor(difference / 86400000),
    hours: Math.floor((difference % 86400000) / 3600000),
    minutes: Math.floor((difference % 3600000) / 60000),
    seconds: Math.floor((difference % 60000) / 1000),
    started: difference === 0,
  };
}

type IconName = "score" | "users" | "award" | "mail" | "snow";

function HomeIcon({ name }: { name: IconName }) {
  const paths: Record<IconName, React.ReactNode> = {
    score: (
      <>
        <path d="M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8L12 2z" />
      </>
    ),
    users: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 20v-2a6 6 0 0112 0v2" />
        <path d="M16 5a3 3 0 010 6M17 14a5 5 0 014 5" />
      </>
    ),
    award: (
      <>
        <circle cx="12" cy="9" r="6" />
        <path d="M8 14l-2 8 6-3 6 3-2-8" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="M3 7l9 6 9-6" />
      </>
    ),
    snow: (
      <>
        <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" />
        <path d="M8 4l4 4 4-4M8 20l4-4 4 4" />
      </>
    ),
  };

  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function HomePage({
  score,
  referrals,
  achievements,
  onOpenProfile,
}: HomePageProps) {
  const [countdown, setCountdown] = useState(getCountdown);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown(getCountdown());
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const date = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "Europe/Kyiv",
  }).format(new Date());

  const activity = [
    {
      label: "Xmas Score",
      value: score,
      icon: "score" as const,
    },
    {
      label: "Referrals",
      value: referrals,
      icon: "users" as const,
    },
    {
      label: "Achievements",
      value: achievements,
      icon: "award" as const,
    },
  ];

  const timer = [
    { label: "Days", value: countdown.days },
    { label: "Hours", value: countdown.hours },
    { label: "Min", value: countdown.minutes },
    { label: "Sec", value: countdown.seconds },
  ];

  return (
    <section className="home-page">
      <header className="home-heading">
        <span className="home-date">{date}</span>
        <h1>Home</h1>
      </header>

      <section className="home-season">
        <div className="home-season-top">
          <span>Pre-season 2026</span>
          <HomeIcon name="snow" />
        </div>

        <div className="home-season-art">
          <svg
            viewBox="0 0 120 100"
            fill="none"
            aria-hidden="true"
          >
            <g
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            >
              <rect x="29" y="43" width="62" height="46" rx="5" />
              <rect x="23" y="30" width="74" height="15" rx="4" />
              <path d="M60 30v59" />
              <path d="M60 30C27 30 30 4 46 13C54 17 60 30 60 30Z" />
              <path d="M60 30C93 30 90 4 74 13C66 17 60 30 60 30Z" />
              <path d="M12 15v10M7 20h10M106 51v10M101 56h10" />
            </g>
          </svg>
        </div>

        <div className="home-season-copy">
          <h2>The season of secrets.</h2>
          <p>A new chapter begins December 11.</p>
        </div>

        {countdown.started ? (
          <div className="home-season-open">
            Pre-season is open
          </div>
        ) : (
          <div className="home-timer">
            {timer.map((item) => (
              <div
                className="home-timer-item"
                key={item.label}
              >
                <strong>
                  {String(item.value).padStart(2, "0")}
                </strong>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="home-section">
        <h2>Your activity</h2>

        <div className="home-activity">
          {activity.map((item) => (
            <button
              type="button"
              className="home-activity-row"
              key={item.label}
              onClick={onOpenProfile}
            >
              <span className="home-row-icon">
                <HomeIcon name={item.icon} />
              </span>

              <span className="home-row-label">
                {item.label}
              </span>

              <strong>{item.value}</strong>

              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ))}
        </div>
      </section>

      <section className="home-section">
        <h2>What's new</h2>

        <article className="home-news">
          <div className="home-news-icon">
            <HomeIcon name="mail" />
          </div>

          <div className="home-news-content">
            <h3>The invitation has arrived</h3>
            <p>The first chapter is almost here.</p>
          </div>
        </article>
      </section>
    </section>
  );
}

export default HomePage;
