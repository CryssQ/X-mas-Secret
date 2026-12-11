import { XLoading } from './components/motion';
import { haptic } from './hooks/useHaptic';

import { useEffect, useRef, useState } from "react";
import { Button } from "@telegram-apps/telegram-ui";

import ProfilePage from "./pages/ProfilePage";
import HomePage from "./pages/HomePage";
import InventoryPage from "./pages/InventoryPage";
import RankingPage from "./pages/RankingPage";

import XNavigation, {
  type NavigationTab,
} from "./components/navigation/XNavigation";

import XWelcome from "./components/welcome/XWelcome";
import { XAsset } from "./components/assets";

import { ASSETS } from "./config/assets";
import { ACHIEVEMENTS } from "./config/achievements";

import SecretQuestReveal from "./components/SecretQuestReveal";
import { QUEST_REVEAL_EVENT, type SecretDiscovery } from "./lib/questEvents";
import "./styles/secret-badge.css";
import type { User, ReferralMilestone, ProfileSettings, ProfilePatch } from "./types";

type Tab = NavigationTab;

// Centralized achievement catalog

const badgeCatalog = Object.entries(
  ACHIEVEMENTS
).map(([code, achievement]) => ({
  code,
  ...achievement,

  // Temporary compatibility with ProfilePage
  icon: achievement.image,
  secret: "secret" in achievement && achievement.secret === true,
}));

// Referral milestones

const REFERRAL_MILESTONES: ReferralMilestone[] = [
  {
    title: ACHIEVEMENTS.first_friend.name,
    target: 1,
  },
  {
    title: ACHIEVEMENTS.snow_recruiter.name,
    target: 10,
  },
  {
    title: ACHIEVEMENTS.christmas_ambassador.name,
    target: 100,
  },
  {
    title: ACHIEVEMENTS.christmas_legend.name,
    target: 1000,
  },
];

function App() {
  const [questDestination,setQuestDestination]=useState<import("./components/quests/XQuests").QuestDestination|null>(null);
  function navigateQuest(target:import("./components/quests/XQuests").QuestDestination){setQuestDestination(target);setTab(target==="passport"||target==="badges"?"profile":"home");}
  const [tab, setTab] = useState<Tab>("home");

  const [user, setUser] =
    useState<User | null>(null);

  const seenSecrets = useRef(new Set<string>());
  const [secretQueue, setSecretQueue] = useState<SecretDiscovery[]>([]);
  const activeSecret = secretQueue[0];
  function revealKey(account: string, discovery: SecretDiscovery) {
    return `xs:secret-reveal:v2:${account}:${discovery.code}:${discovery.periodKey}:${discovery.completedAt ?? 'legacy'}`;
  }
  function closeSecret() {
    if (!activeSecret || !user) return;
    try { localStorage.setItem(revealKey(user.secretId, activeSecret), '1'); } catch { /* Session dedup remains available */ }
    setSecretQueue(previous => previous.slice(1));
  }
  useEffect(() => {
    if (!user?.secretId) return;
    const account = user.secretId;
    function receiveSecret(event: Event) {
      const discovery = (event as CustomEvent<SecretDiscovery>).detail;
      if (!discovery?.code || !discovery.periodKey || !discovery.title) return;
      const key = revealKey(account, discovery);
      if (seenSecrets.current.has(key)) return;
      seenSecrets.current.add(key);
      const badge = discovery.badge;
      if (badge) setUser(previous => previous && !previous.badges.some(b => b.code === badge.code)
        ? {...previous, badges: [...previous.badges, badge]} : previous);
      try { if (localStorage.getItem(key)) return; } catch { /* Session dedup remains available */ }
      setSecretQueue(previous => [...previous, discovery]);
    }
    window.addEventListener(QUEST_REVEAL_EVENT, receiveSecret);
    return () => window.removeEventListener(QUEST_REVEAL_EVENT, receiveSecret);
  }, [user?.secretId]);
  useEffect(() => { if (activeSecret) haptic('success'); }, [activeSecret]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [globalRank, setGlobalRank] = useState<number | null>(null);
  const [settingsBusy, setSettingsBusy] = useState(false);
  const [settingsError, setSettingsError] = useState("");
  const [settingsReady, setSettingsReady] = useState(false);

  async function requestSettings(patch?: ProfilePatch, signal?: AbortSignal) {
    const initData = window.Telegram?.WebApp?.initData;
    if (!initData) throw new Error("Open Xmas Secret through Telegram.");
    const response = await fetch("/api/profile", {
      method: patch ? "PATCH" : "GET",
      headers: { Authorization: `tma ${initData}`, "Content-Type": "application/json" },
      body: patch ? JSON.stringify(patch) : undefined,
      signal,
    });
    const data = await response.json();
    if (!response.ok || !data.success) throw new Error(data.error || "Profile request failed.");
    return data.settings as ProfileSettings;
  }

  function applySettings(settings: ProfileSettings) {
    setUser(previous => previous ? { ...previous, selectedBadge: settings.selectedBadge, isPublic: settings.isPublic } : previous);
    setGlobalRank(settings.globalRank);
  }

  const [rankingPrompt, setRankingPrompt] = useState(false);
  const [joiningRanking, setJoiningRanking] = useState(false);
  const [joinError, setJoinError] = useState("");
  const promptKey = user ? `xs:ranking-choice:v1:${user.secretId}` : null;
  const publicProfile = user?.isPublic;
  useEffect(() => {
    if (!promptKey || publicProfile !== false) return;
    try { if (localStorage.getItem(promptKey)) return; } catch { /* Storage unavailable */ }
    setRankingPrompt(true);
  }, [promptKey, publicProfile]);
  function dismissRankingPrompt() {
    if (joiningRanking) return;
    try { if (promptKey) localStorage.setItem(promptKey, "seen"); } catch { /* Storage unavailable */ }
    setRankingPrompt(false);
  }
  async function joinRanking() {
    if (joiningRanking) return;
    setJoiningRanking(true);
    setJoinError("");
    try {
      applySettings(await requestSettings({ isPublic: true }));
      try { if (promptKey) localStorage.setItem(promptKey, "seen"); } catch { /* Storage unavailable */ }
      setRankingPrompt(false);
      setTab("ranking");
    } catch (err) { setJoinError(err instanceof Error ? err.message : "Could not join ranking."); }
    finally { setJoiningRanking(false); }
  }

  const authenticated = Boolean(user);
  useEffect(() => {
    if (!authenticated || tab !== "profile") return;
    const controller = new AbortController();
    setSettingsReady(false);
    setSettingsError("");
    requestSettings(undefined, controller.signal).then(settings => {
      if (!controller.signal.aborted) { applySettings(settings); setSettingsReady(true); }
    }).catch(err => {
      if (!controller.signal.aborted) setSettingsError(err instanceof Error ? err.message : "Profile request failed.");
    });
    return () => controller.abort();
  }, [authenticated, tab]);

  async function saveSettings(patch: ProfilePatch) {
    if (settingsBusy || !settingsReady) return;
    setSettingsBusy(true);
    setSettingsError("");
    try { applySettings(await requestSettings(patch)); }
    catch (err) { setSettingsError(err instanceof Error ? err.message : "Could not save settings."); }
    finally { setSettingsBusy(false); }
  }

  // Telegram Safe Area

  useEffect(() => {
    const telegram = window.Telegram?.WebApp;

    if (!telegram) return;

    const updateSafeArea = () => {
      const root = document.documentElement;

      const safe = telegram.safeAreaInset;
      const content = telegram.contentSafeAreaInset;

      root.style.setProperty(
        "--app-safe-top",
        `${(safe?.top ?? 0) + (content?.top ?? 0)}px`
      );

      root.style.setProperty(
        "--app-safe-bottom",
        `${(safe?.bottom ?? 0) + (content?.bottom ?? 0)}px`
      );
    };

    updateSafeArea();

    telegram.onEvent?.(
      "safeAreaChanged",
      updateSafeArea
    );

    telegram.onEvent?.(
      "contentSafeAreaChanged",
      updateSafeArea
    );

    telegram.onEvent?.(
      "viewportChanged",
      updateSafeArea
    );

    return () => {
      telegram.offEvent?.(
        "safeAreaChanged",
        updateSafeArea
      );

      telegram.offEvent?.(
        "contentSafeAreaChanged",
        updateSafeArea
      );

      telegram.offEvent?.(
        "viewportChanged",
        updateSafeArea
      );
    };
  }, []);

  // Telegram Authentication

  useEffect(() => {
    let cancelled = false;

    async function authenticate() {
      try {
        const telegram = window.Telegram?.WebApp;

        if (!telegram?.initData) {
          throw new Error(
            "Open Xmas Secret through Telegram to continue."
          );
        }

        telegram.ready();
        telegram.expand();

        const response = await fetch("/api/auth", {
          method: "POST",
          headers: {
            Authorization: `tma ${telegram.initData}`,
          },
        });

        const responseText = await response.text();

        let data;

        try {
          data = JSON.parse(responseText);
        } catch {
          throw new Error(
            `Server returned an invalid response (HTTP ${response.status}). Check Vercel Logs.`
          );
        }

        if (!response.ok || !data.success) {
          throw new Error(
            data.error ||
              "Telegram authentication failed."
          );
        }

        if (!cancelled) {
          setUser(data.user);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    authenticate();

    return () => {
      cancelled = true;
    };
  }, []);

  // Referral System

  const referralLink = user
    ? `https://t.me/xmas_secret_bot?startapp=ref_${user.referralCode}`
    : "";

  const copyReferral = async () => {
    try {
      await navigator.clipboard.writeText(
        referralLink
      );

      alert("Referral link copied!");
    } catch {
      alert("Could not copy the link.");
    }
  };

  // Loading Screen

  if (loading) {
    return (
      <main className="app">
        <div className="content">
          <div className="app-status-screen">
            <XAsset
              src={ASSETS.brand.symbol}
              size={88}
              className="app-status-symbol"
              alt="Xmas Secret"
            />

            <span className="app-status-brand">
              XMAS SECRET
            </span>

            <XLoading label="Connecting…"/>

            <h2>Opening your secret...</h2>

            <p>
              Connecting to your Telegram profile.
            </p>
          </div>
        </div>
      </main>
    );
  }

  // Error Screen

  if (error || !user) {
    return (
      <main className="app">
        <div className="content">
          <div className="app-status-screen">
            <XAsset
              src={ASSETS.brand.symbol}
              size={88}
              alt="Xmas Secret"
            />

            <span className="app-status-brand">
              XMAS SECRET
            </span>

            <h2>
              Unable to open your profile
            </h2>

            <p>
              {error ||
                "User profile not available."}
            </p>

            <Button
              className="primary-button"
              size="l"
              mode="filled"
              stretched
              onClick={() =>
                window.location.reload()
              }
            >
              Try again
            </Button>
          </div>
        </div>
      </main>
    );
  }

  // User Profile

  const displayName =
    [user.firstName, user.lastName]
      .filter(Boolean)
      .join(" ") ||
    user.username ||
    "Christmas Player";

  // Achievements

  const unlockedCodes = new Set(
    user.badges.map((badge) => badge.code)
  );

  const badges = badgeCatalog.filter(badge => !badge.secret || unlockedCodes.has(badge.code)).map((badge) => ({
    ...badge,
    unlocked: unlockedCodes.has(badge.code),
  }));

  const selectedBadge =
    badges.find(
      (badge) =>
        badge.code === user.selectedBadge &&
        badge.unlocked
    );

  const unlockedAchievements = badges.filter(
    (badge) => badge.unlocked
  ).length;

  // Referral Milestones

  const nextMilestone =
    REFERRAL_MILESTONES.find(
      (milestone) =>
        user.referrals < milestone.target
    ) ?? null;

  const progress = nextMilestone
    ? Math.max(
        0,
        Math.min(
          100,
          (user.referrals /
            nextMilestone.target) *
            100
        )
      )
    : 100;

  // Application Layout

  return (
    <main className="app">
      <div className="content">

        {tab === "home" && (
          <HomePage
            questDestination={questDestination} onQuestConsumed={()=>setQuestDestination(null)} onQuestNavigate={navigateQuest}
            onScoreChange={(score, rank) => {setUser(previous => previous ? {...previous, score} : previous); if(rank !== undefined) setGlobalRank(rank);}}
            score={user.score}
            referrals={user.referrals}
            achievements={unlockedAchievements}
            onOpenCollection={() => setTab("collection")}
            onOpenProfile={() =>
              setTab("profile")
            }
          />
        )}

        {tab === "collection" && <InventoryPage onOpenHome={() => setTab("home")} />}

        {tab === "profile" && (
          <ProfilePage
            questDestination={questDestination} onQuestConsumed={()=>setQuestDestination(null)} onQuestNavigate={navigateQuest}
            onScoreChange={(score, rank) => {setUser(previous => previous ? {...previous, score} : previous); if(rank !== undefined) setGlobalRank(rank);}}
            user={user}
            displayName={displayName}
            selectedBadge={selectedBadge}
            nextMilestone={nextMilestone}
            progress={progress}
            referralLink={referralLink}
            achievements={badges}
            onCopyReferral={copyReferral}
            globalRank={globalRank}
            settingsBusy={settingsBusy || !settingsReady}
            settingsError={settingsError}
            onSaveSettings={saveSettings}
          />
        )}

        {tab === "ranking" && (
          <RankingPage
            isPublic={user.isPublic}
          />
        )}

      </div>

      <XWelcome open={rankingPrompt} busy={joiningRanking} error={joinError}
        onJoin={() => void joinRanking()} onPrivate={dismissRankingPrompt} />
      {activeSecret && <SecretQuestReveal key={`${activeSecret.code}:${activeSecret.periodKey}`} discovery={activeSecret} onClose={closeSecret} />}

      <XNavigation
        activeTab={tab}
        onTabChange={(next) => { if (!settingsBusy && next !== tab) { haptic("selection"); setTab(next); } }}
        photoUrl={user.photoUrl}
      />
    </main>
  );
}

export default App;
