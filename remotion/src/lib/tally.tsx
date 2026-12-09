// Tally kit — the "numbers that don't feel real" niche lib (IDEAS #15).
// The canvas is ONE field of 100 dots: every dot is a fixed slice of everyone who has
// ever been born, so the drawing itself can carry a ratio. Three independent, seeded,
// staggered progresses drive it (light = the ones alive now, gone = the ones already
// dead, wave = "everyone was alive once too"), which means a given frame always renders
// the same pixels — nothing here is time- or random-dependent inside the render.
// First used by shorts/short-13-bodycount; generic enough for any "scale" short.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { FONT_BODY, FONT_DISPLAY } from '../fonts';
import { EASE_OUT, prog } from './shorts';

// -----------------------------------------------------------------------------
// THE NUMBERS — Population Reference Bureau 2022 (Kaneda & Haub). One source of
// truth: counters, chips and the stamp all read from here at render time.
// -----------------------------------------------------------------------------
export const HUMANITY = {
  births: 117_000_000_000,
  dead: 109_000_000_000,
  // 8.2 billion — the current population, which is what makes 109 : 8.2 = 13.3 ("thirteen
  // to one") and 8.2 / 117.2 = 7.0% ("seven percent") both come out exactly as said. The VO
  // rounds it to "8 billion", the way every source that quotes 117 does.
  alive: 8_200_000_000,
  dots: 100,
  perDot: 1_170_000_000,
} as const;

export const DEAD_TO_ALIVE = HUMANITY.dead / HUMANITY.alive; // 13.29 -> "thirteen to one"
export const ALIVE_SHARE = HUMANITY.alive / (HUMANITY.dead + HUMANITY.alive); // 0.0700

export const BASE = '#252a35';
export const GONE = '#e8879f';
export const LIT = '#6366f1';
export const FLASH = '#8f9bff';

// which dots are lit = the ~7% alive today, scattered across the field on purpose
// (rows 0-6, so the stamp can sit over the lower rows without hiding one)
export const ALIVE_IDX = [2, 13, 25, 37, 44, 58, 69];
const ALIVE = new Set(ALIVE_IDX);

// ---- seeded helpers, computed ONCE at module level --------------------------------
const rnd = (i: number) => {
  const x = Math.sin((i + 1) * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
const ALIVE_OFF = ALIVE_IDX.map((_, i) => rnd(i * 7 + 3));
// gone/wave sweep left -> right with a little seeded jitter, so it reads as a wave
const SWEEP = Array.from({ length: 100 }, (_, i) => ((i % 10) / 9) * 0.75 + rnd(i) * 0.25);

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

// staggered 0..1 for one element: off in [0,1] sets its place in the queue
const stag = (p: number, off: number, span = 0.6) => clamp01(p * (1 + span) - off * span);

// travelling band: lights as the sweep arrives, settles back after it passes
const band = (p: number, off: number, w = 0.3) => {
  const s = -w + p * (1 + 2 * w);
  const d = Math.abs(s - off);
  return d >= w ? 0 : 1 - d / w;
};

const rgbOf = (c: string) => {
  // accepts '#rrggbb' AND the 'rgb(r, g, b)' this function itself returns — feeding a
  // mixed colour back in is exactly what the wave does, and parsing it as hex gave NaN
  // (invisible dots) the first time.
  if (c[0] === '#') {
    return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  }
  const n = c.match(/\d+/g);
  return n ? [Number(n[0]), Number(n[1]), Number(n[2])] : [0, 0, 0];
};
const mixHex = (a: string, b: string, t: number) => {
  const [r1, g1, b1] = rgbOf(a);
  const [r2, g2, b2] = rgbOf(b);
  const k = clamp01(t);
  return `rgb(${Math.round(r1 + (r2 - r1) * k)}, ${Math.round(g1 + (g2 - g1) * k)}, ${Math.round(b1 + (b2 - b1) * k)})`;
};

// -----------------------------------------------------------------------------
// DOT FIELD — the persistent canvas.
// -----------------------------------------------------------------------------
export const DotField: React.FC<{
  x: number;
  y: number;
  cell: number;
  size: number;
  light: number; // 0..1 the alive dots lighting up
  gone: number; // 0..1 the rest turning "already gone"
  wave: number; // 0..1 the travelling "was alive once" sweep
  pulse?: number; // 0..1 the alive dots swelling on their cue
}> = ({ x, y, cell, size, light, gone, wave, pulse = 0 }) => {
  return (
    <>
      {Array.from({ length: 100 }, (_, i) => {
        const alive = ALIVE.has(i);
        const lp = alive ? stag(light, ALIVE_OFF[ALIVE_IDX.indexOf(i)]) : 0;
        const gp = alive ? 0 : stag(gone, SWEEP[i]);
        const wp = alive ? 0 : band(wave, SWEEP[i]);

        let c = mixHex(BASE, GONE, gp);
        if (wp > 0) c = mixHex(c, FLASH, wp);
        if (alive) c = mixHex(BASE, LIT, lp);

        const s = alive ? 1 + 0.14 * pulse * lp : 1;
        const glow = alive && lp > 0.4 ? `0 0 ${Math.round(20 * lp)}px rgba(99,102,241,${0.5 * lp})` : 'none';
        const col = i % 10;
        const row = Math.floor(i / 10);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x + col * cell + (cell - size) / 2,
              top: y + row * cell + (cell - size) / 2,
              width: size,
              height: size,
              borderRadius: '50%',
              background: c,
              transform: `scale(${s})`,
              boxShadow: glow,
            }}
          />
        );
      })}
    </>
  );
};

// -----------------------------------------------------------------------------
// CHIP — label + value pill (StatChip, but it can also LEAVE).
// -----------------------------------------------------------------------------
export const Chip: React.FC<{
  label: string;
  value: string;
  color?: string;
  x: number;
  y: number;
  w?: number;
  at?: number;
  until?: number;
  opacity?: number;
}> = ({ label, value, color = '#f5d76e', x, y, w = 420, at = 0, until, opacity = 1 }) => {
  const f = useCurrentFrame();
  const inn = EASE_OUT(prog(f, at, at + 10));
  const out = until === undefined ? 1 : 1 - prog(f, until - 10, until);
  const o = inn * out * opacity;
  if (o <= 0.01) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        opacity: o,
        transform: `translateY(${(1 - inn) * 16}px)`,
        background: 'rgba(12,14,20,0.9)',
        border: `2px solid ${color}66`,
        borderLeft: `10px solid ${color}`,
        borderRadius: 18,
        padding: '18px 24px',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 25, letterSpacing: 3, color, textTransform: 'uppercase' }}>
        {label}
      </div>
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 34, color: '#fff', marginTop: 6, lineHeight: 1.2 }}>
        {value}
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// RATIO STAMP — the hero label that lands on the reveal (13 : 1).
// -----------------------------------------------------------------------------
export const RatioStamp: React.FC<{
  ratio: string;
  sub: string;
  at?: number;
  until?: number;
  x?: number;
  y?: number;
  color?: string;
}> = ({ ratio, sub, at = 0, until, x = 540, y = 1040, color = '#f5d76e' }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 9);
  const out = until === undefined ? 1 : 1 - prog(f, until - 10, until);
  const o = p * out;
  if (o <= 0.01) return null;
  const scale = 1.6 - 0.6 * EASE_OUT(p);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(-6deg) scale(${scale})`,
        opacity: o,
        textAlign: 'center',
        fontFamily: FONT_DISPLAY,
        fontWeight: 700,
        color,
        border: `7px solid ${color}`,
        borderRadius: 20,
        padding: '14px 40px 18px',
        background: 'rgba(10,10,14,0.78)',
        boxShadow: '0 10px 60px rgba(0,0,0,0.55)',
        whiteSpace: 'nowrap',
      }}
    >
      <div style={{ fontSize: 96, letterSpacing: 4, lineHeight: 1 }}>{ratio}</div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 26, fontWeight: 600, letterSpacing: 5, marginTop: 8, color: 'rgba(255,255,255,0.8)' }}>
        {sub}
      </div>
    </div>
  );
};

// a swell that rises, holds and falls — a chip/dot reacting to its own spoken word
export const bump = (f: number, a: number, b: number) => Math.min(prog(f, a, a + 5), 1 - prog(f, b - 9, b));
