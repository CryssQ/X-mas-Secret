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
      <strong className="xs-secret-eyebrow">Secret discovered</strong>
      <div className="xs-secret-art">
        <img src={ASSETS.badges.tree_whisperer} alt="Tree Whisperer" />
        {!ready && !reduced && <div className="xs-secret-effect" aria-hidden="true"><Suspense fallback={null}><Player path="/assets/effects/achievement.json" onFinish={() => setReady(true)} /></Suspense></div>}
      </div>
      <h2 id="xs-secret-title">Tree Whisperer</h2>
      <p className="xs-secret-subtitle">Secret badge unlocked</p>
      <span className="xs-secret-reward">+25 Xmas Score <small>To claim</small></span>
      <button ref={button} type="button" className="xs-secret-continue" disabled={!ready} aria-hidden={!ready}
        onClick={event => {event.stopPropagation(); if (ready) onClose();}}>Tap anywhere to continue</button>
    </div>
  </dialog>;
}
