
import { useState } from "react";
import type { ReactNode } from "react";
import "./ProfilePage.css";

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

type Achievement = {
  code: string;
  icon: string;
  name: string;
  description: string;
  unlocked: boolean;
};

type ProfilePageProps = {
  user: User;
  displayName: string;
  selectedBadge: {
    icon: string;
    name: string;
  } | undefined;
  nextMilestone: {
    title: string;
    target: number;
  } | null;
  progress: number;
  referralLink: string;
  achievements: Achievement[];
  onCopyReferral: () => void;
};

type IconName =
  | "identity"
  | "score"
  | "users"
  | "trophy"
  | "snow"
  | "gift"
  | "star"
  | "crown"
  | "sun"
  | "lock"
  | "copy"
  | "shield"
  | "user"
  | "award"
  | "check"
  | "close";

function ProfileIcon({
  name,
  size = 22,
}: {
  name: IconName;
  size?: number;
}) {
  const paths: Record<IconName, ReactNode> = {
    identity: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <circle cx="8" cy="10" r="2" />
        <path d="M5 15c0-3 6-3 6 0M14 9h4M14 13h4" />
      </>
    ),

    score: (
      <path d="M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8L12 2z" />
    ),

    users: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 20v-2a6 6 0 0112 0v2" />
        <path d="M16 5a3 3 0 010 6M17 14a5 5 0 014 5" />
      </>
    ),

    trophy: (
      <>
        <path d="M7 3h10v7a5 5 0 01-10 0V3z" />
        <path d="M7 5H3v3a4 4 0 004 4M17 5h4v3a4 4 0 01-4 4M12 15v5M8 21h8" />
      </>
    ),

    snow: (
      <>
        <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" />
        <path d="M8 4l4 4 4-4M8 20l4-4 4 4" />
      </>
    ),

    gift: (
      <>
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <rect x="3" y="6" width="18" height="4" rx="1" />
        <path d="M12 6v15" />
        <path d="M12 6C5 6 5 0 9 2c2 1 3 4 3 4z" />
        <path d="M12 6c7 0 7-6 3-4-2 1-3 4-3 4z" />
      </>
    ),

    star: (
      <path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1L12 2z" />
    ),

    crown: (
      <>
        <path d="M3 6l5 5 4-7 4 7 5-5-2 13H5L3 6z" />
        <path d="M5 16h14" />
      </>
    ),

    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
      </>
    ),

    lock: (
      <>
        <rect x="5" y="10" width="14" height="11" rx="3" />
        <path d="M8 10V7a4 4 0 018 0v3M12 14v3" />
      </>
    ),

    copy: (
      <>
        <rect x="8" y="8" width="12" height="13" rx="2" />
        <path d="M16 8V5a2 2 0 00-2-2H5a2 2 0 00-2 2v9a2 2 0 002 2h3" />
      </>
    ),

    shield: (
      <path d="M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3z" />
    ),

    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 22v-2a8 8 0 0116 0v2" />
      </>
    ),

    award: (
      <>
        <circle cx="12" cy="9" r="6" />
        <path d="M8 14l-2 8 6-3 6 3-2-8" />
      </>
    ),

    check: <path d="M5 12l4 4L19 6" />,

    close: <path d="M6 6l12 12M18 6L6 18" />,
  };

  return (
    <svg
      width={size}
      height={size}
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

function getAchievementIcon(code: string): IconName {
  const icons: Record<string, IconName> = {
    first_snow: "snow",
    first_friend: "gift",
    snow_recruiter: "star",
    christmas_ambassador: "crown",
    christmas_legend: "trophy",
    early_bird: "sun",
  };

  return icons[code] ?? "award";
}

function ProfileRow({
  icon,
  label,
  value,
}: {
  icon: IconName;
  label: string;
  value: string | number;
}) {
  return (
    <div className="xp-row">
      <div className="xp-row-icon">
        <ProfileIcon name={icon} size={18} />
      </div>

      <span className="xp-row-label">{label}</span>

      <span className="xp-row-value">{value}</span>
    </div>
  );
}

export default function ProfilePage({
  user,
  displayName,
  selectedBadge,
  nextMilestone,
  progress,
  referralLink,
  achievements,
  onCopyReferral,
}: ProfilePageProps) {
  const [activeAchievement, setActiveAchievement] =
    useState<Achievement | null>(null);

  const [avatarFailed, setAvatarFailed] = useState(false);

  const unlockedCount = achievements.filter(
    (achievement) => achievement.unlocked
  ).length;

  const safeProgress = Math.max(
    0,
    Math.min(100, progress)
  );

  const remainingReferrals = nextMilestone
    ? Math.max(0, nextMilestone.target - user.referrals)
    : 0;

  const selectedAchievement = achievements.find(
    (achievement) =>
      achievement.name === selectedBadge?.name &&
      achievement.unlocked
  );

  return (
    <section className="xp-page">

      <header className="xp-heading">
        <h1>Profile</h1>
      </header>

      {/* Identity */}

      <section className="xp-identity">
        <div className="xp-avatar">
          {user.photoUrl && !avatarFailed ? (
            <img
              src={user.photoUrl}
              alt="Telegram profile"
              onError={() => setAvatarFailed(true)}
            />
          ) : (
            <ProfileIcon name="user" size={40} />
          )}
        </div>

        <div className="xp-name">
          <h2>{displayName}</h2>

          {selectedAchievement && (
            <button
              type="button"
              className="xp-name-badge"
              aria-label={selectedAchievement.name}
              onClick={() =>
                setActiveAchievement(selectedAchievement)
              }
            >
              <ProfileIcon
                name={getAchievementIcon(
                  selectedAchievement.code
                )}
                size={20}
              />
            </button>
          )}
        </div>

        <span className="xp-username">
          {user.username
            ? `@${user.username}`
            : "Telegram user"}
        </span>

        <span className="xp-season">
          Pre-season 2026
        </span>
      </section>

      {/* Account */}

      <section className="xp-section">
        <h2 className="xp-group-title">Account</h2>

        <div className="xp-group">
          <ProfileRow
            icon="identity"
            label="Secret ID"
            value={user.secretId}
          />

          <ProfileRow
            icon="score"
            label="Xmas Score"
            value={user.score}
          />

          <ProfileRow
            icon="trophy"
            label="Global rank"
            value="—"
          />

          <ProfileRow
            icon="users"
            label="Referrals"
            value={user.referrals}
          />
        </div>
      </section>

      {/* Progress */}

      <section className="xp-section">
        <h2 className="xp-section-title">
          Next achievement
        </h2>

        <div className="xp-progress-card">
          <div className="xp-progress-header">
            <div className="xp-progress-icon">
              <ProfileIcon
                name={nextMilestone ? "award" : "check"}
                size={26}
              />
            </div>

            <div className="xp-progress-info">
              <h3>
                {nextMilestone
                  ? nextMilestone.title
                  : "All milestones completed"}
              </h3>

              <span>
                {nextMilestone
                  ? `${user.referrals} of ${nextMilestone.target} friends invited`
                  : "Highest milestone reached"}
              </span>
            </div>

            <strong className="xp-progress-percent">
              {Math.floor(safeProgress)}%
            </strong>
          </div>

          <div
            className="xp-progress-track"
            role="progressbar"
            aria-label="Referral achievement progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={safeProgress}
          >
            <div
              className="xp-progress-fill"
              style={{ width: `${safeProgress}%` }}
            />
          </div>

          <p className="xp-progress-description">
            {nextMilestone
              ? `Invite ${remainingReferrals} more ${
                  remainingReferrals === 1
                    ? "friend"
                    : "friends"
                } to unlock.`
              : "You have unlocked every referral milestone."}
          </p>
        </div>
      </section>

      {/* Achievements */}

      <section className="xp-section">
        <div className="xp-section-header">
          <h2 className="xp-section-title">
            Achievements
          </h2>

          <span className="xp-section-counter">
            {unlockedCount} of {achievements.length}
          </span>
        </div>

        <div className="xp-achievement-grid">
          {achievements.map((achievement) => (
            <button
              type="button"
              key={achievement.code}
              className={`xp-achievement ${
                achievement.unlocked
                  ? "xp-achievement--unlocked"
                  : "xp-achievement--locked"
              }`}
              onClick={() =>
                setActiveAchievement(achievement)
              }
            >
              <div className="xp-achievement-icon">
                <ProfileIcon
                  name={getAchievementIcon(
                    achievement.code
                  )}
                  size={30}
                />

                {!achievement.unlocked && (
                  <span className="xp-achievement-lock">
                    <ProfileIcon name="lock" size={11} />
                  </span>
                )}
              </div>

              <span className="xp-achievement-name">
                {achievement.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Referral */}

      <section className="xp-section">
        <h2 className="xp-section-title">
          Invite friends
        </h2>

        <div className="xp-referral-card">
          <p>
            Share your personal invitation and unlock
            new achievements.
          </p>

          <div
            className="xp-referral-link"
            title={referralLink}
          >
            {referralLink}
          </div>

          <button
            type="button"
            className="xp-primary-button"
            onClick={onCopyReferral}
          >
            <ProfileIcon name="copy" size={18} />
            Copy invitation
          </button>
        </div>
      </section>

      {/* Privacy */}

      <section className="xp-section">
        <h2 className="xp-group-title">Privacy</h2>

        <div className="xp-group">
          <div className="xp-row">
            <div className="xp-row-icon">
              <ProfileIcon name="shield" size={18} />
            </div>

            <div className="xp-privacy-info">
              <span>Profile visibility</span>

              <small>
                {user.isPublic
                  ? "Public profile"
                  : "Hidden from ranking"}
              </small>
            </div>

            <span className="xp-coming-soon">
              Coming soon
            </span>
          </div>
        </div>
      </section>

      {/* Achievement details */}

      {activeAchievement && (
        <div
          className="xp-sheet-overlay"
          onClick={() => setActiveAchievement(null)}
        >
          <div
            className="xp-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={activeAchievement.name}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="xp-sheet-handle" />

            <button
              type="button"
              className="xp-sheet-close"
              aria-label="Close achievement"
              onClick={() => setActiveAchievement(null)}
            >
              <ProfileIcon name="close" size={20} />
            </button>

            <div
              className={`xp-sheet-icon ${
                activeAchievement.unlocked
                  ? "xp-sheet-icon--unlocked"
                  : ""
              }`}
            >
              <ProfileIcon
                name={getAchievementIcon(
                  activeAchievement.code
                )}
                size={48}
              />
            </div>

            <h2>{activeAchievement.name}</h2>

            <span
              className={`xp-sheet-status ${
                activeAchievement.unlocked
                  ? "xp-sheet-status--unlocked"
                  : ""
              }`}
            >
              <ProfileIcon
                name={
                  activeAchievement.unlocked
                    ? "check"
                    : "lock"
                }
                size={14}
              />

              {activeAchievement.unlocked
                ? "Unlocked"
                : "Locked"}
            </span>

            <p>{activeAchievement.description}</p>

            <button
              type="button"
              className="xp-primary-button"
              onClick={() => setActiveAchievement(null)}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
