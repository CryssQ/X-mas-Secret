
import { useEffect, useState } from "react";
import "./RankingPage.css";

type RankingMode = "global" | "referrals";

type RankingEntry = {
  rank: number;
  secretId: string;
  username: string | null;
  firstName: string | null;
  lastName: string | null;
  photoUrl: string | null;
  score: number;
  referrals: number;
  badgeCode: string | null;
  badgeTitle: string | null;
  isMe: boolean;
};

type RankingResponse = {
  success: boolean;
  mode: RankingMode;
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
  entries: RankingEntry[];
  me: RankingEntry | null;
  error?: string;
};

type RankingPageProps = {
  isPublic: boolean;
};

const numberFormatter = new Intl.NumberFormat("en-US");

function getDisplayName(entry: RankingEntry) {
  return (
    [entry.firstName, entry.lastName]
      .filter(Boolean)
      .join(" ") ||
    entry.username ||
    "Christmas Player"
  );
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

function RankingIcon({
  name,
  size = 24,
}: {
  name: "user" | "crown" | "trophy" | "shield" | "award";
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === "user" && (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21v-1a8 8 0 0 1 16 0v1" />
        </>
      )}

      {name === "crown" && (
        <>
          <path d="M3 6l5 5 4-7 4 7 5-5-2 13H5L3 6z" />
          <path d="M5 16h14" />
        </>
      )}

      {name === "trophy" && (
        <>
          <path d="M7 3h10v7a5 5 0 0 1-10 0V3z" />
          <path d="M7 5H3v3a4 4 0 0 0 4 4" />
          <path d="M17 5h4v3a4 4 0 0 1-4 4" />
          <path d="M12 15v5M8 21h8" />
        </>
      )}

      {name === "shield" && (
        <path d="M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3z" />
      )}

      {name === "award" && (
        <>
          <circle cx="12" cy="9" r="6" />
          <path d="M8 14l-2 8 6-3 6 3-2-8" />
        </>
      )}
    </svg>
  );
}

function RankingAvatar({
  photoUrl,
  size = 40,
}: {
  photoUrl: string | null;
  size?: number;
}) {
  const [failedUrl, setFailedUrl] =
    useState<string | null>(null);

  return (
    <div
      className="xr-avatar"
      style={{
        width: size,
        height: size,
      }}
    >
      {photoUrl && failedUrl !== photoUrl ? (
        <img
          src={photoUrl}
          alt=""
          draggable={false}
          loading="lazy"
          onError={() => setFailedUrl(photoUrl)}
        />
      ) : (
        <RankingIcon
          name="user"
          size={Math.round(size * 0.45)}
        />
      )}
    </div>
  );
}

function PodiumPlayer({
  entry,
  position,
  mode,
}: {
  entry?: RankingEntry;
  position: number;
  mode: RankingMode;
}) {
  return (
    <div
      className={`xr-podium-player xr-podium-player--${position}`}
    >
      <div className="xr-podium-crown">
        {position === 1 && (
          <RankingIcon name="crown" size={23} />
        )}
      </div>

      <div className="xr-podium-avatar">
        <RankingAvatar
          photoUrl={entry?.photoUrl ?? null}
          size={position === 1 ? 76 : 58}
        />

        <span className="xr-podium-rank">
          {position}
        </span>
      </div>

      <span className="xr-podium-name">
        {entry ? getDisplayName(entry) : "Available"}
      </span>

      <strong className="xr-podium-score">
        {entry
          ? numberFormatter.format(getValue(entry, mode))
          : "—"}
      </strong>

      <div className="xr-podium-block">
        {position}
      </div>
    </div>
  );
}

function RankingRow({
  entry,
  mode,
}: {
  entry: RankingEntry;
  mode: RankingMode;
}) {
  return (
    <div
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
              <RankingIcon name="award" size={15} />
            </span>
          )}
        </div>

        <small>
          {entry.isMe
            ? "You"
            : entry.username
              ? `@${entry.username}`
              : entry.secretId}
        </small>
      </div>

      <strong className="xr-row-score">
        {numberFormatter.format(getValue(entry, mode))}
      </strong>
    </div>
  );
}

export default function RankingPage({
  isPublic,
}: RankingPageProps) {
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
  }, [mode, retry]);

  useEffect(() => {
    if (!loadingMore) return;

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
              entry.secretId,
              entry,
            ])
          );

          for (const entry of data.entries) {
            unique.set(entry.secretId, entry);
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
  }, [loadingMore, mode, page]);

  function changeMode(nextMode: RankingMode) {
    if (nextMode === mode) return;

    setLoadingMore(false);
    setLoading(true);
    setMode(nextMode);
  }

  function loadMore() {
    if (loading || loadingMore || !hasMore) return;

    setMoreError("");
    setLoadingMore(true);
  }

  const topThree = entries.filter(
    (entry) => entry.rank <= 3
  );

  const leaderboard = entries.filter(
    (entry) => entry.rank > 3
  );

  return (
    <section className="xr-page">
      <header className="xr-heading">
        <h1>Ranking</h1>
        <p>Pre-season 2026</p>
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
        <div className="xr-loading" role="status">
          <div className="xr-spinner" />
          <span>Loading ranking...</span>
        </div>
      ) : error ? (
        <div className="xr-empty">
          <RankingIcon name="trophy" size={38} />

          <h2>Ranking unavailable</h2>

          <p>{error}</p>

          <button
            type="button"
            className="xr-primary-button"
            onClick={() => setRetry((value) => value + 1)}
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

            <span>
              {mode === "global"
                ? "Xmas Score"
                : "Invited friends"}
            </span>
          </div>

          {entries.length > 0 ? (
            <div className="xr-podium">
              {[2, 1, 3].map((position) => (
                <PodiumPlayer
                  key={position}
                  position={position}
                  entry={topThree.find(
                    (entry) => entry.rank === position
                  )}
                  mode={mode}
                />
              ))}
            </div>
          ) : (
            <div className="xr-empty">
              <RankingIcon name="trophy" size={40} />
              <h2>The season begins</h2>
              <p>No public participants yet.</p>
            </div>
          )}

          <section className="xr-section">
            <h2>Your position</h2>

            {me ? (
              <div className="xr-your-position">
                <strong className="xr-your-rank">
                  #{me.rank}
                </strong>

                <RankingAvatar
                  photoUrl={me.photoUrl}
                  size={44}
                />

                <div className="xr-your-info">
                  <strong>You</strong>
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
                <RankingIcon name="shield" size={25} />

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
                    key={entry.secretId}
                    entry={entry}
                    mode={mode}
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

          <button
            type="button"
            className="xr-refresh"
            disabled={loadingMore}
            onClick={() => setRetry((value) => value + 1)}
          >
            Refresh ranking
          </button>
        </>
      )}
    </section>
  );
}
