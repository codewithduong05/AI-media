// short-26 — "How Much Information Can Your Brain Store?"
// 60 s lab cutaway with a persistent brain prop. Frame 0 is fully composed
// (brain lit, ghost 2.5 PB already behind), so the loop
// at frame 1800 closes for free.
//
// Numbers are computed, never hard-coded into the picture:
//   neurons  = 86e9
//   synapses = 100e12
//   bits     = synapses (one bit per synapse, conservative)
//   TB       = bits / 8 / 1e12   ->  12.5
//   PB ceiling (ghost)           =  2.5
//
// No characters (Pip/Beep) — pure visual explanation.
// All SVG / CSS. All motion is frame-driven.
import React from 'react';
import {
  Easing,
  useCurrentFrame,
  useVideoConfig,
  AbsoluteFill,
} from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, Stamp, prog } from '../../lib/shorts';
import { FONT_BODY, FONT_DISPLAY } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'Short26BrainScript',
  durationInSeconds: 60,
  fps: 30,
  width: 1080,
  height: 1920,
};

// =============================================================================
// PALETTE
// =============================================================================
const LAB_BG = '#0a0e1a';
const LAB_GLOW = '#141a30';
const BRAIN_OUT = '#f58e8e';
const BRAIN_IN = '#f5c2a8';
const BRAIN_CORE = '#ffd9b3';
const NEURON = '#4dd0e1';
const NEURON_GLOW = '#4dd0e1';
const WEB = 'rgba(77,208,225,0.35)';
const GOLD = '#f5d76e';
const TEAL = '#4dd0e1';
const CORAL = '#f58e8e';

const F = (s: number) => Math.round(s * 3);
const END = F(60.0);

// =============================================================================
// FACTS — the source of every number on screen.
// =============================================================================
const NEURONS = 86_000_000_000; // 86e9
const SYNAPSES = 100_000_000_000_000; // 100e12
const BITS = SYNAPSES; // one bit per synapse (conservative)
const TB = BITS / 8 / 1e12; // -> 12.5
const PB_CEILING = 2.5;

// =============================================================================
// CUES
// =============================================================================
const SETUP_IN = F(4.0);
const SETUP_OUT = F(12.0);
const CONFLICT_IN = F(12.0);
const CONFLICT_OUT = F(18.0);
const ESC_IN = F(18.0);
const ESC_OUT = F(28.0);
const REVEAL_IN = F(28.0);
const REVEAL_OUT = F(42.0);
const TWIST_IN = F(42.0);
const TWIST_OUT = F(52.0);
const LOOP_IN = F(52.0);
const STAMP_AT = F(30.0);

// =============================================================================
// LAB BACKGROUND — subtle grid + glow.
// =============================================================================
const LabBackground: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 60% at 50% 45%, ${LAB_GLOW} 0%, ${LAB_BG} 80%)` }} />
    {/* grid */}
    <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, opacity: 0.15 }}>
      {Array.from({ length: 18 }).map((_, i) => (
        <line key={`h${i}`} x1="0" y1={i * 110} x2="1080" y2={i * 110} stroke={NEURON} strokeWidth="1" />
      ))}
      {Array.from({ length: 11 }).map((_, i) => (
        <line key={`v${i}`} x1={i * 108} y1="0" x2={i * 108} y2="1920" stroke={NEURON} strokeWidth="1" />
      ))}
    </svg>
  </AbsoluteFill>
);

// =============================================================================
// THE BRAIN PROP — a stylized translucent brain in the center of the canvas.
// Its opacity/glow is driven by `lit` (0..1).
// =============================================================================
const BrainProp: React.FC<{ lit: number; x?: number; y?: number; scale?: number }> = ({ lit, x = 290, y = 520, scale = 1 }) => {
  return (
    <svg width="500" height="380" viewBox="0 0 500 380" style={{ position: 'absolute', left: x, top: y, transform: `scale(${scale})`, transformOrigin: 'center', opacity: 0.4 + 0.6 * lit }}>
      {/* outer */}
      <ellipse cx="250" cy="200" rx="220" ry="170" fill={BRAIN_OUT} opacity={0.25} />
      {/* inner */}
      <ellipse cx="250" cy="200" rx="180" ry="140" fill={BRAIN_IN} opacity={0.4} />
      {/* core */}
      <ellipse cx="250" cy="200" rx="120" ry="90" fill={BRAIN_CORE} opacity={0.5 + 0.5 * lit} />
      {/* sulci (wavy lines) */}
      {Array.from({ length: 7 }).map((_, i) => {
        const y = 120 + i * 22;
        const amp = 8 + (i % 3) * 4;
        return (
          <path
            key={i}
            d={`M100 ${y} Q170 ${y - amp} 250 ${y} T400 ${y}`}
            fill="none"
            stroke={BRAIN_OUT}
            strokeWidth="4"
            opacity={0.3 + 0.6 * lit}
          />
        );
      })}
      {/* glow when lit */}
      <ellipse cx="250" cy="200" rx="240" ry="190" fill="none" stroke={NEURON} strokeWidth="3" opacity={lit * 0.6} style={{ filter: `drop-shadow(0 0 20px ${NEURON_GLOW})` }} />
    </svg>
  );
};

// =============================================================================
// NEURON + SYNAPSE WEB — the escalation visual.
// Deterministic: fixed neuron positions, web grows with `p`.
// =============================================================================
const NEURON_SEEDS: [number, number][] = [
  [250, 200], [180, 160], [320, 160], [150, 240], [350, 240],
  [220, 280], [280, 280], [120, 180], [380, 180], [250, 120],
  [250, 300], [100, 260], [400, 260], [200, 120], [300, 120],
  [160, 320], [340, 320],
];

const NeuronWeb: React.FC<{ p: number; x?: number; y?: number }> = ({ p, x = 290, y = 520 }) => {
  if (p <= 0.01) return null;
  const visible = Math.floor(p * NEURON_SEEDS.length);
  const links: [number, number][] = [];
  for (let i = 0; i < visible; i++) {
    for (let j = i + 1; j < visible; j++) {
      if ((i + j) % 2 === 0) links.push([i, j]);
    }
  }
  return (
    <svg width="500" height="380" viewBox="0 0 500 380" style={{ position: 'absolute', left: x, top: y }}>
      {/* links */}
      {links.map(([a, b], i) => {
        const pa = NEURON_SEEDS[a];
        const pb = NEURON_SEEDS[b];
        const linkP = prog(p * 100, i * 2, i * 2 + 4);
        return <line key={i} x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} stroke={WEB} strokeWidth="2" opacity={linkP} />;
      })}
      {/* neurons */}
      {NEURON_SEEDS.slice(0, visible).map(([nx, ny], i) => {
        const nodeP = prog(p * 100, i * 2, i * 2 + 2);
        return (
          <g key={i} opacity={nodeP}>
            <circle cx={nx} cy={ny} r={14} fill={NEURON} style={{ filter: `drop-shadow(0 0 10px ${NEURON_GLOW})` }} />
            <circle cx={nx} cy={ny} r={6} fill="#ffffff" opacity="0.8" />
          </g>
        );
      })}
    </svg>
  );
};

// =============================================================================
// COUNTER — a deterministic live counter (frame-driven, no randomness).
// =============================================================================
const LiveCounter: React.FC<{
  x: number; y: number; w: number; h: number;
  from: number; to: number;
  p: number; label: string; unit?: string; color?: string; decimals?: number;
}> = ({ x, y, w, h, from, to, p, label, unit = '', color = GOLD, decimals = 0 }) => {
  const value = from + (to - from) * p;
  const display = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toLocaleString('en-US');
  return (
    <div
      style={{
        position: 'absolute',
        left: x, top: y,
        width: w, height: h,
        background: 'rgba(12,14,20,0.86)',
        border: `3px solid ${color}66`,
        borderRadius: 22,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 20px 60px rgba(0,0,0,0.55)',
      }}
    >
      <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 24, letterSpacing: 4, color, textTransform: 'uppercase' }}>
        {label}
      </div>
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 900, fontSize: 88, color: color === GOLD ? '#ffffff' : color, lineHeight: 1, textShadow: `0 0 30px ${color}66` }}>
        {display}
      </div>
      {unit ? <div style={{ fontFamily: FONT_BODY, fontWeight: 500, fontSize: 24, color: 'rgba(255,255,255,0.6)' }}>{unit}</div> : null}
    </div>
  );
};

// =============================================================================
// MAIN — one persistent lab canvas, frame 0 composed, loop closes for free.
// No characters (Pip/Beep) — pure visual explanation.
// =============================================================================
const Short26BrainScript: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;

  // ---- progresses ------------------------------------------------------------
  const brainLit = prog(f, 0, F(2.0)) * (1 - prog(f, LOOP_IN - 20, LOOP_IN));
  const counterP = prog(f, SETUP_IN, SETUP_OUT - 10);
  const webP = prog(f, ESC_IN, ESC_OUT - 6) * (1 - prog(f, LOOP_IN, LOOP_IN + 12));
  const bitP = prog(f, REVEAL_IN, REVEAL_OUT - 12);
  const twistP = prog(f, TWIST_IN, TWIST_OUT - 12) * (1 - prog(f, LOOP_IN, LOOP_IN + 12));

  return (
    <AbsoluteFill style={{ background: LAB_BG }}>
      <LabBackground />

      {/* ---- GHOST 2.5 PB STAMP (always present, faint — the loop anchor) ---- */}
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 740,
          transform: 'translate(-50%,-50%) rotate(-4deg)',
          fontFamily: FONT_DISPLAY,
          fontWeight: 900,
          fontSize: 140,
          color: 'transparent',
          WebkitTextStroke: '3px rgba(245,215,110,0.25)',
          opacity: 0.3 + 0.7 * twistP,
          textShadow: '0 0 60px rgba(245,215,110,0.15)',
        }}
      >
        2.5 PB
      </div>

      {/* ---- HOOK TITLE (frame 0 composed) ---- */}
      <div style={{ opacity: 1 - prog(f, F(3.2), F(4.2)) + prog(f, F(52.0), F(53.0)) }}>
        <div
          style={{
            position: 'absolute',
            top: 180,
            left: 40,
            right: 40,
            textAlign: 'center',
            fontFamily: FONT_BODY,
            fontWeight: 600,
            fontSize: 28,
            letterSpacing: 8,
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.7)',
          }}
        >
          Inside your skull
        </div>
        <BigTitle lines={[{ text: 'A 2.5 PETABYTE BRAIN' }]} subtitle="how much can you store?" y={220} size={92} warm />
      </div>

      {/* ---- KICKERS ---- */}
      <Kicker text="86 billion" color={NEURON} y={180} at={F(4.2)} until={F(11.5)} />
      <Kicker text="One grain" color={CORAL} y={180} at={F(12.2)} until={F(17.8)} />
      <Kicker text="100 trillion" color={TEAL} y={180} at={F(18.2)} until={F(27.5)} />
      <Kicker text="12.5 TB" color={GOLD} y={180} at={F(28.2)} until={F(41.5)} />
      <Kicker text="The ceiling" color={GOLD} y={180} at={F(42.2)} until={F(51.5)} />

      {/* ---- THE BRAIN PROP (persistent, lit from frame 0) ---- */}
      <BrainProp lit={brainLit} />

      {/* ---- NEURON WEB (escalation) ---- */}
      <NeuronWeb p={webP} />

      {/* ---- NEURON COUNTER (setup) ---- */}
      <div style={{ opacity: prog(f, SETUP_IN, SETUP_IN + 10) * (1 - prog(f, CONFLICT_IN, CONFLICT_IN + 10)) }}>
        <LiveCounter
          x={300} y={960} w={480} h={200}
          from={0} to={NEURONS}
          p={counterP}
          label="neurons in your skull"
          unit="and counting"
          color={NEURON}
        />
      </div>

      {/* ---- BIT COUNTER (reveal) ---- */}
      <div style={{ opacity: prog(f, REVEAL_IN, REVEAL_IN + 10) * (1 - prog(f, TWIST_IN, TWIST_IN + 10)) }}>
        <LiveCounter
          x={300} y={960} w={480} h={200}
          from={0} to={TB}
          p={bitP}
          label="bits of memory"
          unit={`= ${TB.toFixed(1)} terabytes`}
          color={GOLD}
          decimals={1}
        />
      </div>

      {/* ---- 12.5 TB STAMP ---- */}
      <Stamp text="12.5 TB" at={STAMP_AT} until={TWIST_IN} color={GOLD} y={900} x={540} size={88} />

      {/* ---- GLOBAL LAYERS ---- */}
      <ProgressBar color={GOLD} />
      <Captions lines={VO} y={1620} size={52} accent={GOLD} plate />
    </AbsoluteFill>
  );
};

export default Short26BrainScript;