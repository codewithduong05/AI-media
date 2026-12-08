// short-24 — "How Does Your Video Travel Across the Ocean?"
// One persistent ocean cutaway canvas. Frame 0 is already composed (the glowing
// cable is visible on the seafloor, Pip on the cliff holds a 0% tablet), so the
// loop at frame 900 closes back on itself for free.
//
// Characters: Pip (yellow raincoat kid, short-23) + Beep (teal robot, short-23).
// No external assets. All SVG / CSS. All motion is frame-driven.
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
  id: 'Short24Submarine',
  durationInSeconds: 30,
  fps: 30,
  width: 1080,
  height: 1920,
};

// =============================================================================
// PALETTE
// =============================================================================
const SKY = '#0b1a3a';
const SKY_DARK = '#040815';
const WATER_DEEP = '#0a1e3d';
const WATER_MID = '#103a6e';
const SEAFLOOR = '#2d3a2a';
const CABLE_GLOW = '#4dd0e1';
const CABLE_DARK = '#1a4a5a';
const PHOTON = '#f5d76e';
const GLASS = 'rgba(255,255,255,0.08)';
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
const DIVE_IN = F(3.0);
const DIVE_OUT = F(8.0);
const CABLE_IN = F(8.0);
const CABLE_OUT = F(16.0);
const REVEAL_IN = F(16.0);
const REVEAL_OUT = F(24.0);
const LOOP_IN = F(24.0);
const STAMP_AT = F(17.5);

// =============================================================================
// BACKGROUND — layered ocean cutaway. Frame 0 already shows the glowing cable
// on the seafloor, so the loop closes.
// =============================================================================
const OceanCutaway: React.FC<{ frame: number }> = ({ frame }) => {
  // Camera dive: surface at f0, underwater by DIVE_OUT
  const dive = prog(frame, DIVE_IN, DIVE_OUT);
  const waterY = 500 - 200 * Easing.out(dive); // surface line moves down as we dive

  return (
    <AbsoluteFill>
      {/* Sky */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${SKY_DARK} 0%, ${SKY} 100%)` }} />

      {/* Stars (deterministic) */}
      {Array.from({ length: 30 }).map((_, i) => {
        const x = ((i * 137 + 41) % 1080);
        const y = ((i * 251 + 13) % 450);
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 3, height: 3, borderRadius: 999, background: 'rgba(255,255,255,0.6)' }} />;
      })}

      {/* Surface line (moves down as we dive) */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: waterY, height: 6, background: 'rgba(255,255,255,0.35)' }} />

      {/* Water body */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: waterY + 6,
          bottom: 0,
          background: `linear-gradient(180deg, ${WATER_MID} 0%, ${WATER_DEEP} 100%)`,
        }}
      />

      {/* Seafloor */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 260, background: SEAFLOOR }} />

      {/* Glowing cable on the seafloor (visible from frame 0) */}
      <svg width="1080" height="120" style={{ position: 'absolute', left: 0, bottom: 200 }} viewBox="0 0 1080 120">
        <path d="M0 60 Q200 40 540 60 T1080 60" fill="none" stroke={CABLE_DARK} strokeWidth="16" strokeLinecap="round" />
        <path d="M0 60 Q200 40 540 60 T1080 60" fill="none" stroke={CABLE_GLOW} strokeWidth="6" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 12px ' + CABLE_GLOW + ')' }} />
      </svg>

      {/* Bubbles (deterministic, frame-driven) */}
      {Array.from({ length: 10 }).map((_, i) => {
        const seed = i * 7 + 3;
        const x = (seed * 97) % 1080;
        const rise = (frame * 2 + seed * 40) % 1200;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: 200 + 1200 - rise,
              width: 6 + (seed % 4) * 2,
              height: 6 + (seed % 4) * 2,
              borderRadius: 999,
              background: 'rgba(255,255,255,0.15)',
              opacity: dive > 0.1 ? 0.5 : 0,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// =============================================================================
// PIP — simplified from short-23
// =============================================================================
const Pip: React.FC<{ x: number; y: number; pose: 'idle' | 'point' | 'cheer'; tablet: number }> = ({ x, y, pose, tablet }) => {
  const frame = useCurrentFrame();
  const bob = -Math.sin(frame * 0.08) * 8;
  const armAngle = pose === 'point' ? -40 : pose === 'cheer' ? -80 : 0;
  return (
    <svg width="160" height="260" viewBox="0 0 160 260" style={{ position: 'absolute', left: x, top: y + bob }}>
      {/* legs */}
      <rect x="48" y="180" width="24" height="60" rx="12" fill={PIP_BOOT} stroke={PIP_OUTLINE} strokeWidth="5" />
      <rect x="88" y="180" width="24" height="60" rx="12" fill={PIP_BOOT} stroke={PIP_OUTLINE} strokeWidth="5" />
      {/* coat */}
      <path d="M36 110 Q80 80 124 110 L132 190 Q80 205 28 190 Z" fill={PIP_COAT} stroke={PIP_OUTLINE} strokeWidth="5" strokeLinejoin="round" />
      {/* head */}
      <circle cx="80" cy="60" r="42" fill={PIP_SKIN} stroke={PIP_OUTLINE} strokeWidth="5" />
      <path d="M40 52 Q80 10 120 52 Q110 20 80 12 Q50 20 40 52 Z" fill={PIP_HAIR} stroke={PIP_OUTLINE} strokeWidth="4" />
      {/* goggles */}
      <rect x="44" y="48" width="72" height="28" rx="14" fill="rgba(255,255,255,0.12)" stroke={PIP_OUTLINE} strokeWidth="3" />
      <circle cx="62" cy="62" r="10" fill="#a0c8f5" stroke={PIP_OUTLINE} strokeWidth="3" />
      <circle cx="98" cy="62" r="10" fill="#a0c8f5" stroke={PIP_OUTLINE} strokeWidth="3" />
      <circle cx="62" cy="64" r="6" fill={PIP_OUTLINE} />
      <circle cx="98" cy="64" r="6" fill={PIP_OUTLINE} />
      <path d="M70 82 Q80 90 90 82" fill="none" stroke={PIP_OUTLINE} strokeWidth="4" strokeLinecap="round" />
      {/* right arm + tablet */}
      <g transform={`rotate(${armAngle} 40 120)`}>
        <path d="M40 120 L18 155" stroke={PIP_OUTLINE} strokeWidth="18" strokeLinecap="round" />
        <circle cx="18" cy="155" r="12" fill={PIP_SKIN} stroke={PIP_OUTLINE} strokeWidth="5" />
      </g>
      {/* tablet (separate, no nested div inside SVG) */}
      <g transform="translate(130, 130)">
        <rect x="0" y="0" width="50" height="70" rx="8" fill="#0d1518" stroke={BEEP_CORAL} strokeWidth="3" />
        <text x="25" y="14" textAnchor="middle" fontFamily={FONT_BODY} fontWeight="600" fontSize="10" fill="rgba(255,255,255,0.5)">UPLOAD</text>
        <rect x="6" y="22" width="38" height="8" rx="4" fill="rgba(255,255,255,0.15)" />
        <rect x="6" y="22" width={38 * tablet} height="8" rx="4" fill={TEAL} />
        <text x="25" y="56" textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize="14" fill={TEAL}>{Math.round(tablet * 100)}%</text>
      </g>
    </svg>
  );
};

// =============================================================================
// BEEP — simplified from short-23
// =============================================================================
const Beep: React.FC<{ x: number; y: number; bob?: number }> = ({ x, y }) => {
  const frame = useCurrentFrame();
  const bobY = -Math.sin(frame * 0.06) * 8;
  return (
    <svg width="100" height="140" viewBox="0 0 100 140" style={{ position: 'absolute', left: x, top: y + bobY }}>
      <circle cx="34" cy="120" r="12" fill={BEEP_DARK} stroke={PIP_OUTLINE} strokeWidth="4" />
      <circle cx="66" cy="120" r="12" fill={BEEP_DARK} stroke={PIP_OUTLINE} strokeWidth="4" />
      <rect x="24" y="60" width="52" height="56" rx="16" fill={BEEP_BODY} stroke={PIP_OUTLINE} strokeWidth="5" />
      <line x1="50" y1="60" x2="50" y2="36" stroke={BEEP_CORAL} strokeWidth="4" />
      <circle cx="50" cy="32" r="8" fill={BEEP_CORAL} stroke={PIP_OUTLINE} strokeWidth="3" />
      <rect x="20" y="16" width="60" height="42" rx="14" fill="#0d1518" stroke={PIP_OUTLINE} strokeWidth="4" />
      <circle cx="38" cy="38" r="6" fill={BEEP_CORAL} />
      <circle cx="62" cy="38" r="6" fill={BEEP_CORAL} />
    </svg>
  );
};

// =============================================================================
// CABLE CROSS-SECTION — the mechanism reveal
// =============================================================================
const CableSection: React.FC<{ frame: number; p: number }> = ({ frame, p }) => {
  if (p <= 0.01) return null;
  const photons = 8;
  return (
    <div style={{ position: 'absolute', left: 90, right: 90, top: 520, opacity: p, transform: `scale(${0.9 + 0.1 * p})` }}>
      <svg width="900" height="280" viewBox="0 0 900 280">
        {/* outer armor */}
        <rect x="0" y="100" width="900" height="80" rx="40" fill="#3a4a5a" stroke="#1a2a3a" strokeWidth="4" />
        {/* cladding */}
        <rect x="0" y="115" width="900" height="50" rx="25" fill={GLASS} />
        {/* core */}
        <rect x="0" y="130" width="900" height="20" rx="10" fill="rgba(255,255,255,0.15)" />
        {/* photons flowing left → right */}
        {Array.from({ length: photons }).map((_, i) => {
          const offset = (i / photons) * 900;
          const x = ((frame * 4 + offset) % 900);
          return <circle key={i} cx={x} cy="140" r="6" fill={PHOTON} style={{ filter: 'drop-shadow(0 0 6px ' + PHOTON + ')' }} />;
        })}
        {/* labels */}
        <text x="450" y="70" textAnchor="middle" fontFamily={FONT_BODY} fontWeight="600" fontSize="22" fill="rgba(255,255,255,0.7)">STEEL ARMOR</text>
        <text x="450" y="210" textAnchor="middle" fontFamily={FONT_BODY} fontWeight="600" fontSize="22" fill="rgba(255,255,255,0.7)">GLASS CLADDING</text>
        <text x="450" y="240" textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize="28" fill={PHOTON}>LIGHT CORE →</text>
      </svg>
    </div>
  );
};

// =============================================================================
// MAIN
// =============================================================================
const Short24Submarine: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;

  const cableP = prog(f, CABLE_IN, CABLE_IN + 12) * (1 - prog(f, CABLE_OUT - 12, CABLE_OUT));
  const revealP = prog(f, REVEAL_IN, REVEAL_IN + 12) * (1 - prog(f, LOOP_IN, LOOP_IN + 12));

  // Tablet progress: 0% at f0, fills to 100% during reveal
  const tablet = t < 16.0 ? 0 : prog(t, 16.0, 23.0);

  // Pip pose
  const pipPose: 'idle' | 'point' | 'cheer' =
    f < DIVE_OUT ? 'idle' : f < REVEAL_IN ? 'point' : f < LOOP_IN ? 'cheer' : 'idle';

  return (
    <AbsoluteFill style={{ background: SKY_DARK }}>
      <OceanCutaway frame={f} />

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
            color: 'rgba(255,255,255,0.7)',
          }}
        >
          Upload a video
        </div>
        <BigTitle lines={[{ text: 'CROSS THE OCEAN' }]} subtitle="how does it get there?" y={200} size={96} warm />
      </div>

      {/* KICKERS */}
      <Kicker text="Below the surface" color={TEAL} y={160} at={F(3.2)} until={F(7.8)} />
      <Kicker text="The mechanism" color={GOLD} y={160} at={F(8.2)} until={F(15.8)} />
      <Kicker text="The reveal" color={TEAL} y={160} at={F(16.2)} until={F(23.8)} />

      {/* CABLE CROSS-SECTION */}
      <CableSection frame={f} p={cableP} />

      {/* STAMP + CHIPS */}
      <Stamp text="~30 ms" at={STAMP_AT} until={F(23.5)} color={GOLD} y={520} x={540} size={90} />
      <div
        style={{
          position: 'absolute',
          left: 340,
          top: 600,
          background: 'rgba(12,14,20,0.85)',
          border: `2px solid ${TEAL}55`,
          borderRadius: 14,
          padding: '10px 24px',
          fontFamily: FONT_BODY,
          fontWeight: 600,
          fontSize: 26,
          letterSpacing: 3,
          color: TEAL,
          opacity: revealP,
        }}
      >
        5,500 km — Atlantic
      </div>

      {/* CHARACTERS */}
      <Pip x={120} y={900} pose={pipPose} tablet={tablet} />
      <Beep x={800} y={960} />

      {/* GLOBAL LAYERS */}
      <ProgressBar color={GOLD} />
      <Captions lines={VO} y={1620} size={52} accent={GOLD} plate />
    </AbsoluteFill>
  );
};

export default Short24Submarine;
