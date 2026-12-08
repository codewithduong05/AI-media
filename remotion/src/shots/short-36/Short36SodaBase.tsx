// short-36 — "Why Do Soda Bottles Have Flower-Shaped Bottoms?"
// One persistent canvas: a PET soda bottle + a magnified top-down view of its
// five-lobed petaloid base. The bottle is the character (eyes, gentle bob).
import React from 'react';
import { useCurrentFrame, AbsoluteFill } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, Stamp, prog } from '../../lib/shorts';
import { LayeredStage, Eyes, InfoCard, RingPulse } from '../../lib/everyday';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO } from '../../fonts';
import { VO } from './vo.gen';

export const compositionConfig = {
  id: 'Short36SodaBase',
  durationInSeconds: 44,
  fps: 30,
  width: 1080,
  height: 1920,
};

const F = (s: number) => Math.round(s * 30);
const SETUP_IN = F(4.2), MECH_IN = F(10.4), REVEAL_IN = F(17.6),
      TWIST_IN = F(25.9), LOOP_IN = F(34.7);
const GOLD = '#f5d76e', TEAL = '#4dd0e1', RED = '#ff5a5a', GREEN = '#4ecdc4';
const WHITE = '#f5f2e8', INK = '#141c2a';

// the five lobes of the petaloid base (angle degrees)
const LOBES = [0, 72, 144, 216, 288];

// =============================================================================
// BOTTLE — recurring character with a five-foot base.
// =============================================================================
const Bottle: React.FC<{ frame: number; glow: number }> = ({ frame, glow }) => {
  const bob = Math.sin(frame * 0.028) * 4;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
      <g transform={`translate(540, ${bob})`}>
        {/* cap + neck */}
        <rect x={-58} y={420} width={116} height={62} rx={12} fill={INK} stroke="#49525e" strokeWidth={5} />
        <path d="M-56 482 L56 482 L44 540 L-44 540 Z" fill="#cfe6ee" opacity={0.82} stroke="#8fb8c6" strokeWidth={4} />
        {/* body */}
        <path d="M-44 540 Q-150 580 -168 700 L-176 960 L176 960 L168 700 Q150 580 44 540 Z" fill="#bfe2ec" opacity={0.72} stroke="#8fb8c6" strokeWidth={5} />
        <path d="M-132 660 Q-150 800 -140 940" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={9} strokeLinecap="round" opacity={0.8} />
        <rect x={-150} y={700} width={300} height={150} rx={12} fill="#f2f0e8" opacity={0.94} />
        <text x={0} y={758} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={38} letterSpacing={3} fill={INK}>SPARKLING</text>
        <text x={0} y={812} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="600" fontSize={24} letterSpacing={5} fill="#7b7d78">FIVE FEET INSIDE</text>
        <Eyes x={0} y={886} gap={74} size={11} color={INK} blinkEvery={129} />
        {/* side view of the petaloid feet */}
        {[-120, -60, 0, 60, 120].map((x, i) => (
          <path key={i} d={`M${x - 34} 960 Q${x} ${1018 + 12 * Math.abs(i - 2)} ${x + 34} 960`} fill="rgba(120,180,200,0.55)" stroke={GREEN} strokeWidth={4 + 2 * glow} />
        ))}
        {/* rising bubbles */}
        {Array.from({ length: 9 }).map((_, i) => {
          const x = -120 + (i * 47) % 240;
          const y = 920 - ((frame * (0.8 + (i % 3) * 0.4) + i * 110) % 380);
          return <circle key={i} cx={x} cy={y} r={3 + (i % 3) * 2} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={2} />;
        })}
      </g>
    </svg>
  );
};

// =============================================================================
// BASE LENS — top-down view of the five lobed feet. Switches explanation mode.
// =============================================================================
const BaseLens: React.FC<{
  frame: number;
  mode: 'flower' | 'flat' | 'arches' | 'onepiece';
  p: number;
}> = ({ frame, mode, p }) => {
  if (p <= 0.01) return null;
  const cx = 540, cy = 1270, R = 150;
  const bulge = mode === 'flat' ? 12 + 10 * Math.sin(frame * 0.05) : 0;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      <defs>
        <clipPath id={`base36-${mode}`}><circle cx={cx} cy={cy} r={R} /></clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={R + 10} fill="#0b1016" stroke={mode === 'flat' ? RED : GOLD} strokeWidth={5} />
      <g clipPath={`url(#base36-${mode})`}>
        <circle cx={cx} cy={cy} r={R} fill="#16232b" />
        {mode === 'flower' ? (
          <g>
            <circle cx={cx} cy={cy} r={66} fill="#20333c" stroke="#6f9aa8" strokeWidth={4} />
            {LOBES.map((deg, i) => {
              const a = (deg * Math.PI) / 180;
              const x = cx + Math.cos(a) * 94, y = cy + Math.sin(a) * 94;
              return (
                <g key={i}>
                  <ellipse cx={x} cy={y} rx={44} ry={27} transform={`rotate(${deg} ${x} ${y})`} fill="#8fc7d6" opacity={0.85} stroke={GREEN} strokeWidth={4} />
                  <circle cx={x} cy={y} r={8} fill={GOLD} />
                </g>
              );
            })}
            <text x={cx} y={cy + 8} textAnchor="middle" fontFamily={FONT_MONO} fontWeight="700" fontSize={26} fill={WHITE}>5 FEET</text>
          </g>
        ) : null}
        {mode === 'flat' ? (
          <g>
            <ellipse cx={cx} cy={cy} rx={112} ry={82 + bulge} fill="#38525e" stroke={RED} strokeWidth={5} />
            {[-1, 0, 1].map((i) => (
              <path key={i} d={`M${cx + i * 60} ${cy - 160} L${cx + i * 60} ${cy - 96}`} stroke={RED} strokeWidth={7} markerEnd="none" />
            ))}
            <path d={`M${cx - 60} ${cy + 128} Q${cx} ${cy + 162 + bulge} ${cx + 60} ${cy + 128}`} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="10 8" />
            <text x={cx} y={cy + 8} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="700" fontSize={28} fill={WHITE}>FLAT → BULGES</text>
          </g>
        ) : null}
        {mode === 'arches' ? (
          <g>
            <circle cx={cx} cy={cy} r={116} fill="none" stroke={GOLD} strokeWidth={5} opacity={0.8} />
            {LOBES.map((deg, i) => {
              const a = (deg * Math.PI) / 180;
              const x = cx + Math.cos(a) * 92, y = cy + Math.sin(a) * 92;
              return (
                <g key={i}>
                  <path d={`M${cx} ${cy} Q${cx + Math.cos(a) * 48} ${cy + Math.sin(a) * 48} ${x} ${y}`} fill="none" stroke={TEAL} strokeWidth={6} />
                  <ellipse cx={x} cy={y} rx={36} ry={22} transform={`rotate(${deg} ${x} ${y})`} fill="rgba(77,208,225,0.28)" stroke={TEAL} strokeWidth={4} />
                  <circle cx={x} cy={y} r={9} fill={GOLD} />
                </g>
              );
            })}
            <circle cx={cx} cy={cy} r={30} fill="#20333c" stroke="#6f9aa8" strokeWidth={4} />
          </g>
        ) : null}
        {mode === 'onepiece' ? (
          <g>
            <circle cx={cx} cy={cy} r={120} fill="none" stroke={RED} strokeWidth={14} strokeDasharray="12 12" opacity={0.75} />
            <circle cx={cx} cy={cy} r={90} fill="#8fc7d6" opacity={0.6} stroke={GREEN} strokeWidth={5} />
            <text x={cx} y={cy + 10} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="700" fontSize={27} fill={WHITE}>ONE PIECE</text>
          </g>
        ) : null}
      </g>
    </svg>
  );
};

// =============================================================================
// MAIN
// =============================================================================
const Short36SodaBase: React.FC = () => {
  const f = useCurrentFrame();
  const hookP = (1 - prog(f, F(3.0), F(3.6))) + prog(f, F(43.1), F(43.8));
  const setupP = prog(f, SETUP_IN, SETUP_IN + 12) * (1 - prog(f, MECH_IN - 4, MECH_IN));
  const mechP = prog(f, MECH_IN, MECH_IN + 12) * (1 - prog(f, REVEAL_IN - 4, REVEAL_IN));
  const revealP = prog(f, REVEAL_IN, REVEAL_IN + 12) * (1 - prog(f, TWIST_IN - 4, TWIST_IN));
  const twistP = prog(f, TWIST_IN, TWIST_IN + 12) * (1 - prog(f, F(41.0), F(41.7)));
  const loopP = prog(f, F(43.1), F(43.8));
  const flowerP = Math.max(1 - prog(f, F(3.0), F(3.6)), setupP * 0.9, loopP);

  return (
    <AbsoluteFill style={{ background: '#0d1117' }}>
      <LayeredStage base="#0d1117" glow="#152b30" accent={GOLD} />
      <Bottle frame={f} glow={flowerP} />
      <RingPulse cx={540} cy={1270} at={F(0.2)} dur={24} r0={104} r1={184} color={GOLD} />

      <BaseLens frame={f} mode="flower" p={flowerP} />
      <BaseLens frame={f} mode="flat" p={mechP} />
      <BaseLens frame={f} mode="arches" p={revealP} />
      <BaseLens frame={f} mode="onepiece" p={twistP} />

      <div style={{ opacity: Math.min(1, hookP) }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 128, textAlign: 'center', fontFamily: FONT_BODY, fontWeight: 600, fontSize: 26, letterSpacing: 8, textTransform: 'uppercase', color: 'rgba(245,215,110,0.85)' }}>
          a five-petal base
        </div>
        <BigTitle lines={[{ text: 'WHY FIVE' }, { text: 'LITTLE FEET?', color: GOLD }]} y={176} size={82} warm />
      </div>

      <Kicker text="Not a grip" color={TEAL} y={150} at={SETUP_IN} until={F(10.3)} />
      <Kicker text="Carbonation pressure" color={RED} y={150} at={MECH_IN} until={F(17.4)} />
      <Kicker text="Five little arches" color={GOLD} y={150} at={REVEAL_IN} until={F(25.7)} />
      <Kicker text="The one-piece fix" color={GREEN} y={150} at={TWIST_IN} until={F(40.9)} />

      {/* SETUP */}
      <div style={{ opacity: setupP * 0.95 }}>
        <InfoCard x={540} y={1420} title="Flip it over" value="Five petals, not a pattern" color={TEAL} opacity={setupP} />
      </div>

      {/* MECHANISM */}
      <div style={{ opacity: mechP }}>
        <InfoCard x={540} y={1420} title="Inside pressure" value="Pushes on every square inch" color={RED} opacity={mechP} />
        <Stamp text="FLAT WOULD BULGE" at={F(13.0)} until={F(17.2)} color={RED} y={1530} x={540} size={60} rotate={-6} />
      </div>

      {/* REVEAL */}
      <div style={{ opacity: revealP }}>
        <InfoCard x={540} y={1420} title="The trick" value="Curved arches spread the load" color={GOLD} opacity={revealP} />
      </div>

      {/* TWIST */}
      <div style={{ opacity: twistP }}>
        <InfoCard x={540} y={1420} title="Before" value="Glued-on base cup" color={RED} opacity={prog(f, F(27.2), F(28.4))} />
      </div>

      {/* LOOP payoff */}
      <div style={{ opacity: prog(f, F(41.0), F(41.8)) * (1 - loopP) }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1470, textAlign: 'center' }}>
          <div style={{ display: 'inline-block', background: 'rgba(13,17,23,0.92)', borderRadius: 16, padding: '14px 30px', fontFamily: FONT_BODY, fontWeight: 700, fontSize: 32, letterSpacing: 2, color: '#fff', textTransform: 'uppercase' }}>
            pressure in, <span style={{ color: GOLD }}>strength out</span>
          </div>
        </div>
      </div>

      <ProgressBar color={GOLD} />
      <Captions lines={VO} y={1660} size={46} accent={GOLD} plate />
    </AbsoluteFill>
  );
};

export default Short36SodaBase;
