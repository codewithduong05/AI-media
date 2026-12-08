// Shared kit for the "everyday objects" shorts series (short-32..36).
// Layered stage, minimal character eyes, info cards and reveal rings.
// Everything is frame-driven — no state, no CSS animation.
import React from 'react';
import { AbsoluteFill, Easing, useCurrentFrame } from 'remotion';
import { ShortsBackdrop, prog } from './shorts';
import { FONT_BODY, FONT_DISPLAY } from '../fonts';

export const EASE = Easing.bezier(0.33, 1, 0.68, 1);

const seeded = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
const MOTES = Array.from({ length: 22 }).map((_, i) => ({
  x: 40 + seeded(i) * 1000,
  y: 240 + seeded(i + 40) * 1180,
  r: 1.6 + seeded(i + 80) * 3.2,
  s: 0.006 + seeded(i + 120) * 0.014,
  o: 0.18 + seeded(i + 160) * 0.42,
}));

// =============================================================================
// LAYERED STAGE — depth bands, slow gradient blobs, dotted grid, floating motes.
// =============================================================================
export const LayeredStage: React.FC<{
  base?: string;
  glow?: string;
  accent?: string;
}> = ({ base = '#0d1117', glow = '#1d2a42', accent = '#6366F1' }) => {
  const f = useCurrentFrame();
  const a = Math.sin(f * 0.006) * 44;
  const b = Math.sin(f * 0.009 + 1.2) * 72;
  const c = Math.sin(f * 0.004 + 2.4) * 28;
  return (
    <AbsoluteFill>
      <ShortsBackdrop base={base} glow={glow} />
      <div style={{ position: 'absolute', left: -240 + a, top: 200, width: 820, height: 820, borderRadius: '50%', background: `radial-gradient(circle, ${accent}26 0%, transparent 68%)`, filter: 'blur(18px)' }} />
      <div style={{ position: 'absolute', right: -300 + b, top: 820, width: 900, height: 900, borderRadius: '50%', background: `radial-gradient(circle, ${glow}44 0%, transparent 66%)`, filter: 'blur(22px)' }} />
      <div style={{ position: 'absolute', left: -100 + c, top: -180, width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 70%)' }} />
      {/* dotted grid — slow parallax drift */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,0.085) 1.6px, transparent 1.6px)', backgroundSize: '56px 56px', opacity: 0.36, transform: `translateY(${Math.sin(f * 0.005) * 12}px)` }} />
      {/* three depth bands */}
      <div style={{ position: 'absolute', left: -160 + a * 0.5, right: -160, top: 1080, height: 4, background: `linear-gradient(90deg, transparent, ${accent}55, transparent)` }} />
      <div style={{ position: 'absolute', left: -200 + b * 0.4, right: -200, top: 1290, height: 2, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.13), transparent)' }} />
      <div style={{ position: 'absolute', left: -220 + c * 0.6, right: -220, top: 700, height: 2, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent)' }} />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
        {MOTES.map((m, i) => (
          <circle key={i} cx={m.x + Math.sin(f * m.s) * 16} cy={m.y + Math.cos(f * m.s * 0.8) * 22} r={m.r} fill="#ffffff" opacity={m.o * (0.6 + 0.4 * Math.sin(f * 0.02 + i))} />
        ))}
      </svg>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 118% 84% at 50% 44%, transparent 54%, rgba(0,0,0,0.62) 100%)' }} />
    </AbsoluteFill>
  );
};

// =============================================================================
// EYES — two tiny, calm "character" eyes that blink and glance, inside an SVG.
// =============================================================================
export const Eyes: React.FC<{
  x: number;
  y: number;
  gap?: number;
  size?: number;
  color?: string;
  blinkEvery?: number;
  look?: number;
}> = ({ x, y, gap = 34, size = 10, color = '#141c2a', blinkEvery = 126, look = 0 }) => {
  const f = useCurrentFrame();
  const phase = f % blinkEvery;
  const lid = phase < 4
    ? 1 - 0.86 * prog(phase, 0, 2.4)
    : phase < 8
      ? 0.14 + 0.86 * prog(phase, 4, 8)
      : 1;
  const dx = Math.sin(f * 0.02) * 2.4 + look;
  const rx = size;
  const ry = Math.max(1.4, size * 1.22 * lid);
  return (
    <g>
      <ellipse cx={x - gap / 2 + dx} cy={y} rx={rx} ry={ry} fill={color} />
      <ellipse cx={x + gap / 2 + dx} cy={y} rx={rx} ry={ry} fill={color} />
      <circle cx={x - gap / 2 + dx - rx * 0.3} cy={y - ry * 0.35} r={Math.min(2.6, rx * 0.25 * lid)} fill="rgba(255,255,255,0.85)" />
      <circle cx={x + gap / 2 + dx - rx * 0.3} cy={y - ry * 0.35} r={Math.min(2.6, rx * 0.25 * lid)} fill="rgba(255,255,255,0.85)" />
    </g>
  );
};

// =============================================================================
// INFO CARD — beat evidence card (label + big value), centered on x.
// =============================================================================
export const InfoCard: React.FC<{
  x?: number;
  y: number;
  w?: number;
  title: string;
  value: string;
  color?: string;
  opacity?: number;
  h?: number;
}> = ({ x = 540, y, w = 800, title, value, color = '#f5d76e', opacity = 1, h = 116 }) => {
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, marginLeft: -w / 2, opacity }}>
      <div style={{ height: h, borderRadius: 16, background: 'rgba(13,17,23,0.9)', border: `2px solid ${color}66`, boxShadow: '0 12px 40px rgba(0,0,0,0.4)', padding: '14px 26px', boxSizing: 'border-box' }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, letterSpacing: 3, textTransform: 'uppercase', color }}>{title}</div>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 34, color: '#fff', marginTop: 6, lineHeight: 1.1 }}>{value}</div>
      </div>
    </div>
  );
};

// =============================================================================
// RING PULSE — expanding outline ring used on reveal beats.
// =============================================================================
export const RingPulse: React.FC<{
  cx: number;
  cy: number;
  at: number;
  dur?: number;
  r0?: number;
  r1?: number;
  color?: string;
}> = ({ cx, cy, at, dur = 22, r0 = 20, r1 = 120, color = '#f5d76e' }) => {
  const f = useCurrentFrame();
  const t = prog(f, at, at + dur);
  if (t <= 0 || t >= 1) return null;
  const r = r0 + (r1 - r0) * EASE(t);
  return <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={6 * (1 - t) + 1} opacity={0.9 * (1 - t)} />;
};
