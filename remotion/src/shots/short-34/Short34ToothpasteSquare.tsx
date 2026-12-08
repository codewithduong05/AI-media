// short-34 — "What Does the Colored Square on Toothpaste Tubes Mean?"
// One persistent canvas: a toothpaste tube whose crimp mark is the hero.
// The tube is the character (two minimal eyes, gentle squash). The reveal
// busts the viral ingredient-code myth with a packaging-line eye mark.
import React from 'react';
import { useCurrentFrame, AbsoluteFill } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, Stamp, prog } from '../../lib/shorts';
import { LayeredStage, Eyes, InfoCard, RingPulse } from '../../lib/everyday';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO } from '../../fonts';
import { VO } from './vo.gen';

export const compositionConfig = {
  id: 'Short34ToothpasteSquare',
  durationInSeconds: 44,
  fps: 30,
  width: 1080,
  height: 1920,
};

const F = (s: number) => Math.round(s * 30);
const SETUP_IN = F(4.2), MECH_IN = F(10.4), REVEAL_IN = F(17.6),
      TWIST_IN = F(25.9), LOOP_IN = F(34.7);
const GOLD = '#f5d76e', TEAL = '#4ecdc4', RED = '#ff5a5a', BLUE = '#6366F1';
const WHITE = '#f5f2e8', INK = '#141c2a';

const SQUARES = [
  { color: '#4ecdc4', label: 'GREEN' }, { color: '#6366F1', label: 'BLUE' },
  { color: '#e8879f', label: 'RED' }, { color: '#2b2b33', label: 'BLACK' },
];

// =============================================================================
// TUBE — recurring character. `scale` and `x` let the same component appear
// in the hook and in the three-tube comparison.
// =============================================================================
const Tube: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  square: string;
  glow?: number;
  eyes?: boolean;
}> = ({ frame, x = 540, y = 500, scale = 1, square, glow = 0, eyes = true }) => {
  const breathe = 1 + Math.sin(frame * 0.035) * 0.012;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale * breathe})`}>
      {/* cap */}
      <rect x={-66} y={0} width={132} height={70} rx={14} fill={INK} stroke="#4a5566" strokeWidth={5} />
      <rect x={-66} y={18} width={132} height={6} fill="#4a5566" opacity={0.7} />
      <rect x={-66} y={38} width={132} height={6} fill="#4a5566" opacity={0.7} />
      {/* tube body */}
      <path d="M-78 70 L78 70 L104 500 Q108 548 60 560 L-60 560 Q-108 548 -104 500 Z" fill="#f2f0e8" stroke="#c7c7bd" strokeWidth={5} />
      <path d="M-72 190 Q0 172 72 190" fill="none" stroke={TEAL} strokeWidth={9} opacity={0.65} />
      <text x={0} y={300} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={38} letterSpacing={4} fill={INK}>TOOTHPASTE</text>
      <text x={0} y={352} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="600" fontSize={24} letterSpacing={5} fill="#7b7d78">FRESH MINT</text>
      {eyes ? <Eyes x={0} y={430} gap={76} size={12} color={INK} blinkEvery={124} /> : null}
      {/* crimped end + the eye mark */}
      <path d="M-104 500 L104 500 L100 566 L-100 566 Z" fill="#d6d6cd" stroke="#a8a8a0" strokeWidth={4} />
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1={-90 + i * 22} y1={506} x2={-90 + i * 22} y2={560} stroke="#b2b2aa" strokeWidth={3} />
      ))}
      <rect x={-28} y={514} width={56} height={40} rx={3} fill={square} stroke={WHITE} strokeWidth={3 + 3 * glow} />
      <RingPulse cx={0} cy={534} at={F(0.2)} dur={22} r0={28} r1={96} color={GOLD} />
    </g>
  );
};

// =============================================================================
// FACTORY STRIP — one long printed ribbon with a scanning eye-mark sensor.
// =============================================================================
const Factory: React.FC<{ frame: number; p: number; cut: number }> = ({ frame, p, cut }) => {
  if (p <= 0.01) return null;
  const scan = 300 + ((frame * 2.2) % 480);
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      <rect x={80} y={1100} width={920} height={228} rx={20} fill="rgba(13,17,23,0.92)" stroke={`${TEAL}66`} strokeWidth={3} />
      <text x={120} y={1144} fontFamily={FONT_BODY} fontWeight="700" fontSize={24} letterSpacing={3} fill={TEAL}>ONE LONG PRINTED STRIP</text>
      {/* the strip */}
      <rect x={110} y={1170} width={860} height={100} rx={10} fill="#e9e7de" />
      {[0, 1, 2, 3, 4].map((i) => {
        const sx = 140 + i * 180;
        return (
          <g key={i}>
            <line x1={sx} y1={1172} x2={sx} y2={1268} stroke="#b8b8ae" strokeWidth={3} strokeDasharray={`${i === 2 ? 0 : 8} 7`} />
            <rect x={sx + 60} y={1202} width={36} height={34} rx={3} fill={SQUARES[i % 4].color} />
          </g>
        );
      })}
      {/* scanning beam */}
      <line x1={scan} y1={1160} x2={scan} y2={1282} stroke={GOLD} strokeWidth={5} opacity={0.9} />
      <circle cx={scan} cy={1160} r={10} fill={GOLD} />
      <text x={540} y={1310} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="700" fontSize={26} letterSpacing={3} fill={GOLD} opacity={cut}>
        SENSOR FINDS THE SQUARE → CUT + SEAL HERE
      </text>
    </svg>
  );
};

// =============================================================================
// MAIN
// =============================================================================
const Short34ToothpasteSquare: React.FC = () => {
  const f = useCurrentFrame();
  const setupP = prog(f, SETUP_IN, SETUP_IN + 12) * (1 - prog(f, MECH_IN - 4, MECH_IN));
  const mechP = prog(f, MECH_IN, MECH_IN + 12) * (1 - prog(f, REVEAL_IN - 4, REVEAL_IN));
  const revealP = prog(f, REVEAL_IN, REVEAL_IN + 12) * (1 - prog(f, TWIST_IN - 4, TWIST_IN));
  const twistP = prog(f, TWIST_IN, TWIST_IN + 12) * (1 - prog(f, F(41.0), F(41.7)));
  const loopP = prog(f, F(43.1), F(43.8));
  const hookP = (1 - prog(f, F(3.0), F(3.6))) + loopP;
  const glow = Math.max(prog(f, F(0.1), F(0.8)), loopP);
  const hookScale = 1 + 0.30 * (1 - prog(f, F(3.2), F(4.2))) + 0.30 * loopP;

  return (
    <AbsoluteFill style={{ background: '#0d1117' }}>
      <LayeredStage base="#0d1117" glow="#17322f" accent={TEAL} />
      {/* floating foam bubbles — a soft parallax layer */}
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
        {Array.from({ length: 16 }).map((_, i) => {
          const x = 90 + (i * 137) % 900;
          const y = 560 + (i * 211) % 900 + Math.sin(f * 0.014 + i) * 26;
          return <circle key={i} cx={x} cy={y} r={5 + (i % 4) * 4} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={2} />;
        })}
      </svg>

      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
        <Tube frame={f} square={GOLD} glow={glow} scale={hookScale} y={500 - 70 * (hookScale - 1) / 0.3} />
      </svg>

      <div style={{ opacity: Math.min(1, hookP) }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 128, textAlign: 'center', fontFamily: FONT_BODY, fontWeight: 600, fontSize: 26, letterSpacing: 8, textTransform: 'uppercase', color: 'rgba(78,205,196,0.85)' }}>
          the viral color chart is wrong
        </div>
        <BigTitle lines={[{ text: 'THE COLORED' }, { text: 'SQUARE?', color: GOLD }]} y={176} size={82} warm />
      </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1210, textAlign: 'center', opacity: Math.min(1, hookP) }}>
          <div style={{ display: 'inline-block', border: '3px solid #ff5a5a', borderRadius: 14, padding: '10px 26px', background: 'rgba(13,17,23,0.88)', fontFamily: FONT_BODY, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: '#fff' }}>
            NOT AN <span style={{ color: '#ff5a5a' }}>INGREDIENT CODE</span>
          </div>
        </div>

      <Kicker text="The ingredient myth" color={TEAL} y={150} at={SETUP_IN} until={F(10.3)} />
      <Kicker text="A machine eye mark" color={GOLD} y={150} at={MECH_IN} until={F(17.4)} />
      <Kicker text="Contrast, not content" color={TEAL} y={150} at={REVEAL_IN} until={F(25.7)} />
      <Kicker text="The real code" color={GOLD} y={150} at={TWIST_IN} until={F(40.9)} />

      {/* SETUP — the viral chart gets crossed out */}
      <div style={{ opacity: setupP }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
          <rect x={120} y={1120} width={840} height={190} rx={20} fill="rgba(13,17,23,0.94)" stroke={`${RED}88`} strokeWidth={3} />
          <text x={540} y={1164} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="700" fontSize={26} letterSpacing={4} fill={WHITE}>THE VIRAL CHART SAYS...</text>
          {SQUARES.map((s, i) => {
            const x = 190 + i * 190;
            return (
              <g key={s.label}>
                <rect x={x} y={1200} width={50} height={50} rx={5} fill={s.color} />
                <text x={x + 64} y={1236} fontFamily={FONT_BODY} fontWeight="600" fontSize={22} fill={WHITE}>{s.label}</text>
              </g>
            );
          })}
          <line x1={140} y1={1200} x2={940} y2={1298} stroke={RED} strokeWidth={10} opacity={prog(f, F(6.4), F(7.4))} />
        </svg>
      </div>

      <Factory frame={f} p={mechP} cut={prog(f, F(13.2), F(14.4))} />

      {/* REVEAL — same brand, different square colors, identical paste */}
      <div style={{ opacity: revealP }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
          <text x={540} y={1146} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="700" fontSize={28} letterSpacing={4} fill={GOLD}>SAME BRAND · SAME PASTE</text>
        </svg>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
          {[SQUARES[0], SQUARES[1], SQUARES[3]].map((s, i) => (
            <g key={s.label} transform={`translate(${250 + i * 290}, 1180) scale(0.36)`}>
              <Tube frame={f} x={0} y={0} square={s.color} glow={0} eyes={false} />
            </g>
          ))}
        </svg>
        <InfoCard x={540} y={1408} title="Why different colors" value="Contrast with the artwork" color={TEAL} opacity={revealP} />
      </div>

      {/* TWIST — the real code is printed on the tube */}
      <div style={{ opacity: twistP }}>
        <InfoCard x={540} y={1120} title="The real code" value="The ingredient list" color={GOLD} opacity={prog(f, F(27.4), F(28.6))} />
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, opacity: prog(f, F(29.4), F(30.6)) }}>
          <rect x={170} y={1260} width={740} height={140} rx={16} fill="rgba(13,17,23,0.92)" stroke={`${TEAL}66`} strokeWidth={3} />
          <text x={210} y={1312} fontFamily={FONT_MONO} fontWeight="700" fontSize={26} fill={TEAL}>INGREDIENTS</text>
          <text x={210} y={1362} fontFamily={FONT_BODY} fontWeight="500" fontSize={24} fill={WHITE}>Aqua · Sorbitol · Hydrated Silica · Fluoride</text>
        </svg>
        <Stamp text="EYE MARK" at={F(31.8)} until={F(40.6)} color={GOLD} y={1440} x={540} size={66} rotate={-7} />
      </div>

      {/* LOOP payoff */}
      <div style={{ opacity: prog(f, F(41.0), F(41.8)) * (1 - loopP) }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1510, textAlign: 'center' }}>
          <div style={{ display: 'inline-block', background: 'rgba(13,17,23,0.92)', borderRadius: 16, padding: '14px 30px', fontFamily: FONT_BODY, fontWeight: 700, fontSize: 32, letterSpacing: 2, color: '#fff', textTransform: 'uppercase' }}>
            a bullseye for a <span style={{ color: GOLD }}>robot</span>
          </div>
        </div>
      </div>

      <ProgressBar color={GOLD} />
      <Captions lines={VO} y={1660} size={48} accent={GOLD} plate />
    </AbsoluteFill>
  );
};

export default Short34ToothpasteSquare;
