
import { memo, useEffect, useState } from "react";

import {
  XIcon,
  type XIconName,
} from "../components/icons";

import { XAsset } from "../components/assets";
import { ASSETS } from "../config/assets";

import "./HomePage.css";
import XDailyGift from "../components/daily-gift/XDailyGift";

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

const SeasonCard = memo(function SeasonCard() {
  const [countdown, setCountdown] =
    useState(getCountdown);

  // Season countdown

  useEffect(() => {
    if (getCountdown().started) return;
    const interval = window.setInterval(() => {
      const next = getCountdown();
      setCountdown(next);
      if (next.started) window.clearInterval(interval);
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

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
      <section className="home-season">

        <div className="home-season-top">
          <span>Pre-season 2026</span>

          <XIcon
            name="snow"
            size={20}
          />
        </div>

        {/* Season illustration */}

        <div className="home-season-art">
          <XAsset
            src={ASSETS.illustrations.preseasonGift}
            fallback={ASSETS.brand.symbol}
            className="home-season-image"
            fit="contain"
          />
        </div>

        {/* Season description */}

        <div className="home-season-copy">
          <h2>The season of secrets.</h2>

          <p>
            {countdown.started
              ? "Your journey has begun."
              : "A new chapter begins December 11."}
          </p>
        </div>

        {/* Season countdown */}

        {countdown.started ? (
          <div className="home-season-open">
            <XIcon
              name="check"
              size={16}
            />

            <span>Pre-season is open</span>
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

  );
});

export default function HomePage({
  score,
  referrals,
  achievements,
  onOpenProfile,
}: HomePageProps) {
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

  return (
    <section className="home-page">

      {/* Page heading */}

      <header className="home-heading">
        <div className="home-heading-content">
          <span className="home-date">
            {date}
          </span>

          <h1>Home</h1>
        </div>

        <XAsset
          src={ASSETS.brand.symbol}
          size={36}
          className="home-brand-symbol"
          alt="Xmas Secret"
        />
      </header>

      <SeasonCard />
      <XDailyGift />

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
                  size={18}
                />
              </span>

              <span className="home-row-label">
                {item.label}
              </span>

              <strong>
                {item.value.toLocaleString("en-US")}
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
          <div className="home-news-art">
            <XAsset
              src={ASSETS.illustrations.invitation}
              loading="lazy"
              fallback={ASSETS.brand.symbol}
              className="home-news-image"
              fit="contain"
            />
          </div>

          <div className="home-news-content">
            <span className="home-news-category">
              Announcement
            </span>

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
