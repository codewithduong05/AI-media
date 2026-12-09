// High-voltage insulator kit — the "umbrella sheds" story, reusable for any
// electrical-safety / creepage-distance short. All pixels are SVG drawn here;
// no images, no paid APIs. Frame-based only (no state, no timers).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { evolvePath } from '@remotion/paths';
import { prog } from './shorts';

export const INSULATOR = {
  shedCount: 4,
  minCreepageMmPerKv: '20–25',
  wetFlashoverDropPct: 50,
  rainPeriodFrames: 150,
} as const;

const PORCELAIN_TOP = '#eef6f2';
const PORCELAIN_BOTTOM = '#8fa9a4';
const METAL_TOP = '#c8d1d9';
const METAL_BOTTOM = '#5e6873';
const GOLD = '#f5d76e';
const TEAL = '#4db8a8';
const RED = '#ff6b5e';

const clamp01 = (v: number) => Math.max(0, Math.min(1, isFinite(v) ? v : 0));
const seededRandom = (seed: number) => {
  const x = Math.sin(seed * 9999.21) * 10000;
  return x - Math.floor(x);
};

// Pre-generated at module level — never recomputed during a frame render.
const RAIN = Array.from({ length: 46 }, (_, i) => ({
  x: 40 + seededRandom(i * 3 + 1) * 920,
  len: 16 + seededRandom(i * 3 + 2) * 34,
  speed: 0.65 + seededRandom(i * 3 + 3) * 0.9,
  offset: seededRandom(i * 7 + 5),
  alpha: 0.18 + seededRandom(i * 11 + 7) * 0.34,
}));
const DIRT = Array.from({ length: 34 }, (_, i) => ({
  x: 96 + seededRandom(i * 5 + 2) * 108,
  y: 110 + seededRandom(i * 5 + 3) * 260,
  r: 1.2 + seededRandom(i * 5 + 4) * 2.4,
}));

const SHED_Y = [118, 188, 258, 328];

// The leakage current hugs the surface: crown -> out to each shed lip -> back
// into the core -> further down. Alternating sides = the long creepage path.
const CREEPAGE_PATH =
  'M150 26 C150 58 96 66 96 98 C96 120 122 124 150 130 ' +
  'C184 138 214 150 214 170 C214 190 182 196 150 202 ' +
  'C118 208 88 220 88 240 C88 260 118 266 150 272 ' +
  'C184 278 216 290 216 310 C216 330 184 336 150 342 ' +
  'C118 348 88 358 88 378 C88 396 122 402 150 408';

const shedPath = (y: number) =>
  `M150 ${y - 17} C127 ${y - 17} 108 ${y - 8} 97 ${y + 5} ` +
  `L71 ${y + 26} C65 ${y + 33} 71 ${y + 42} 83 ${y + 39} ` +
  `L217 ${y + 39} C229 ${y + 42} 235 ${y + 33} 229 ${y + 26} ` +
  `L203 ${y + 5} C192 ${y - 8} 173 ${y - 17} 150 ${y - 17} Z`;

// -----------------------------------------------------------------------------
// InsulatorDrawing — a pin-type porcelain insulator in a 300×440 coordinate space.
// pSheds drives a rewind (0 = plain cylinder, 1 = four full sheds).
// wet = conductive film + dust; leak = creepage trace; dry = dry underside glow.
// -----------------------------------------------------------------------------
export const InsulatorDrawing: React.FC<{
  pSheds?: number;
  wet?: number;
  leak?: number;
  dry?: number;
  bolt?: number;
  leakColor?: string;
  idPrefix?: string;
}> = ({ pSheds = 1, wet = 0, leak = 0, dry = 0, bolt = 0, leakColor = GOLD, idPrefix = 'ins' }) => {
  const shedP = clamp01(pSheds);
  const wetP = clamp01(wet);
  const dryP = clamp01(dry);
  const leakP = clamp01(leak);
  const boltP = clamp01(bolt);
  const { strokeDasharray, strokeDashoffset } = evolvePath(leakP, CREEPAGE_PATH);

  return (
    <g>
      <defs>
        <linearGradient id={`${idPrefix}-porc`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={PORCELAIN_TOP} />
          <stop offset="55%" stopColor="#cdded8" />
          <stop offset="100%" stopColor={PORCELAIN_BOTTOM} />
        </linearGradient>
        <linearGradient id={`${idPrefix}-metal`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={METAL_BOTTOM} />
          <stop offset="45%" stopColor={METAL_TOP} />
          <stop offset="100%" stopColor={METAL_BOTTOM} />
        </linearGradient>
        <linearGradient id={`${idPrefix}-film`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6fc7f5" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#3b9df8" stopOpacity="0.55" />
        </linearGradient>
      </defs>

      {/* metal pin + crown */}
      <rect x={132} y={0} width={36} height={28} rx={7} fill={`url(#${idPrefix}-metal)`} />
      <path
        d="M150 20 C112 20 92 46 92 76 C92 98 112 110 150 112 C188 110 208 98 208 76 C208 46 188 20 150 20 Z"
        fill={`url(#${idPrefix}-porc)`}
        stroke="rgba(255,255,255,0.55)"
        strokeWidth={2}
      />
      {/* core column */}
      <rect x={124} y={96} width={52} height={286} rx={18} fill={`url(#${idPrefix}-porc)`} />
      <rect x={130} y={100} width={10} height={278} rx={5} fill="rgba(255,255,255,0.26)" />
      <rect x={166} y={100} width={8} height={278} rx={4} fill="rgba(10,20,24,0.16)" />

      {/* the stacked sheds (umbrellas) */}
      {SHED_Y.map((y, i) => {
        const p = clamp01(prog(shedP, i * 0.12, i * 0.12 + 0.46));
        const sx = 0.55 + 0.45 * p;
        const sy = 0.8 + 0.2 * p;
        return (
          <g
            key={i}
            transform={`translate(150 ${y}) scale(${sx} ${sy}) translate(-150 ${-y})`}
            opacity={p}
          >
            <path d={shedPath(y)} fill={`url(#${idPrefix}-porc)`} stroke="rgba(255,255,255,0.62)" strokeWidth={2.2} />
            <path
              d={`M96 ${y + 7} C120 ${y - 9} 180 ${y - 9} 204 ${y + 7}`}
              fill="none"
              stroke="rgba(255,255,255,0.6)"
              strokeWidth={3}
              strokeLinecap="round"
            />
            <path
              d={`M78 ${y + 35} Q150 ${y + 47} 222 ${y + 35}`}
              fill="none"
              stroke="rgba(20,40,45,0.32)"
              strokeWidth={3}
              strokeLinecap="round"
            />
            {/* dry underside — the umbrella effect */}
            {dryP > 0.01 ? (
              <path
                d={`M79 ${y + 40} Q150 ${y + 58} 221 ${y + 40}`}
                fill="none"
                stroke={TEAL}
                strokeWidth={7}
                strokeOpacity={dryP * 0.9}
                strokeLinecap="round"
                style={{ filter: `blur(${2 + dryP * 4}px)` }}
              />
            ) : null}
          </g>
        );
      })}

      {/* bottom pin into the crossarm */}
      <rect x={136} y={382} width={28} height={42} rx={6} fill={`url(#${idPrefix}-metal)`} />

      {/* wet film + pollution */}
      {wetP > 0.01 ? (
        <g opacity={wetP}>
          <path d={shedPath(SHED_Y[0])} fill={`url(#${idPrefix}-film)`} />
          <path d={shedPath(SHED_Y[1])} fill={`url(#${idPrefix}-film)`} />
          <path d={shedPath(SHED_Y[2])} fill={`url(#${idPrefix}-film)`} />
          <path d={shedPath(SHED_Y[3])} fill={`url(#${idPrefix}-film)`} />
          {DIRT.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#a8845a" opacity={0.55} />
          ))}
        </g>
      ) : null}

      {/* the animated creepage path */}
      {leakP > 0.005 ? (
        <g>
          <path
            d={CREEPAGE_PATH}
            fill="none"
            stroke={leakColor}
            strokeWidth={20}
            strokeOpacity={0.28}
            strokeLinecap="round"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            style={{ filter: 'blur(9px)' }}
          />
          <path
            d={CREEPAGE_PATH}
            fill="none"
            stroke={leakColor}
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
          />
        </g>
      ) : null}

      {/* the blocked lightning jab in the hook */}
      {boltP > 0.01 ? (
        <g opacity={boltP}>
          <path
            d="M150 14 L139 44 L162 62 L146 86 L160 104"
            fill="none"
            stroke={RED}
            strokeWidth={11}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ filter: 'blur(8px)' }}
          />
          <path
            d="M150 14 L139 44 L162 62 L146 86 L160 104"
            fill="none"
            stroke="#ffe9d6"
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx={160} cy={104} r={11} fill="none" stroke={RED} strokeWidth={4} />
        </g>
      ) : null}
    </g>
  );
};

export const InsulatorSvg: React.FC<{
  width?: number;
  pSheds?: number;
  wet?: number;
  leak?: number;
  dry?: number;
  bolt?: number;
  leakColor?: string;
  idPrefix?: string;
  opacity?: number;
  style?: React.CSSProperties;
}> = ({ width = 320, opacity = 1, idPrefix = 'ins', style, ...rest }) => (
  <svg
    width={width}
    height={width * (440 / 300)}
    viewBox="0 0 300 440"
    style={{ opacity, overflow: 'visible', ...style }}
  >
    <InsulatorDrawing idPrefix={idPrefix} {...rest} />
  </svg>
);

// -----------------------------------------------------------------------------
// Utility props — the stage furniture around the insulator.
// -----------------------------------------------------------------------------
export const RainField: React.FC<{
  width?: number;
  height?: number;
  opacity?: number;
  speed?: number;
  color?: string;
  loopBlend?: number; // 1 at the final frame -> snaps phase back to frame 0
}> = ({ width = 1080, height = 1920, opacity = 1, speed = 1, color = '#9fd8ef', loopBlend = 0 }) => {
  const frame = useCurrentFrame();
  const period = INSULATOR.rainPeriodFrames;
  if (opacity <= 0.01) return null;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ opacity, position: 'absolute', left: 0, top: 0 }}>
      {RAIN.map((d, i) => {
        const p = (((frame * speed * d.speed + d.offset * period) % period) / period) * (1 - clamp01(loopBlend));
        const y = -80 + p * (height + 160);
        return (
          <line
            key={i}
            x1={d.x}
            y1={y}
            x2={d.x - 7}
            y2={y + d.len}
            stroke={color}
            strokeWidth={1.7}
            strokeOpacity={d.alpha}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

export const UmbrellaIcon: React.FC<{ size?: number; opacity?: number; color?: string; glow?: number }> = ({
  size = 150,
  opacity = 1,
  color = GOLD,
  glow = 0,
}) => (
  <svg width={size} height={size * 0.95} viewBox="0 0 120 114" style={{ opacity, overflow: 'visible' }}>
    <g fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M8 56 C8 26 32 7 60 7 C88 7 112 26 112 56 C99 47 91 60 78 53 C68 47 62 60 52 53 C40 47 31 60 20 53 Z"
        style={{ filter: glow > 0.01 ? `drop-shadow(0 0 ${8 * glow}px ${color})` : undefined }}
      />
      <path d="M60 7 L60 94 Q60 106 73 100" />
    </g>
  </svg>
);

export const SmoothRod: React.FC<{ width?: number; opacity?: number }> = ({ width = 150, opacity = 1 }) => (
  <svg width={width} height={width * 3} viewBox="0 0 120 360" style={{ opacity }}>
    <defs>
      <linearGradient id="rod-porc" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor={PORCELAIN_BOTTOM} />
        <stop offset="45%" stopColor={PORCELAIN_TOP} />
        <stop offset="100%" stopColor={PORCELAIN_BOTTOM} />
      </linearGradient>
    </defs>
    <rect x={46} y={0} width={28} height={22} rx={5} fill="#9aa5af" />
    <rect x={36} y={20} width={48} height={320} rx={20} fill="url(#rod-porc)" stroke="rgba(255,255,255,0.5)" strokeWidth={2} />
    <rect x={44} y={28} width={9} height={304} rx={4} fill="rgba(255,255,255,0.25)" />
    <rect x={46} y={338} width={28} height={22} rx={5} fill="#8a949e" />
  </svg>
);

export const FlashArc: React.FC<{ width?: number; opacity?: number }> = ({ width = 150, opacity = 1 }) => (
  <svg width={width} height={width * 3} viewBox="0 0 120 360" style={{ opacity, overflow: 'visible' }}>
    <path
      d="M60 6 L42 68 L74 126 L38 188 L72 250 L44 310 L60 352"
      fill="none"
      stroke={RED}
      strokeWidth={17}
      strokeOpacity={0.4}
      strokeLinejoin="round"
      style={{ filter: 'blur(10px)' }}
    />
    <path
      d="M60 6 L42 68 L74 126 L38 188 L72 250 L44 310 L60 352"
      fill="none"
      stroke="#fff2e2"
      strokeWidth={5}
      strokeLinejoin="round"
    />
  </svg>
);

export const PoleScene: React.FC<{ opacity?: number; scale?: number }> = ({ opacity = 1, scale = 1 }) => (
  <svg
    width={900}
    height={620}
    viewBox="0 0 900 620"
    style={{ opacity, transform: `scale(${scale})`, transformOrigin: '50% 50%' }}
  >
    <defs>
      <linearGradient id="pole-wood" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#4b3b2f" />
        <stop offset="50%" stopColor="#8a6f55" />
        <stop offset="100%" stopColor="#4b3b2f" />
      </linearGradient>
    </defs>
    {/* crossarm + pole */}
    <rect x={420} y={230} width={60} height={380} rx={8} fill="url(#pole-wood)" />
    <rect x={210} y={196} width={480} height={26} rx={6} fill="url(#pole-wood)" />
    {/* conductors (bare, supported by the insulators) */}
    <path d="M-20 150 Q330 226 580 158 T960 150" fill="none" stroke="#7f8b96" strokeWidth={7} />
    <path d="M-20 176 Q340 250 600 184 T960 176" fill="none" stroke="#5e6873" strokeWidth={5} />
    {/* the hero insulator, seated on the crossarm */}
    <g transform="translate(322 120) scale(0.46)">
      <InsulatorDrawing idPrefix="pole-ins" pSheds={1} />
    </g>
    <g transform="translate(560 120) scale(0.46)">
      <InsulatorDrawing idPrefix="pole-ins2" pSheds={1} />
    </g>
    {/* pin stubs into the crossarm */}
    <rect x={447} y={196} width={6} height={36} fill="#9aa5af" />
    <rect x={447} y={196} width={6} height={36} fill="#9aa5af" />
  </svg>
);
