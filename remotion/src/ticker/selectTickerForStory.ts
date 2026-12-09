import { TickerCategory, TickerItem } from './TickerTypes';

/**
 * Topic-aware ticker selection. The goal is relevance, not volume: never show
 * gold/fuel/weather on a story they have nothing to do with.
 *
 * Input items are expected to be already filtered by renderableTickerItems()
 * (verified + not expired). This function only decides relevance and caps the
 * number of items.
 */

export type StoryHints = {
  edition?: 'vietnam' | 'world' | 'mixed';
  tone?: string;
  category?: string;
  kicker?: string;
  keywords?: string[];
};

// Accept both spaced Vietnamese and slug-style (kinh-te, thoi-tiet) categories.
/**
 * Strip Vietnamese diacritics so one plain regex matches both "kinh tế",
 * "kinh-te" and "kinh te". NFD decomposes tones; removing combining marks and
 * the dotted đ leaves stable ASCII. This avoids brittle hand-written classes.
 */
const normalize = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd');

const SEP = '[\\s\\-_]*'; // tolerate spaces, hyphens and underscores in slugs
const FINANCE_RE = new RegExp(
  `tai${SEP}chinh|ngan${SEP}hang|kinh${SEP}te|gia${SEP}ca|lam${SEP}phat|chung${SEP}khoan|vang|xang|dau|ty${SEP}gia|finance|bank|economy|market|gold|fuel`,
  'i',
);
const WEATHER_RE = new RegExp(
  `thoi${SEP}tiet|bao|mua|lu|thien${SEP}tai|nhiet${SEP}do|du${SEP}lich|doi${SEP}song|weather|storm|flood|tourism`,
  'i',
);

/** Map an explicit story category into allowed ticker categories. */
const preferredCategories = (story: StoryHints): TickerCategory[] => {
  const text = normalize([story.category, story.kicker, ...(story.keywords ?? [])]
    .filter(Boolean)
    .join(' '));
  if (WEATHER_RE.test(text)) return ['weather', 'context'];
  if (FINANCE_RE.test(text)) return ['gold', 'fuel', 'fx', 'market', 'context'];
  // Technology / politics / international conflict: only genuinely relevant
  // context data with a verified source is ever considered.
  if (story.edition === 'world' || /cong nghe|technology|chinh tri|politics|chien|war/i.test(text)) {
    return ['context'];
  }
  // Mixed edition (5-tin tổng hợp) — allow the four requested ticker groups.
  if (story.edition === 'mixed') {
    return ['weather', 'fuel', 'gold', 'context'];
  }
  return [];
};

/**
 * Return at most `limit` relevant items, in the priority order defined by the
 * story topic. An empty result means the ticker must stay off.
 */
export const selectTickerForStory = (
  story: StoryHints,
  availableTickerItems: TickerItem[],
  limit = 3,
): TickerItem[] => {
  const allowed = preferredCategories(story);
  if (allowed.length === 0) return [];
  const picked: TickerItem[] = [];
  for (const category of allowed) {
    for (const item of availableTickerItems) {
      if (picked.length >= limit) return picked;
      if (item.category === category && !picked.some((p) => p.id === item.id)) {
        picked.push(item);
      }
    }
  }
  return picked.slice(0, limit);
};

/**
 * Vietnam newsroom masthead label from story metadata — never guessed from the
 * headline. Returns the exact uppercase Vietnamese label required by the brief.
 */
export const mastheadLabel = (story: StoryHints): string => {
  switch (story.edition) {
    case 'vietnam':
      return 'TIN VIỆT NAM';
    case 'world':
      return 'TIN THẾ GIỚI';
    case 'mixed':
      return 'TIN TỔNG HỢP';
    default:
      return 'TIN MẮT KỂ';
  }
};

/**
 * Back-compat translator for legacy values found in existing runtime props
 * (e.g. "QUỐC TẾ", "VN / NEWSROOM", "WORLD / NEWSROOM").
 */
export const legacyLabelToEdition = (
  label: string | undefined,
): StoryHints['edition'] => {
  if (!label) return undefined;
  const v = label.toLowerCase();
  if (v.includes('quốc tế') || v.includes('world') || v.includes('thế giới')) return 'world';
  if (v.includes('việt nam') || v.includes('vietnam')) return 'vietnam';
  if (v.includes('tổng hợp') || v.includes('mixed')) return 'mixed';
  return undefined;
};
