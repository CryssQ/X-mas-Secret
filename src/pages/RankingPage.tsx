import { XEmptyState, XAnimatedIcon } from '../components/motion';
import { haptic } from "../components/motion/haptics";
import XSheet from "../components/ui/XSheet";
import { useEffect, useState } from "react";
import { XIcon } from "../components/icons";
import { XAsset, XAchievement } from "../components/assets";
import { ASSETS } from "../config/assets";
import type { RankingMode, RankingEntry, RankingResponse } from "../types";
import "./RankingPage.css";

type RankingPageProps = {
  isPublic: boolean;
};

const numberFormatter = new Intl.NumberFormat("en-US");

function getDisplayName(entry: RankingEntry) {
  return entry.firstName || "Christmas Player";
}

function getValue(
  entry: RankingEntry,
  mode: RankingMode
) {
  return mode === "global"
    ? entry.score
    : entry.referrals;
}

async function fetchRanking(
  mode: RankingMode,
  page: number,
  signal: AbortSignal
): Promise<RankingResponse> {
  const initData = window.Telegram?.WebApp?.initData;

  if (!initData) {
    throw new Error("Telegram authentication required.");
  }

  const params = new URLSearchParams({
    mode,
    page: String(page),
  });

  const response = await fetch(
    `/api/ranking?${params.toString()}`,
    {
      method: "GET",
      headers: {
        Authorization: `tma ${initData}`,
      },
      cache: "no-store",
      signal,
    }
  );

  const data: RankingResponse = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.error || "Unable to load ranking."
    );
  }

  return data;
}

function RankingAvatar({
  photoUrl,
  size = 40,
}: {
  photoUrl: string | null;
  size?: number;
}) {
  return (
    <XAsset
      src={photoUrl || ASSETS.placeholders.avatar}
      fallback={ASSETS.placeholders.avatar}
      size={size}
      className="xr-avatar"
      fit={photoUrl ? "cover" : "contain"}
    />
  );
}

function PodiumPlayer({
  entry,
  position,
  mode, onSelect,
}: {
  onSelect: (entry: RankingEntry) => void;
  entry?: RankingEntry;
  position: number;
  mode: RankingMode;
}) {
  return (
    <button type="button" disabled={!entry} onClick={() => entry && onSelect(entry)}
      className={`xr-podium-player xr-podium-player--${position}`}
    >
      <div className="xr-podium-crown">
        {position === 1 && entry && (
          <XAnimatedIcon name="crown" size={32}/>
        )}
      </div>

      <div className="xr-podium-avatar">
        <RankingAvatar
          photoUrl={entry?.photoUrl ?? null}
          size={position === 1 ? 76 : 58}
        />

      </div>

      <span className="xr-podium-name">
        <span>{entry ? getDisplayName(entry) : "Available"}</span>
        {entry?.badgeCode && (
          <XAchievement code={entry.badgeCode} size={18} />
        )}
      </span>

      <strong className="xr-podium-score">
        {entry
          ? numberFormatter.format(getValue(entry, mode))
          : "—"}
      </strong>

      <div className="xr-podium-block">
        {entry && <XAnimatedIcon name={position === 1 ? "1st-place-medal" : position === 2 ? "2nd-place-medal" : "3rd-place-medal"} size={32}/>}
        <span>{position}</span>
      </div>
    </button>
  );
}

function RankingRow({
  entry,
  mode, onSelect,
}: {
  onSelect: (entry: RankingEntry) => void;
  entry: RankingEntry;
  mode: RankingMode;
}) {
  return (
    <button type="button" onClick={() => onSelect(entry)}
      className={`xr-row ${
        entry.isMe ? "xr-row--me" : ""
      }`}
    >
      <span className="xr-row-rank">
        {entry.rank}
      </span>

      <RankingAvatar photoUrl={entry.photoUrl} />

      <div className="xr-row-info">
        <div className="xr-row-name">
          <span>{getDisplayName(entry)}</span>

          {entry.badgeCode && (
            <span
              className="xr-row-badge"
              title={entry.badgeTitle ?? "Achievement"}
              aria-label={entry.badgeTitle ?? "Achievement"}
            >
              <XAchievement code={entry.badgeCode} size={20} />
            </span>
          )}
        </div>

        <small>
          {entry.isMe
            ? "You"
            : "Participant"}
        </small>
      </div>

      <strong className="xr-row-score">
        {numberFormatter.format(getValue(entry, mode))}
      </strong>
    </button>
  );
}

export default function RankingPage({
  isPublic,
}: RankingPageProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] =
    useState<RankingMode>("global");

  const [entries, setEntries] =
    useState<RankingEntry[]>([]);

  const [me, setMe] =
    useState<RankingEntry | null>(null);

  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [error, setError] = useState("");
  const [moreError, setMoreError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadRanking() {
      setSelectedId(null);
      setLoadingMore(false);
      setLoading(true);
      setError("");
      setMoreError("");
      setEntries([]);
      setMe(null);
      setTotal(0);
      setHasMore(false);
      setPage(1);

      try {
        const data = await fetchRanking(
          mode,
          1,
          controller.signal
        );

        if (controller.signal.aborted) return;

        setEntries(data.entries);
        setMe(data.me);
        setTotal(data.total);
        setPage(data.page);
        setHasMore(data.hasMore);
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load ranking."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadRanking();

    return () => controller.abort();
  }, [mode, retry, isPublic]);

  useEffect(() => {
    if (!loadingMore || loading) return;

    const controller = new AbortController();

    async function loadNextPage() {
      try {
        const data = await fetchRanking(
          mode,
          page + 1,
          controller.signal
        );

        if (controller.signal.aborted) return;

        setEntries((previous) => {
          const unique = new Map(
            previous.map((entry) => [
              entry.publicId,
              entry,
            ])
          );

          for (const entry of data.entries) {
            unique.set(entry.publicId, entry);
          }

          return Array.from(unique.values()).sort(
            (a, b) => a.rank - b.rank
          );
        });

        setMe(data.me);
        setTotal(data.total);
        setPage(data.page);
        setHasMore(data.hasMore);
      } catch (err) {
        if (controller.signal.aborted) return;

        setMoreError(
          err instanceof Error
            ? err.message
            : "Unable to load more players."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoadingMore(false);
        }
      }
    }

    loadNextPage();

    return () => controller.abort();
  }, [loadingMore, loading, mode, page, isPublic]);

  function changeMode(nextMode: RankingMode) {
    if (nextMode === mode) return;

    haptic("selection");
    setSelectedId(null);
    setLoadingMore(false);
    setLoading(true);
    setMode(nextMode);
  }

  function loadMore() {
    if (loading || loadingMore || !hasMore) return;

    haptic("tap");
    setMoreError("");
    setLoadingMore(true);
  }

  const visibleEntries = entries.filter(entry => isPublic || !entry.isMe);
  const selected = visibleEntries.find(entry => entry.publicId === selectedId);
  const select = (entry: RankingEntry) => { haptic("tap"); setSelectedId(entry.publicId); };
  const topThree = visibleEntries.filter(
    (entry) => entry.rank <= 3
  );

  const leaderboard = visibleEntries.filter(entry => entry.rank > 3);

  return (
    <section className="xr-page">
      <header className="xr-heading">
        <div>
          <h1>Ranking</h1>
          <p>Pre-season 2026</p>
        </div>
        <XAsset src={ASSETS.brand.symbol} size={36} alt="Xmas Secret" />
      </header>

      <div
        className="xr-segmented"
        role="group"
        aria-label="Ranking category"
      >
        <div
          className="xr-segmented-indicator"
          style={{
            transform:
              mode === "global"
                ? "translateX(0)"
                : "translateX(100%)",
          }}
        />

        <button
          type="button"
          aria-pressed={mode === "global"}
          className={
            mode === "global" ? "is-active" : ""
          }
          onClick={() => changeMode("global")}
        >
          Global
        </button>

        <button
          type="button"
          aria-pressed={mode === "referrals"}
          className={
            mode === "referrals" ? "is-active" : ""
          }
          onClick={() => changeMode("referrals")}
        >
          Referrals
        </button>
      </div>

      {loading ? (
        <div className="xr-skeletons" role="status" aria-label="Loading ranking"><div className="xr-skeleton-podium"/>{Array.from({length:5},(_,i)=><div key={i} className="xr-skeleton-row"/>)}</div>
      ) : error ? (
        <div className="xr-empty">
          <XIcon name="trophy" size={38} />

          <h2>Ranking unavailable</h2>

          <p>{error}</p>

          <button
            type="button"
            className="xr-primary-button"
            onClick={() => { haptic("tap"); setRetry((value) => value + 1); }}
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="xr-ranking-meta">
            <span>
              {numberFormatter.format(total)}{" "}
              {total === 1 ? "participant" : "participants"}
            </span>

            <span className="xr-metric">
              {mode === "global" && <XAnimatedIcon name="glowing-star" size={20}/>}
              {mode === "global"
                ? "Xmas Score"
                : "Invited friends"}
            </span>
          </div>

          {visibleEntries.length > 0 ? (
            <div className="xr-podium">
              {[2, 1, 3].map((position) => (
                <PodiumPlayer
                  key={position}
                  position={position}
                  entry={topThree.find(
                    (entry) => entry.rank === position
                  )}
                  mode={mode}
                  onSelect={select}
                />
              ))}
            </div>
          ) : (
            <XEmptyState title="The season begins" description="No public participants yet."/>
          )}

          {leaderboard.length > 0 && (
            <section className="xr-section">
              <div className="xr-section-heading">
                <h2>Leaderboard</h2>

                <span>
                  {mode === "global" ? "Score" : "Invites"}
                </span>
              </div>

              <div className="xr-leaderboard">
                {leaderboard.map((entry) => (
                  <RankingRow
                    key={entry.publicId}
                    entry={entry}
                    mode={mode}
                    onSelect={select}
                  />
                ))}
              </div>

              {moreError && (
                <p className="xr-error-message" role="alert">
                  {moreError}
                </p>
              )}

              {hasMore && (
                <button
                  type="button"
                  className="xr-load-more"
                  disabled={loadingMore}
                  onClick={loadMore}
                >
                  {loadingMore
                    ? "Loading..."
                    : "Load more"}
                </button>
              )}

              <span className="xr-list-counter">
                {entries.length} of {total} participants
              </span>
            </section>
          )}

          <section className="xr-section">
            <h2>Your position</h2>

            {isPublic && me ? (
              <div className="xr-your-position">
                <strong className="xr-your-rank">
                  #{me.rank}
                </strong>

                <RankingAvatar
                  photoUrl={me.photoUrl}
                  size={44}
                />

                <div className="xr-your-info">
                  <strong className="xr-your-name">
                    You
                    {me.badgeCode && (
                      <XAchievement code={me.badgeCode} size={20} />
                    )}
                  </strong>
                  <span>Pre-season 2026</span>
                </div>

                <strong className="xr-your-score">
                  {numberFormatter.format(
                    getValue(me, mode)
                  )}
                </strong>
              </div>
            ) : (
              <div className="xr-hidden-profile">
                <XAnimatedIcon name="lock" size={32}/>

                <div>
                  <strong>
                    {isPublic
                      ? "Not ranked yet"
                      : "Private profile"}
                  </strong>

                  <p>
                    {isPublic
                      ? "Your position is not available yet."
                      : "Your profile is hidden from the public ranking."}
                  </p>
                </div>
              </div>
            )}
          </section>

          <button
            type="button"
            className="xr-refresh"
            disabled={loadingMore}
            onClick={() => { haptic("tap"); setRetry((value) => value + 1); }}
          >
            Refresh ranking
          </button>
        </>
      )}
      <XSheet open={!!selected && !loading && !error} onClose={() => setSelectedId(null)} title="Participant">
        {selected && <div className="xr-detail"><RankingAvatar photoUrl={selected.photoUrl} size={84}/><h2>{getDisplayName(selected)}</h2>{selected.badgeCode && <div className="xr-detail-badge"><XAchievement code={selected.badgeCode} size={26}/>{selected.badgeTitle}</div>}<dl><div><dt>Position ({mode === "global" ? "Global" : "Referrals"})</dt><dd>#{selected.rank}</dd></div><div><dt>Xmas Score</dt><dd>{numberFormatter.format(selected.score)}</dd></div><div><dt>Referrals</dt><dd>{numberFormatter.format(selected.referrals)}</dd></div></dl></div>}
      </XSheet>
    </section>
  );
}
