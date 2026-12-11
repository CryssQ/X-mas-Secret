import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ASSETS } from "../config/assets";
const Player = lazy(() => import("./gift-animation/XGiftPlayer"));

export default function SecretQuestReveal({onClose}: {onClose: () => void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    el.showModal();
    document.body.style.overflow = "hidden";
    const fallback = window.setTimeout(() => setReady(true), reduced ? 350 : 12000);
    return () => {
      window.clearTimeout(fallback);
      el.close();
      document.body.style.overflow = overflow;
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [reduced]);
  useEffect(() => { if (ready) button.current?.focus({preventScroll:true}); }, [ready]);
  return <dialog ref={dialog} className="xs-secret-reveal" aria-labelledby="xs-secret-title"
    onCancel={event => {event.preventDefault(); if (ready) onClose();}}
    onClick={() => {if (ready) onClose();}}>
    <div className="xs-secret-unlock">
      <div className="xs-secret-art">
        <img src={ASSETS.badges.tree_whisperer} alt="Tree Whisperer" />
        {!ready && !reduced && <div className="xs-secret-effect" aria-hidden="true"><Suspense fallback={null}><Player path="/assets/effects/achievement.json" onFinish={() => setReady(true)} /></Suspense></div>}
      </div>
      <strong className="xs-secret-eyebrow">Secret quest completed</strong>
      <h2 id="xs-secret-title">Tree Whisperer</h2>
      <p>The tree listens to those who believe.</p>
      <strong>Secret badge unlocked</strong>
      <p>+25 Xmas Score available to claim when Quests opens.</p>
      <button ref={button} type="button" className="xs-secret-continue" disabled={!ready}
        onClick={event => {event.stopPropagation(); if (ready) onClose();}}>{ready ? "Tap anywhere to continue" : "Unlocking…"}</button>
    </div>
  </dialog>;
}
