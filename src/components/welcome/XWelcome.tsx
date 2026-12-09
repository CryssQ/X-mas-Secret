import { useEffect, useRef, useId } from 'react';
import { XButton } from '../ui';
import './XWelcome.css';

type Props = { open: boolean; busy: boolean; error: string; onJoin: () => void; onPrivate: () => void };
export default function XWelcome({open,busy,error,onJoin,onPrivate}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => { dialog.close(); document.body.style.overflow = overflow; if (previous instanceof HTMLElement) previous.focus(); };
  }, [open]);
  return <dialog ref={ref} className="x-welcome" aria-labelledby={titleId} onCancel={e => { e.preventDefault(); if (!busy) onPrivate(); }}>
    {open && <div className="x-welcome-layout">
      <div className="x-welcome-art" aria-hidden="true"><img src="/assets/illustrations/welcome-preseason.webp" alt="" /><span>XMAS SECRET</span></div>
      <section className="x-welcome-copy">
        <p className="x-welcome-kicker">THE FIRST CHAPTER</p>
        <h1 id={titleId}>Welcome to <em>Pre-season 2026</em></h1>
        <p className="x-welcome-tagline">Every Christmas has a secret.</p>
      </section>
      <div className="x-welcome-actions">
        <p className="x-welcome-note">Joining the ranking shares your first name, avatar, active badge, score and referral count. Change anytime in Profile.</p>
        {error && <p role="alert" className="x-welcome-error">{error}</p>}
        <XButton fullWidth size="large" variant="secondary" disabled={busy} onClick={onPrivate}>Continue privately</XButton>
        <XButton fullWidth size="large" variant="secondary" loading={busy} onClick={onJoin}>Join the ranking</XButton>
      </div>
    </div>}
  </dialog>;
}
