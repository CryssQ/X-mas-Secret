import { useCallback, useEffect, useRef, useState } from 'react';
import Lottie from 'lottie-react';
import './XDailyGift.css';

type Ornament = { id: string; title: string; rarity: string; serialNumber: number | string; imagePath: string };
type Inventory = { items: Ornament[]; nextClaimAt: string | null; claimCount: number; serverTime: string };
function headers() {
  return { Authorization: `tma ${window.Telegram?.WebApp?.initData ?? ''}`, 'Content-Type': 'application/json' };
}
export default function XDailyGift() {
  const [data, setData] = useState<Inventory | null>(null);
  const [animation, setAnimation] = useState<object | null>(null);
  const [reward, setReward] = useState<Ornament | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now());
  const offset = useRef(0);
  const locked = useRef(false);
  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/ornaments?action=inventory', { headers: headers(), cache: 'no-store' });
      if (!res.ok) throw Error();
      const value: Inventory = await res.json();
      offset.current = Date.parse(value.serverTime) - Date.now();
      setNow(Date.now() + offset.current); setData(value); setError('');
    } catch { setError('Could not load your gift. Please try again.'); }
  }, []);
  useEffect(() => { void refresh(); const timer = window.setInterval(() => setNow(Date.now() + offset.current), 1000); return () => clearInterval(timer); }, [refresh]);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/assets/gifts/daily-secret.json', {signal: controller.signal}).then(r => { if (!r.ok) throw Error(); return r.json(); }).then(setAnimation).catch(() => {});
    return () => controller.abort();
  }, []);
  const seconds = Math.max(0, Math.ceil(((data?.nextClaimAt ? Date.parse(data.nextClaimAt) : 0) - now) / 1000));
  const timer = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
  async function claim() {
    if (locked.current || !data || seconds > 0) return;
    locked.current = true; setBusy(true); setError('');
    try {
      const res = await fetch('/api/ornaments', { method: 'POST', headers: headers(), body: JSON.stringify({ action: 'claim_daily' }) });
      const result = await res.json();
      if (!res.ok || !result.item) throw Error();
      setData(old => old ? {...old, nextClaimAt: result.nextClaimAt, claimCount: old.claimCount + 1} : old);
      setReward(result.item);
      await refresh();
    } catch { await refresh(); setError('Could not confirm the gift. Check your gift status and try again.'); }
    finally { locked.current = false; setBusy(false); }
  }
  return <section className="xdg" aria-label="Daily Secret">
    <header className="xdg-header"><span>DAILY SECRET</span><span>{data ? seconds ? 'Next gift' : 'Available' : 'Loading'}</span></header>
    <div className="xdg-art">
      {reward ? <img src={reward.imagePath} alt={reward.title} onError={e => {e.currentTarget.onerror = null; e.currentTarget.src = '/assets/brand/symbol.svg';}} /> : animation && !seconds ? <Lottie animationData={animation} loop={false} autoplay /> : <img src="/assets/gifts/daily-secret.webp" alt="Christmas gift" />}
    </div>
    <h2>{reward ? reward.title : 'A little Christmas magic.'}</h2>
    <p>{reward ? `${reward.rarity} · #${reward.serialNumber}` : 'A free ornament every 24 hours.'}</p>
    {reward && <button className="xdg-button" onClick={() => setReward(null)}>Done</button>}
    {!reward && <button className="xdg-button" disabled={busy || !data || seconds > 0} onClick={claim}>{busy ? 'Opening…' : !data ? 'Loading…' : seconds ? timer : 'Open gift'}</button>}
    {error && <div role="status" className="xdg-error">{error} <button onClick={() => void refresh()} disabled={busy}>Refresh</button></div>}
    <footer>Gifts opened <strong>{data?.claimCount ?? '—'}</strong></footer>
  </section>;
}
