// short-28 — "Why Do Golf Balls Have Tiny Holes?"
// One persistent canvas: a dimpled golf ball in flight over a fairway, with the
// airflow wake already drawn behind it. Frame 0 is fully composed (the dimpled ball
// is mid-arc, wake visible, "WHY SO MANY HOLES?" title on), so the loop at frame 1020
// closes back on itself for free.
//
// No external assets. All SVG / CSS. All motion is frame-driven (useCurrentFrame).
import React from 'react';
import {
  Easing,
  useCurrentFrame,
  useVideoConfig,
  AbsoluteFill,
} from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, ShortsBackdrop, Stamp, StatChip, prog } from '../../lib/shorts';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'Short28GolfBall',
  durationInSeconds: 34,
  fps: 30,
  width: 1080,
  height: 1920,
};

// =============================================================================
// PALETTE
// =============================================================================
const SKY = '#7ec6e8';
const SKY_HORIZON = '#cfe8f3';
const GRASS_FAR = '#3f6b3a';
const GRASS_MID = '#4f8a44';
const GRASS_NEAR = '#6faa58';
const TEE = '#d8c9a0';
const BALL = '#ffffff';
const BALL_SHADE = '#cfd6dd';
const BALL_OUTLINE = '#9aa4b0';
const DIMP = 'rgba(180,190,200,0.55)';
const WAKE_LINE = 'rgba(255,255,255,0.85)';
const WAKE_LINE_DIM = 'rgba(255,255,255,0.4)';
const GOLD = '#f5d76e';
const TEAL = '#4dd0e1';
const ORANGE_HOT = '#ff7d2b';
const RED = '#ff5a5a';
const INK = '#1a2230';

const F = (s: number) => Math.round(s * 30);
const END = F(34.0);

// =============================================================================
// CUES
// =============================================================================
const SETUP_IN = F(3.8);
const MECH_IN = F(8.8);
const MECH_OUT = F(14.5);
const REVEAL_IN = F(14.9);
const REVEAL_OUT = F(21.5);
const TWIST_IN = F(21.9);
const TWIST_OUT = F(28.0);
const LOOP_IN = F(28.4);

// =============================================================================
// FAIRWAY BACKGROUND — layered sky + 3 bands of grass + tee + horizon
// =============================================================================
const Fairway: React.FC<{ frame: number }> = ({ frame }) => {
  // gentle sun shimmer
  const shimmer = 0.5 + 0.5 * Math.abs(Math.sin(frame * 0.02));
  return (
    <AbsoluteFill>
      {/* sky */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${SKY} 0%, ${SKY_HORIZON} 62%, #ffffff 100%)` }} />
      {/* sun */}
      <div style={{ position: 'absolute', left: 760, top: 240, width: 120, height: 120, borderRadius: 999, background: `radial-gradient(circle, rgba(255,240,180,${0.7 * shimmer + 0.2}) 0%, transparent 70%)` }} />
      {/* far grass */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1240, height: 180, background: GRASS_FAR }} />
      {/* mid grass */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1380, height: 220, background: GRASS_MID }} />
      {/* near grass */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1560, height: 360, background: `linear-gradient(180deg, ${GRASS_NEAR} 0%, #3f6b3a 100%)` }} />
      {/* tee markers */}
      {[240, 480, 720, 920].map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: 1600 + (i % 2) * 60, width: 4, height: 26, background: 'rgba(255,255,255,0.5)', borderRadius: 2 }} />
      ))}
      {/* subtle mow stripes on near grass */}
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: 1600 + i * 70, height: 35, background: 'rgba(255,255,255,0.04)' }} />
      ))}
      {/* subtle mow stripes on near grass */}
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: 1480 + i * 80, height: 40, background: 'rgba(255,255,255,0.04)' }} />
      ))}
      {/* vignette */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 120% 90% at 50% 46%, transparent 60%, rgba(0,0,0,0.35) 100%)' }} />
    </AbsoluteFill>
  );
};

// =============================================================================
// GOLF BALL — a dimpled sphere with a proper dimple grid (the recurring element).
// The dimples are the "tiny holes" — the whole point of the short.
// =============================================================================
const DimpledBall: React.FC<{
  cx: number; cy: number; r: number;
  spin?: number; // 0..1 extra backspin visual
  glow?: boolean;
}> = ({ cx, cy, r, spin = 0, glow = false }) => {
  // dimple grid: 3 columns x 5 rows, offset on a sphere
  const cols = 4, rows = 5;
  const cells = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      // offset every other row by half a cell to read as a sphere surface
      const ox = col + (row % 2 === 0 ? 0.5 : 0);
      const x = cx + (ox - (cols - 1) / 2 - 0.25) * (r * 0.52);
      const y = cy + (row - (rows - 1) / 2) * (r * 0.5);
      // only keep dimples inside the disc
      const dx = x - cx, dy = y - cy;
      if (dx * dx + dy * dy > (r * 0.92) ** 2) continue;
      cells.push({ x, y, s: 3 + (row % 2) });
    }
  }
  return (
    <g style={{ filter: glow ? `drop-shadow(0 0 24px ${GOLD})` : 'drop-shadow(0 6px 10px rgba(0,0,0,0.4))' }}>
      {/* ball body */}
      <circle cx={cx} cy={cy} r={r} fill={BALL} stroke={BALL_OUTLINE} strokeWidth={3} />
      {/* shading (top-left highlight) */}
      <circle cx={cx - r * 0.35} cy={cy - r * 0.35} r={r * 0.6} fill="rgba(255,255,255,0.55)" />
      {/* dimples */}
      {cells.map((c, i) => (
        <circle key={i} cx={c.x} cy={c.y} r={c.s} fill={DIMP} />
      ))}
      {/* seam (the two golf-ball grooves) */}
      <path d={`M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke={BALL_OUTLINE} strokeWidth={2} opacity={0.5} />
      {/* backspin arrow */}
      {spin > 0.05 && (
        <path
          d={`M${cx + r * 1.15} ${cy - r * 0.6} A${r * 1.3} ${r * 1.3} 0 0 0 ${cx + r * 1.15} ${cy + r * 0.6}`}
          fill="none"
          stroke={ORANGE_HOT}
          strokeWidth={5}
          strokeLinecap="round"
          opacity={spin}
        />
      )}
    </g>
  );
};

// A smooth ball (for the comparison ghost) — same position, no dimples.
const SmoothBall: React.FC<{ cx: number; cy: number; r: number; ghost?: boolean }> = ({ cx, cy, r, ghost = false }) => (
  <g opacity={ghost ? 0.55 : 1} style={{ filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.4))' }}>
    <circle cx={cx} cy={cy} r={r} fill={BALL} stroke={BALL_OUTLINE} strokeWidth={3} />
    <circle cx={cx - r * 0.35} cy={cy - r * 0.35} r={r * 0.6} fill="rgba(255,255,255,0.55)" />
    <text x={cx} y={cy + 6} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="600" fontSize="20" fill={INK} letterSpacing="2">SMOOTH</text>
  </g>
);

// =============================================================================
// AIRFLOW / WAKE — the mechanism visual. Smooth = wide wake, dimpled = narrow.
// =============================================================================
const Wake: React.FC<{ cx: number; cy: number; narrow: boolean; p: number; frame: number }> = ({ cx, cy, narrow, p, frame }) => {
  if (p <= 0.01) return null;
  const lines = narrow ? 3 : 5;
  const len = narrow ? 170 : 250;
  const drift = (frame * 2) % 30;
  const envCx = cx + 120 + len * 0.62;
  const envRx = narrow ? 80 : 130;
  const envRy = narrow ? 44 : 82;
  return (
    <svg width="1080" height="800" viewBox="0 0 1080 800" style={{ position: 'absolute', left: 0, top: 400, opacity: p, pointerEvents: 'none' }}>
      {/* flow lines trailing behind the ball */}
      {Array.from({ length: lines }).map((_, i) => {
        const off = (i - (lines - 1) / 2) * (narrow ? 18 : 28);
        const startX = cx + 80;
        const yTop = cy + off - (narrow ? 8 : 18 * Math.abs(off));
        const yMid = cy + off * 1.3;
        const yBot = cy + off * (narrow ? 1.0 : 1.6);
        const d = `M${startX} ${yTop} Q${startX + len * 0.5} ${yMid} ${startX + len + drift} ${yBot}`;
        return (
          <path key={i} d={d} fill="none" stroke={i % 2 === 0 ? WAKE_LINE : WAKE_LINE_DIM} strokeWidth={i === Math.floor(lines / 2) ? 3 : 2} strokeLinecap="round" strokeDasharray="7 7" style={{ filter: 'drop-shadow(0 0 3px rgba(255,255,255,0.5))' }} />
        );
      })}
      {/* wake envelope (the "drag cloud") */}
      <ellipse cx={envCx} cy={cy} rx={envRx} ry={envRy} fill={narrow ? 'rgba(77,208,225,0.12)' : 'rgba(255,90,90,0.14)'} stroke={narrow ? TEAL : RED} strokeWidth={2} strokeDasharray="6 8" />
      <text x={envCx} y={cy + (narrow ? 72 : 118)} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={narrow ? 26 : 30} fill={narrow ? TEAL : RED} letterSpacing="3">{narrow ? 'TIGHT WAKE' : 'WIDE WAKE'}</text>
    </svg>
  );
};

// =============================================================================
// MAIN
// =============================================================================
const Short28GolfBall: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  // persistent ball: flies along an arc; the loop beat brings it back to its frame-0 pose.
  // frame-0 pose: cx=540, cy=720, r=100 (mid-arc, in the sky — well above the fairway).
  const t0 = 0;
  const arcP = prog(f, t0, F(33.5));
  const cx = 540;
  const cy = 720 - 80 * Math.sin(arcP * Math.PI * 0.9);
  const r = 100;

  // wake visibility: present at f0 (loop closes). During the mechanism it narrows;
  // during the loop it returns to the WIDE wake so the last frame matches frame 0.
  const wideWake = 1 - prog(f, MECH_IN, MECH_IN + 18);
  const tightWake = prog(f, MECH_IN + 6, MECH_IN + 20) * (1 - prog(f, TWIST_IN - 4, TWIST_IN));
  // loop return: the wide wake fades back in over the last few seconds
  const loopWide = prog(f, F(31.0), F(33.0));
  const wideWakeFinal = Math.max(wideWake, loopWide);

  // the comparison ghosts (hook + setup)
  const ghostP = 1 - prog(f, F(3.4), F(4.2));
  const smoothCy = cy + 130 * (1 - arcP);
  const smoothCx = cx - 160;

  // twist: backspin + lift vector
  const twistP = prog(f, TWIST_IN, TWIST_IN + 12) * (1 - prog(f, TWIST_OUT - 8, TWIST_OUT));

  return (
    <AbsoluteFill style={{ background: SKY }}>
      <Fairway frame={f} />

      {/* HOOK TITLE (frame 0 fully composed) */}
      <div style={{ opacity: 1 - prog(f, F(2.4), F(3.2)) }}>
        <div style={{ position: 'absolute', top: 150, left: 40, right: 40, textAlign: 'center', fontFamily: FONT_BODY, fontWeight: 600, fontSize: 28, letterSpacing: 8, textTransform: 'uppercase', color: 'rgba(26,34,48,0.7)' }}>
          The counterintuitive ball
        </div>
        <BigTitle lines={[{ text: 'WHY SO MANY' }, { text: 'LITTLE HOLES?', color: INK }]} y={190} size={96} warm />
      </div>

      {/* KICKERS */}
      <Kicker text="The scuffed-ball mystery" color={INK} y={150} at={SETUP_IN} until={F(8.4)} />
      <Kicker text="The airflow secret" color={ORANGE_HOT} y={150} at={MECH_IN} until={F(14.5)} />
      <Kicker text="Half the lift" color={GOLD} y={150} at={TWIST_IN} until={F(28.0)} />

      {/* comparison ghosts: smooth ball vs dimpled ball (the hook + setup) */}
      <div style={{ opacity: ghostP }}>
        <svg width="1080" height="800" viewBox="0 0 1080 800" style={{ position: 'absolute', left: 0, top: 400 }}>
          {/* dashed launch line from the tee */}
          <path d={`M240 720 Q400 ${cy - 60} ${smoothCx} ${smoothCy}`} fill="none" stroke="rgba(26,34,48,0.35)" strokeWidth={3} strokeDasharray="6 10" />
          <path d={`M240 720 Q400 ${cy - 120} ${cx} ${cy}`} fill="none" stroke="rgba(26,34,48,0.35)" strokeWidth={3} strokeDasharray="6 10" />
          {/* distance markers on the grass */}
          <text x={smoothCx + 30} y={smoothCy + 150} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="600" fontSize={22} fill={INK}>~150 ft</text>
          <text x={cx + 30} y={cy + 150} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={26} fill={ORANGE_HOT}>~300 ft</text>
        </svg>
        <SmoothBall cx={smoothCx} cy={smoothCy} r={r} ghost />
      </div>

      {/* PERSISTENT DIMPLED BALL + WAKE (the recurring element that loops back on f0) */}
      <svg width="1080" height="800" viewBox="0 0 1080 800" style={{ position: 'absolute', left: 0, top: 400 }}>
        <DimpledBall cx={cx} cy={cy} r={r} spin={twistP} glow={twistP > 0.4} />
      </svg>
      {/* wake: wide (smooth-era) → tight (dimpled) → wide again for the loop */}
      <Wake cx={cx} cy={cy} narrow={false} p={wideWakeFinal * (1 - tightWake)} frame={f} />
      <Wake cx={cx} cy={cy} narrow p={tightWake} frame={f} />

      {/* REVEAL — side-by-side drag stat + stamp */}
      <div style={{ opacity: prog(f, REVEAL_IN, REVEAL_IN + 12) * (1 - prog(f, TWIST_IN - 4, TWIST_IN)) }}>
        <StatChip x={120} y={1020} w={360} at={F(15.2)} label="WIDE WAKE" value="~1× drag" color={RED} />
        <StatChip x={600} y={1020} w={360} at={F(15.6)} label="TIGHT WAKE" value="~½ drag" color={TEAL} />
        <Stamp text="HALF THE DRAG" at={F(17.5)} until={F(21.2)} color={ORANGE_HOT} y={1180} x={540} size={58} rotate={-6} />
        <StatChip x={300} y={1250} w={480} at={F(19.0)} label="MODERN BALL" value="300–500 dimples · 0.01 in" color={GOLD} />
      </div>

      {/* TWIST — Magnus lift: backspin + lift vector + 50/50 split bar */}
      <div style={{ opacity: twistP }}>
        <svg width="1080" height="800" viewBox="0 0 1080 800" style={{ position: 'absolute', left: 0, top: 400 }}>
          {/* lift vector (up) from the ball */}
          <line x1={cx} y1={cy - r - 10} x2={cx} y2={cy - r - 110} stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
          <polygon points={`${cx - 14},${cy - r - 100} ${cx + 14},${cy - r - 100} ${cx},${cy - r - 130}`} fill={GOLD} />
          <text x={cx + 22} y={cy - r - 70} fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={30} fill={INK} letterSpacing="2">LIFT</text>
          {/* backspin label */}
          <text x={cx} y={cy + r + 40} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="600" fontSize={24} fill={INK} letterSpacing="3">BACKSPIN</text>
        </svg>
        <Stamp text="MAGNUS LIFT" at={TWIST_IN + 12} until={F(27.8)} color={GOLD} y={1080} x={540} size={58} rotate={-5} />
        {/* 50/50 split bar */}
        <div style={{ position: 'absolute', left: 140, right: 140, top: 1320, opacity: prog(f, TWIST_IN + 10, TWIST_IN + 22) }}>
          <div style={{ display: 'flex', gap: 16 }}>
            <div style={{ flex: 1, height: 56, background: GOLD, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 24, color: INK, letterSpacing: 1 }}>SPIN 50%</div>
            <div style={{ flex: 1, height: 56, background: ORANGE_HOT, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 24, color: '#fff', letterSpacing: 1 }}>DIMPLES 50%</div>
          </div>
        </div>
      </div>

      {/* LOOP — the payoff line; the ball + wide wake settle back to frame-0 pose */}
      <div style={{ opacity: prog(f, LOOP_IN, LOOP_IN + 8) * (1 - prog(f, F(33.2), F(34.0))) }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1500, textAlign: 'center' }}>
          <div style={{ display: 'inline-block', background: 'rgba(13,17,23,0.9)', borderRadius: 16, padding: '14px 30px', fontFamily: FONT_BODY, fontWeight: 700, fontSize: 34, letterSpacing: 3, color: '#fff', textTransform: 'uppercase', boxShadow: '0 8px 30px rgba(0,0,0,0.4)' }}>
            it's the little <span style={{ color: GOLD }}>dimples</span>
          </div>
        </div>
      </div>

      {/* GLOBAL LAYERS */}
      <ProgressBar color={ORANGE_HOT} />
      <Captions lines={VO} y={1640} size={52} accent={ORANGE_HOT} plate />
    </AbsoluteFill>
  );
};

export default Short28GolfBall;
