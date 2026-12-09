// Power-line kit — a horizontal overhead conductor spanning two towers, a Stockbridge
// vibration damper (messenger cable + two bell weights), vortex-shedding waves, and the
// tuned-mass-damper reveal (weights swinging out of phase while the wave dies out).
// Reusable for any "what's hanging on a power line" science short.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { FONT_BODY, FONT_DISPLAY_VI } from '../fonts';

// =============================================================================
// CONSTANTS — every on-screen number reads from here so the picture can't drift
// from the script (mirrors the sprinkler.tsx pattern).
// =============================================================================
export const DAMPER = {
  vibrationHz: 50,
  vibrationBand: '3–150 Hz',
  massKgMin: 1,
  massKgMax: 9,
  patentYear: 1928,
} as const;

const EASE_OUT = (p: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// -----------------------------------------------------------------------------
// BellWeight — one of the damper's two end masses. `swing` is radians (-0.6..0.6),
// 0 = straight down; positive swings the weight to the right.
// -----------------------------------------------------------------------------
export const BellWeight: React.FC<{
  x: number;
  y: number;
  scale?: number;
  swing?: number; // radians
  glow?: number; // 0..1 — highlights during the reveal
}> = ({ x, y, scale = 1, swing = 0, glow = 0 }) => {
  return (
    <div style={{
      position: 'absolute',
      left: x,
      top: y,
      width: 0,
      height: 0,
      transform: `translate(-50%, 0) rotate(${swing}rad) scale(${scale})`,
      transformOrigin: 'top center',
    }}>
      <div style={{
        width: 34,
        height: 44,
        marginLeft: -17,
        background: glow > 0.1
          ? `radial-gradient(circle at 50% 30%, #ffe08a 0%, #c9a24a 40%, #6b5320 100%)`
          : 'radial-gradient(circle at 50% 30%, #9aa3b2 0%, #5b6472 55%, #333944 100%)',
        borderRadius: '50% 50% 38% 38% / 42% 42% 58% 58%',
        border: glow > 0.1 ? '2px solid #ffd24a' : '1.5px solid rgba(255,255,255,0.35)',
        boxShadow: glow > 0.1
          ? `0 0 ${20 + 24 * glow}px rgba(255, 210, 74, ${0.4 + 0.5 * glow})`
          : '0 4px 10px rgba(0,0,0,0.4)',
      }}>
        {/* hollow bell: the damper cable runs through it */}
        <div style={{
          position: 'absolute',
          left: 13,
          top: -6,
          width: 8,
          height: 20,
          background: '#2a2f3a',
          borderRadius: 4,
        }} />
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// Damper — the full Stockbridge damper: messenger cable clamped at its middle to
// the conductor, two bell weights at each end. `wave` is -1..1 (conductor
// displacement at the damper point, drives the whole damper's lean); `reveal`
// is 0..1 and drives the weights swinging OUT OF PHASE with `wave` (the payoff).
// -----------------------------------------------------------------------------
export const Damper: React.FC<{
  x: number;
  y: number; // where the conductor passes (the clamp point)
  wave?: number; // -1..1 conductor displacement at this damper
  reveal?: number; // 0..1 — how far into the out-of-phase swing
  glow?: number; // 0..1
  scale?: number;
}> = ({ x, y, wave = 0, reveal = 0, glow = 0, scale = 1 }) => {
  const frame = useCurrentFrame();
  // The two weights lag the conductor wave with a phase offset — at full reveal
  // they move OPPOSITE the line (tuned-mass-damper action). Idle: a tiny
  // pendulum sway so the hook frame still has life.
  const idle = Math.sin(frame * 0.55) * 0.08;
  const swingL = -wave * (0.35 + 0.65 * reveal) + idle * (1 - reveal);
  const swingR = wave * (0.35 + 0.65 * reveal) + idle * (1 - reveal);
  const lean = wave * 0.06;
  return (
    <div style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `rotate(${lean}rad) scale(${scale})`,
      transformOrigin: 'top center',
    }}>
      {/* messenger cable (a short flexible wire clamped to the conductor) */}
      <svg width={300} height={130} style={{ position: 'absolute', left: -150, top: -6 }}>
        <line x1={0} y1={8} x2={150} y2={54} stroke="#8b949e" strokeWidth={5} strokeLinecap="round" />
        <line x1={0} y1={8} x2={-150} y2={54} stroke="#8b949e" strokeWidth={5} strokeLinecap="round" />
        {/* the clamp at the middle */}
        <rect x={-16} y={-2} width={32} height={18} rx={4}
          fill="#4db8a8" opacity={0.9} stroke="rgba(255,255,255,0.4)" strokeWidth={1.5} />
      </svg>
      <BellWeight x={0} y={0} swing={0} scale={scale} glow={glow} />
      <div style={{ position: 'absolute', left: 150, top: 48, transform: 'translate(-50%, 0)' }}>
        <BellWeight x={0} y={0} swing={swingL} scale={scale} glow={glow} />
      </div>
      <div style={{ position: 'absolute', left: -150, top: 48, transform: 'translate(-50%, 0)' }}>
        <BellWeight x={0} y={0} swing={swingR} scale={scale} glow={glow} />
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// Tower — a simple suspension pylon silhouette.
// -----------------------------------------------------------------------------
const Tower: React.FC<{ x: number; h: number; opacity?: number }> = ({ x, h, opacity = 1 }) => {
  return (
    <div style={{
      position: 'absolute',
      left: x,
      top: 200,
      width: 0,
      height: 0,
      opacity,
      transform: 'translateX(-50%)',
    }}>
      <svg width={220} height={h} viewBox={`0 0 220 ${h}`}>
        {/* legs */}
        <polygon points={`30,${h} 90,20 100,20 46,${h}`} fill="none" stroke="#3a4250" strokeWidth={10} strokeLinecap="round" />
        <polygon points={`190,${h} 130,20 120,20 174,${h}`} fill="none" stroke="#3a4250" strokeWidth={10} strokeLinecap="round" />
        {/* cross braces */}
        {[0.25, 0.5, 0.75].map((f, i) => (
          <g key={i} stroke="#2f3744" strokeWidth={6}>
            <line x1={44 + (46 * f)} y1={h - (h - 40) * f} x2={176 - (46 * f)} y2={h - (h - 40) * f} />
            <line x1={176 - (46 * f)} y1={h - (h - 40) * f} x2={44 + (46 * f)} y2={h - (h - 40) * (1 - f)} />
          </g>
        ))}
        {/* crossarm */}
        <line x1={40} y1={54} x2={180} y2={54} stroke="#3a4250" strokeWidth={12} strokeLinecap="round" />
        <line x1={110} y1={20} x2={110} y2={54} stroke="#3a4250" strokeWidth={8} strokeLinecap="round" />
      </svg>
    </div>
  );
};

// -----------------------------------------------------------------------------
// ConductorWave — one span of conductor drawn as a smooth catenary-ish path that
// can carry a traveling/standing wave. `amp` (px, 0..40) is the vibration
// amplitude; `phase` (0..1, repeat) drives the traveling wave; `mode` 1 = two
// anti-nodes (the classic Stockbridge setup: max displacement beside the clamps).
// Returns the SVG path + the displacement (in px, -amp..amp) at a given
// fraction `fx` of the span, so dampers can lean into the wave.
// -----------------------------------------------------------------------------
export const conductorOffset = (fx: number, amp: number, mode: number, phase: number) => {
  // Standing wave: sin(mode * π * fx) travelling through time.
  return amp * Math.sin(mode * Math.PI * fx) * Math.sin(2 * Math.PI * (phase + fx * mode * 0.5));
};

export const ConductorWave: React.FC<{
  x0: number; // left attach point
  x1: number; // right attach point
  y0: number; // left height
  y1: number; // right height
  sag?: number; // px
  amp?: number; // px vibration amplitude (0 = still)
  phase?: number; // 0..1 traveling wave
  mode?: number; // standing-wave mode number (2 = two anti-nodes)
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
}> = ({ x0, x1, y0, y1, sag = 46, amp = 0, phase = 0, mode = 2, stroke = '#5b6472', strokeWidth = 8, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const N = 48;
  const pts: string[] = [];
  for (let i = 0; i <= N; i++) {
    const f = i / N;
    const fx = x0 + (x1 - x0) * f;
    // catenary base (parabolic approximation)
    const sagY = sag * 4 * f * (1 - f);
    const baseY = y0 + (y1 - y0) * f + sagY;
    const w = conductorOffset(f, amp, mode, phase);
    pts.push(`${i === 0 ? 'M' : 'L'} ${fx.toFixed(1)} ${(baseY + w).toFixed(1)}`);
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} opacity={opacity}>
      <path d={pts.join(' ')} fill="none" stroke={stroke} strokeWidth={strokeWidth}
        strokeLinecap="round" opacity={0.4} />
      <path d={pts.join(' ')} fill="none" stroke={stroke} strokeWidth={Math.max(2, strokeWidth - 4)}
        strokeLinecap="round" />
    </svg>
  );
};

// -----------------------------------------------------------------------------
// PowerLineSpan — the full hook scene: two towers + a conductor + two dampers.
// `wave` 0..1 turns the vibration on (amp grows), `reveal` drives the damper
// weights into their out-of-phase swing, `damp` 0..1 is how much the wave has
// died out (the payoff).
// -----------------------------------------------------------------------------
export const PowerLineSpan: React.FC<{
  wave?: number; // 0..1 vibration amplitude on
  reveal?: number; // 0..1 damper out-of-phase action
  damp?: number; // 0..1 wave-dying (multiplies remaining amp)
  glow?: number; // 0..1 highlight the dampers
  frame?: number; // override frame (for deterministic per-frame wave phase)
  opacity?: number;
}> = ({ wave = 0, reveal = 0, damp = 0, glow = 0, frame, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const f = frame ?? useCurrentFrame();
  // A "fast" wave for the screen: real aeolian vibration is 3–150 Hz; on a 30
  // fps screen we show ~3 full cycles/sec so the standing-wave shape reads.
  const phase = (f / 30) * 3;
  const amp = 30 * clamp01(wave) * (1 - clamp01(damp) * 0.92);
  const x0 = 90;
  const x1 = 990;
  const y0 = 360;
  const y1 = 360;
  // damper positions: one anti-node on each side of mid-span (the real setup —
  // nearest anti-node to the clamp on either side of the insulator string).
  const d1x = x0 + (x1 - x0) * 0.32;
  const d2x = x0 + (x1 - x0) * 0.68;
  const yAt = (fx: number) => y0 + 46 * 4 * fx * (1 - fx);
  const lean = (fx: number) => conductorOffset(fx, 1, 2, phase) * clamp01(wave) * (1 - clamp01(damp) * 0.92);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', opacity }}>
      <Tower x={540 - 450} h={760} />
      <Tower x={540 + 450} h={760} />
      <ConductorWave x0={x0} x1={x1} y0={y0} y1={y1} amp={amp} phase={phase} mode={2} />
      {/* a second, fainter phase-shifted conductor for depth (three-phase line) */}
      <ConductorWave x0={x0} x1={x1} y0={y0 + 44} y1={y1 + 44} sag={46}
        amp={amp * 0.8} phase={phase + 0.18} mode={2}
        stroke="#4b5563" strokeWidth={6} opacity={0.7} />
      <Damper x={d1x} y={yAt(0.32)} wave={lean(0.32)} reveal={reveal} glow={glow} scale={0.9} />
      <Damper x={d2x} y={yAt(0.68)} wave={lean(0.68)} reveal={reveal} glow={glow} scale={0.9} />
    </div>
  );
};

// -----------------------------------------------------------------------------
// VortexWake — alternating vortices shedding off the conductor (the cause of the
// vibration). Two small curl arrows alternating side, cycling with `phase`.
// -----------------------------------------------------------------------------
export const VortexWake: React.FC<{
  x: number;
  y: number;
  phase: number; // 0..1
  opacity?: number;
}> = ({ x, y, phase, opacity = 1 }) => {
  const on = opacity <= 0.01 ? null : (
    <g>
      {[0, 1, 2].map((i) => {
        const p = (phase + i / 3) % 1;
        const side = i % 2 === 0 ? 1 : -1;
        const cy = y - 60 * p;
        const cx = x + side * (26 + 14 * p);
        const op = (1 - p) * opacity;
        return (
          <path key={i}
            d={`M ${cx} ${cy} q ${side * 16} ${-10} ${side * 30} ${0} q ${side * 14} ${10} ${side * 4} ${18}`}
            fill="none"
            stroke={side === 1 ? '#4db8a8' : '#f5d76e'}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={op}
          />
        );
      })}
    </g>
  );
  if (!on) return null;
  return (
    <svg width={120} height={160} style={{ position: 'absolute', left: x - 60, top: y - 150, opacity }}>
      {on}
    </svg>
  );
};

// -----------------------------------------------------------------------------
// FatigueMark — the stress-fatigue glow at the insulator clamp: a pulsing red
// ring + "MỎI KIM LOẠI" label. `pulse` 0..1.
// -----------------------------------------------------------------------------
export const FatigueMark: React.FC<{
  x: number;
  y: number;
  pulse: number; // 0..1
  label?: string;
}> = ({ x, y, pulse, label = 'MỎI KIM LOẠI' }) => {
  const p = EASE_OUT(clamp01(pulse));
  if (p <= 0.01) return null;
  const r = 26 + 10 * Math.sin(pulse * Math.PI * 4);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: p }}>
      <svg width={120} height={120} viewBox="0 0 120 120">
        <circle cx={60} cy={60} r={r} fill="none" stroke="#ff5a4e" strokeWidth={6} opacity={0.85} />
        <circle cx={60} cy={60} r={r + 14} fill="none" stroke="#ff5a4e" strokeWidth={2} opacity={0.4} />
        <circle cx={60} cy={60} r={10} fill="#ff5a4e" opacity={0.9} />
      </svg>
      <div style={{
        position: 'absolute',
        left: 70,
        top: -8,
        fontFamily: FONT_DISPLAY_VI,
        fontWeight: 700,
        fontSize: 30,
        color: '#ff8a80',
        letterSpacing: 2,
        whiteSpace: 'nowrap',
        textShadow: '0 2px 12px rgba(0,0,0,0.7)',
      }}>
        {label}
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// WaveGraph — a tiny oscilloscope panel showing the conductor's vertical
// displacement over time: a decaying sine (the payoff "sóng tắt dần").
// `damp` 0..1 grows the decay; `t` 0..1 is the sweep position.
// -----------------------------------------------------------------------------
export const WaveGraph: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  damp: number; // 0..1
  t: number; // 0..1 sweep
  opacity?: number;
}> = ({ x, y, w = 560, h = 190, damp, t, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const N = 90;
  const pts: string[] = [];
  for (let i = 0; i <= N; i++) {
    const f = i / N;
    const env = Math.exp(-f * 6 * clamp01(damp));
    const yy = Math.sin(f * Math.PI * 6 + t * Math.PI * 2) * env;
    pts.push(`${f * w},${h / 2 + yy * (h * 0.42)}`);
  }
  return (
    <div style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: h,
      opacity,
      background: 'rgba(12,14,20,0.9)',
      border: '2px solid rgba(255,255,255,0.14)',
      borderRadius: 14,
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: h / 2,
        height: 1,
        background: 'rgba(255,255,255,0.2)',
      }} />
      <svg width={w} height={h}>
        <polyline points={pts.join(' ')} fill="none" stroke="#4db8a8" strokeWidth={3} />
        {/* sweep cursor */}
        <line x1={t * w} y1={0} x2={t * w} y2={h} stroke="#f5d76e" strokeWidth={2} opacity={0.5} />
      </svg>
      <div style={{
        position: 'absolute',
        left: 14,
        top: 10,
        fontFamily: FONT_BODY,
        fontWeight: 600,
        fontSize: 20,
        letterSpacing: 3,
        color: 'rgba(255,255,255,0.7)',
      }}>
        BIÊN ĐỘ RUNG {DAMPER.vibrationHz} HZ
      </div>
    </div>
  );
};
