// short-25 — "How Can You See the Sun Before It Actually Rises?"
// One persistent dawn-cliff canvas. Frame 0 is composed: the sun sliver is
// already above the horizon, Beep's scope shows "+0.5°", so the loop at
// frame 900 closes for free.
import React from 'react';
import {
  Easing,
  useCurrentFrame,
  useVideoConfig,
  AbsoluteFill,
} from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, ShortsBackdrop, Stamp, prog } from '../../lib/shorts';
import { FONT_BODY, FONT_DISPLAY } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'Short25Sunrise',
  durationInSeconds: 30,
  fps: 30,
  width: 1080,
  height: 1920,
};

// =============================================================================
// PALETTE
// =============================================================================
const SKY_TOP = '#0a0e2a';
const SKY_MID = '#2d1f4a';
const SKY_HORIZON = '#c25e3a';
const GROUND = '#1a2a1f';
const CLIFF = '#2d3a2a';
const CLIFF_EDGE = '#1a2a1f';
const SUN = '#f5d76e';
const SUN_GLOW = '#f5a0a0';
const GHOST_SUN = '#a0a0a0';
const RAY_BENT = '#4dd0e1';
const RAY_STRAIGHT = 'rgba(255,255,255,0.4)';
const PIP_SKIN = '#ffd9b3';
const PIP_OUTLINE = '#2b1d12';
const PIP_COAT = '#f5d76e';
const PIP_BOOT = '#2d5a7a';
const PIP_HAIR = '#4a2f1d';
const BEEP_BODY = '#4db8a8';
const BEEP_DARK = '#1f4e4a';
const BEEP_CORAL = '#f58e8e';
const GOLD = '#f5d76e';
const TEAL = '#4dd0e1';

const F = (s: number) => Math.round(s * 30);
const END = F(30.0);

// =============================================================================
// CUES
// =============================================================================
const SETUP_IN = F(3.0);
const SETUP_OUT = F(8.0);
const MECH_IN = F(8.0);
const MECH_OUT = F(16.0);
const REVEAL_IN = F(16.0);
const REVEAL_OUT = F(24.0);
const LOOP_IN = F(24.0);
const STAMP_AT = F(17.5);

// =============================================================================
// LAYERED DAWN SKY — three gradient bands. Frame 0 is fully composed.
// =============================================================================
const DawnSky: React.FC<{ frame: number }> = ({ frame }) => {
  const dawn = 0; // fixed: frame 0 and loop frame must match (seamless)
  const skyTop = `rgba(${Math.round(10 + dawn * 20)}, ${Math.round(14 + dawn * 10)}, ${Math.round(42 + dawn * 40)}, 1)`;
  const skyMid = `rgba(${Math.round(45 + dawn * 80)}, ${Math.round(31 + dawn * 30)}, ${Math.round(74 + dawn * 60)}, 1)`;
  const horizon = `rgba(${Math.round(194 + dawn * 40)}, ${Math.round(94 + dawn * 60)}, ${Math.round(58 + dawn * 40)}, 1)`;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${skyTop} 0%, ${skyMid} 50%, ${horizon} 85%, ${GROUND} 100%)` }} />
      {/* Stars (deterministic) */}
      {Array.from({ length: 40 }).map((_, i) => {
        const x = ((i * 173 + 31) % 1080);
        const y = ((i * 281 + 7) % 800);
        const o = Math.max(0, 0.7 - dawn * 1.5);
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 3, height: 3, borderRadius: 999, background: '#ffffff', opacity: o }} />;
      })}
    </AbsoluteFill>
  );
};

// =============================================================================
// THE SUNS — ghost (true position, below horizon) + apparent (above horizon).
// The apparent sun is always visible (frame 0); the ghost fades in during reveal.
// =============================================================================
const Suns: React.FC<{ frame: number }> = ({ frame }) => {
  const revealP = prog(frame, REVEAL_IN, REVEAL_IN + 12) * (1 - prog(frame, LOOP_IN - 12, LOOP_IN));
  const sunY = 800; // fixed: frame 0 and loop frame must match (seamless)
  const ghostY = 940;

  return (
    <>
      {/* Apparent sun (the one we "see") */}
      <div
        style={{
          position: 'absolute',
          left: 480,
          top: sunY,
          width: 120,
          height: 120,
          borderRadius: 999,
          background: `radial-gradient(circle, ${SUN} 0%, ${SUN} 60%, ${SUN_GLOW} 100%)`,
          boxShadow: `0 0 80px 20px ${SUN}88`,
          transform: `scale(${1 + 0.05 * Easing.out(prog(frame, 0, 60))})`,
        }}
      />

      {/* Ghost sun (true position, below horizon — only during reveal) */}
      <div
        style={{
          position: 'absolute',
          left: 480,
          top: ghostY,
          width: 120,
          height: 120,
          borderRadius: 999,
          border: `3px dashed ${GHOST_SUN}`,
          opacity: revealP * 0.6,
        }}
      >
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', fontFamily: FONT_BODY, fontWeight: 600, fontSize: 20, color: GHOST_SUN }}>TRUE</div>
      </div>

      {/* Horizon line */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 880, height: 4, background: 'rgba(255,255,255,0.25)' }} />
    </>
  );
};

// =============================================================================
// CLIFF + CHARACTERS (Pip & Beep)
// =============================================================================
const CliffAndChars: React.FC<{ frame: number; pose: 'idle' | 'point' | 'cheer' }> = ({ pose }) => {
  const f = useCurrentFrame();
  const pipBob = -Math.sin(f * 0.08) * 8;
  const beepBob = -Math.sin(f * 0.06) * 8;
  const armAngle = pose === 'point' ? -40 : pose === 'cheer' ? -80 : 0;
  const periscopeP = prog(f, F(3.0), F(5.0));

  return (
    <>
      {/* Cliff */}
      <svg width="1080" height="400" style={{ position: 'absolute', left: 0, bottom: 0 }} viewBox="0 0 1080 400">
        <path d="M0 340 Q300 280 540 340 T1080 340 L1080 400 L0 400 Z" fill={CLIFF} />
        <path d="M0 340 Q300 280 540 340 T1080 340" fill="none" stroke={CLIFF_EDGE} strokeWidth="6" />
      </svg>

      {/* Pip */}
      <svg width="160" height="260" viewBox="0 0 160 260" style={{ position: 'absolute', left: 120, top: 1020 + pipBob }}>
        <rect x="48" y="180" width="24" height="60" rx="12" fill={PIP_BOOT} stroke={PIP_OUTLINE} strokeWidth="5" />
        <rect x="88" y="180" width="24" height="60" rx="12" fill={PIP_BOOT} stroke={PIP_OUTLINE} strokeWidth="5" />
        <path d="M36 110 Q80 80 124 110 L132 190 Q80 205 28 190 Z" fill={PIP_COAT} stroke={PIP_OUTLINE} strokeWidth="5" strokeLinejoin="round" />
        <circle cx="80" cy="60" r="42" fill={PIP_SKIN} stroke={PIP_OUTLINE} strokeWidth="5" />
        <path d="M40 52 Q80 10 120 52 Q110 20 80 12 Q50 20 40 52 Z" fill={PIP_HAIR} stroke={PIP_OUTLINE} strokeWidth="4" />
        <rect x="44" y="48" width="72" height="28" rx="14" fill="rgba(255,255,255,0.12)" stroke={PIP_OUTLINE} strokeWidth="3" />
        <circle cx="62" cy="62" r="10" fill="#a0c8f5" stroke={PIP_OUTLINE} strokeWidth="3" />
        <circle cx="98" cy="62" r="10" fill="#a0c8f5" stroke={PIP_OUTLINE} strokeWidth="3" />
        <circle cx="62" cy="64" r="6" fill={PIP_OUTLINE} />
        <circle cx="98" cy="64" r="6" fill={PIP_OUTLINE} />
        <path d="M70 82 Q80 90 90 82" fill="none" stroke={PIP_OUTLINE} strokeWidth="4" strokeLinecap="round" />
        <g transform={`rotate(${armAngle} 40 120)`}>
          <path d="M40 120 L18 155" stroke={PIP_OUTLINE} strokeWidth="18" strokeLinecap="round" />
          <circle cx="18" cy="155" r="12" fill={PIP_SKIN} stroke={PIP_OUTLINE} strokeWidth="5" />
        </g>
      </svg>

      {/* Beep */}
      <svg width="120" height="180" viewBox="0 0 120 180" style={{ position: 'absolute', left: 820, top: 1060 + beepBob }}>
        <circle cx="40" cy="160" r="14" fill={BEEP_DARK} stroke={PIP_OUTLINE} strokeWidth="4" />
        <circle cx="80" cy="160" r="14" fill={BEEP_DARK} stroke={PIP_OUTLINE} strokeWidth="4" />
        <rect x="30" y="80" width="60" height="70" rx="20" fill={BEEP_BODY} stroke={PIP_OUTLINE} strokeWidth="6" />
        <line x1="60" y1="80" x2="60" y2="48" stroke={BEEP_CORAL} strokeWidth="5" />
        <circle cx="60" cy="44" r="10" fill={BEEP_CORAL} stroke={PIP_OUTLINE} strokeWidth="4" />
        <rect x="24" y="20" width="72" height="52" rx="18" fill="#0d1518" stroke={PIP_OUTLINE} strokeWidth="5" />
        <circle cx="44" cy="46" r="8" fill={BEEP_CORAL} />
        <circle cx="76" cy="46" r="8" fill={BEEP_CORAL} />
        {/* Periscope */}
        <g opacity={periscopeP}>
          <rect x="94" y="60" width="14" height="50" rx="4" fill={BEEP_CORAL} stroke={PIP_OUTLINE} strokeWidth="3" />
          <circle cx="101" cy="56" r="10" fill={TEAL} stroke={PIP_OUTLINE} strokeWidth="3" />
        </g>
      </svg>
    </>
  );
};

// =============================================================================
// ATMOSPHERE CUTAWAY — the mechanism: bent ray vs. straight ray
// =============================================================================
const AtmosphereCutaway: React.FC<{ frame: number }> = ({ frame }) => {
  const p = prog(frame, MECH_IN, MECH_IN + 12) * (1 - prog(frame, MECH_OUT - 12, MECH_OUT));
  if (p <= 0.01) return null;

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: p }}>
      <AbsoluteFill style={{ background: 'rgba(6,10,20,0.7)' }} />
      <svg width="1080" height="900" viewBox="0 0 1080 900" style={{ position: 'absolute', top: 300 }}>
        {/* Earth curvature */}
        <path d="M0 400 Q540 200 1080 400 L1080 900 L0 900 Z" fill="#1a2a3a" opacity="0.6" />
        <path d="M0 400 Q540 200 1080 400" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="3" />
        {/* BENT RAY (from sun to Pip's eye, curving down) */}
        <path d="M200 100 Q540 280 880 480" fill="none" stroke={RAY_BENT} strokeWidth="5" style={{ filter: 'drop-shadow(0 0 8px ' + RAY_BENT + ')' }} />
        <polygon points="880,480 860,460 890,455" fill={RAY_BENT} />
        {/* STRAIGHT RAY (what the eye would see if no atmosphere) */}
        <path d="M200 100 L880 480" fill="none" stroke={RAY_STRAIGHT} strokeWidth="3" strokeDasharray="12,8" />
        {/* Labels */}
        <text x="540" y="80" textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize="36" fill={RAY_BENT}>BENT PATH</text>
        <text x="540" y="380" textAnchor="middle" fontFamily={FONT_BODY} fontWeight="600" fontSize="28" fill="rgba(255,255,255,0.6)">STRAIGHT PATH</text>
        {/* Pip's eye marker */}
        <circle cx="880" cy="480" r="20" fill={PIP_SKIN} stroke={PIP_OUTLINE} strokeWidth="4" />
        <text x="880" y="530" textAnchor="middle" fontFamily={FONT_BODY} fontWeight="600" fontSize="24" fill="rgba(255,255,255,0.7)">Your eye</text>
      </svg>
    </div>
  );
};

// =============================================================================
// MAIN
// =============================================================================
const Short25Sunrise: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;

  const pose: 'idle' | 'point' | 'cheer' =
    f < SETUP_OUT ? 'idle' : f < REVEAL_IN ? 'point' : f < LOOP_IN ? 'cheer' : 'idle';

  return (
    <AbsoluteFill style={{ background: SKY_TOP }}>
      <DawnSky frame={f} />
      <Suns frame={f} />

      {/* HOOK TITLE (frame 0 composed) */}
      <div style={{ opacity: 1 - prog(f, F(2.8), F(3.8)) + prog(f, F(24.0), F(25.0)) }}>
        <div
          style={{
            position: 'absolute',
            top: 160,
            left: 40,
            right: 40,
            textAlign: 'center',
            fontFamily: FONT_BODY,
            fontWeight: 600,
            fontSize: 28,
            letterSpacing: 8,
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.75)',
          }}
        >
          The mystery of sunrise
        </div>
        <BigTitle lines={[{ text: 'SUN BEFORE RISE' }]} subtitle="you see it too early" y={200} size={96} warm />
      </div>

      {/* KICKERS */}
      <Kicker text="The sliver" color={GOLD} y={160} at={F(3.2)} until={F(7.8)} />
      <Kicker text="Bent light" color={TEAL} y={160} at={F(8.2)} until={F(15.8)} />
      <Kicker text="Two suns" color={GOLD} y={160} at={F(16.2)} until={F(23.8)} />

      {/* ATMOSPHERE CUTAWAY */}
      <AtmosphereCutaway frame={f} />

      {/* REVEAL STAMP + CHIPS */}
      <Stamp text="+0.5° REFRACTION" at={STAMP_AT} until={F(23.5)} color={GOLD} y={560} x={540} size={72} />
      <div
        style={{
          position: 'absolute',
          left: 340,
          top: 660,
          background: 'rgba(12,14,20,0.85)',
          border: `2px solid ${TEAL}55`,
          borderRadius: 14,
          padding: '10px 24px',
          fontFamily: FONT_BODY,
          fontWeight: 600,
          fontSize: 26,
          letterSpacing: 3,
          color: TEAL,
          opacity: prog(f, REVEAL_IN, REVEAL_IN + 12) * (1 - prog(f, LOOP_IN, LOOP_IN + 12)),
        }}
      >
        TRUE SUN — still below
      </div>

      {/* 30 MIN EARLY chip (loop) */}
      <div
        style={{
          position: 'absolute',
          left: 340,
          top: 740,
          background: 'rgba(12,14,20,0.85)',
          border: `2px solid ${GOLD}66`,
          borderRadius: 14,
          padding: '12px 28px',
          fontFamily: FONT_DISPLAY,
          fontWeight: 700,
          fontSize: 32,
          letterSpacing: 4,
          color: GOLD,
          opacity: prog(f, F(24.5), F(25.5)),
        }}
      >
        30 MIN EARLY
      </div>

      {/* CHARACTERS + CLIFF */}
      <CliffAndChars frame={f} pose={pose} />

      {/* GLOBAL LAYERS */}
      <ProgressBar color={GOLD} />
      <Captions lines={VO} y={1620} size={52} accent={GOLD} plate />
    </AbsoluteFill>
  );
};

export default Short25Sunrise;
