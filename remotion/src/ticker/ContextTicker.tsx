import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { formatTickerTime, TickerItem, TickerMode } from './TickerTypes';

/**
 * Hot news ticker data — separate from market price data.
 * Used in the "hot news" section of the ContextTicker.
 */
export type HotNewsItem = {
  id: string;
  headline: string; // Short, non-sensational headline
  source: string;
  category: 'breaking' | 'impact' | 'economy' | 'international' | 'tech';
  verificationStatus: 'confirmed' | 'attributed_claim' | 'unverified';
};

export type HotNewsTickerData = {
  items: HotNewsItem[]; // 2-3 most important news
  snapshotAt: string; // ISO 8601
};

/**
 * ContextTicker — a thin newsroom context strip ABOVE the karaoke subtitle.
 *
 * Design target (1080x1920 9:16):
 *   - top at 69.5% of canvas (~1334px), height ~72px;
 *   - left safe margin 5% (54px), right safe margin 15% (162px) to clear the
 *     vertical interaction rail on Shorts/Reels/TikTok;
 *   - the subtitle plate begins ~81% (~1560px), leaving >100px clear gap;
 *   - no progress bar, no countdown, no duration, no LIVE wording.
 *
 * Only pre-validated, un-expired items reach this component. It never fetches.
 *
 * Supports both market price data (via items) and hot news data (via hotNews prop).
 */

export type ContextTickerProps = {
  items: TickerItem[];
  mode: TickerMode;
  /** Hot news ticker data (optional, for news-focused sections) */
  hotNews?: HotNewsTickerData;
  /** Colour of the small category dot/label; defaults to MẮT KỂ red. */
  accent?: string;
  /** Translucent dark plate colour. Works on both bright and dark footage. */
  background?: string;
  borderColor?: string;
  /** Marquee speed in px per second at the 1080-wide design. */
  speedPxPerSecond?: number;
};

const FONT = '"Helvetica Neue", "Arial", "Noto Sans Vietnamese", sans-serif';
const SEP = '\u00B7'; // middle dot

const trendMark = (item: TickerItem): string => {
  if (item.trend === 'up') return '\u2191';
  if (item.trend === 'down') return '\u2193';
  return '';
};

/** One newsroom item: CATEGORY · label · value [unit] [change] · time. */
const ItemText: React.FC<{ item: TickerItem; accent: string; muted: string }> = ({
  item,
  accent,
  muted,
}) => {
  const stamp = item.detail ?? formatTickerTime(item.observedAt);
  const change = item.changeText ? ` ${item.changeText}${trendMark(item)}` : '';
  return (
    <span style={{ whiteSpace: 'nowrap' }}>
      <span style={{ color: accent, fontWeight: 900, letterSpacing: 1 }}>{item.label}</span>
      <span style={{ color: muted, margin: '0 12px' }}>{SEP}</span>
      <span style={{ fontWeight: 800 }}>
        {item.value}
        {item.unit ? ` ${item.unit}` : ''}
        {change}
      </span>
      {stamp ? (
        <>
          <span style={{ color: muted, margin: '0 12px' }}>{SEP}</span>
          <span style={{ color: muted, fontSize: 22, fontWeight: 600 }}>{stamp}</span>
        </>
      ) : null}
    </span>
  );
};

export const ContextTicker: React.FC<ContextTickerProps> = ({
  items,
  mode,
  accent = '#EF4444',
  background = 'rgba(14, 16, 19, 0.88)',
  borderColor = '#2A2E37',
  speedPxPerSecond = 32,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const visible = items.slice(0, 3); // at most 2–3 items per pass
  if (visible.length === 0 || mode === 'off') return null;

  // Scale all design values from the 1080x1920 reference canvas.
  const scale = width / 1080;
  const heightScale = height / 1920;
  const top = 0.695 * height; // 69.5% — above subtitle, clear of UI chrome
  const barHeight = 72 * heightScale;
  const left = 54 * scale; // 5%
  const right = 162 * scale; // 15% — clear of the right interaction rail
  const fontSize = 26 * scale;
  const muted = '#9CA3AF';

  const plate: React.CSSProperties = {
    position: 'absolute',
    top,
    left,
    right,
    height: barHeight,
    zIndex: 25,
    display: 'flex',
    alignItems: 'center',
    overflow: 'hidden',
    background,
    border: `1px solid ${borderColor}`,
    borderRadius: 10 * scale,
    boxShadow: '0 6px 24px rgba(0,0,0,0.35)',
    pointerEvents: 'none',
  };

  const labelStyle: React.CSSProperties = {
    position: 'relative',
    zIndex: 2,
    flexShrink: 0,
    background: accent,
    color: '#FFFFFF',
    fontSize: 20 * scale,
    fontWeight: 900,
    letterSpacing: 1.5,
    padding: `${9 * heightScale}px ${14 * scale}px`,
    marginRight: 16 * scale,
    whiteSpace: 'nowrap',
    boxShadow: `8px 0 12px rgba(14,16,19,0.9)`,
  };

  // STATIC / lower-third: gentle fade + slide, no marquee loop.
  if (mode === 'static' || visible.length === 1) {
    const enter = interpolate(frame, [0, 12], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return (
      <div style={plate}>
        <div style={{ ...labelStyle, opacity: enter }}>TIN TỨC</div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10 * scale,
            opacity: enter,
            transform: `translateX(${interpolate(enter, [0, 1], [24, 0])}px)`,
            fontFamily: FONT,
            fontSize,
            color: '#F3F4F6',
          }}
        >
          {visible.map((item) => (
            <ItemText key={item.id} item={item} accent={accent} muted={muted} />
          ))}
        </div>
      </div>
    );
  }

  // MARQUEE: a single flex track holding two identical copies. Translating the
  // track by exactly -50% loops seamlessly regardless of text width — no
  // hard-coded pixel width, no gap between cycles, no jitter.
  const pass = (keyPrefix: string) => (
    <div
      key={keyPrefix}
      style={{
        display: 'flex',
        alignItems: 'center',
        flexShrink: 0,
        fontFamily: FONT,
        fontSize,
        color: '#F3F4F6',
        paddingRight: 48 * scale,
      }}
    >
      {visible.map((item, i) => (
        <React.Fragment key={`${keyPrefix}-${item.id}`}>
          {i > 0 ? <span style={{ color: muted, margin: `0 ${16 * scale}px` }}>{SEP}</span> : null}
          <ItemText item={item} accent={accent} muted={muted} />
        </React.Fragment>
      ))}
    </div>
  );

  // Approximate one copy's width for speed calibration: ~16px per glyph at
  // the design size. This only sets duration; the loop itself is percentage-
  // based so it stays seamless even if the estimate is off.
  const textLength = visible.reduce((n, i) => n + i.label.length + i.value.length + 12, 0);
  const passWidth = textLength * 16 * scale;
  const cycleFrames = Math.max(1, (passWidth / speedPxPerSecond) * fps);
  const progress = (frame % cycleFrames) / cycleFrames; // 0 → 1
  const translatePercent = -50 * progress;

  return (
    <div style={plate}>
      <div style={labelStyle}>TIN TỨC</div>
      <div
        style={{
          display: 'flex',
          width: 'max-content',
          transform: `translateX(${translatePercent}%)`,
        }}
      >
        {pass('a')}
        {pass('b')}
      </div>
    </div>
  );
};
