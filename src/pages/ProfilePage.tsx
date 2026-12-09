
import { useEffect, useState } from "react";
import {
  XIcon,
  type XIconName,
} from "../components/icons";

import { XAsset, XAchievement } from "../components/assets";
import { ASSETS } from "../config/assets";

import type { User, Achievement, SelectedBadge, ReferralMilestone, ProfilePatch } from "../types";
import XSwitch from "../components/ui/XSwitch";
import "./ProfilePage.css";
import XPassport from "../components/passport/XPassport";

type ProfilePageProps = {
  user: User;
  displayName: string;
  selectedBadge: SelectedBadge | undefined;
  nextMilestone: ReferralMilestone | null;
  progress: number;
  referralLink: string;
  achievements: Achievement[];
  onCopyReferral: () => void;
  globalRank: number | null;
  settingsBusy: boolean;
  settingsError: string;
  onSaveSettings: (patch: ProfilePatch) => Promise<void>;
};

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
  globalRank, settingsBusy, settingsError, onSaveSettings,
}: ProfilePageProps) {
  const [activeAchievement, setActiveAchievement] =
    useState<Achievement | null>(null);

  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user.photoUrl]);

  useEffect(() => {
    if (!activeAchievement) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveAchievement(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeAchievement]);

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
      achievement.code === selectedBadge?.code &&
      achievement.unlocked
  );

  const nextAchievement = achievements.find(
    (achievement) => achievement.name === nextMilestone?.title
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
            <XAsset
              src={ASSETS.placeholders.avatar}
              fallback={ASSETS.brand.symbol}
              size={64}
            />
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
              <XAchievement code={selectedAchievement.code} size={28} />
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
            value={user.isPublic && globalRank !== null ? `#${globalRank}` : "—"}
          />

          <ProfileRow
            icon="users"
            label="Referrals"
            value={user.referrals}
          />
        </div>
      </section>

      <XPassport user={user} globalRank={globalRank} />

      {/* Progress */}

      <section className="xp-section">
        <h2 className="xp-section-title">
          Next achievement
        </h2>

        <div className="xp-progress-card">
          <div className="xp-progress-header">
            <div className="xp-progress-icon">
              {nextAchievement ? (
                <XAchievement code={nextAchievement.code} size={40} />
              ) : (
                <XIcon name={nextMilestone ? "award" : "check"} size={26} />
              )}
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
            <XAchievement
              key={achievement.code}
              code={achievement.code}
              unlocked={achievement.unlocked}
              size={64}
              showName
              showRarity
              onClick={() => setActiveAchievement(achievement)}
            />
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

            <XSwitch checked={user.isPublic} disabled={settingsBusy} aria-label="Public profile" onChange={isPublic => void onSaveSettings({ isPublic })} />
          </div>
        </div>
        <p className="xp-settings-note">Public profiles display your first name, avatar, active achievement, score and referral count in rankings. Only enable this if you want others to see them.</p>
        {settingsError && <p role="alert" className="xp-settings-error">{settingsError}</p>}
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

            <div className="xp-sheet-art">
              <XAchievement
                code={activeAchievement.code}
                unlocked={activeAchievement.unlocked}
                size={104}
                showRarity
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
            {settingsError && <p role="alert" className="xp-settings-error">{settingsError}</p>}
            {activeAchievement.unlocked && (
              <button type="button" className="xp-primary-button" disabled={settingsBusy}
                onClick={() => void onSaveSettings({ selectedBadge: user.selectedBadge === activeAchievement.code ? null : activeAchievement.code })}>
                {settingsBusy ? "Please wait…" : user.selectedBadge === activeAchievement.code ? "Remove from profile" : "Display on profile"}
              </button>
            )}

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
