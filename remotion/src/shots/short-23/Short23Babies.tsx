// Rick's-Clips-inspired narrated cartoon storytelling — original characters:
// Pip (a curious 5-year-old in a yellow raincoat + round goggles) and Beep
// (a small teal-and-coral robot with one big eye and tiny wheels).
// No copyrighted assets. No external image URLs. Everything is SVG / CSS.
//
// The video is one persistent 2D canvas: a dusk rooftop with a layered town
// background, a live "babies born" counter, and tiny baby icons that tick in.
// All motion is frame-driven; all interpolations are strictly increasing.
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
  id: 'Short23Babies',
  durationInSeconds: 40,
  fps: 30,
  width: 1080,
  height: 1920,
};

// =============================================================================
// PALETTE + TIMING CONSTANTS
// =============================================================================
const BG_BASE = '#0d0a14';
const BG_GLOW = '#1f1832';
const HILL_FAR = '#2c1d4a';
const TOWN_MID = '#3a2c58';
const ROOFTOP = '#8a3d2f';
const ROOFTOP_EDGE = '#5c241a';
const PIPELINE = '#6a5440';
const SKY = '#1a0f2e';
const MOON = '#f5e6a8';
const STAR = '#ffffff';
const PIP_SKIN = '#ffd9b3';
const PIP_OUTLINE = '#2b1d12';
const PIP_COAT = '#f5d76e';
const PIP_COAT_DARK = '#d4a72c';
const PIP_BOOT = '#2d5a7a';
const PIP_HAIR = '#4a2f1d';
const BEEP_BODY = '#4db8a8';
const BEEP_DARK = '#1f4e4a';
const BEEP_CORAL = '#f58e8e';
const BEEP_SCREEN = '#0d1518';
const GOLD = '#f5d76e';
const TEAL = '#4db8a8';
const WHITE = '#ffffff';

const F = (s: number) => Math.round(s * 30);
const END = F(40.0);
const BIRTHS_PER_SEC = 4.2;
const DURATION_S = 40;
const HERO_30S = Math.round(30 * BIRTHS_PER_SEC); // 126
const HERO_FULL = Math.round(DURATION_S * BIRTHS_PER_SEC); // 168

// =============================================================================
// CUES — global frames. Frame 0 is fully composed: the 126 stamp is already on,
// Pip and Beep are in pose, so the last frame can loop back to it for free.
// =============================================================================
const SETUP_IN = F(3.4);
const SETUP_OUT = F(10.0);
const CONFLICT_IN = F(10.0);
const CONFLICT_OUT = F(14.5);
const ESC_IN = F(14.5);
const ESC_OUT = F(20.0);
const REVEAL_IN = F(20.0);
const REVEAL_OUT = F(31.5);
const TWIST_IN = F(31.5);
const TWIST_OUT = F(37.0);
const LOOP_IN = F(37.0);
const STAMP_IN = F(27.4); // "one hundred sixty eight"
const STAMP_OUT = F(34.5);

// =============================================================================
// DETERMINISTIC BIRTH ICONS — 168 tiny babies, one per "birth" in the video.
// Each baby is an SVG circle + a tiny curl + a smile, drawn with a fixed palette
// so the counter never drifts from the math.
// =============================================================================
const BABY_COLORS = ['#ffd9b3', '#f5c2a8', '#c89b7a', '#8d6443', '#f5a0a0', '#a0c8f5'];
const BABS: { x: number; y: number; s: number; color: string; t: number }[] = (() => {
  let seed = 1;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const out: typeof BABS = [];
  for (let i = 0; i < HERO_FULL; i++) {
    const row = Math.floor(i / 28);
    const col = i % 28;
    const x = 150 + col * 24 + (rand() - 0.5) * 8;
    const y = 950 + row * 24 + (rand() - 0.5) * 8;
    out.push({
      x,
      y,
      s: 0.8 + rand() * 0.5,
      color: BABY_COLORS[i % BABY_COLORS.length],
      t: i,
    });
  }
  return out;
})();

// =============================================================================
// LAYERED BACKGROUND — far hills, mid town, foreground rooftop, moon + stars.
// =============================================================================
const LayeredDusk: React.FC = () => {
  return (
    <AbsoluteFill>
      {/* SKY */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${SKY} 0%, ${BG_BASE} 100%)` }} />

      {/* STARS (seeded, pre-computed) */}
      {Array.from({ length: 40 }).map((_, i) => {
        const seed = i * 37 + 11;
        const x = ((seed * 13) % 1080) * 0.9;
        const y = ((seed * 31) % 600) * 1.4;
        const size = 2 + (seed % 3);
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: 999, background: STAR, opacity: 0.5 + (seed % 5) * 0.1 }} />;
      })}

      {/* MOON */}
      <div
        style={{
          position: 'absolute',
          left: 850,
          top: 140,
          width: 80,
          height: 80,
          borderRadius: 999,
          background: MOON,
          boxShadow: '0 0 60px 6px rgba(245,230,168,0.25)',
        }}
      />

      {/* FAR HILLS — parallax layer 1 */}
      <svg width="1080" height="500" style={{ position: 'absolute', top: 380, left: 0 }} viewBox="0 0 1080 500">
        <path d="M0 500 L0 350 Q200 250 400 300 T800 260 L1080 350 L1080 500 Z" fill={HILL_FAR} />
      </svg>

      {/* MID TOWN — parallax layer 2 */}
      <svg width="1080" height="520" style={{ position: 'absolute', top: 560, left: 0 }} viewBox="0 0 1080 520">
        <rect x="0" y="120" width="1080" height="400" fill={TOWN_MID} />
        {/* buildings */}
        {Array.from({ length: 18 }).map((_, i) => {
          const x = i * 60 + 10;
          const h = 160 + (i * 37) % 200;
          const w = 44;
          return (
            <g key={i}>
              <rect x={x} y={520 - 120 - h} width={w} height={h} fill={i % 3 === 0 ? '#4a3a6a' : TOWN_MID} />
              <rect x={x + 6} y={520 - 120 - h + 12} width={12} height={12} fill="#f5d76e" opacity={0.8} />
              <rect x={x + 24} y={520 - 120 - h + 12} width={12} height={12} fill="#f5d76e" opacity={0.6} />
              <rect x={x + 6} y={520 - 120 - h + 36} width={12} height={12} fill="#f5d76e" opacity={0.5} />
              <rect x={x + 24} y={520 - 120 - h + 36} width={12} height={12} fill="#f5d76e" opacity={0.7} />
            </g>
          );
        })}
        {/* streetlight glow */}
        <circle cx="540" cy="420" r="80" fill="rgba(245,215,110,0)" />
      </svg>

      {/* FOREGROUND ROOFTOP — layer 3 */}
      <svg width="1080" height="700" style={{ position: 'absolute', top: 1080, left: 0 }} viewBox="0 0 1080 700">
        <rect x="0" y="80" width="1080" height="620" fill={ROOFTOP} />
        <rect x="0" y="80" width="1080" height="18" fill={ROOFTOP_EDGE} />
        {/* brick lines */}
        {Array.from({ length: 18 }).map((_, i) => (
          <line key={i} x1="0" y1={100 + i * 30} x2="1080" y2={100 + i * 30} stroke={ROOFTOP_EDGE} strokeWidth="3" />
        ))}
        {/* plant */}
        <rect x="1000" y="240" width="60" height="60" fill="#2d3a2a" />
        <path d="M1030 240 L1030 200 L1015 215 L1000 230 L1060 230 L1075 215 Z" fill="#3a5a3a" />
        {/* pipe */}
        <rect x="980" y="80" width="30" height="400" fill={PIPELINE} />
        <rect x="970" y="80" width="50" height="24" fill={PIPELINE} />
      </svg>
    </AbsoluteFill>
  );
};

// =============================================================================
// PIP — the curious 5-year-old in a yellow raincoat and round goggles.
// =============================================================================
const Pip: React.FC<{
  x: number;
  y: number;
  pose: 'idle' | 'point' | 'scratch' | 'celebrate';
  bob?: number; // 0..1
}> = ({ x, y, pose, bob = 0 }) => {
  const bobY = -Math.sin(bob * Math.PI) * 14;
  const armAngle =
    pose === 'point' ? -40 : pose === 'celebrate' ? -90 : pose === 'scratch' ? 15 : 0;
  const headTilt = pose === 'scratch' ? -8 : pose === 'point' ? 8 : 0;
  const mouthOpen = pose === 'celebrate' ? 10 : 4;
  const eyeSize = pose === 'scratch' ? 6 : 10;
  return (
    <svg width="180" height="300" viewBox="0 0 180 300" style={{ position: 'absolute', left: x, top: y + bobY }}>
      <g transform={`rotate(${headTilt} 90 70)`}>
        {/* legs */}
        <rect x="52" y="210" width="28" height="70" rx="14" fill={PIP_BOOT} stroke={PIP_OUTLINE} strokeWidth="6" />
        <rect x="100" y="210" width="28" height="70" rx="14" fill={PIP_BOOT} stroke={PIP_OUTLINE} strokeWidth="6" />
        {/* coat body */}
        <path
          d="M40 130 Q90 90 140 130 L150 220 Q90 240 30 220 Z"
          fill={PIP_COAT}
          stroke={PIP_OUTLINE}
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <path d="M80 120 L100 120 L95 180 L85 180 Z" fill={PIP_COAT_DARK} opacity="0.35" />
        {/* right arm (static) */}
        <path d="M135 140 L155 190" stroke={PIP_OUTLINE} strokeWidth="20" strokeLinecap="round" />
        <circle cx="155" cy="190" r="14" fill={PIP_SKIN} stroke={PIP_OUTLINE} strokeWidth="6" />
        {/* head */}
        <circle cx="90" cy="80" r="55" fill={PIP_SKIN} stroke={PIP_OUTLINE} strokeWidth="6" />
        {/* hair */}
        <path d="M40 70 Q90 10 140 70 Q130 30 90 20 Q50 30 40 70 Z" fill={PIP_HAIR} stroke={PIP_OUTLINE} strokeWidth="5" />
        {/* goggles */}
        <rect x="48" y="58" width="84" height="34" rx="17" fill="rgba(255,255,255,0.12)" stroke={PIP_OUTLINE} strokeWidth="4" />
        <circle cx="70" cy="75" r="14" fill="#a0c8f5" stroke={PIP_OUTLINE} strokeWidth="4" />
        <circle cx="110" cy="75" r="14" fill="#a0c8f5" stroke={PIP_OUTLINE} strokeWidth="4" />
        {/* eyes under goggles */}
        <circle cx="70" cy="78" r={eyeSize} fill={PIP_OUTLINE} />
        <circle cx="110" cy="78" r={eyeSize} fill={PIP_OUTLINE} />
        {/* mouth */}
        <path d={`M78 ${100 + mouthOpen} Q90 ${110 + mouthOpen} 102 ${100 + mouthOpen}`} fill="none" stroke={PIP_OUTLINE} strokeWidth="5" strokeLinecap="round" />
        {/* left arm (animated) */}
        <g transform={`rotate(${armAngle} 45 140)`}>
          <path d="M45 140 L20 180" stroke={PIP_OUTLINE} strokeWidth="20" strokeLinecap="round" />
          <circle cx="20" cy="180" r="14" fill={PIP_SKIN} stroke={PIP_OUTLINE} strokeWidth="6" />
        </g>
      </g>
    </svg>
  );
};

// =============================================================================
// BEEP — the small teal-and-coral robot with one big eye.
// =============================================================================
const Beep: React.FC<{
  x: number;
  y: number;
  eye?: 'normal' | 'blink' | 'question';
  bob?: number;
  screenValue?: number;
}> = ({ x, y, eye = 'normal', bob = 0, screenValue = 0 }) => {
  const bobY = -Math.sin(bob * Math.PI) * 10;
  const scale = 1 + 0.04 * Math.sin(bob * Math.PI * 2);
  return (
    <svg width="120" height="180" viewBox="0 0 120 180" style={{ position: 'absolute', left: x, top: y + bobY, transform: `scale(${scale})`, transformOrigin: 'center' }}>
      {/* wheels */}
      <circle cx="40" cy="160" r="14" fill={BEEP_DARK} stroke={PIP_OUTLINE} strokeWidth="4" />
      <circle cx="80" cy="160" r="14" fill={BEEP_DARK} stroke={PIP_OUTLINE} strokeWidth="4" />
      {/* body */}
      <rect x="30" y="80" width="60" height="70" rx="20" fill={BEEP_BODY} stroke={PIP_OUTLINE} strokeWidth="6" />
      {/* antenna */}
      <line x1="60" y1="80" x2="60" y2="48" stroke={BEEP_CORAL} strokeWidth="5" />
      <circle cx="60" cy="44" r="10" fill={BEEP_CORAL} stroke={PIP_OUTLINE} strokeWidth="4" />
      {/* head / screen */}
      <rect x="24" y="20" width="72" height="52" rx="18" fill={BEEP_SCREEN} stroke={PIP_OUTLINE} strokeWidth="5" />
      {eye === 'question' ? (
        <text x="60" y="58" textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="900" fontSize="40" fill={BEEP_CORAL}>?</text>
      ) : (
        <>
          <circle cx="44" cy="46" r="8" fill={BEEP_CORAL} />
          <circle cx="76" cy="46" r="8" fill={BEEP_CORAL} />
          {eye === 'blink' ? (
            <>
              <line x1="36" y1="46" x2="52" y2="46" stroke={BEEP_CORAL} strokeWidth="6" strokeLinecap="round" />
              <line x1="68" y1="46" x2="84" y2="46" stroke={BEEP_CORAL} strokeWidth="6" strokeLinecap="round" />
            </>
          ) : null}
        </>
      )}
      {/* tummy screen showing the live count */}
      <rect x="38" y="100" width="44" height="30" rx="8" fill={BEEP_SCREEN} stroke={BEEP_CORAL} strokeWidth="3" />
      <text x="60" y="122" textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize="20" fill={TEAL}>
        {Math.round(screenValue)}
      </text>
    </svg>
  );
};

// =============================================================================
// LIVE COUNTER — the hero reveal: a number that counts 0 -> 126 -> 168 in sync
// with the "reveal" VO. It is frame-driven and deterministic.
// =============================================================================
const LiveCounter: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;

  const p30 = prog(t, F(20.1) / 30, F(27.0) / 30);
  const pFull = prog(t, F(27.4) / 30, F(31.0) / 30);
  const value = p30 < 1 ? Math.round(p30 * HERO_30S) : Math.round(HERO_30S + pFull * (HERO_FULL - HERO_30S));
  const displayValue = t < 20.1 ? 0 : value;
  const isFull = p30 >= 1 && pFull < 1;
  const isLoop = t >= 37.0 && t < 40.0;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        background: 'rgba(12,14,20,0.86)',
        border: `3px solid ${TEAL}88`,
        borderRadius: 24,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 20px 60px rgba(0,0,0,0.55)',
      }}
    >
      <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 26, letterSpacing: 4, color: TEAL, textTransform: 'uppercase' }}>
        babies born so far
      </div>
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 900, fontSize: isFull ? 96 : 110, color: GOLD, lineHeight: 1, textShadow: '0 0 30px rgba(245,215,110,0.4)' }}>
        {isLoop ? HERO_30S : displayValue}
      </div>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 500, fontSize: 24, color: 'rgba(255,255,255,0.65)' }}>
        at {BIRTHS_PER_SEC.toFixed(1)} per second
      </div>
    </div>
  );
};

// =============================================================================
// BABY ICON GRID — tiny babies that pop in one-by-one across the reveal.
// =============================================================================
const BabyGrid: React.FC<{ visibleCount: number }> = ({ visibleCount }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {BABS.slice(0, Math.max(0, Math.min(visibleCount, HERO_FULL))).map((b, i) => {
        const p = prog(t, F(20.1 + b.t / BIRTHS_PER_SEC) / 30, F(20.1 + b.t / BIRTHS_PER_SEC + 12) / 30);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: b.x,
              top: b.y,
              transform: `translate(-50%,-50%) scale(${0.3 + 0.7 * Easing.out(p)})`,
              opacity: p,
            }}
          >
            <svg width={44 * b.s} height={44 * b.s} viewBox="0 0 44 44">
              <circle cx="22" cy="24" r="16" fill={b.color} stroke={PIP_OUTLINE} strokeWidth="3" />
              <path d="M14 18 Q18 12 22 16 Q26 12 30 18" fill="none" stroke={PIP_OUTLINE} strokeWidth="2.5" strokeLinecap="round" />
              <path d="M18 28 Q22 32 26 28" fill="none" stroke={PIP_OUTLINE} strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="17" cy="22" r="2.5" fill={PIP_OUTLINE} />
              <circle cx="27" cy="22" r="2.5" fill={PIP_OUTLINE} />
              <path d="M8 30 Q4 36 12 38" fill="none" stroke={PIP_OUTLINE} strokeWidth="2" />
              <path d="M36 30 Q40 36 32 38" fill="none" stroke={PIP_OUTLINE} strokeWidth="2" />
            </svg>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// =============================================================================
// MAIN — one persistent canvas, frame 0 already composed, loop closes for free.
// =============================================================================
const Short23Babies: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;

  // Camera push-in during setup, then settles
  const punch =
    f < SETUP_OUT ? 1.0 + 0.06 * prog(f, SETUP_IN, SETUP_OUT) : 1.0 + 0.06 * (1 - prog(f, SETUP_OUT + 20, SETUP_OUT + 60));

  // Character poses by beat
  const pipPose: 'idle' | 'point' | 'scratch' | 'celebrate' =
    f < SETUP_IN ? 'idle' : f < CONFLICT_IN ? 'point' : f < ESC_IN ? 'scratch' : f < REVEAL_OUT ? 'point' : f < TWIST_OUT ? 'celebrate' : 'idle';
  const beepEye: 'normal' | 'blink' | 'question' =
    f < CONFLICT_IN ? 'normal' : f < CONFLICT_OUT ? 'question' : f < REVEAL_IN ? 'blink' : 'normal';

  const pipBob = prog(f, 0, 300) * (f % 60 < 30 ? 1 : 0.4);
  const beepBob = prog(f, 0, 300) * (f % 60 < 30 ? 0.5 : 1);

  const visibleBabies = t >= F(20.1) / 30 ? Math.round(prog(t, 20.1, 31.0) * HERO_FULL) : 0;

  return (
    <AbsoluteFill style={{ background: BG_BASE }}>
      <ShortsBackdrop base={BG_BASE} glow={BG_GLOW} />
      <LayeredDusk />

      <AbsoluteFill style={{ transform: `scale(${punch})`, transformOrigin: 'center' }}>
        {/* ---- HOOK TITLE (frame 0 already composed) ---- */}
        <div style={{ opacity: 1 - prog(f, F(3.2), F(4.2)) + prog(f, F(37.0), F(38.0)) }}>
          <div
            style={{
              position: 'absolute',
              top: 250,
              left: 40,
              right: 40,
              textAlign: 'center',
              fontFamily: FONT_BODY,
              fontWeight: 600,
              fontSize: 30,
              letterSpacing: 10,
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.8)',
            }}
          >
            While you watch
          </div>
          <BigTitle
            lines={[{ text: 'HOW MANY BABIES?' }]}
            subtitle={`${HERO_30S} are born every 30 seconds`}
            y={300}
            size={104}
            warm
          />
        </div>

        {/* ---- BEAT KICKERS ---- */}
        <Kicker text="Every second" color={GOLD} y={200} at={F(4.2)} until={F(9.8)} />
        <Kicker text="Wait — impossible?" color={BEEP_CORAL} y={200} at={F(10.2)} until={F(14.2)} />
        <Kicker text="Do the math" color={TEAL} y={200} at={F(14.6)} until={F(19.6)} />
        <Kicker text="The whole world" color={GOLD} y={200} at={F(31.6)} until={F(36.6)} />

        {/* ---- HERO STAMP — lands on the 168 reveal, holds through twist ---- */}
        <Stamp text={`${HERO_FULL} BABIES`} at={STAMP_IN} until={STAMP_OUT} color={GOLD} y={740} x={540} size={84} />

        {/* ---- LIVE COUNTER (the reveal) ---- */}
        <div style={{ opacity: prog(f, REVEAL_IN, REVEAL_IN + 12) * (1 - prog(f, F(37.0), F(38.0))) }}>
          <LiveCounter x={310} y={860} w={460} h={200} />
        </div>

        {/* ---- TINY BABY ICONS (tick in across the reveal) ---- */}
        <div style={{ opacity: prog(f, REVEAL_IN, REVEAL_IN + 30) * (1 - prog(f, F(37.0), F(38.0))) }}>
          <BabyGrid visibleCount={visibleBabies} />
        </div>

        {/* ---- CHARACTERS ---- */}
        <Pip x={140} y={1080} pose={pipPose} bob={pipBob} />
        <Beep x={800} y={1100} eye={beepEye} bob={beepBob} screenValue={visibleBabies} />

        {/* ---- TINY "30-SECOND CLIP" CHIP UNDER THE COUNTER ---- */}
        <div
          style={{
            position: 'absolute',
            left: 380,
            top: 1100,
            background: 'rgba(12,14,20,0.8)',
            border: `2px solid ${TEAL}55`,
            borderRadius: 14,
            padding: '10px 22px',
            fontFamily: FONT_BODY,
            fontWeight: 600,
            fontSize: 24,
            letterSpacing: 3,
            color: TEAL,
            opacity: prog(f, F(20.5), F(21.0)) * (1 - prog(f, F(37.0), F(38.0))),
          }}
        >
          30-SECOND CLIP
        </div>
      </AbsoluteFill>

      {/* ---- GLOBAL LAYERS ---- */}
      <ProgressBar color={GOLD} />
      <Captions lines={VO} y={1700} size={54} accent={GOLD} plate />
    </AbsoluteFill>
  );
};

export default Short23Babies;
