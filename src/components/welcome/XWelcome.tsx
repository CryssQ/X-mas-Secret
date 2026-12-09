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
      <div className="x-welcome-art" aria-hidden="true"><img src="/assets/illustrations/welcome-preseason.webp" alt="" /></div>
      <section className="x-welcome-copy">
        <p className="x-welcome-kicker">THE FIRST CHAPTER</p>
        <h1 id={titleId}><span>Welcome to</span><em>Pre-season 2026</em></h1>
        <p className="x-welcome-tagline">Every Christmas has a secret.</p>
      </section>
      <div className="x-welcome-actions">
        <p className="x-welcome-note"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3z"/><path d="m9 12 2 2 4-4"/></svg><span>Joining shares your first name, avatar, badge, score and referrals. Change in Profile.</span></p>
        <XButton fullWidth size="large" variant="secondary" loading={busy} onClick={onJoin}>Join the ranking</XButton>
        <button type="button" className="x-welcome-private" disabled={busy} onClick={onPrivate}>Continue privately</button>
        {error && <p role="alert" className="x-welcome-error">{error}</p>}
      </div>
    </div>}
  </dialog>;
}
