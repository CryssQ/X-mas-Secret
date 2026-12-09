
import { useState } from "react";
import {
  XIcon,
  type XIconName,
} from "../components/icons";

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

function getAchievementIcon(code: string): XIconName {
  const icons: Record<string, XIconName> = {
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
  icon: XIconName;
  label: string;
  value: string | number;
}) {
  return (
    <div className="xp-row">
      <div className="xp-row-icon">
        <XIcon name={icon} size={18} />
      </div>

      <span className="xp-row-label">
        {label}
      </span>

      <span className="xp-row-value">
        {value}
      </span>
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
            <XIcon name="user" size={40} />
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
              <XIcon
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
              <XIcon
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
                <XIcon
                  name={getAchievementIcon(
                    achievement.code
                  )}
                  size={30}
                />

                {!achievement.unlocked && (
                  <span className="xp-achievement-lock">
                    <XIcon name="lock" size={11} />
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
            <XIcon name="copy" size={18} />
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
              <XIcon name="shield" size={18} />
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
              <XIcon name="close" size={20} />
            </button>

            <div
              className={`xp-sheet-icon ${
                activeAchievement.unlocked
                  ? "xp-sheet-icon--unlocked"
                  : ""
              }`}
            >
              <XIcon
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
              <XIcon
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
