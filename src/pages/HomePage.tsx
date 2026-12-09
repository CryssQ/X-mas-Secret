
import { useEffect, useState } from "react";

import {
  XIcon,
  type XIconName,
} from "../components/icons";

import "./HomePage.css";

type HomePageProps = {
  score: number;
  referrals: number;
  achievements: number;
  onOpenProfile: () => void;
};

type ActivityItem = {
  label: string;
  value: number;
  icon: XIconName;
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

export default function HomePage({
  score,
  referrals,
  achievements,
  onOpenProfile,
}: HomePageProps) {
  const [countdown, setCountdown] =
    useState(getCountdown);

  // Season countdown

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown(getCountdown());
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  // Current date

  const date = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "Europe/Kyiv",
  }).format(new Date());

  // User activity

  const activity: ActivityItem[] = [
    {
      label: "Xmas Score",
      value: score,
      icon: "score",
    },
    {
      label: "Referrals",
      value: referrals,
      icon: "users",
    },
    {
      label: "Achievements",
      value: achievements,
      icon: "award",
    },
  ];

  // Countdown items

  const timer = [
    {
      label: "Days",
      value: countdown.days,
    },
    {
      label: "Hours",
      value: countdown.hours,
    },
    {
      label: "Min",
      value: countdown.minutes,
    },
    {
      label: "Sec",
      value: countdown.seconds,
    },
  ];

  return (
    <section className="home-page">

      {/* Page heading */}

      <header className="home-heading">
        <span className="home-date">
          {date}
        </span>

        <h1>Home</h1>
      </header>

      {/* Season card */}

      <section className="home-season">
        <div className="home-season-top">
          <span>Pre-season 2026</span>

          <XIcon
            name="snow"
            size={22}
          />
        </div>

        {/* Temporary season illustration */}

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
              <rect
                x="29"
                y="43"
                width="62"
                height="46"
                rx="5"
              />

              <rect
                x="23"
                y="30"
                width="74"
                height="15"
                rx="4"
              />

              <path d="M60 30v59" />

              <path d="M60 30C27 30 30 4 46 13C54 17 60 30 60 30Z" />

              <path d="M60 30C93 30 90 4 74 13C66 17 60 30 60 30Z" />

              <path d="M12 15v10M7 20h10M106 51v10M101 56h10" />
            </g>
          </svg>
        </div>

        {/* Season description */}

        <div className="home-season-copy">
          <h2>The season of secrets.</h2>

          <p>
            A new chapter begins December 11.
          </p>
        </div>

        {/* Season countdown */}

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

                <span>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* User activity */}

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
                <XIcon
                  name={item.icon}
                  size={22}
                />
              </span>

              <span className="home-row-label">
                {item.label}
              </span>

              <strong>
                {item.value}
              </strong>

              <XIcon
                name="chevron"
                size={14}
                strokeWidth={2}
              />
            </button>
          ))}
        </div>
      </section>

      {/* News */}

      <section className="home-section">
        <h2>What's new</h2>

        <article className="home-news">
          <div className="home-news-icon">
            <XIcon
              name="mail"
              size={22}
            />
          </div>

          <div className="home-news-content">
            <h3>
              The invitation has arrived
            </h3>

            <p>
              The first chapter is almost here.
            </p>
          </div>
        </article>
      </section>

    </section>
  );
}
