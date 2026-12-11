import { XEffect, XLoading } from '../motion';
import { haptic } from '../../hooks/useHaptic';
import { useCallback, useEffect, useRef, useState } from 'react';
import './XDailyGift.css';
import XTgs from '../gift-animation/XTgs';
import XGiftAnimation from '../gift-animation/XGiftAnimation';

type Ornament = {
  id: string;
  title: string;
  rarity: string;
  serialNumber: number | string;
  imagePath: string;
};

type Inventory = {
  items: Ornament[];
  nextClaimAt: string | null;
  claimCount: number;
  serverTime: string;
};

function headers() {
  return {
    Authorization: `tma ${window.Telegram?.WebApp?.initData ?? ''}`,
    'Content-Type': 'application/json',
  };
}

export default function XDailyGift({ active = true }: { active?: boolean }) {
  const [data, setData] = useState<Inventory | null>(null);
  const [reward, setReward] = useState<Ornament | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now());

  const [effect,setEffect]=useState(0);
  useEffect(()=>{if(!active) setEffect(0);},[active]);
  const offset = useRef(0);
  const locked = useRef(false);

  // Завантаження стану інвентарю
  const refresh = useCallback(async () => {
    try {
      const res = await fetch(
        '/api/ornaments?action=inventory',
        {
          headers: headers(),
          cache: 'no-store',
        }
      );

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const value: Inventory = await res.json();

      const serverTime = Date.parse(value.serverTime);

      offset.current = Number.isFinite(serverTime)
        ? serverTime - Date.now()
        : 0;

      setNow(Date.now() + offset.current);
      setData(value);
      setError('');
    } catch (err) {
      console.error('[Daily Secret] Inventory error:', err);

      setError(
        'Could not load your gift. Please try again.'
      );
    }
  }, []);

  // Оновлення таймера
  useEffect(() => {
    void refresh();

    const timer = window.setInterval(() => {
      setNow(Date.now() + offset.current);
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [refresh]);

  // Розрахунок cooldown
  const nextClaimTime = data?.nextClaimAt
    ? Date.parse(data.nextClaimAt)
    : 0;

  const seconds = Number.isFinite(nextClaimTime)
    ? Math.max(
        0,
        Math.ceil((nextClaimTime - now) / 1000)
      )
    : 0;

  const timer = [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');

  // Отримання щоденного подарунка
  async function claim() {
    if (locked.current || !data || seconds > 0) {
      return;
    }

    locked.current = true;
    setBusy(true);
    setError('');

    try {
      const res = await fetch('/api/ornaments', {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({
          action: 'claim_daily',
        }),
      });

      const result = await res.json();

      if (!res.ok || !result.item) {
        throw new Error(
          result.error || `HTTP ${res.status}`
        );
      }

      setData((old) =>
        old
          ? {
              ...old,
              nextClaimAt: result.nextClaimAt,
              claimCount: old.claimCount + 1,
            }
          : old
      );

      setReward(result.item);
      if (active) { haptic('success'); setEffect(n=>n+1); }

      await refresh();
    } catch (err) {
      if (active) haptic('error');
      console.error('[Daily Secret] Claim error:', err);

      await refresh();

      setError(
        'Could not confirm the gift. Check your gift status and try again.'
      );
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  return (
    <section
      className="xdg"
      aria-label="Daily Secret"
    >
      {/* Gift / Ornament image */}
      <div className={`xdg-art${reward ? " xdg-art-reward" : ""}${busy ? " xdg-art-busy" : ""}`}>
        {reward ? <XGiftAnimation key={reward.id} imagePath={reward.imagePath} title={reward.title} play={active}/> : <XTgs path="/assets/gifts/daily-secret.tgs" title="Christmas gift" active={active} mode="loop"/>}
        <XEffect name="gift-open" trigger={effect} active={active && !!reward}/>
      </div>

      {/* Title */}
      <h2>
        {reward
          ? reward.title
          : 'Your daily gift'}
      </h2>

      {/* Description */}
      <p>
        {reward
          ? `${reward.rarity} · #${reward.serialNumber} · Added to your collection`
          : 'A free ornament every 24 hours.'}
      </p>

      {/* Reward confirmation */}
      {reward && (
        <button
          className="xdg-button"
          onClick={() => setReward(null)}
        >
          Done
        </button>
      )}

      {/* Claim button / Cooldown */}
      {!reward && data && seconds > 0 && !busy ? (
        <div className="xdg-cooldown"><span>Next gift in</span><strong>{timer}</strong></div>
      ) : !reward && (
        <button
          className="xdg-button"
          disabled={
            busy ||
            !data ||
            seconds > 0
          }
          onClick={claim}
        >
          {busy
            ? 'Opening…'
            : !data
              ? error
                ? 'Unavailable'
                : 'Loading…'
              : seconds > 0
                ? timer
                : 'Open gift'}
        </button>
      )}

      {active && !data && !error && <XLoading label="Loading gift…"/>}
      {/* Error message */}
      {error && (
        <div
          role="status"
          className="xdg-error"
        >
          {error}

          <button
            onClick={() => void refresh()}
            disabled={busy}
          >
            Refresh
          </button>
        </div>
      )}

      {/* Statistics */}
      <footer>
        Gifts opened

        <strong>
          {data?.claimCount ?? '—'}
        </strong>
      </footer>
    </section>
  );
}