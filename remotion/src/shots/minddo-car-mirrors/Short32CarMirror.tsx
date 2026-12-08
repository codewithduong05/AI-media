// short-32 — "Why Do Car Mirrors Say Objects Are Closer Than They Appear?"
// One persistent canvas: a passenger-side convex mirror + the real car behind it.
// The car is the recurring "character": calm bob + blink, returns to the exact
// frame-0 pose on the loop. All pixels are TSX/SVG — no external assets.
import React from 'react';
import { useCurrentFrame, AbsoluteFill } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, Stamp, prog } from '../../lib/shorts';
import { LayeredStage, Eyes, InfoCard, RingPulse, EASE } from '../../lib/everyday';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'MinddoCarMirrors',
  durationInSeconds: 44,
  fps: 30,
  width: 1080,
  height: 1920,
};

const F = (s: number) => Math.round(s * 30);
const SETUP_IN = F(4.2), MECH_IN = F(10.4), REVEAL_IN = F(17.6),
      TWIST_IN = F(25.9), LOOP_IN = F(34.7);

const GOLD = '#f5d76e', TEAL = '#4dd0e1', RED = '#ff5a5a', PINK = '#e8879f';
const GLASS = '#8fc7d6', INK = '#141c2a', WHITE = '#f5f2e8', INDIGO = '#6366F1';

// =============================================================================
// CAR — the recurring character. Local coordinate system, scaled by the caller.
// =============================================================================
const Car: React.FC<{ color: string; frame: number; eyes?: boolean }> = ({ color, frame, eyes = true }) => (
  <g>
    <path d="M-104 22 Q-104 -8 -72 -14 L-52 -52 Q-46 -64 -26 -64 L26 -64 Q46 -64 52 -52 L72 -14 Q104 -8 104 22 L104 46 Q104 58 88 58 L-88 58 Q-104 58 -104 46 Z" fill={color} stroke="#0d1117" strokeWidth="5" />
    <path d="M-48 -16 L-34 -47 Q-30 -55 -20 -55 L20 -55 Q30 -55 34 -47 L48 -16 Z" fill="#0f2433" stroke="rgba(255,255,255,0.35)" strokeWidth="3" />
    <line x1={0} y1={-55} x2={0} y2={-16} stroke="rgba(255,255,255,0.28)" strokeWidth="3" />
    <rect x={-96} y={22} width={26} height={17} rx={6} fill="#fff3c4" />
    <rect x={70} y={22} width={26} height={17} rx={6} fill="#fff3c4" />
    <rect x={-38} y={48} width={76} height={9} rx={4} fill="rgba(0,0,0,0.35)" />
    {eyes ? <Eyes x={0} y={-36} gap={40} size={8.5} color="#0d1117" blinkEvery={118 + (frame % 7)} /> : null}
  </g>
);

// =============================================================================
// ROAD — perspective bands with scrolling lane dashes (layered background)
// =============================================================================
const Road: React.FC<{ frame: number }> = ({ frame }) => {
  const shift = (frame * 2.6) % 120;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
      <defs>
        <linearGradient id="road32" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1c2735" />
          <stop offset="100%" stopColor="#0d131c" />
        </linearGradient>
      </defs>
      <polygon points="330,930 750,930 1080,1320 0,1320" fill="url(#road32)" opacity="0.85" />
      {[0, 1, 2, 3].map((i) => {
        const x = 540 + (i - 1.5) * 118;
        return <line key={i} x1={540 + (i - 1.5) * 44} y1={940} x2={x} y2={1310} stroke="rgba(255,255,255,0.10)" strokeWidth="2" />;
      })}
      {[-1, 0, 1].map((i) => (
        <g key={i}>
          <line x1={540 + i * 60 - 8} y1={960 + shift * 0.3} x2={540 + i * 150 - 12} y2={1300 + shift * 0.3} stroke="rgba(245,215,110,0.38)" strokeWidth="6" strokeDasharray="34 44" />
        </g>
      ))}
      <rect x={0} y={930} width={1080} height={3} fill="rgba(255,255,255,0.08)" />
    </svg>
  );
};

// =============================================================================
// MIRROR — convex passenger glass + the mandatory warning strip.
// =============================================================================
const Mirror: React.FC<{
  frame: number;
  reflectScale: number;
  glow: number;
  showFlat: number;
}> = ({ frame, reflectScale, glow, showFlat }) => {
  const rx = 540 + Math.sin(frame * 0.022) * 5;
  const ry = 630 + Math.sin(frame * 0.031) * 3;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
      <defs>
        <linearGradient id="glass32" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#9fd5e4" />
          <stop offset="52%" stopColor="#4e7f92" />
          <stop offset="100%" stopColor="#25404f" />
        </linearGradient>
        <clipPath id="clip32"><rect x={110} y={430} width={860} height={430} rx={48} /></clipPath>
      </defs>

      {/* main convex mirror housing */}
      <rect x={96} y={416} width={888} height={458} rx={58} fill="#161f2b" stroke="#556374" strokeWidth={7} />
      <g clipPath="url(#clip32)">
        <rect x={110} y={430} width={860} height={430} fill="url(#glass32)" />
        <line x1={110} y1={640} x2={970} y2={640} stroke="rgba(255,255,255,0.22)" strokeWidth={2} />
        {/* reflected car — visibly shrunken by the convex glass */}
        <g transform={`translate(${rx + 110}, ${ry + 70}) scale(${reflectScale})`}><Car color={PINK} frame={frame} /></g>
        {/* soft convex sheen */}
        <path d="M110 560 Q540 470 970 560" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={14} />
      </g>
      {/* curvature accent */}
      <path d="M150 470 Q540 405 930 470" fill="none" stroke={TEAL} strokeWidth={4} opacity={glow * 0.7} strokeDasharray="16 14" />

      {/* mandatory warning band — present at frame 0 */}
      <rect x={110} y={788} width={860} height={72} rx={8} fill="#0b1016" opacity={0.94} />
      <text x={540} y={834} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="700" fontSize={28} letterSpacing={2.4} fill={GOLD} opacity={0.72 + 0.28 * glow}>
        OBJECTS IN MIRROR ARE CLOSER THAN THEY APPEAR
      </text>

      {/* flat driver's mirror comparison, drawn on top so it stays visible */}
      <g opacity={showFlat}>
        <rect x={78} y={940} width={320} height={210} rx={28} fill="#1b2430" stroke={TEAL} strokeWidth={5} />
        <rect x={92} y={954} width={292} height={182} rx={20} fill="url(#glass32)" opacity="0.92" />
        <g transform={`translate(238,1040) scale(0.6)`}><Car color={INDIGO} frame={frame} /></g>
        <text x={238} y={1182} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="700" fontSize={22} letterSpacing={3} fill={TEAL}>FLAT · TRUE SIZE</text>
      </g>
    </svg>
  );
};

// =============================================================================
// MAIN
// =============================================================================
const Short32CarMirror: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;

  const setupP = prog(f, SETUP_IN, SETUP_IN + 12) * (1 - prog(f, MECH_IN - 4, MECH_IN));
  const mechP = prog(f, MECH_IN, MECH_IN + 12) * (1 - prog(f, REVEAL_IN - 4, REVEAL_IN));
  const revealP = prog(f, REVEAL_IN, REVEAL_IN + 12) * (1 - prog(f, TWIST_IN - 4, TWIST_IN));
  const twistP = prog(f, TWIST_IN, TWIST_IN + 12) * (1 - prog(f, F(41.0), F(41.7)));
  const loopP = prog(f, F(43.1), F(43.8));

  // geometry returns exactly to its frame-0 values on the loop
  const shrink = prog(f, F(18.2), F(21.4));
  const reflectScale = 0.46 - 0.16 * shrink + 0.16 * loopP;
  const realScale = 1 + 0.07 * shrink - 0.07 * loopP;
  const glow = Math.max(prog(f, F(0.1), F(0.7)), loopP, revealP * 0.8);
  const hookP = (1 - prog(f, F(3.0), F(3.6))) + loopP;
  const rayP = prog(f, F(11.2), F(13.6)) * (1 - prog(f, REVEAL_IN - 3, REVEAL_IN));
  const barP = prog(f, F(19.6), F(21.0));

  return (
    <AbsoluteFill style={{ background: '#0d1117' }}>
      <LayeredStage base="#0d1117" glow="#1d2a42" accent={INDIGO} />
      <Road frame={f} />

      {/* the real car behind — large, true distance */}
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
        <g transform={`translate(540, ${1118 + Math.sin(f * 0.045) * 4}) scale(${realScale})`}>
          <Car color={INDIGO} frame={f} />
        </g>
      </svg>

      <Mirror frame={f} reflectScale={reflectScale} glow={glow} showFlat={setupP * 0.95} />

      {/* HOOK TITLE — fully composed at frame 0, restored at the loop */}
      <div style={{ opacity: Math.min(1, hookP) }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 128, textAlign: 'center', fontFamily: FONT_BODY, fontWeight: 600, fontSize: 26, letterSpacing: 8, textTransform: 'uppercase', color: 'rgba(143,199,214,0.85)' }}>
          a warning in every car
        </div>
        <BigTitle lines={[{ text: 'CLOSER THAN' }, { text: 'THEY APPEAR?', color: GOLD }]} y={176} size={80} warm />
      </div>

      <Kicker text="One mirror is different" color={TEAL} y={384} at={SETUP_IN} until={F(10.3)} />
      <Kicker text="Convex = wide angle" color={GOLD} y={384} at={MECH_IN} until={F(17.4)} />
      <Kicker text="Smaller looks farther" color={PINK} y={384} at={REVEAL_IN} until={F(25.7)} />
      <Kicker text="Required by law" color={RED} y={384} at={TWIST_IN} until={F(40.9)} />

      {/* MECHANISM — wide-angle rays into the eye */}
      <div style={{ opacity: mechP }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
          <g opacity={rayP}>
            <path d="M180 1100 L360 620 L540 900" fill="none" stroke={TEAL} strokeWidth={4} strokeDasharray="12 10" />
            <path d="M900 1100 L720 620 L540 900" fill="none" stroke={TEAL} strokeWidth={4} strokeDasharray="12 10" />
            <circle cx={540} cy={900} r={13} fill={GOLD} />
            <text x={540} y={960} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="700" fontSize={27} letterSpacing={3} fill={GOLD}>WIDER ANGLE IN</text>
          </g>
          <rect x={230} y={1000} width={620} height={74} rx={14} fill="rgba(13,17,23,0.9)" stroke={`${TEAL}66`} strokeWidth={2} />
          <text x={540} y={1050} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={33} fill={WHITE}>blind spot, now visible</text>
        </svg>
        <InfoCard x={540} y={1320} title="Why it is there" value="Wider field of view" color={TEAL} opacity={mechP} />
      </div>

      {/* REVEAL — true distance vs apparent distance */}
      <div style={{ opacity: revealP }}>
        <InfoCard x={320} y={1300} w={420} title="Real distance" value="2 car lengths" color={GOLD} opacity={barP} />
        <InfoCard x={760} y={1300} w={420} title="Looks like" value="5 car lengths" color={PINK} opacity={barP} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1450, textAlign: 'center', opacity: barP, fontFamily: FONT_BODY, fontWeight: 600, fontSize: 30, letterSpacing: 3, color: GOLD }}>
          smaller image → farther away
        </div>
        <RingPulse cx={650} cy={700} at={F(18.3)} dur={26} r0={40} r1={150} color={GOLD} />
      </div>

      {/* TWIST — size-to-distance illusion + the legal line */}
      <div style={{ opacity: twistP }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={540} cy={1070} r={86} fill="rgba(13,17,23,0.9)" stroke={`${PINK}88`} strokeWidth={4} />
          <path d="M540 1004 Q592 1006 594 1050 Q610 1070 588 1092 Q590 1134 540 1134 Q490 1134 492 1092 Q470 1070 486 1050 Q488 1006 540 1004 Z" fill="none" stroke={PINK} strokeWidth={4} />
          <text x={540} y={1078} textAnchor="middle" fontFamily={FONT_MONO} fontWeight="700" fontSize={30} fill={GOLD}>size</text>
          <text x={540} y={1160} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="700" fontSize={28} letterSpacing={3} fill={WHITE}>apparent size = perceived distance</text>
        </svg>
        <Stamp text="FMVSS 111" at={F(29.0)} until={F(40.6)} color={RED} y={1300} x={540} size={70} rotate={-7} />
        <InfoCard x={540} y={1420} title="The fix" value="Say it out loud" color={GOLD} opacity={prog(f, F(30.0), F(31.2))} />
      </div>

      {/* LOOP payoff — the warning is the price of seeing more */}
      <div style={{ opacity: prog(f, F(41.0), F(41.8)) * (1 - loopP) }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1470, textAlign: 'center' }}>
          <div style={{ display: 'inline-block', background: 'rgba(13,17,23,0.92)', borderRadius: 16, padding: '14px 30px', fontFamily: FONT_BODY, fontWeight: 700, fontSize: 32, letterSpacing: 2, color: '#fff', textTransform: 'uppercase', boxShadow: '0 8px 30px rgba(0,0,0,0.4)' }}>
            the price of <span style={{ color: GOLD }}>seeing more</span>
          </div>
        </div>
      </div>

      <ProgressBar color={GOLD} />
      <Captions lines={VO} y={1660} size={48} accent={GOLD} plate />
    </AbsoluteFill>
  );
};

export default Short32CarMirror;
