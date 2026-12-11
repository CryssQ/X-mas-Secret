import { memo, useEffect, useState, lazy, Suspense } from "react";
import { XIcon } from "../components/icons";
import { XAsset } from "../components/assets";
import { ASSETS } from "../config/assets";
import XDailyGift from "../components/daily-gift/XDailyGift";
import XActionDock from "../components/ui/XActionDock";
import XSheet from "../components/ui/XSheet";
import "./HomePage.css";
import "../components/gift-animation/XGiftAnimation.css";

const TreePlayer = lazy(() => import("../components/gift-animation/XGiftPlayer"));

function TreeArt() {
  const [reduced, setReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);
  if (import.meta.env.DEV && !failed) return <div className="home-tree-art xga"><img src="/asset-review/telegram/static/tree.webp" alt="" onError={() => setFailed(true)}/>{!reduced && <Suspense fallback={null}><TreePlayer path="/asset-review/telegram/emoji/tree.json"/></Suspense>}</div>;
  return <svg viewBox="0 0 100 100" className="home-tree-art" aria-hidden="true"><path d="M50 12 28 43H38L19 67H31L10 88H90L69 67H81L62 43H72Z" fill="#294337" stroke="#64816c"/><path d="M50 2 53 8 60 9 55 14 56 21 50 18 44 21 45 14 40 9 47 8Z" fill="#d4b87a"/><path d="M46 88h8v9h-8z" fill="#68543c"/></svg>;
}

type HomePageProps = {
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
          <h2>Christmas is coming.</h2>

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

export default function HomePage({score, referrals, achievements, onOpenProfile, onOpenCollection}: HomePageProps) {
  const [sheet, setSheet] = useState<"gift" | "quests" | null>(null);
  const [giftVisited, setGiftVisited] = useState(false);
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
        {id:"gift",label:"Daily Secret",icon:<XIcon name="gift" size={22}/>,onClick:()=>{setGiftVisited(true);setSheet("gift");}},
        {id:"quests",label:"Quests",icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4V2h6v2M8 10l1 1 2-2M13 10h3M8 15l1 1 2-2M13 15h3"/></svg>,onClick:()=>setSheet("quests")}
      ]}/>
      <SeasonCard/>
    </div>
    <section className="home-tree">
      <TreeArt/>
      <div><span className="home-tree-tag">Coming at release</span><h2>Your Christmas Tree</h2><p>Collect ornaments now. Decorate when the feature launches.</p></div>
    </section>
    <button type="button" className="home-collection" onClick={onOpenCollection}>
      <img src="/assets/ornaments/genesis/xmas-stocking.webp" alt="" loading="lazy"/>
      <span className="home-collection-copy"><strong>Genesis Collection</strong><small>{progress && progress.total ? `${progress.owned} of ${progress.total} types collected${progress.limited ? " (loaded items)" : ""}` : "Explore your ornaments"}</small>{progress && progress.total>0 && <span className="home-progress" role="progressbar" aria-label="Collection progress" aria-valuenow={progress.owned} aria-valuemax={progress.total} aria-valuemin={0}><span style={{width:`${100*progress.owned/progress.total}%`}}/></span>}</span><XIcon name="chevron" size={16}/>
    </button>
    <button type="button" className="home-activity" onClick={onOpenProfile} aria-label="Open profile and activity">{[{label:"Xmas Score",value:score},{label:"Referrals",value:referrals},{label:"Achievements",value:achievements}].map(item=><span key={item.label}><strong>{item.value.toLocaleString("en-US")}</strong><small>{item.label}</small></span>)}</button>
    <XSheet open={sheet === "gift"} onClose={()=>setSheet(null)} title="Daily Secret"><div className="home-gift-sheet">{giftVisited && <XDailyGift active={sheet === "gift"}/>}</div></XSheet>
    <XSheet open={sheet === "quests"} onClose={()=>setSheet(null)} title="Quests"><div className="home-quests"><XIcon name="star" size={40}/><h2>Quests are coming</h2><p>Seasonal activities will appear here when the quest system is ready.</p></div></XSheet>
  </section>;
}
