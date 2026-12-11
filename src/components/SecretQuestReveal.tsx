import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ASSETS } from "../config/assets";
import type { SecretDiscovery } from "../lib/questEvents";
const Player = lazy(() => import("./gift-animation/XGiftPlayer"));

export default function SecretQuestReveal({discovery,onClose}: {discovery: SecretDiscovery; onClose: () => void}) {
  const isTree = discovery.code === "tree_whisperer";
  const effect = isTree ? "achievement" : "sparkles";
  const closed = useRef(false);
  function finish() { if (!closed.current) { closed.current = true; onClose(); } }
  const dialog = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    if (!el.open) el.showModal();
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
  return createPortal(<dialog ref={dialog} className="xs-secret-reveal" aria-labelledby="xs-secret-title"
    onCancel={event => {event.preventDefault(); if (ready) finish();}}
    onClick={() => {if (ready) finish();}}>
    <div className="xs-secret-unlock">
      <strong className="xs-secret-eyebrow">Secret discovered</strong>
      <div className="xs-secret-art">
        {(isTree || discovery.code === "hidden_star" || discovery.code === "secret_code") ? <img src={isTree ? ASSETS.badges.tree_whisperer : discovery.code === "secret_code" ? ASSETS.badges.codebreaker : ASSETS.badges.hidden_star} alt={discovery.title} /> : <svg className="xs-secret-symbol" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 5 95 50 50 95 5 50Z" fill="#20372b" stroke="#d4b87a" strokeWidth="2"/><path d="M50 20 57 40 80 50 57 60 50 80 43 60 20 50 43 40Z" fill="#ead7a9"/></svg>}
        {!ready && !reduced && <div className="xs-secret-effect" aria-hidden="true"><Suspense fallback={null}><Player path={`/assets/effects/${effect}.json`} onFinish={() => setReady(true)} /></Suspense></div>}
      </div>
      <h2 id="xs-secret-title">{discovery.title}</h2>
      <p className="xs-secret-subtitle">{discovery.badge ? "Secret badge unlocked" : "Secret quest unlocked"}</p>
      {discovery.score > 0 && <span className="xs-secret-reward">+{discovery.score} Xmas Score <small>To claim</small></span>}
      <button ref={button} type="button" className="xs-secret-continue" disabled={!ready} aria-hidden={!ready}
        onClick={event => {event.stopPropagation(); if (ready) finish();}}>Tap anywhere to continue</button>
    </div>
  </dialog>, document.body);
}
