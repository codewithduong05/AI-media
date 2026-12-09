// Timescale-VI kit — Vietnamese "what if you lived 1 billion seconds" short (short-16,
// channel ĐỦ THỨ HAY). Same "scale of a number" idea as lib/timescale.tsx but in
// Vietnamese and scene-based: a big animated counter, a life-timeline with age
// milestones (10/18/30), and the channel mark. ONE source of truth: every counter,
// bar and milestone reads from these constants, so the picture can't drift from the script.
// All numbers are xấp xỉ with a 365.2425-day mean year (per the brief).
import React from 'react';
import { EASE_OUT, prog } from './shorts';
import { FONT_BODY, FONT_DISPLAY_VI } from '../fonts';

// -----------------------------------------------------------------------------
// THE NUMBERS — 365.2425-day mean year. The composition derives everything from these.
// -----------------------------------------------------------------------------
export const VI_NUM = {
  secPerYear: 31_556_952, // 365.2425 d x 86,400 s
  millionDays: 11.57, // 1e6 / 86400
  billionYears: 31.69, // 1e9 / secPerYear
  ageSeconds: { 10: 315_569_520, 18: 568_025_136, 30: 946_708_560 } as Record<number, number>,
  billion: 1_000_000_000,
} as const;

export const GOLD = '#f5d76e';
export const INDIGO = '#6366f1';
export const TEAL = '#4db8a8';
export const PINK = '#e8879f';
export const INK = '#0f1216';

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

// Vietnamese number formatting: '.' thousands, ',' decimal (vi-VN locale).
export const vn = (n: number) => n.toLocaleString('vi-VN');
export const vnDec = (n: number, d = 1) =>
  n.toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });

// -----------------------------------------------------------------------------
// THE BIG COUNTER — the hero number of the shot. `value` is what the counter prints;
// `p` is how far it has "counted" toward `value` (0..1). `size` scales the digits.
// -----------------------------------------------------------------------------
export const BigCounter: React.FC<{
  value: number;
  p?: number; // 0..1
  label?: string;
  color?: string;
  x?: number;
  y?: number;
  size?: number;
  opacity?: number;
  format?: (v: number) => string;
}> = ({ value, p = 1, label, color = GOLD, x = 540, y = 980, size = 132, opacity = 1, format = (v) => vn(Math.round(v)) }) => {
  if (opacity <= 0.01) return null;
  const shown = value * clamp01(p);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', textAlign: 'center', opacity, whiteSpace: 'nowrap' }}>
      {label ? (
        <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 30, letterSpacing: 6, textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)', marginBottom: 6 }}>
          {label}
        </div>
      ) : null}
      <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: size, color, letterSpacing: 2, lineHeight: 1 }}>
        {format(shown)}
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// LIFE TIMELINE — a 0→1e9 progress bar with age milestones (10/18/30). The bar is the
// "thanh tiến trình" that chạy về mốc một tỷ; each milestone lights when the bar passes it.
// -----------------------------------------------------------------------------
export const LIFE_MAX = VI_NUM.billion;

export const LifeTimeline: React.FC<{
  x: number;
  y: number;
  w: number;
  p: number; // 0..1 how far the progress has run (0 = 0 s, 1 = 1e9 s)
  color?: string;
  showMilestones?: boolean;
  opacity?: number;
}> = ({ x, y, w, p, color = INDIGO, showMilestones = true, opacity = 1 }) => {
  const t = clamp01(p);
  if (opacity <= 0.01) return null;
  const ages = [10, 18, 30];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity }}>
      {/* the track */}
      <div style={{ position: 'relative', height: 16, background: 'rgba(255,255,255,0.10)', borderRadius: 8 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: `${w * t}%`, height: '100%', background: `linear-gradient(90deg, ${INDIGO} 0%, ${TEAL} 100%)`, borderRadius: 8, boxShadow: `0 0 20px ${INDIGO}66` }} />
        {/* the 1-billion end-cap */}
        <div style={{ position: 'absolute', left: w - 4, top: -6, width: 8, height: 28, background: GOLD, borderRadius: 4, opacity: 0.5 + 0.5 * t }} />
      </div>
      {/* the milestones */}
      {showMilestones
        ? ages.map((a) => {
            const frac = VI_NUM.ageSeconds[a] / LIFE_MAX; // 0.3156 / 0.568 / 0.9467
            const lit = t >= frac ? 1 : clamp01((t - frac * 0.6) / (frac * 0.4));
            return (
              <div key={a} style={{ position: 'absolute', left: frac * w, top: 22, transform: 'translateX(-50%)', textAlign: 'center', opacity: 0.4 + 0.6 * lit }}>
                <div style={{ width: 3, height: 18, background: color, margin: '0 auto 6px', opacity: 0.4 + 0.6 * lit }} />
                <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 20, letterSpacing: 2, textTransform: 'uppercase', color }}>
                  {a} TUỔI
                </div>
                <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 26, color: '#fff', marginTop: 2 }}>
                  {vn(VI_NUM.ageSeconds[a] / 1e6)} <span style={{ fontSize: 18, color: 'rgba(255,255,255,0.6)' }}>TR GIÂY</span>
                </div>
              </div>
            );
          })
        : null}
    </div>
  );
};

// -----------------------------------------------------------------------------
// A single milestone callout (10 TUỔI = 315,6 TR) for scene 4, when the three stop
// signs are shown one per spoken number.
// -----------------------------------------------------------------------------
export const AgeChip: React.FC<{
  age: number;
  x: number;
  y: number;
  w?: number;
  p?: number; // 0..1 enter
  out?: number; // 0..1 exit (1 = visible)
  color?: string;
}> = ({ age, x, y, w = 360, p = 1, out = 1, color = INDIGO }) => {
  const o = clamp01(p) * clamp01(out);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      <div style={{ background: 'rgba(12,14,20,0.92)', border: `2px solid ${color}66`, borderLeft: `10px solid ${color}`, borderRadius: 18, padding: '18px 24px' }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 24, letterSpacing: 3, textTransform: 'uppercase', color }}>
          {age} TUỔI
        </div>
        <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 40, color: '#fff', marginTop: 6 }}>
          {vn(VI_NUM.ageSeconds[age] / 1e6)} <span style={{ fontSize: 22, color: 'rgba(255,255,255,0.7)' }}>TRIỆU GIÂY</span>
        </div>
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// THE DIGIT CLOCK — a small digital clock face (the "đồng hồ kỹ thuật số chạy nhanh")
// for the hook. The hands spin at `p` (one revolution per full cycle) so it reads
// as a fast-running clock, not a static image.
// -----------------------------------------------------------------------------
export const DigitClock: React.FC<{
  x: number;
  y: number;
  r: number;
  p: number; // 0..1 progress of the visible window; the second hand does many turns
  opacity?: number;
}> = ({ x, y, r, p, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const turns = 6 * clamp01(p); // the second hand sweeps 6 times across the beat
  const sec = turns * 360;
  const min = turns * 6;
  const hr = turns;
  const cx = x, cy = y;
  const hand = (deg: number, len: number, w: number, color: string, op = 1) => (
    <div style={{ position: 'absolute', left: cx, top: cy, width: w, height: len, marginLeft: -w / 2, marginTop: -len, transformOrigin: 'bottom center', transform: `rotate(${deg}deg)`, background: color, borderRadius: w, opacity: op }} />
  );
  return (
    <div style={{ position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: '50%', background: 'rgba(12,14,20,0.9)', border: `3px solid ${GOLD}66`, opacity, boxShadow: `0 0 40px ${GOLD}33` }}>
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: cx - 2, top: cy - r + 8, width: 4, height: 14, background: 'rgba(255,255,255,0.5)', borderRadius: 2, transformOrigin: '2px ' + (r - 8) + 'px', transform: `rotate(${i * 30}deg)` }} />
      ))}
      {hand(hr, r * 0.4, 6, '#fff')}
      {hand(min, r * 0.6, 4, 'rgba(255,255,255,0.85)')}
      {hand(sec, r * 0.75, 3, GOLD)}
      <div style={{ position: 'absolute', left: cx - 6, top: cy - 6, width: 12, height: 12, borderRadius: '50%', background: GOLD }} />
    </div>
  );
};

// -----------------------------------------------------------------------------
// THE CHANNEL MARK — ĐỦ THỨ HAY logo + slogan for the ending (then it dissolves back
// into the hook so the loop closes, last frame == frame 0).
// -----------------------------------------------------------------------------
export const ChannelMark: React.FC<{
  x?: number;
  y?: number;
  p?: number; // 0..1 enter
  out?: number; // 0..1 exit
}> = ({ x = 540, y = 1180, p = 1, out = 1 }) => {
  const o = EASE_OUT(clamp01(p)) * clamp01(out);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: o, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', padding: '14px 34px', borderRadius: 18, background: 'rgba(12,14,20,0.92)', border: `2px solid ${GOLD}66`, borderLeft: `10px solid ${GOLD}`, boxShadow: '0 12px 48px rgba(0,0,0,0.5)' }}>
        <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 54, letterSpacing: 4, color: GOLD, lineHeight: 1 }}>
          ĐỦ THỨ HAY
        </div>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 500, fontSize: 26, color: 'rgba(255,255,255,0.8)', marginTop: 8 }}>
          Thế giới rộng, chuyện gì cũng hay.
        </div>
      </div>
    </div>
  );
};
