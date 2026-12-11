/**
 * Ticker snapshot discovery (B-20).
 *
 * Snapshots live in `data/ticker/<YYYY-MM-DD>/<storyId>.json`. They used to be
 * found through a hard-coded list of dates, so any newly generated snapshot was
 * silently ignored. This module turns the bundle's `require.context` keys into a
 * newest-first index, and keeps the parsing logic pure so it can be checked
 * without a browser/render step (`npm run check:ticker`).
 */

export type TickerSnapshotFile = {
  items?: unknown;
  tickerMode?: unknown;
  generatedAt?: unknown;
  edition?: unknown;
};

export type TickerSnapshotKey = {
  day: string;
  storyId: string;
};

// Only date-named folders count: `_demo/` and `_cache/` are not render snapshots.
const SNAPSHOT_KEY = /^\.\/(\d{4}-\d{2}-\d{2})\/([^/]+)\.json$/;

export const parseTickerSnapshotKey = (key: string): TickerSnapshotKey | null => {
  const match = SNAPSHOT_KEY.exec(key);
  if (!match) return null;
  return { day: match[1], storyId: match[2] };
};

/** Newest day first; same-day collisions are ordered by story id for stability. */
export const indexTickerSnapshotKeys = (keys: readonly string[]): TickerSnapshotKey[] =>
  keys
    .map(parseTickerSnapshotKey)
    .filter((entry): entry is TickerSnapshotKey => entry !== null)
    .sort((a, b) =>
      a.day === b.day ? a.storyId.localeCompare(b.storyId) : b.day.localeCompare(a.day),
    );
