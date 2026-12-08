// short-33 — "Why Do Electrical Plugs Have Holes in Their Prongs?"
// One persistent canvas: a wall outlet + a NEMA 5-15 plug. The plug is the
// character (two calm eyes in its body). A magnifier carries the cutaways.
import React from 'react';
import { useCurrentFrame, AbsoluteFill } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, Stamp, prog } from '../../lib/shorts';
import { LayeredStage, Eyes, InfoCard, RingPulse } from '../../lib/everyday';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO } from '../../fonts';
import { VO } from './vo.gen';

export const compositionConfig = {
  id: 'Short33PlugHoles',
  durationInSeconds: 44,
  fps: 30,
  width: 1080,
  height: 1920,
};

const F = (s: number) => Math.round(s * 30);
const SETUP_IN = F(4.2), MECH_IN = F(10.4), REVEAL_IN = F(17.6),
      TWIST_IN = F(25.9), LOOP_IN = F(34.7);
const GOLD = '#f5d76e', TEAL = '#4dd0e1', RED = '#ff5a5a', COPPER = '#d98a4a';
const WHITE = '#f5f2e8', INK = '#141c2a', INDIGO = '#6366F1';

// =============================================================================
// WALL + OUTLET
// =============================================================================
const Wall: React.FC<{ frame: number; detent: number; modern: number }> = ({ frame, detent, modern }) => {
  const wobble = Math.sin(frame * 0.017) * 1.5;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
      <defs>
        <linearGradient id="wall33" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#202b38" />
          <stop offset="100%" stopColor="#111823" />
        </linearGradient>
        <clipPath id="plate33"><rect x={270} y={470} width={540} height={340} rx={36} /></clipPath>
      </defs>
      <rect x={0} y={400} width={1080} height={800} fill="url(#wall33)" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1={0} y1={440 + i * 130} x2={1080} y2={440 + i * 130} stroke="rgba(255,255,255,0.035)" strokeWidth={2} />
      ))}
      {/* outlet plate */}
      <rect x={270} y={470} width={540} height={340} rx={36} fill="#e9e6dd" opacity={0.94} />
      <rect x={286} y={486} width={508} height={308} rx={28} fill="none" stroke="rgba(0,0,0,0.16)" strokeWidth={3} />
      <g clipPath="url(#plate33)">
        <rect x={430} y={556} width={30} height={180} rx={12} fill="#1b2029" />
        <rect x={620} y={556} width={30} height={180} rx={12} fill="#1b2029" />
        <path d="M516 700 Q540 674 564 700 L564 742 Q540 760 516 742 Z" fill="#1b2029" />
        {/* old-style detent bumps inside the slots */}
        <circle cx={445} cy={646 + wobble * 0.3} r={11} fill={COPPER} opacity={detent} />
        <circle cx={635} cy={646 + wobble * 0.3} r={11} fill={COPPER} opacity={detent} />
        {/* modern spring contacts squeezing the blade edges */}
        <rect x={456} y={590} width={10} height={110} rx={4} fill={TEAL} opacity={modern} />
        <rect x={614} y={590} width={10} height={110} rx={4} fill={TEAL} opacity={modern} />
      </g>
      <circle cx={310} cy={510} r={8} fill="#9aa0a8" />
      <circle cx={770} cy={510} r={8} fill="#9aa0a8" />
    </svg>
  );
};

// =============================================================================
// PLUG — the recurring character. Holes in the blades are the hero detail.
// =============================================================================
const Plug: React.FC<{ frame: number; holeGlow: number; insert: number }> = ({ frame, holeGlow, insert }) => {
  const y = 26 * (1 - insert) + Math.sin(frame * 0.028) * 3;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
      <g transform={`translate(0, ${y})`}>
        {/* blades */}
        <rect x={428} y={624} width={34} height={196} rx={8} fill="#c9ced6" stroke="#7d8792" strokeWidth={3} />
        <rect x={618} y={624} width={34} height={196} rx={8} fill="#c9ced6" stroke="#7d8792" strokeWidth={3} />
        {/* the two holes */}
        <circle cx={445} cy={690} r={10} fill="#0d1117" stroke={GOLD} strokeWidth={3 + 2 * holeGlow} />
        <circle cx={635} cy={690} r={10} fill="#0d1117" stroke={GOLD} strokeWidth={3 + 2 * holeGlow} />
        <RingPulse cx={445} cy={690} at={F(0.2)} dur={20} r0={10} r1={52} color={GOLD} />
        <RingPulse cx={635} cy={690} at={F(0.5)} dur={20} r0={10} r1={52} color={GOLD} />
        {/* body */}
        <rect x={364} y={806} width={352} height={276} rx={54} fill="#f0eee6" stroke="#b8b9b2" strokeWidth={6} />
        <rect x={384} y={826} width={312} height={236} rx={42} fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth={3} />
        <rect x={474} y={1082} width={132} height={58} rx={22} fill="#d8d6cf" stroke="#a7a9a3" strokeWidth={4} />
        {/* ground blade */}
        <path d="M510 1010 Q540 990 570 1010 L570 1080 L510 1080 Z" fill="#c9ced6" stroke="#7d8792" strokeWidth={3} />
        <Eyes x={540} y={930} gap={92} size={11} color={INK} blinkEvery={132} />
      </g>
    </svg>
  );
};

// =============================================================================
// MAGNIFIER — cutaway lens that carries the mechanism / reveal / twist beats.
// =============================================================================
const Lens: React.FC<{
  frame: number;
  p: number;
  mode: 'detent' | 'modern' | 'factory';
}> = ({ frame, p, mode }) => {
  if (p <= 0.01) return null;
  const snap = Math.min(1, Math.max(0, (frame - F(12.4)) / 18));
  const click = Math.sin(snap * Math.PI);
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      <defs>
        <clipPath id={`lens33-${mode}`}><circle cx={540} cy={1210} r={188} /></clipPath>
      </defs>
      <circle cx={540} cy={1210} r={196} fill="#0b1016" stroke={mode === 'factory' ? TEAL : GOLD} strokeWidth={5} />
      <g clipPath={`url(#lens33-${mode})`}>
        <rect x={340} y={1010} width={400} height={400} fill="#131b26" />
        {/* the blade, vertical, with its hole */}
        <rect x={500} y={1030} width={80} height={360} rx={10} fill="#c9ced6" stroke="#7d8792" strokeWidth={3} />
        <circle cx={540} cy={1130} r={19} fill="#0d1117" stroke={GOLD} strokeWidth={4} />
        {mode === 'detent' ? (
          <g>
            <path d={`M${356 + click * 118} 1130 L${470 + click * 34} 1112 L${470 + click * 34} 1148 Z`} fill={COPPER} stroke={GOLD} strokeWidth={3} />
            <text x={540} y={1330} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="700" fontSize={26} letterSpacing={2} fill={GOLD}>DETENT CLICKS IN</text>
          </g>
        ) : null}
        {mode === 'modern' ? (
          <g>
            <rect x={474} y={1050} width={16} height={280} rx={6} fill={TEAL} opacity={0.9} />
            <rect x={590} y={1050} width={16} height={280} rx={6} fill={TEAL} opacity={0.9} />
            <text x={540} y={1330} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="700" fontSize={26} letterSpacing={2} fill={TEAL}>SPRING CLIPS GRIP</text>
          </g>
        ) : null}
        {mode === 'factory' ? (
          <g>
            <line x1={380} y1={1130} x2={700} y2={1130} stroke={TEAL} strokeWidth={12} strokeLinecap="round" />
            <circle cx={540} cy={1130} r={19} fill="none" stroke={GOLD} strokeWidth={5} />
            <path d="M460 1250 Q540 1210 620 1250 L620 1330 L460 1330 Z" fill={`rgba(99,102,241,${0.35 + 0.25 * Math.sin(frame * 0.05)})`} stroke={INDIGO} strokeWidth={3} />
            <text x={540} y={1350} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="700" fontSize={26} letterSpacing={2} fill={TEAL}>ALIGNMENT ROD</text>
          </g>
        ) : null}
      </g>
    </svg>
  );
};

// =============================================================================
// MAIN
// =============================================================================
const Short33PlugHoles: React.FC = () => {
  const f = useCurrentFrame();
  const setupP = prog(f, SETUP_IN, SETUP_IN + 12) * (1 - prog(f, MECH_IN - 4, MECH_IN));
  const mechP = prog(f, MECH_IN, MECH_IN + 12) * (1 - prog(f, REVEAL_IN - 4, REVEAL_IN));
  const revealP = prog(f, REVEAL_IN, REVEAL_IN + 12) * (1 - prog(f, TWIST_IN - 4, TWIST_IN));
  const twistP = prog(f, TWIST_IN, TWIST_IN + 12) * (1 - prog(f, F(41.0), F(41.7)));
  const loopP = prog(f, F(43.1), F(43.8));

  // frame-0 pose is slightly withdrawn; the loop restores that exact depth
  const insert = 1.12 - 0.12 * prog(f, F(4.0), F(5.0)) + 0.12 * loopP;
  const holeGlow = Math.max(prog(f, F(0.1), F(0.8)), loopP);
  const hookP = (1 - prog(f, F(3.0), F(3.6))) + loopP;
  const detent = Math.max(mechP, 0) * 0.9 + setupP * 0.3;
  const modern = revealP + twistP * 0.4;

  return (
    <AbsoluteFill style={{ background: '#0d1117' }}>
      <LayeredStage base="#0d1117" glow="#22303a" accent={TEAL} />
      <Wall frame={f} detent={detent} modern={modern} />
      <Plug frame={f} holeGlow={holeGlow} insert={insert} />

      <div style={{ opacity: Math.min(1, hookP) }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 128, textAlign: 'center', fontFamily: FONT_BODY, fontWeight: 600, fontSize: 26, letterSpacing: 8, textTransform: 'uppercase', color: 'rgba(77,208,225,0.85)' }}>
          not a current path
        </div>
        <BigTitle lines={[{ text: 'HOLES IN THE' }, { text: 'PRONGS?', color: GOLD }]} y={176} size={82} warm />
      </div>

      <Kicker text="Not vents, not weight" color={TEAL} y={150} at={SETUP_IN} until={F(10.3)} />
      <Kicker text="The forgotten detent" color={GOLD} y={150} at={MECH_IN} until={F(17.4)} />
      <Kicker text="The grip is gone" color={COPPER} y={150} at={REVEAL_IN} until={F(25.7)} />
      <Kicker text="Made in the factory" color={TEAL} y={150} at={TWIST_IN} until={F(40.9)} />

      {/* SETUP — crossed-out wrong answers */}
      <div style={{ opacity: setupP }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
          {[
            { x: 250, text: 'VENTS' }, { x: 540, text: 'WEIGHT' }, { x: 830, text: 'MISTAKE' },
          ].map((it, i) => (
            <g key={i} opacity={prog(f, SETUP_IN + i * 12, SETUP_IN + i * 12 + 8)}>
              <rect x={it.x - 128} y={1140} width={256} height={82} rx={16} fill="rgba(13,17,23,0.9)" stroke={`${TEAL}66`} strokeWidth={2} />
              <text x={it.x} y={1194} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={32} fill={WHITE}>{it.text}</text>
              <line x1={it.x - 100} y1={1146} x2={it.x + 100} y2={1216} stroke={RED} strokeWidth={6} />
            </g>
          ))}
        </svg>
      </div>

      <Lens frame={f} p={mechP} mode="detent" />
      <Lens frame={f} p={revealP} mode="modern" />
      <Lens frame={f} p={twistP * prog(f, F(28.2), F(29.4))} mode="factory" />

      {/* REVEAL cards */}
      <div style={{ opacity: revealP }}>
        <InfoCard x={315} y={1408} w={420} h={104} title="Then" value="Detent clicked in" color={COPPER} opacity={revealP} />
        <InfoCard x={765} y={1408} w={420} h={104} title="Now" value="Spring clips grip" color={TEAL} opacity={prog(f, F(20.8), F(22.0))} />
      </div>

      {/* TWIST cards */}
      <div style={{ opacity: twistP }}>
        <InfoCard x={315} y={1408} w={420} h={104} title="Factory" value="Alignment rod" color={TEAL} opacity={prog(f, F(28.4), F(29.6))} />
        <InfoCard x={765} y={1408} w={420} h={104} title="Safety" value="Lockout tag point" color={GOLD} opacity={prog(f, F(31.2), F(32.4))} />
      </div>
      <Stamp text="NOT FOR CURRENT" at={F(5.6)} until={F(10.1)} color={RED} y={1320} x={540} size={62} rotate={-6} />

      {/* LOOP payoff */}
      <div style={{ opacity: prog(f, F(41.0), F(41.8)) * (1 - loopP) }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1470, textAlign: 'center' }}>
          <div style={{ display: 'inline-block', background: 'rgba(13,17,23,0.92)', borderRadius: 16, padding: '14px 30px', fontFamily: FONT_BODY, fontWeight: 700, fontSize: 32, letterSpacing: 2, color: '#fff', textTransform: 'uppercase' }}>
            a good idea that <span style={{ color: GOLD }}>stuck</span>
          </div>
        </div>
      </div>

      <ProgressBar color={GOLD} />
      <Captions lines={VO} y={1660} size={48} accent={GOLD} plate />
    </AbsoluteFill>
  );
};

export default Short33PlugHoles;
