import { useAnimatedScore } from "../hooks/useAnimatedScore";
import XQuests, {type QuestDestination} from "../components/quests/XQuests";
import { questEvent } from "../lib/questEvents";
import { XEffect } from '../components/motion';
import { haptic } from '../hooks/useHaptic';
import { memo, useEffect, useState } from "react";
import { XIcon } from "../components/icons";
import { XAsset } from "../components/assets";
import { ASSETS } from "../config/assets";
import XDailyGift from "../components/daily-gift/XDailyGift";
import XActionDock from "../components/ui/XActionDock";
import XSheet from "../components/ui/XSheet";
import "./HomePage.css";
import "../components/gift-animation/XGiftAnimation.css";

import XTgs from "../components/gift-animation/XTgs";

type HomePageProps = {
  questDestination: QuestDestination|null;
  onQuestConsumed:()=>void;
  onQuestNavigate:(target:QuestDestination)=>void;
  onScoreChange: (score: number, rank?: number | null) => void;
  score: number;
  referrals: number;
  achievements: number;
  onOpenProfile: () => void;
  onOpenCollection: () => void;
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
  const [effect,setEffect]=useState(0);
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
          <button type="button" className="xm-tree" aria-label="Play Christmas tree effect" onClick={()=>{haptic();setEffect(n=>n+1);questEvent("tree_tap");}}><XTgs path="/assets/illustrations/christmas-tree.tgs" title="Christmas tree" mode="loop"/><XEffect name="tree-tap" trigger={effect}/></button>
        </div>

        {/* Season description */}

        <div className="home-season-copy">
          <h2>Your Christmas Tree</h2>

          <p>
            {countdown.started
              ? "Christmas Day is here."
              : "Available on December 25"}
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

export default function HomePage({score, referrals, achievements, onOpenProfile, onOpenCollection,onScoreChange,questDestination,onQuestConsumed,onQuestNavigate}: HomePageProps) {
  const animatedScore = useAnimatedScore(score);
  const [sheet, setSheet] = useState<"gift" | "quests" | null>(null);
  const [questHistory,setQuestHistory]=useState(false);
  useEffect(()=>{if(sheet!=="quests")setQuestHistory(false);},[sheet]);
  const [giftVisited, setGiftVisited] = useState(false);
  useEffect(()=>{if(questDestination==='gift'){setGiftVisited(true);setSheet('gift');onQuestConsumed();}else if(questDestination==='tree'){setSheet(null);document.querySelector<HTMLButtonElement>('.xm-tree')?.scrollIntoView({block:'center'});document.querySelector<HTMLButtonElement>('.xm-tree')?.focus({preventScroll:true});onQuestConsumed();}},[questDestination,onQuestConsumed]);
  const [progress, setProgress] = useState<{owned:number; total:number; limited:boolean} | null>(null);
  useEffect(() => {
    if (sheet === "gift") return;
    const controller = new AbortController();
    const headers = {Authorization: `tma ${window.Telegram?.WebApp?.initData ?? ""}`};
    async function load() {
      try {
        const get = async (action: string) => {
          const res = await fetch(`/api/ornaments?action=${action}`, {headers, cache:"no-store", signal:controller.signal});
          if (!res.ok) throw new Error("Collection unavailable");
          return res.json();
        };
        const [inventory, catalog] = await Promise.all([get("inventory"), get("catalog")]);
        if (!Array.isArray(inventory.items) || !Array.isArray(catalog.items)) throw new Error("Invalid collection");
        const codes = new Set<string>(inventory.items.map((item: {code:string}) => item.code));
        const genesis = catalog.items.filter((item: {season:number; collection:string}) => item.season === 2026 && item.collection === "Genesis Collection") as {code:string}[];
        if (!controller.signal.aborted) setProgress({owned:genesis.filter(item=>codes.has(item.code)).length,total:genesis.length,limited:inventory.items.length>=100});
      } catch { if (!controller.signal.aborted) setProgress(null); }
    }
    void load();
    return () => controller.abort();
  }, [sheet]);
  return <section className="home-page">
    <div className="home-hero">
      <header className="home-heading"><XAsset src={ASSETS.brand.symbol} size={28} alt=""/><h1>Xmas Secret</h1></header>
      <XActionDock actions={[
        {id:"gift",label:"Daily Secret",icon:<XIcon name="gift" size={24} strokeWidth={1.5}/>,onClick:()=>{setGiftVisited(true);setSheet("gift");}},
        {id:"quests",label:"Quests",icon:<XIcon name="quests" size={24} strokeWidth={1.5}/>,onClick:()=>setSheet("quests")}
      ]}/>
      <SeasonCard/>
    </div>
    <button type="button" className="home-collection" onClick={onOpenCollection}>
      <img src="/assets/ornaments/genesis/xmas-stocking.webp" alt="" loading="lazy"/>
      <span className="home-collection-copy"><strong>Genesis Collection</strong><small>{progress && progress.total ? `${progress.owned} of ${progress.total} types collected${progress.limited ? " (loaded items)" : ""}` : "Explore your ornaments"}</small>{progress && progress.total>0 && <span className="home-progress" role="progressbar" aria-label="Collection progress" aria-valuenow={progress.owned} aria-valuemax={progress.total} aria-valuemin={0}><span style={{width:`${100*progress.owned/progress.total}%`}}/></span>}</span><XIcon name="chevron" size={16}/>
    </button>
    <button type="button" className="home-activity" onClick={onOpenProfile} aria-label="Open profile and activity">{[{label:"Xmas Score",value:animatedScore},{label:"Referrals",value:referrals},{label:"Achievements",value:achievements}].map(item=><span key={item.label}><strong>{item.value.toLocaleString("en-US")}</strong><small>{item.label}</small></span>)}</button>
    <XSheet open={sheet === "gift"} onClose={()=>setSheet(null)} title="Daily Secret"><div className="home-gift-sheet">{giftVisited && <XDailyGift active={sheet === "gift"}/>}</div></XSheet>
    <XSheet open={sheet === "quests"} onClose={()=>setSheet(null)} title="Quests" headerAction={<button type="button" className="xq-history-button" aria-label="Reward history" aria-pressed={questHistory} onClick={()=>setQuestHistory(v=>!v)}><XIcon name="history" size={22}/></button>}>{sheet === "quests" && <XQuests onNavigate={target=>{setSheet(null);onQuestNavigate(target);}} onScoreChange={onScoreChange} historyOpen={questHistory} onHistoryChange={setQuestHistory}/>}</XSheet>
  </section>;
}
