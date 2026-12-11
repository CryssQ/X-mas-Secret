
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
  onOpenCollection: () => void;
};

type ActivityItem = {
  label: string;
  value: number;
  icon: XIconName;
};

const SEASON_START = new Date(
  "2026-12-25T00:00:00+02:00"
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
          <h2>The beginning of a Christmas legacy.</h2>

          <p>
            {countdown.started
              ? "Christmas Day is here."
              : "Christmas release · December 25"}
          </p>
        </div>

        {/* Season countdown */}

        {countdown.started ? (
          <div className="home-season-open">
            <XIcon
              name="check"
              size={16}
            />

            <span>Christmas Day</span>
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
  onOpenCollection,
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
      <section className="home-tree">
        <svg viewBox="0 0 200 160" className="home-tree-art" aria-hidden="true">
          <path d="M100 12 59 66H76L39 105H69L22 135H178L131 105H161L124 66H141Z" fill="#294337" stroke="#4b6555" />
          <rect x="91" y="135" width="18" height="15" rx="2" fill="#68543c" />
          <path d="M100 1 104 9 113 10 106 16 108 24 100 20 92 24 94 16 87 10 96 9Z" fill="#d4b87a" />
        </svg>
        <span className="home-tree-tag">COMING AT RELEASE</span>
        <h2>Your Christmas Tree</h2>
        <p>Collect ornaments during the Pre-Season. Decorate your tree when the feature launches.</p>
      </section>
      <button type="button" className="home-collection" onClick={onOpenCollection}>
        <img src="/assets/ornaments/genesis/xmas-stocking.webp" alt="" loading="lazy" />
        <span><strong>Genesis Collection</strong><small>Explore your ornaments</small></span>
        <XIcon name="chevron" size={16} />
      </button>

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
              The Pre-Season collection is open.
            </p>
          </div>
        </article>
      </section>

    </section>
  );
}
