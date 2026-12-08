// Brain kit — persistent node/synapse canvas + storage, time and power instruments.
// Every on-screen number derives from BRAIN so the picture cannot disagree with the script.
import React from 'react';
import { Easing } from 'remotion';
import { prog } from './shorts';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO } from '../fonts';

export const BRAIN = {
  neurons: 86_000_000_000,
  synapses: 100_000_000_000,
  petabytes: 2.5,
  gigabytes: 2_500_000,
  bitsPerSynapse: 4.7,
  tvHours: 3_000_000,
  yearsNonstop: 342,
  watts: 20,
  bulbWatts: 100,
} as const;

const GOLD = '#f5d76e';
const INDIGO = '#6366f1';
const VIOLET = '#9b7cc4';
const TEAL = '#4db8a8';

const rand = (seed: number): number => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

type Node = { x: number; y: number; r: number };
type Edge = { a: number; b: number; d: number };

const NODES: Node[] = (() => {
  const out: Node[] = [];
  let seed = 1;
  while (out.length < 330 && seed < 20000) {
    seed += 1;
    const th = rand(seed * 1.3) * Math.PI * 2;
    const rad = Math.sqrt(rand(seed * 2.7));
    const x = Math.cos(th) * rad * 292;
    const y = Math.sin(th) * rad * 236;
    // carve the brain stem notch so the blob reads as a brain, not an egg
    if (y > 140 && Math.abs(x) < 74) continue;
    out.push({ x, y, r: 2.4 + rand(seed * 3.1) * 3.1 });
  }
  return out;
})();

const BRAIN_OUTLINE =
  'M -262 10 C -280 -70 -240 -150 -170 -185 C -130 -215 -70 -222 -30 -205 ' +
  'C 0 -235 60 -235 95 -205 C 160 -225 230 -180 245 -115 C 275 -40 265 40 235 95 ' +
  'C 215 145 160 175 105 175 C 70 195 20 192 -10 172 C -60 195 -125 180 -155 145 ' +
  'C -215 140 -275 80 -262 10 Z';


const EDGES: Edge[] = (() => {
  const out: Edge[] = [];
  NODES.forEach((n, i) => {
    const near = NODES.map((m, j) => ({ j, d: Math.hypot(m.x - n.x, m.y - n.y) }))
      .filter((o) => o.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);
    near.forEach((o) => {
      if (o.d < 150 && i < o.j) out.push({ a: i, b: o.j, d: o.d });
    });
  });
  return out;
})();

const PULSE_EDGES = EDGES.filter((_, i) => i % 11 === 3).slice(0, 26);

// Frame context so the lib stays frame-pure without importing useCurrentFrame in every leaf.
export const FrameCtx = React.createContext(0);

export const BrainCloud: React.FC<{
  x: number;
  y: number;
  w: number;
  opacity?: number;
  activity?: number;
  hot?: number;
  dim?: number;
}> = ({ x, y, w, opacity = 1, activity = 0, hot = 0, dim = 1 }) => {
  const frame = React.useContext(FrameCtx);
  const scale = w / 720;
  const h = 600 * scale;
  const breathe = 1 + 0.012 * Math.sin((frame / 30) * 1.1);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `translate(-50%,-50%) scale(${breathe})`,
        opacity,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: '-12%',
          borderRadius: '50%',
          background: `radial-gradient(circle at 50% 45%, rgba(99,102,241,${0.2 + 0.22 * dim}) 0%, rgba(155,124,196,${0.08 + 0.1 * dim}) 45%, transparent 72%)`,
          filter: 'blur(6px)',
        }}
      />
      <svg viewBox="-360 -300 720 600" width="100%" height="100%" style={{ position: 'relative' }}>
        <path
          d={BRAIN_OUTLINE}
          fill={`rgba(99,102,241,${0.04 + 0.05 * dim})`}
          stroke={VIOLET}
          strokeWidth={2.4}
          opacity={0.3 + 0.25 * dim + 0.2 * hot}
        />
        <path
          d="M -4 -212 C -26 -90 14 40 -8 176"
          fill="none"
          stroke={VIOLET}
          strokeWidth={1.6}
          opacity={0.16 + 0.14 * dim}
        />
        {EDGES.map((e, i) => {
          const a = NODES[e.a];
          const b = NODES[e.b];
          const live = (i * 37) % 100 < 34 ? 1 : 0;
          return (
            <line
              key={i}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={live ? VIOLET : INDIGO}
              strokeWidth={1.3}
              opacity={(0.09 + 0.22 * activity) * (0.4 + 0.6 * dim) + 0.2 * hot}
            />
          );
        })}
        {NODES.map((n, i) => {
          const seedN = rand(i * 5.3 + 9);
          const flash = 0.5 + 0.5 * Math.sin(frame / (9 + seedN * 12) + seedN * 6.28);
          const hotNode = hot > 0 && i % 9 === 0;
          return (
            <circle
              key={i}
              cx={n.x}
              cy={n.y}
              r={n.r}
              fill={hotNode ? GOLD : i % 7 === 0 ? TEAL : '#c8c6ff'}
              opacity={(0.3 + 0.5 * flash * activity) * dim + (hotNode ? 0.3 * hot : 0)}
            />
          );
        })}
        {PULSE_EDGES.map((e, i) => {
          const a = NODES[e.a];
          const b = NODES[e.b];
          const u = (frame / (46 + (i % 5) * 9) + rand(i * 2.9 + 1)) % 1;
          const px = a.x + (b.x - a.x) * u;
          const py = a.y + (b.y - a.y) * u;
          return (
            <circle
              key={i}
              cx={px}
              cy={py}
              r={3.4}
              fill={GOLD}
              opacity={activity * (1 - Math.abs(u - 0.5) * 0.7) * (0.4 + 0.6 * dim)}
            />
          );
        })}
      </svg>
    </div>
  );
};

// =============================================================================
// PETABYTE METER — 25 segments = 0.1 PB each. Full at frame 0 (the thumbnail).
// =============================================================================
export const PetabyteMeter: React.FC<{
  x: number;
  y: number;
  w: number;
  p: number;
  opacity?: number;
  color?: string;
}> = ({ x, y, w, p, opacity = 1, color = GOLD }) => {
  const SEG = 25;
  const gap = 6;
  const seg = (w - gap * (SEG - 1)) / SEG;
  const lit = p * SEG;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity }}>
      <div style={{ display: 'flex', gap, alignItems: 'center' }}>
        {Array.from({ length: SEG }, (_, i) => {
          const on = Math.max(0, Math.min(1, lit - i));
          return (
            <div
              key={i}
              style={{
                width: seg,
                height: 26,
                borderRadius: 5,
                background: on > 0 ? color : 'rgba(255,255,255,0.08)',
                opacity: 0.22 + 0.78 * on,
                boxShadow: on > 0.99 ? `0 0 14px ${color}55` : 'none',
              }}
            />
          );
        })}
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 14,
          fontFamily: FONT_BODY,
          fontWeight: 600,
          fontSize: 22,
          letterSpacing: 3,
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.6)',
        }}
      >
        <span>0</span>
        <span style={{ color }}>2.5 PETABYTES</span>
      </div>
    </div>
  );
};

// =============================================================================
// STAT ROW — big derived number + label (neurons / synapses / hours).
// =============================================================================
export const StatRow: React.FC<{
  value: string;
  label: string;
  y: number;
  p: number;
  color?: string;
  size?: number;
  unitColor?: string;
}> = ({ value, label, y, p, color = GOLD, size = 76, unitColor }) => {
  if (p <= 0.01) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        top: y,
        textAlign: 'center',
        opacity: p,
        transform: `translateY(${(1 - Easing.bezier(0.33, 1, 0.68, 1)(p)) * 16}px)`,
      }}
    >
      <div
        style={{
          fontFamily: FONT_MONO,
          fontWeight: 700,
          fontSize: size,
          color,
          lineHeight: 1,
          letterSpacing: -1,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontFamily: FONT_BODY,
          fontWeight: 600,
          fontSize: 24,
          letterSpacing: 5,
          textTransform: 'uppercase',
          color: unitColor ?? 'rgba(255,255,255,0.62)',
          marginTop: 10,
        }}
      >
        {label}
      </div>
    </div>
  );
};

// =============================================================================
// POWER GAUGE — semicircle 0..100 W, needle at p*watts. 20 W is the point.
// =============================================================================
export const PowerGauge: React.FC<{
  x: number;
  y: number;
  r: number;
  p: number;
  watts: number;
  max?: number;
}> = ({ x, y, r, p, watts, max = BRAIN.bulbWatts }) => {
  const len = Math.PI * r;
  const shown = max * p;
  const angle = Math.PI - p * Math.PI;
  const nx = x + Math.cos(angle) * (r - 26);
  const ny = y - Math.sin(angle) * (r - 26);
  return (
    <svg
      viewBox="0 0 1080 1920"
      width={1080}
      height={1920}
      style={{ position: 'absolute', left: 0, top: 0 }}
    >
      <path
        d={`M ${x - r} ${y} A ${r} ${r} 0 0 1 ${x + r} ${y}`}
        fill="none"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth={22}
        strokeLinecap="round"
      />
      <path
        d={`M ${x - r} ${y} A ${r} ${r} 0 0 1 ${x + r} ${y}`}
        fill="none"
        stroke={GOLD}
        strokeWidth={22}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - p)}
        opacity={0.9}
      />
      <line x1={x} y1={y} x2={nx} y2={ny} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
      <circle cx={x} cy={y} r={13} fill="#fff" />
      <text x={x - r} y={y + 46} fill="rgba(255,255,255,0.45)" fontFamily={FONT_BODY} fontSize={22} textAnchor="middle">
        0
      </text>
      <text x={x + r} y={y + 46} fill="rgba(255,255,255,0.45)" fontFamily={FONT_BODY} fontSize={22} textAnchor="middle">
        {max} W
      </text>
      <text x={x} y={y - 34} fill={GOLD} fontFamily={FONT_MONO} fontSize={72} fontWeight={700} textAnchor="middle">
        {shown.toFixed(0)} W
      </text>
    </svg>
  );
};

// =============================================================================
// BULB — small icon used in the 20 W vs 100 W comparison row.
// =============================================================================
export const Bulb: React.FC<{ x: number; y: number; size: number; on: number; color?: string }> = ({
  x,
  y,
  size,
  on,
  color = GOLD,
}) => (
  <svg width={size} height={size * 1.1} viewBox="0 0 100 110" style={{ position: 'absolute', left: x, top: y }}>
    <circle cx={50} cy={44} r={30} fill={`${color}${on > 0.5 ? '33' : '11'}`} stroke={color} strokeWidth={4} opacity={0.4 + 0.6 * on} />
    <path d="M38 72 h24 v10 a6 6 0 0 1 -6 6 h-12 a6 6 0 0 1 -6 -6 z" fill={color} opacity={0.4 + 0.6 * on} />
    <path d="M42 58 q8 -14 16 0" fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" opacity={0.5 + 0.5 * on} />
  </svg>
);
