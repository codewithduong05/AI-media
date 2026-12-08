// short-35 — "What's That Strange Cylinder on Your Charging Cable?"
// One persistent canvas: a USB cable with a ferrite cylinder as the hero
// character. Noise arcs, a switching waveform and a cutaway explain the filter.
import React from 'react';
import { useCurrentFrame, AbsoluteFill } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, Stamp, prog } from '../../lib/shorts';
import { LayeredStage, Eyes, InfoCard, RingPulse } from '../../lib/everyday';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO } from '../../fonts';
import { VO } from './vo.gen';

export const compositionConfig = {
  id: 'Short35CableBead',
  durationInSeconds: 44,
  fps: 30,
  width: 1080,
  height: 1920,
};

const F = (s: number) => Math.round(s * 30);
const SETUP_IN = F(4.2), MECH_IN = F(10.4), REVEAL_IN = F(17.6),
      TWIST_IN = F(25.9), LOOP_IN = F(34.7);
const GOLD = '#f5d76e', VIOLET = '#9b7cc4', TEAL = '#4dd0e1', RED = '#ff5a5a';
const WHITE = '#f5f2e8', INK = '#141c2a';

// =============================================================================
// CABLE + BEAD — the recurring character.
// =============================================================================
const Cable: React.FC<{ frame: number; noise: number; clean: number }> = ({ frame, noise, clean }) => {
  const pulse = Math.sin(frame * 0.09);
  const hero = 1 + 0.26 * (1 - prog(frame, F(3.2), F(4.2))) + 0.26 * prog(frame, F(43.1), F(43.8));
  const squash = 1 + 0.035 * pulse;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
      <defs>
        <linearGradient id="bead35" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3b3346" />
          <stop offset="100%" stopColor="#171521" />
        </linearGradient>
      </defs>
      {/* cable path with a soft curve */}
      <path d="M0 930 Q280 880 448 900 L632 900 Q800 880 1080 930" fill="none" stroke="#05070b" strokeWidth={54} strokeLinecap="round" />
      <path d="M0 930 Q280 880 448 900 L632 900 Q800 880 1080 930" fill="none" stroke="#2b3040" strokeWidth={40} strokeLinecap="round" />
      <path d="M0 930 Q280 880 448 900 L632 900 Q800 880 1080 930" fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth={5} strokeLinecap="round" />
      {/* noise arcs travelling toward the bead */}
      {[0, 1, 2].map((i) => {
        const p = ((frame * 0.014 + i / 3) % 1);
        const x = 120 + p * 300;
        return <path key={i} d={`M${x - 24} ${900 - 60 - 32 * Math.sin(p * Math.PI)} Q${x} ${900 - 92 - 32 * Math.sin(p * Math.PI)} ${x + 24} ${900 - 60 - 32 * Math.sin(p * Math.PI)}`} fill="none" stroke={RED} strokeWidth={5} opacity={noise * (1 - p) * 0.85} />;
      })}
      {/* clean pulse passing through */}
      <circle cx={200 + ((frame * 5) % 740)} cy={900} r={9} fill={TEAL} opacity={clean * 0.9} />

      {/* the ferrite cylinder */}
      <g transform={`translate(540, 900) scale(${hero}, ${squash * hero})`}>
        <rect x={-104} y={-83} width={208} height={166} rx={46} fill="url(#bead35)" stroke={VIOLET} strokeWidth={6} />
        <rect x={-86} y={-66} width={172} height={132} rx={34} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth={3} />
        <line x1={-104} y1={-30} x2={104} y2={-30} stroke="rgba(255,255,255,0.07)" strokeWidth={6} />
        <Eyes x={0} y={6} gap={60} size={11} color="#0d0b12" blinkEvery={118} />
      </g>
      <RingPulse cx={540} cy={900} at={F(0.2)} dur={22} r0={92} r1={190} color={GOLD} />
    </svg>
  );
};

// =============================================================================
// SWITCHING WAVEFORM — the source of the radio noise.
// =============================================================================
const Wave: React.FC<{ frame: number; p: number }> = ({ frame, p }) => {
  if (p <= 0.01) return null;
  const pts: string[] = [];
  for (let i = 0; i <= 12; i++) {
    const x = 150 + i * 65;
    const y = i % 2 === 0 ? 1180 : 1290;
    pts.push(`${x},${y}`);
  }
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      <rect x={110} y={1110} width={860} height={236} rx={18} fill="rgba(13,17,23,0.92)" stroke={`${RED}66`} strokeWidth={3} />
      <text x={140} y={1152} fontFamily={FONT_BODY} fontWeight="700" fontSize={24} letterSpacing={3} fill={RED}>CHARGER SWITCHES THOUSANDS OF TIMES / SEC</text>
      <polyline points={pts.join(' ')} fill="none" stroke={GOLD} strokeWidth={6} strokeLinejoin="round" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={230 + i * 220} cy={1180} r={8 + 3 * Math.sin(frame * 0.1 + i)} fill={RED} />
      ))}
      <text x={540} y={1322} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="700" fontSize={27} letterSpacing={3} fill={WHITE}>radio noise → the cable becomes an antenna</text>
    </svg>
  );
};

// =============================================================================
// CUTAWAY — ferrite core damps high-frequency noise, passes 5 V.
// =============================================================================
const Cutaway: React.FC<{ frame: number; p: number }> = ({ frame, p }) => {
  if (p <= 0.01) return null;
  const heat = 0.5 + 0.5 * Math.sin(frame * 0.06);
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      <rect x={120} y={1090} width={840} height={270} rx={20} fill="rgba(13,17,23,0.94)" stroke={`${VIOLET}88`} strokeWidth={3} />
      {/* wire through the core */}
      <line x1={170} y1={1220} x2={910} y2={1220} stroke="#c9ced6" strokeWidth={15} />
      <rect x={386} y={1140} width={308} height={160} rx={36} fill="#2a2233" stroke={VIOLET} strokeWidth={5} />
      <rect x={416} y={1170} width={248} height={100} rx={26} fill="#0d0b12" stroke={`${GOLD}88`} strokeWidth={3} />
      {/* field loops choking noise */}
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={540} cy={1220} rx={60 + i * 34} ry={44 + i * 26} fill="none" stroke={GOLD} strokeWidth={4} opacity={0.7 - i * 0.16} strokeDasharray="10 9" />
      ))}
      {/* noise absorbed as a warm glow */}
      <circle cx={540} cy={1220} r={52} fill={`rgba(245,215,110,${0.12 + 0.16 * heat})`} />
      <text x={540} y={1146} textAnchor="middle" fontFamily={FONT_MONO} fontWeight="700" fontSize={24} fill={GOLD}>NOISE → TINY HEAT</text>
      <path d="M170 1290 L910 1290" stroke={TEAL} strokeWidth={5} />
      <text x={540} y={1336} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="700" fontSize={26} letterSpacing={3} fill={TEAL}>5 VOLTS PASS STRAIGHT THROUGH</text>
    </svg>
  );
};

// =============================================================================
// MAIN
// =============================================================================
const Short35CableBead: React.FC = () => {
  const f = useCurrentFrame();
  const setupP = prog(f, SETUP_IN, SETUP_IN + 12) * (1 - prog(f, MECH_IN - 4, MECH_IN));
  const mechP = prog(f, MECH_IN, MECH_IN + 12) * (1 - prog(f, REVEAL_IN - 4, REVEAL_IN));
  const revealP = prog(f, REVEAL_IN, REVEAL_IN + 12) * (1 - prog(f, TWIST_IN - 4, TWIST_IN));
  const twistP = prog(f, TWIST_IN, TWIST_IN + 12) * (1 - prog(f, F(41.0), F(41.7)));
  const loopP = prog(f, F(43.1), F(43.8));
  const hookP = (1 - prog(f, F(3.0), F(3.6))) + loopP;

  return (
    <AbsoluteFill style={{ background: '#0d1117' }}>
      <LayeredStage base="#0d1117" glow="#241d31" accent={VIOLET} />
      {/* desk plane + drifting signal grid */}
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
        <rect x={0} y={960} width={1080} height={520} fill="rgba(5,8,14,0.42)" />
        {Array.from({ length: 11 }).map((_, i) => (
          <line key={i} x1={0} y1={980 + i * 44} x2={1080} y2={980 + i * 44} stroke="rgba(255,255,255,0.035)" strokeWidth={2} />
        ))}
      </svg>

      <Cable frame={f} noise={mechP * 0.9 + 0.25} clean={revealP + twistP * 0.4} />
      <Wave frame={f} p={mechP} />
      <Cutaway frame={f} p={revealP} />

      <div style={{ opacity: Math.min(1, hookP) }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 128, textAlign: 'center', fontFamily: FONT_BODY, fontWeight: 600, fontSize: 26, letterSpacing: 8, textTransform: 'uppercase', color: 'rgba(155,124,196,0.9)' }}>
          a tiny noise trap
        </div>
        <BigTitle lines={[{ text: 'THE LUMP ON' }, { text: 'YOUR CABLE?', color: GOLD }]} y={176} size={80} warm />
      </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 706, textAlign: 'center', opacity: Math.min(1, hookP) }}>
          <div style={{ display: 'inline-block', border: '3px solid #9b7cc4', borderRadius: 999, padding: '10px 34px', background: 'rgba(13,17,23,0.88)', fontFamily: FONT_BODY, fontWeight: 700, fontSize: 32, letterSpacing: 6, color: '#fff' }}>
            NOISE <span style={{ color: GOLD }}>TRAP</span>
          </div>
        </div>

      <Kicker text="What is inside" color={VIOLET} y={150} at={SETUP_IN} until={F(10.3)} />
      <Kicker text="A hidden antenna" color={RED} y={150} at={MECH_IN} until={F(17.4)} />
      <Kicker text="Ceramic noise trap" color={GOLD} y={150} at={REVEAL_IN} until={F(25.7)} />
      <Kicker text="A two-way shield" color={TEAL} y={150} at={TWIST_IN} until={F(40.9)} />

      {/* SETUP — wrong answers */}
      <div style={{ opacity: setupP }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
          {[
            { x: 280, text: 'WEIGHT' }, { x: 800, text: 'MAGNET' },
          ].map((it, i) => (
            <g key={it.text} opacity={prog(f, SETUP_IN + i * 16, SETUP_IN + i * 16 + 8)}>
              <rect x={it.x - 130} y={1120} width={260} height={90} rx={16} fill="rgba(13,17,23,0.92)" stroke={`${VIOLET}66`} strokeWidth={2} />
              <text x={it.x} y={1180} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={34} fill={WHITE}>{it.text}</text>
              <line x1={it.x - 100} y1={1128} x2={it.x + 100} y2={1202} stroke={RED} strokeWidth={6} />
            </g>
          ))}
          <rect x={210} y={1250} width={660} height={86} rx={16} fill="rgba(13,17,23,0.92)" stroke={`${GOLD}66`} strokeWidth={2} />
          <text x={540} y={1308} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="700" fontSize={30} letterSpacing={3} fill={GOLD}>CERAMIC, HIDDEN IN PLASTIC</text>
        </svg>
      </div>

      {/* REVEAL card */}
      <div style={{ opacity: revealP }}>
        <InfoCard x={540} y={1390} title="The filter" value="Ferrite bead / choke" color={GOLD} opacity={prog(f, F(19.2), F(20.4))} />
      </div>

      {/* TWIST — two-way protection + compliance */}
      <div style={{ opacity: twistP }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M180 1160 L820 1160" stroke={TEAL} strokeWidth={6} opacity={0.85} />
          <path d="M220 1146 L180 1160 L220 1174" fill="none" stroke={TEAL} strokeWidth={6} />
          <path d="M780 1146 L820 1160 L780 1174" fill="none" stroke={TEAL} strokeWidth={6} />
          <rect x={240} y={1240} width={600} height={84} rx={16} fill="rgba(13,17,23,0.92)" stroke={`${TEAL}66`} strokeWidth={2} />
          <text x={540} y={1298} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="700" fontSize={29} letterSpacing={3} fill={WHITE}>noise out · noise in · both blocked</text>
        </svg>
        <InfoCard x={540} y={1390} title="Often added for" value="EMI compliance" color={TEAL} opacity={prog(f, F(29.0), F(30.2))} />
        <Stamp text="NOT MAGIC" at={F(31.0)} until={F(40.6)} color={VIOLET} y={1500} x={540} size={58} rotate={-6} />
      </div>

      {/* LOOP payoff */}
      <div style={{ opacity: prog(f, F(41.0), F(41.8)) * (1 - loopP) }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1530, textAlign: 'center' }}>
          <div style={{ display: 'inline-block', background: 'rgba(13,17,23,0.92)', borderRadius: 16, padding: '14px 30px', fontFamily: FONT_BODY, fontWeight: 700, fontSize: 32, letterSpacing: 2, color: '#fff', textTransform: 'uppercase' }}>
            a speed bump for <span style={{ color: GOLD }}>noise</span>
          </div>
        </div>
      </div>

      <ProgressBar color={GOLD} />
      <Captions lines={VO} y={1660} size={48} accent={GOLD} plate />
    </AbsoluteFill>
  );
};

export default Short35CableBead;
