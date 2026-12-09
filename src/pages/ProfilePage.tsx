
import { Button } from "@telegram-apps/telegram-ui";
import {
  XCard,
  XSection,
  XAvatar,
  XBadge,
} from "../components/ui";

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
  const unlockedCount = achievements.filter(
    (achievement) => achievement.unlocked
  ).length;

  return (
    <section className="page">
      <PageHeading eyebrow="YOUR IDENTITY" title="Profile" />

      <XSection gap="large" className="profile-section">
        <XCard className="panel profile-card">
          <div className="profile-top">
            {user.photoUrl ? (
              <XAvatar
                src={user.photoUrl}
                alt="Telegram profile"
                size="xlarge"
                className="avatar"
              />
            ) : (
              <div className="avatar">XS</div>
            )}

            <div className="profile-info">
              <div className="name-line">
                <h2>{displayName}</h2>

                {selectedBadge && (
                  <XBadge variant="gold" size="small">
                    {selectedBadge.icon}
                  </XBadge>
                )}
              </div>

              <span className="username">
                {user.username ? `@${user.username}` : "Telegram user"}
              </span>

              <XBadge variant="gold" size="small">
                PRE-SEASON 2026
              </XBadge>
            </div>
          </div>

          <div className="profile-id">
            <span>SECRET ID</span>
            <strong>{user.secretId}</strong>
          </div>

          <div className="profile-score">
            <span className="eyebrow">YOUR XMAS SCORE</span>
            <strong>{user.score}</strong>
            <span className="score-caption">
              Your seasonal reputation
            </span>
          </div>

          <div className="profile-stats">
            <StatCard
              label="REFERRALS"
              value={user.referrals.toString()}
            />
            <StatCard
              label="BADGES"
              value={unlockedCount.toString()}
            />
            <StatCard label="GLOBAL RANK" value="—" />
          </div>
        </XCard>
      </XSection>

      <XSection gap="medium" className="profile-section">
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

        <XCard className="panel progress-panel">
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
        </XCard>
      </XSection>

      <XSection
        gap="medium"
        className="profile-section"
        title="Achievements"
        description={`${unlockedCount} of ${achievements.length} unlocked`}
      >
        <div className="badge-list">
          {achievements.map((achievement) => (
            <XCard
              key={achievement.code}
              className={`panel badge-card ${
                !achievement.unlocked ? "locked" : ""
              }`}
            >
              <div className="badge-icon">
                {achievement.unlocked ? achievement.icon : "🔒"}
              </div>

              <div className="badge-info">
                <h3>{achievement.name}</h3>
                <p>{achievement.description}</p>
              </div>

              <XBadge
                variant={achievement.unlocked ? "success" : "locked"}
                size="small"
              >
                {achievement.unlocked ? "UNLOCKED" : "LOCKED"}
              </XBadge>
            </XCard>
          ))}
        </div>
      </XSection>

      <XSection gap="medium" className="profile-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">INVITE YOUR FRIENDS</span>
            <h2>Your invitation</h2>
          </div>
        </div>

        <XCard className="panel referral-panel">
          <p>
            Every invitation brings you closer to your next achievement.
          </p>

          <div className="referral-link">{referralLink}</div>

          <Button
            className="primary-button"
            size="l"
            mode="filled"
            stretched
            onClick={onCopyReferral}
          >
            Copy invitation link ↗
          </Button>
        </XCard>
      </XSection>

      <XSection gap="medium" className="profile-section">
        <XCard className="panel privacy-panel">
          <div>
            <h3>Profile visibility</h3>
            <p>
              {user.isPublic
                ? "Your profile is public."
                : "Your profile is hidden from the ranking."}
            </p>
          </div>

          <XBadge variant="default" size="small">
            SETTINGS SOON
          </XBadge>
        </XCard>
      </XSection>
    </section>
  );
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="panel stat-card">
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
