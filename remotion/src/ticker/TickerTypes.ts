/**
 * Shared ticker data contract for MẮT KỂ MEDIA.
 *
 * All ticker data is loaded from a snapshot JSON BEFORE render. Remotion frames
 * NEVER call a network, MCP or provider API — values are frozen at production
 * time so re-rendering an old video keeps the exact figures it shipped with.
 */

export type TickerCategory = 'weather' | 'fuel' | 'gold' | 'fx' | 'market' | 'context';
export type TickerTrend = 'up' | 'down' | 'flat' | 'unknown';
export type TickerStatus = 'verified' | 'stale' | 'unverified' | 'unavailable';
export type TickerMode = 'marquee' | 'static' | 'off';

export type TickerItem = {
  id: string;
  category: TickerCategory;
  label: string;
  value: string;
  detail?: string;
  unit?: string;
  changeText?: string;
  trend?: TickerTrend;
  sourceName: string;
  sourceUrl: string;
  /** ISO 8601 with timezone — when the source's figure applies. */
  observedAt: string;
  /** ISO 8601 with timezone — when we fetched it. */
  fetchedAt: string;
  /** ISO 8601 with timezone — after this instant the item must not render. */
  validUntil: string;
  status: TickerStatus;
  attribution?: string;
};

export type TickerSourceCredit = {
  name: string;
  url: string;
  fetchedAt: string;
  observedAt?: string;
  licenseNote?: string;
};

export type TickerSnapshot = {
  storyId: string;
  edition: 'vietnam' | 'world' | 'mixed';
  generatedAt: string;
  tickerMode: TickerMode;
  items: TickerItem[];
  sourceCredits: TickerSourceCredit[];
  disclaimer: string;
};

const CATEGORIES: TickerCategory[] = ['weather', 'fuel', 'gold', 'fx', 'market', 'context'];
const STATUSES: TickerStatus[] = ['verified', 'stale', 'unverified', 'unavailable'];
const TRENDS: TickerTrend[] = ['up', 'down', 'flat', 'unknown'];

const isIsoWithZone = (s: unknown): s is string =>
  typeof s === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s) && !Number.isNaN(Date.parse(s));

/** Structural validation of a single item. Unknown/malformed shapes are rejected. */
export const isValidTickerItem = (item: unknown): item is TickerItem => {
  if (typeof item !== 'object' || item === null) return false;
  const i = item as Record<string, unknown>;
  return (
    typeof i.id === 'string' && i.id.length > 0 &&
    CATEGORIES.includes(i.category as TickerCategory) &&
    typeof i.label === 'string' && i.label.length > 0 &&
    typeof i.value === 'string' && i.value.length > 0 &&
    typeof i.sourceName === 'string' && i.sourceName.length > 0 &&
    typeof i.sourceUrl === 'string' && i.sourceUrl.length > 0 &&
    isIsoWithZone(i.observedAt) &&
    isIsoWithZone(i.fetchedAt) &&
    isIsoWithZone(i.validUntil) &&
    STATUSES.includes(i.status as TickerStatus) &&
    (i.trend === undefined || TRENDS.includes(i.trend as TickerTrend))
  );
};

/**
 * The ONLY items allowed on screen: structurally valid, explicitly verified,
 * and still within their validity window at the provided instant.
 * Stale, missing-source, unverified or discrepant items are silently hidden.
 */
export const renderableTickerItems = (
  items: unknown,
  nowIso: string,
): TickerItem[] => {
  if (!Array.isArray(items)) return [];
  const now = Date.parse(nowIso);
  return items.filter((raw): raw is TickerItem => {
    if (!isValidTickerItem(raw)) return false;
    if (raw.status !== 'verified') return false;
    if (Number.isNaN(now)) return false;
    return now <= Date.parse(raw.validUntil);
  });
};

/** Format an ISO instant for the on-screen "Cập nhật ..." line (UTC+7). */
export const formatTickerTime = (iso: string): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const vn = new Date(d.getTime() + 7 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(vn.getUTCHours())}:${pad(vn.getUTCMinutes())} ${pad(vn.getUTCDate())}/${pad(vn.getUTCMonth() + 1)}`;
};

/** Decide how the ticker should run: off when empty, static for one item. */
export const resolveTickerMode = (
  requested: TickerMode | undefined,
  count: number,
): TickerMode => {
  if (count === 0 || requested === 'off') return 'off';
  if (requested === 'marquee' || requested === 'static') return requested;
  return count === 1 ? 'static' : 'marquee';
};
