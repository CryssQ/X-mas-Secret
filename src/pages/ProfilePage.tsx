import XRedeemCode from "../components/ui/XRedeemCode";
import { useAnimatedScore } from "../hooks/useAnimatedScore";
import XQuests, {type QuestDestination} from "../components/quests/XQuests";

import { useEffect, useState } from "react";
import {
  XIcon,
  type XIconName,
} from "../components/icons";

import { XAsset, XAchievement } from "../components/assets";
import { ASSETS } from "../config/assets";

import type { User, Achievement, SelectedBadge, ReferralMilestone, ProfilePatch } from "../types";
import XSheet from "../components/ui/XSheet";
import { XLoading } from "../components/motion";
import { haptic } from "../hooks/useHaptic";
import XSwitch from "../components/ui/XSwitch";
import "./ProfilePage.css";
import XPassport from "../components/passport/XPassport";

type ProfilePageProps = {
  questDestination: QuestDestination|null;
  onQuestConsumed:()=>void;
  onQuestNavigate:(target:QuestDestination)=>void;
  onScoreChange: (score: number, rank?: number | null) => void;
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
  globalRank, settingsBusy, settingsError, onSaveSettings, onScoreChange,questDestination,onQuestConsumed,onQuestNavigate,
}: ProfilePageProps) {
  const animatedScore = useAnimatedScore(user.score);
  const [activeAchievement, setActiveAchievement] =
    useState<Achievement | null>(null);

  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user.photoUrl]);

  const [sheet, setSheet] = useState<"achievements" | "invite" | "privacy" | "quests" | "account" | null>(null);
  const [questHistory,setQuestHistory]=useState(false);
  const [passportRequest,setPassportRequest]=useState(0);
  useEffect(()=>{if(questDestination==='passport'){setSheet(null);setPassportRequest(n=>n+1);onQuestConsumed();}else if(questDestination==='badges'){setActiveAchievement(null);setSheet('achievements');onQuestConsumed();}},[questDestination,onQuestConsumed]);
  useEffect(()=>{if(sheet!=="quests")setQuestHistory(false);},[sheet]);
  function openSheet(next: typeof sheet) { haptic("tap"); setActiveAchievement(null); setSheet(next); }
  function showAchievement(achievement: Achievement) { haptic("tap"); setActiveAchievement(achievement); setSheet("achievements"); }
  function closeSheet() { setSheet(null); setActiveAchievement(null); }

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
        <h1>Profile</h1><button type="button" className="xp-info-button" aria-label="Account information" onClick={() => openSheet("account")}><XIcon name="identity" size={22}/></button>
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
                showAchievement(selectedAchievement)
              }
            >
              <XAchievement code={selectedAchievement.code} size={24} />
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

      <section className="xp-stats" aria-label="Profile statistics">
        <div><strong>{animatedScore}</strong><span>Xmas Score</span></div>
        <div><strong>{user.referrals}</strong><span>Referrals</span></div>
        <div><strong>{user.isPublic && globalRank !== null ? `#${globalRank}` : "—"}</strong><span>Global Rank</span></div>
      </section>
      <XPassport openRequest={passportRequest} user={user} globalRank={globalRank} />
      <div className="xp-group xp-menu">
        <button className="xp-row" onClick={() => openSheet("achievements")}><span className="xp-row-icon"><XIcon name="trophy" size={22} strokeWidth={1.5}/></span><span className="xp-row-label">Achievements</span><span className="xp-row-value">{unlockedCount} unlocked</span><XIcon name="chevron" size={16}/></button>
        <button className="xp-row" onClick={() => openSheet("invite")}><span className="xp-row-icon"><XIcon name="users" size={22} strokeWidth={1.5}/></span><span className="xp-row-label">Invite friends</span><XIcon name="chevron" size={16}/></button>
        <button className="xp-row" onClick={() => openSheet("quests")}><span className="xp-row-icon"><XIcon name="quests" size={22} strokeWidth={1.5}/></span><span className="xp-row-label">Quests</span><XIcon name="chevron" size={16}/></button>
        <button className="xp-row" onClick={() => openSheet("privacy")}><span className="xp-row-icon"><XIcon name="shield" size={22} strokeWidth={1.5}/></span><span className="xp-row-label">Privacy</span><span className="xp-row-value">{user.isPublic ? "Public" : "Private"}</span><XIcon name="chevron" size={16}/></button>
      </div>
      <XSheet open={sheet === "account"} onClose={closeSheet} title="Account information">{sheet === "account" && <div className="xp-sheet-stack"><div className="xp-group"><ProfileRow icon="identity" label="Secret ID" value={user.secretId}/></div><XRedeemCode/></div>}</XSheet>
      <XSheet open={sheet === "quests"} onClose={closeSheet} title="Quests" headerAction={<button type="button" className="xq-history-button" aria-label="Reward history" aria-pressed={questHistory} onClick={()=>setQuestHistory(v=>!v)}><XIcon name="history" size={22}/></button>}>{sheet === "quests" && <XQuests onNavigate={target=>{setSheet(null);onQuestNavigate(target);}} onScoreChange={onScoreChange} historyOpen={questHistory} onHistoryChange={setQuestHistory}/>}</XSheet>
      <XSheet open={sheet === "achievements"} onClose={closeSheet} title={activeAchievement?.name ?? "Achievements"}>
      {sheet === "achievements" && !activeAchievement && <div className="xp-sheet-stack">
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
              onClick={() => showAchievement(achievement)}
            />
          ))}
        </div>
      </section>

      </div>}
      {sheet === "achievements" && activeAchievement && <div className="xp-detail">
        <XAchievement code={activeAchievement.code} unlocked={activeAchievement.unlocked} size={104} showRarity/>
        <span className={`xp-sheet-status ${activeAchievement.unlocked ? "xp-sheet-status--unlocked" : ""}`}>
          {activeAchievement.unlocked ? <XIcon name="check" size={16}/> : <XIcon name="lock" size={22} strokeWidth={1.5}/>} {activeAchievement.unlocked ? "Unlocked" : "Locked"}
        </span>
        <p>{activeAchievement.description}</p>
        {settingsError && <p role="alert" className="xp-settings-error">{settingsError}</p>}
        {activeAchievement.unlocked && <button type="button" className="xp-primary-button" disabled={settingsBusy} onClick={() => {haptic("tap"); void onSaveSettings({selectedBadge: user.selectedBadge === activeAchievement.code ? null : activeAchievement.code});}}>{settingsBusy ? "Please wait…" : user.selectedBadge === activeAchievement.code ? "Remove from profile" : "Display on profile"}</button>}
        {settingsBusy && <XLoading label="Saving settings…"/>}
        <button type="button" className="xp-secondary-button" onClick={() => {haptic("selection");setActiveAchievement(null);}}>All achievements</button>
      </div>}
      </XSheet>
      <XSheet open={sheet === "invite"} onClose={closeSheet} title="Invite friends">{sheet === "invite" && <div className="xp-referral-card"><p>Share your personal invitation with friends.</p><div className="xp-referral-link" title={referralLink}>{referralLink}</div><button type="button" className="xp-primary-button" onClick={() => {haptic("tap");onCopyReferral();}}><XIcon name="copy" size={18}/>Copy invitation</button></div>}</XSheet>
      <XSheet open={sheet === "privacy"} onClose={closeSheet} title="Privacy">{sheet === "privacy" && <div className="xp-sheet-stack"><div className="xp-group"><div className="xp-row"><div className="xp-row-icon"><XIcon name="shield" size={18}/></div><div className="xp-privacy-info"><span>Profile visibility</span><small>{user.isPublic ? "Public profile" : "Hidden from ranking"}</small></div><XSwitch checked={user.isPublic} disabled={settingsBusy} aria-label="Public profile" onChange={isPublic => {haptic("selection");void onSaveSettings({isPublic});}}/></div></div><p className="xp-settings-note">Public profiles display your first name, avatar, active achievement, score and referral count in rankings. Only enable this if you want others to see them.</p>{settingsBusy && <XLoading label="Saving settings…"/>}{settingsError && <p role="alert" className="xp-settings-error">{settingsError}</p>}</div>}</XSheet>
    </section>
  );
}
