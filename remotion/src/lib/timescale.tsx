// Timescale kit — the "what if you lived for 1 billion seconds" niche lib (IDEAS #15).
// The canvas is ONE vertical time axis: 1 second = 1 unit, so 1e9 seconds is a number the
// counter can actually reach. Five independent, seeded, staggered progresses drive it
// (pour = the counter running down the scale, day / year = the two unit bars, sleep = the
// 33% share bar, last = the last-second chip), which means a given frame always renders the
// same pixels — nothing here is time- or random-dependent inside the render.
// First used by shorts/short-14-billions; generic enough for any "scale of a number" short.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { FONT_BODY, FONT_DISPLAY } from '../fonts';
import { EASE_OUT, prog } from './shorts';

// -----------------------------------------------------------------------------
// THE NUMBERS — one source of truth: every counter, bar and chip in the composition
// reads from here at render time, so the picture cannot drift from the script.
// -----------------------------------------------------------------------------
export const SCALE = {
  total: 1_000_000_000, // 1 billion seconds
  secPerDay: 86_400, // 24 h x 3600 s
  secPerYear: 31_556_952, // 365.25 d x 86,400 s
  secondsPerDay: 86_400,
} as const;

export const YEARS = SCALE.total / SCALE.secPerYear; // 31.69 -> "31.7 years"
export const DAYS = SCALE.total / SCALE.secPerDay; // 11,574
export const EARTH_ROTATIONS = Math.round(SCALE.total / 86_164); // 11,606 (sidereal day)
export const ASLEEP = 1 / 3; // 8 h of 24 h — one third of any span

// bar widths are the literal fractions of the full scale the counters print:
export const DAY_BAR = SCALE.secPerDay / SCALE.total; // 0.0864
export const YEAR_BAR = SCALE.secPerYear / SCALE.total; // 0.0316
// readable bar fills: the day bar fills to 24 units of its own scale, the year bar to 1.
// (A 1e9-second axis makes the true 8.6% / 3.2% widths unreadable, so the bars show a
//  full day / full year as a fraction of the bar — the LABEL carries the exact value.)
export const UNIT_DAY = 1; // a full day bar = 1 unit
export const UNIT_YEAR = 1 / 365.25; // a year bar is 365.25 day-units wide -> 1/365.25 of that
export const YEAR_TICK = 0.5; // where the year tick sits on the axis (mid)

export const INK = '#252a35';
export const DAY_C = '#6366f1';
export const YEAR_C = '#4db8a8';
export const SLEEP_C = '#f5d76e';
export const LIT = '#6366f1';

// ---- seeded helpers, computed ONCE at module level --------------------------------
const rnd = (i: number) => {
  const x = Math.sin((i + 1) * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
// staggered 0..1 for one element: off in [0,1] sets its place in the queue
const stag = (p: number, off: number, span = 0.6) => clamp01(p * (1 + span) - off * span);

// -----------------------------------------------------------------------------
// TIME AXIS — the persistent canvas: a vertical ruler + a live counter.
// `p` (0..1) is the counter's fraction of the way through the pour; the marker climbs
// from the bottom (0 s) to the top (1e9 s) as p goes 0 -> 1. The day / year tick marks
// light when the marker crosses them.
// -----------------------------------------------------------------------------
export const TimeAxis: React.FC<{
  x: number; // left of the axis
  y: number; // top of the axis
  h: number; // axis height
  p: number; // 0..1 counter position (0 = 0 s, 1 = 1e9 s)
  tickDay: number; // 0..1 how lit the day tick is
  tickYear: number; // 0..1 how lit the year tick is
}> = ({ x, y, h, p, tickDay, tickYear }) => {
  const shown = SCALE.total * clamp01(p);
  const markerY = y + h * (1 - clamp01(p)); // bottom = 0 s, top = full
  const dayY = y + h * (1 - DAY_BAR); // where 1 day's fraction sits
  const yearY = y + h * (1 - YEAR_BAR);
  return (
    <>
      {/* the ruler */}
      <div style={{ position: 'absolute', left: x, top: y, width: 4, height: h, background: 'rgba(255,255,255,0.10)', borderRadius: 2 }} />
      {/* filled portion (the part already "elapsed") */}
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y + h * (1 - clamp01(p)),
          width: 4,
          height: h * clamp01(p),
          background: 'linear-gradient(180deg, #6366f1 0%, #9b7cc4 100%)',
          borderRadius: 2,
        }}
      />
      {/* the day tick */}
      <div style={{ position: 'absolute', left: x - 12, top: dayY, width: 28, height: 2, background: DAY_C, opacity: 0.35 + 0.65 * clamp01(tickDay) }} />
      {/* the year tick */}
      <div style={{ position: 'absolute', left: x - 12, top: yearY, width: 28, height: 2, background: YEAR_C, opacity: 0.35 + 0.65 * clamp01(tickYear) }} />
      {/* the marker */}
      <div
        style={{
          position: 'absolute',
          left: x - 16,
          top: markerY,
          width: 36,
          height: 4,
          background: '#fff',
          borderRadius: 2,
          boxShadow: '0 0 16px rgba(99,102,241,0.7)',
          transform: 'translateY(-50%)',
        }}
      />
      {/* the live counter */}
      <div
        style={{
          position: 'absolute',
          left: x + 44,
          top: markerY,
          transform: 'translateY(-50%)',
          fontFamily: FONT_DISPLAY,
          fontWeight: 700,
          fontSize: 44,
          letterSpacing: 2,
          color: '#fff',
          whiteSpace: 'nowrap',
        }}
      >
        {Math.round(shown).toLocaleString('en-US')}
        <span style={{ fontSize: 24, color: 'rgba(255,255,255,0.6)', marginLeft: 6 }}>s</span>
      </div>
    </>
  );
};

// -----------------------------------------------------------------------------
// UNIT BAR — one of the day / year fraction bars (the computed widths live on screen).
// -----------------------------------------------------------------------------
export const UnitBar: React.FC<{
  x: number;
  y: number;
  w: number;
  fraction: number; // 0..1 of the full scale
  p: number; // 0..1 fill progress
  color: string;
  label: string;
  value: string;
}> = ({ x, y, w, fraction, p, color, label, value }) => {
  const fill = w * fraction * clamp01(p);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 14, background: 'rgba(255,255,255,0.08)', borderRadius: 7 }}>
        <div style={{ width: Math.max(14, fill), height: '100%', background: color, borderRadius: 7, boxShadow: `0 0 18px ${color}55` }} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 22, display: 'flex', gap: 14, alignItems: 'baseline' }}>
        <span style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, letterSpacing: 3, textTransform: 'uppercase', color }}>{label}</span>
        <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 30, color: '#fff' }}>{value}</span>
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// SLEEP BAR — the 33% share of the billion you spend unconscious.
// -----------------------------------------------------------------------------
export const SleepBar: React.FC<{
  x: number;
  y: number;
  w: number;
  p: number; // 0..1 fill
}> = ({ x, y, w, p }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 22, background: 'rgba(255,255,255,0.08)', borderRadius: 11 }}>
      <div style={{ width: `${w * ASLEEP * clamp01(p)}%`, height: '100%', background: SLEEP_C, borderRadius: 11, boxShadow: `0 0 22px ${SLEEP_C}66` }} />
    </div>
    <div style={{ position: 'absolute', left: 0, top: 30, fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, letterSpacing: 3, textTransform: 'uppercase', color: SLEEP_C }}>
      33% ASLEEP
    </div>
  </div>
);

// -----------------------------------------------------------------------------
// LAST-SECOND CHIP — the twist device: the very final one, and how many times the
// Earth has turned by then.
// -----------------------------------------------------------------------------
export const LastSecond: React.FC<{
  x: number;
  y: number;
  p: number; // 0..1 enter
  out?: number; // 0..1 exit (1 = fully visible)
}> = ({ x, y, p, out = 1 }) => {
  const o = clamp01(p) * clamp01(out);
  if (o <= 0.01) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: 420,
        opacity: o,
        transform: `translateY(${(1 - o) * 18}px)`,
        background: 'rgba(12,14,20,0.92)',
        border: `2px solid ${LIT}66`,
        borderLeft: `10px solid ${LIT}`,
        borderRadius: 20,
        padding: '26px 30px',
        boxShadow: '0 16px 60px rgba(0,0,0,0.5)',
      }}
    >
      <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 24, letterSpacing: 4, textTransform: 'uppercase', color: LIT }}>
        The last one
      </div>
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 40, color: '#fff', marginTop: 8, lineHeight: 1.15 }}>
        SECOND 1,000,000,000
      </div>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 500, fontSize: 26, color: 'rgba(255,255,255,0.75)', marginTop: 10 }}>
        The Earth has already turned {EARTH_ROTATIONS.toLocaleString('en-US')} times
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// A small reuse of the tally field's "alive" dots — seven, for the quiet "this is a
// life, not a number" reminder in the twist.
// -----------------------------------------------------------------------------
export const ALIVE_N = 7;
export const AliveDots: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  p: number; // 0..1 light
}> = ({ x, y, w, h, p }) => {
  const cols = 4;
  const rows = 2;
  const cw = w / cols;
  const ch = h / rows;
  const idx = [1, 4, 7, 9, 11, 14, 15]; // 7 of the 8, scattered
  return (
    <>
      {idx.map((i, k) => {
        const c = Math.floor(i / cols);
        const r = i % cols;
        const lit = stag(clamp01(p), rnd(k * 3 + 1));
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: x + r * cw + cw / 2 - 9,
              top: y + c * ch + ch / 2 - 9,
              width: 18,
              height: 18,
              borderRadius: '50%',
              background: LIT,
              opacity: 0.18 + 0.82 * lit,
              boxShadow: lit > 0.4 ? `0 0 ${Math.round(16 * lit)}px rgba(99,102,241,0.6)` : 'none',
              transform: `scale(${1 + 0.12 * lit})`,
            }}
          />
        );
      })}
    </>
  );
};
