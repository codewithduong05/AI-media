import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { Captions, Kicker, ProgressBar, ShortsBackdrop, prog } from '../../lib/shorts';
import { FONT_DISPLAY_VI, FONT_BODY, FONT_MONO } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG — 30 s, 1080×1920, Vietnamese.
// =============================================================================
export const compositionConfig = {
  id: 'Short22Battery',
  durationInSeconds: 30,
  fps: 30,
  width: 1080,
  height: 1920,
};

// ── Palette ───────────────────────────────────────────────────────────────────
const INK    = '#0f1216';
const GOLD   = '#f5d76e';
const INDGO  = '#6366f1';
const TEAL   = '#4db8a8';
const ORANGE = '#f97316';
const RED    = '#dc2626';
const PURP   = '#8b5cf6';
const CYAN   = '#22d3ee';
const WHITE  = '#ffffff';
const END    = 30 * 30;

// ── Beat boundaries (from beats.json actual VO timings) ─────────────────────
const S = {
  hook:    [0.0,  3.2],
  intro:   [3.2,  8.7],
  quiz:    [8.7, 12.2],
  disch:   [12.2, 18.7],
  twist:   [18.7, 24.7],
  loop:    [24.7, 30.0],
} as const;

const F = (s: number) => Math.round(s * 30);
const easeOut   = Easing.bezier(0.33, 1, 0.68, 1);
const easeInOut = Easing.bezier(0.37, 0, 0.63, 1);

// a, b are in FRAMES. fin/fout are in seconds (converted internally).
const fade = (f: number, a: number, b: number, fin = 0.35, fout = 0.35) =>
  easeOut(prog(f, a, a + Math.round(fin * 30))) *
  (1 - easeOut(prog(f, Math.max(a, b - Math.round(fout * 30)), b)));

// ── Phone geometry (top of frame) ────────────────────────────────────────────
const PH_X = 540 - 120;
const PH_Y = 180;
const PH_W = 240;
const PH_H = 440;

// ── Battery cell geometry (horizontal, below phone) ─────────────────────────
const CELL = {
  cy: 1080,
  w:  680,
  h:  320,
} as const;
const CELL_L = 540 - CELL.w / 2;
const CELL_R = 540 + CELL.w / 2;
const CELL_TOP = CELL.cy - CELL.h / 2;
const CELL_BOT = CELL.cy + CELL.h / 2;

const ANODE_W = 250;
const CATH_W  = 250;
const SEP_W   = 80;
const GAP     = 10;

const ANODE_L = CELL_L;
const ANODE_R = CELL_L + ANODE_W;
const SEP_L   = ANODE_R + GAP;
const SEP_R   = SEP_L + SEP_W;
const CATH_L  = SEP_R + GAP;

// Ion path (horizontal, through the separator zone)
const ION_Y   = CELL.cy;
const ION_XL  = ANODE_R + GAP / 2;
const ION_XR  = CATH_L  - GAP / 2;

// External wire (below the cell, U-shaped)
const WIRE_Y   = CELL_BOT + 60;
const WIRE_XL  = ANODE_L + 50;
const WIRE_XR  = CATH_L  - 50;

// =============================================================================
// SUB-COMPONENTS
// =============================================================================

// ── Phone (top of frame, persistent) ─────────────────────────────────────────
const Phone: React.FC<{ opacity: number; lit: number }> = ({ opacity, lit }) => {
  if (opacity <= 0.01) return null;
  return (
    <div style={{
      position: 'absolute',
      left: PH_X, top: PH_Y,
      width: PH_W, height: PH_H,
      opacity,
    }}>
      <div style={{
        width: '100%', height: '100%',
        borderRadius: 28,
        border: '3px solid rgba(255,255,255,0.2)',
        background: `linear-gradient(180deg,
          rgba(255,255,255,${0.03 + lit * 0.18}) 0%,
          rgba(120,200,255,${0.03 + lit * 0.22}) 100%)`,
        boxShadow: lit > 0.1
          ? `0 0 ${30 * lit}px rgba(120,200,255,${0.35 * lit})`
          : '0 4px 12px rgba(0,0,0,0.4)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{
          fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 32,
          color: `rgba(255,255,255,${0.15 + lit * 0.8})`,
          letterSpacing: 2,
        }}>
          {lit > 0.5 ? 'MÀN HÌNH' : 'TẮT'}
        </div>
      </div>
      {/* Wire connection from phone to cell */}
      <svg
        width={1080} height={PH_H + 200}
        style={{ position: 'absolute', top: 0, left: 540 - 540, overflow: 'visible' }}
      >
        <line
          x1={PH_X + PH_W / 2} y1={PH_Y + PH_H}
          x2={540} y2={PH_Y + PH_H + 40}
          stroke="rgba(255,255,255,0.12)" strokeWidth={2}
        />
      </svg>
    </div>
  );
};

// ── Anode (graphite, left) ───────────────────────────────────────────────────
const Anode: React.FC<{ opacity: number; storedP: number; label: number }> = ({ opacity, storedP, label }) => {
  if (opacity <= 0.01) return null;
  const s = Math.max(0, Math.min(1, storedP));
  return (
    <div style={{
      position: 'absolute',
      left: ANODE_L, top: CELL_TOP,
      width: ANODE_W, height: CELL.h,
      opacity,
    }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{
          position: 'absolute',
          left: 0, right: 0,
          top: 16 + i * 58,
          height: 38,
          borderRadius: 5,
          background: `linear-gradient(90deg, ${ORANGE}cc 0%, #fb923c88 ${25 + i * 12}%, ${ORANGE}aa 100%)`,
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.25)',
        }} />
      ))}
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={`a${i}`} style={{
          position: 'absolute',
          left: 28 + i * 42,
          top: 28 + (i % 3) * 52,
          width: 18, height: 18,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 30%, #fed7aa, #ea580c)',
          boxShadow: '0 0 8px #f97316aa',
          transform: `scale(${0.8 + 0.25 * s})`,
          opacity: s > 0.1 ? 1 : 0.25,
        }} />
      ))}
      {label > 0.01 && (
        <>
          <div style={{
            position: 'absolute', bottom: -36, left: 0, right: 0, textAlign: 'center',
            fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 22,
            color: ORANGE, letterSpacing: 3, textTransform: 'uppercase',
            opacity: label,
          }}>
            CỰC ÂM
          </div>
          <div style={{
            position: 'absolute', bottom: -58, left: 0, right: 0, textAlign: 'center',
            fontFamily: FONT_BODY, fontWeight: 500, fontSize: 15,
            color: 'rgba(255,255,255,0.45)', opacity: label,
          }}>
            Graphite
          </div>
        </>
      )}
    </div>
  );
};

// ── Cathode (LiCoO₂, right) ──────────────────────────────────────────────────
const Cathode: React.FC<{ opacity: number; depletedP: number; label: number }> = ({ opacity, depletedP, label }) => {
  if (opacity <= 0.01) return null;
  const d = Math.max(0, Math.min(1, depletedP));
  return (
    <div style={{
      position: 'absolute',
      left: CATH_L, top: CELL_TOP,
      width: CATH_W, height: CELL.h,
      opacity,
    }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{
          position: 'absolute',
          left: 0, right: 0,
          top: 16 + i * 58,
          height: 38,
          borderRadius: 5,
          background: `linear-gradient(90deg, ${RED}cc 0%, #f8717188 ${25 + i * 12}%, ${RED}aa 100%)`,
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.25)',
        }} />
      ))}
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={`c${i}`} style={{
          position: 'absolute',
          left: 28 + i * 42,
          top: 28 + (i % 3) * 52,
          width: 18, height: 18,
          borderRadius: '50%',
          background: d > 0.5 ? 'transparent' : 'radial-gradient(circle at 35% 30%, #fca5a5, #dc2626)',
          boxShadow: d > 0.5 ? 'none' : '0 0 8px #ef4444aa',
          border: d > 0.5 ? '2px dashed rgba(239,68,68,0.4)' : 'none',
          opacity: d < 0.9 ? 1 : 0.2,
        }} />
      ))}
      {label > 0.01 && (
        <>
          <div style={{
            position: 'absolute', bottom: -36, left: 0, right: 0, textAlign: 'center',
            fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 22,
            color: '#ef4444', letterSpacing: 3, textTransform: 'uppercase',
            opacity: label,
          }}>
            CỰC DƯƠNG
          </div>
          <div style={{
            position: 'absolute', bottom: -58, left: 0, right: 0, textAlign: 'center',
            fontFamily: FONT_BODY, fontWeight: 500, fontSize: 15,
            color: 'rgba(255,255,255,0.45)', opacity: label,
          }}>
            LiCoO₂
          </div>
        </>
      )}
    </div>
  );
};

// ── Separator (vertical, centre) ─────────────────────────────────────────────
const Separator: React.FC<{ opacity: number; glow: number; label: number }> = ({ opacity, glow, label }) => {
  if (opacity <= 0.01) return null;
  return (
    <div style={{
      position: 'absolute',
      left: SEP_L, top: CELL_TOP,
      width: SEP_W, height: CELL.h,
      opacity,
      background: 'repeating-linear-gradient(0deg, rgba(139,92,246,0.15) 0px, rgba(139,92,246,0.15) 4px, transparent 4px, transparent 12px)',
      border: `2px dashed rgba(139,92,246,${0.4 + glow * 0.4})`,
      borderRadius: 5,
      boxShadow: glow > 0.1 ? `0 0 ${24 * glow}px rgba(139,92,246,${0.35 * glow})` : 'none',
    }}>
      {label > 0.01 && (
        <div style={{
          position: 'absolute', top: -28, left: 0, right: 0, textAlign: 'center',
          fontFamily: FONT_BODY, fontWeight: 600, fontSize: 17,
          color: 'rgba(139,92,246,0.85)', letterSpacing: 2, textTransform: 'uppercase',
          opacity: label,
        }}>
          MÀNG NGĂN
        </div>
      )}
    </div>
  );
};

// ── Electrolyte zone (indigo wash) ───────────────────────────────────────────
const Electrolyte: React.FC<{ opacity: number }> = ({ opacity }) => {
  if (opacity <= 0.01) return null;
  return (
    <div style={{
      position: 'absolute',
      left: CELL_L - 16, top: CELL_TOP - 16,
      width: CELL.w + 32, height: CELL.h + 32,
      opacity,
      background: 'rgba(99,102,241,0.07)',
      borderRadius: 14,
      border: '1px solid rgba(99,102,241,0.18)',
    }} />
  );
};

// ── Li⁺ ion flow (horizontal) ───────────────────────────────────────────────
const IonFlow: React.FC<{
  direction: 'discharge' | 'charge';
  progress: number;
  opacity: number;
}> = ({ direction, progress: p, opacity }) => {
  if (opacity <= 0.01) return null;
  const n = 10;
  const discharge = direction === 'discharge';
  const sx = discharge ? ION_XL : ION_XR;
  const ex = discharge ? ION_XR : ION_XL;

  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', top: 0, left: 0 }}>
        <line
          x1={sx} y1={ION_Y} x2={ex} y2={ION_Y}
          stroke="rgba(255,255,255,0.1)" strokeWidth={2} strokeDasharray="8 6"
        />
        {/* Direction arrow */}
        {discharge
          ? <polygon points={`${ex},${ION_Y} ${ex - 12},${ION_Y - 6} ${ex - 12},${ION_Y + 6}`} fill="rgba(245,158,11,0.5)" />
          : <polygon points={`${sx},${ION_Y} ${sx + 12},${ION_Y - 6} ${sx + 12},${ION_Y + 6}`} fill="rgba(245,158,11,0.5)" />}
      </svg>
      {Array.from({ length: n }).map((_, i) => {
        const phase = ((p * 2 - i / n) % 1 + 1) % 1;
        const x = sx + (ex - sx) * phase;
        const alpha = phase < 0.05 || phase > 0.95
          ? (phase < 0.05 ? phase * 20 : (1 - phase) * 20) : 1;
        return (
          <div key={i} style={{
            position: 'absolute',
            left: x - 9, top: ION_Y - 9,
            width: 18, height: 18,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 30%, #fef3c7, #f59e0b)',
            boxShadow: '0 0 10px #f59e0baa',
            opacity: alpha,
          }} />
        );
      })}
    </div>
  );
};

// ── Electron flow (external wire, U-shape below cell) ───────────────────────
const ElectronFlow: React.FC<{
  progress: number;
  opacity: number;
  reverse?: boolean;
}> = ({ progress: p, opacity, reverse = false }) => {
  if (opacity <= 0.01) return null;
  const n = 8;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', top: 0, left: 0 }}>
        <defs>
          <filter id="eglow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {/* Wire trace */}
        <path
          d={`M ${WIRE_XL} ${CELL_BOT + 20} L ${WIRE_XL} ${WIRE_Y} L ${WIRE_XR} ${WIRE_Y} L ${WIRE_XR} ${CELL_BOT + 20}`}
          fill="none"
          stroke="rgba(34,211,238,0.25)"
          strokeWidth={5}
          strokeLinecap="round"
        />
        {Array.from({ length: n }).map((_, i) => {
          const phase = ((p * 1.8 - i / n) % 1 + 1) % 1;
          let px: number, py: number;
          const seg1 = 0.25, seg2 = 0.5;
          if (phase < seg1) {
            const t = phase / seg1;
            px = WIRE_XL; py = CELL_BOT + 20 + (WIRE_Y - CELL_BOT - 20) * t;
          } else if (phase < seg1 + seg2) {
            const t = (phase - seg1) / seg2;
            const fromX = reverse ? WIRE_XR : WIRE_XL;
            const toX   = reverse ? WIRE_XL : WIRE_XR;
            px = fromX + (toX - fromX) * t; py = WIRE_Y;
          } else {
            const t = (phase - seg1 - seg2) / (1 - seg1 - seg2);
            px = reverse ? WIRE_XR : WIRE_XL;
            py = WIRE_Y - (WIRE_Y - CELL_BOT - 20) * t;
          }
          const alpha = phase < 0.05 || phase > 0.95
            ? (phase < 0.05 ? phase * 20 : (1 - phase) * 20) : 1;
          return (
            <circle
              key={i} cx={px} cy={py} r={5}
              fill={CYAN}
              filter="url(#eglow)"
              opacity={alpha}
            />
          );
        })}
        {/* Direction arrows on the wire */}
        {!reverse ? (
          <polygon
            points={`${(WIRE_XL + WIRE_XR) / 2},${WIRE_Y} ${(WIRE_XL + WIRE_XR) / 2 - 10},${WIRE_Y + 8} ${(WIRE_XL + WIRE_XR) / 2 + 10},${WIRE_Y + 8}`}
            fill="rgba(34,211,238,0.5)"
          />
        ) : (
          <polygon
            points={`${(WIRE_XL + WIRE_XR) / 2},${WIRE_Y} ${(WIRE_XL + WIRE_XR) / 2 - 10},${WIRE_Y - 8} ${(WIRE_XL + WIRE_XR) / 2 + 10},${WIRE_Y - 8}`}
            fill="rgba(34,211,238,0.5)"
          />
        )}
      </svg>
      <div style={{
        position: 'absolute',
        left: 0, right: 0, top: WIRE_Y + 24, textAlign: 'center',
        fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 20,
        color: CYAN, letterSpacing: 4, textTransform: 'uppercase',
        opacity: 0.8,
      }}>
        DÒNG ELECTRON
      </div>
    </div>
  );
};

// ── Electron blocked (quiz beat) ─────────────────────────────────────────────
const ElectronBlocked: React.FC<{ opacity: number; bounce: number }> = ({ opacity, bounce }) => {
  if (opacity <= 0.01) return null;
  const ex = (SEP_L + SEP_R) / 2;
  return (
    <div style={{
      position: 'absolute',
      left: ex, top: ION_Y - 80,
      transform: `translate(-50%, ${bounce * 6}px)`,
      opacity, textAlign: 'center',
    }}>
      <div style={{
        width: 16, height: 16, borderRadius: '50%',
        background: `radial-gradient(circle at 35% 30%, #a5f3fc, ${CYAN})`,
        boxShadow: '0 0 12px rgba(34,211,238,0.7)',
        margin: '0 auto 6px',
        transform: `translateX(${bounce * 16}px)`,
      }} />
      <div style={{
        fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 20,
        color: '#ef4444', letterSpacing: 2, textTransform: 'uppercase',
        border: '2px solid rgba(239,68,68,0.5)', borderRadius: 8,
        padding: '6px 16px', background: 'rgba(10,12,18,0.85)',
        whiteSpace: 'nowrap',
      }}>
        E⁻ BỊ CHẶNG
      </div>
    </div>
  );
};

// ── Rocking chair (positioned in the separator gap, inside the cell) ────────
const RockingChair: React.FC<{ swing: number; opacity: number }> = ({ swing: s, opacity }) => {
  if (opacity <= 0.01) return null;
  const abs = Math.abs(s) * (s >= 0 ? 1 : -1);
  // Centre of the separator zone (same coords as the separator panel)
  const cx = SEP_L + SEP_W / 2;
  const cy = CELL.cy;
  return (
    <div style={{
      position: 'absolute', left: cx, top: cy,
      transform: 'translate(-50%, -50%)',
      opacity, textAlign: 'center',
      background: 'rgba(10,12,18,0.88)',
      borderRadius: 12,
      padding: '10px 14px',
      border: `2px solid ${PURP}55`,
      boxShadow: '0 8px 24px rgba(0,0,0,0.5), 0 0 16px rgba(139,92,246,0.15)',
    }}>
      <div style={{
        fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 18,
        color: PURP, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 4,
      }}>
        GHẾ ĐẤU
      </div>
      <svg width={120} height={48} viewBox="0 0 120 48">
        <ellipse cx={60} cy={38} rx={46} ry={4} fill="rgba(139,92,246,0.25)" />
        <path d="M 22 38 Q 10 20 36 12 L 36 38" fill="none" stroke={PURP} strokeWidth={2.5} strokeLinecap="round" />
        <path d="M 98 38 Q 110 20 84 12 L 84 38" fill="none" stroke={PURP} strokeWidth={2.5} strokeLinecap="round" />
        <line x1={30} y1={24} x2={90} y2={24} stroke={PURP} strokeWidth={2.5} strokeLinecap="round"
          transform={`rotate(${abs * 6} 60 38)`} />
        <circle cx={60} cy={34} r={3} fill={GOLD}
          transform={`translate(${abs * 6}, ${Math.abs(abs) * 2})`} />
      </svg>
      <div style={{
        fontFamily: FONT_BODY, fontWeight: 500, fontSize: 13,
        color: 'rgba(255,255,255,0.5)', marginTop: 4,
      }}>
        Ion dao động qua lại
      </div>
    </div>
  );
};

// ── Charging cable ───────────────────────────────────────────────────────────
const ChargingCable: React.FC<{ opacity: number }> = ({ opacity }) => {
  if (opacity <= 0.01) return null;
  return (
    <div style={{
      position: 'absolute',
      left: 540, top: WIRE_Y + 50,
      transform: 'translateX(-50%)',
      opacity,
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      <div style={{
        width: 30, height: 50, borderRadius: 6,
        background: 'linear-gradient(180deg, #94a3b8, #64748b)',
        border: '2px solid rgba(255,255,255,0.2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: FONT_MONO, fontWeight: 700, fontSize: 18, color: WHITE,
      }}>
        ⚡
      </div>
      <div style={{
        fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 20,
        color: INDGO, letterSpacing: 2, textTransform: 'uppercase',
      }}>
        SẠC
      </div>
    </div>
  );
};

// =============================================================================
// MAIN
// =============================================================================
const Short22Battery: React.FC = () => {
  const f = useCurrentFrame();

  // ── Punch-in: frame 0 is fully composed (scale 1.04), settles to 1.0 by 3s;
  //    loop reverses 1→1.04 so last frame == frame 0 (seamless). ─────────────
  const punch = f < F(S.loop[0])
    ? 1.04 - 0.04 * easeInOut(prog(f, 0, F(3.0)))
    : 1.0 + 0.04 * easeInOut(prog(f, F(S.loop[0]), END));

  // ── Cell & phone: visible from frame 0 (hook rule: f0 fully composed).
  //    Opacity ramps quickly 0→1 over first ~0.5s to avoid a hard "pop" at f0
  //    while still being thumbnail-grade at f0. ────────────────────────────
  const cellOp = f < F(0.5)
    ? 0.85 + 0.15 * prog(f, 0, F(0.5))
    : 1;

  // ── Hook title/subtitle: fully on at f0, clears as intro labels take over ─
  const hookTitleOp =
    f < F(S.intro[0])
      ? 1 - easeInOut(prog(f, F(2.2), F(S.intro[0])))   // starts clearing at 2.2s
      : 0;

  // ── Anode Li storage (high when charged, low when discharged) ───────────
  const anodeStore =
    f < F(S.disch[0])  ? 0.8
    : f < F(S.disch[1]) ? 0.8 - 0.6 * easeInOut(prog(f, F(S.disch[0]), F(S.disch[1])))
    : f < F(S.twist[0]) ? 0.2
    : f < F(S.twist[1]) ? 0.2 + 0.6 * easeInOut(prog(f, F(S.twist[0]), F(S.twist[1])))
    : 0.8;

  // ── Cathode Li depletion ─────────────────────────────────────────────────
  const cathodeDeplete =
    f < F(S.disch[0])  ? 0.2
    : f < F(S.disch[1]) ? 0.2 + 0.6 * easeInOut(prog(f, F(S.disch[0]), F(S.disch[1])))
    : f < F(S.twist[0]) ? 0.8
    : f < F(S.twist[1]) ? 0.8 - 0.6 * easeInOut(prog(f, F(S.twist[0]), F(S.twist[1])))
    : 0.2;

  // ── Phone screen lit (0 = off, 1 = on)
  // Discharge: phone is powered by the battery → screen ON.
  // Twist (charging): the phone is being charged → screen OFF.
  const screenLit =
    f < F(S.disch[0]) ? 0
    : f < F(S.disch[1]) ? easeInOut(prog(f, F(S.disch[0]) + 1, F(S.disch[1])))
    : f < F(S.twist[0]) ? 1   // hold lit between discharge end and twist start
    : 1 - easeInOut(prog(f, F(S.twist[0]), F(S.twist[1])));  // dims during charging

  // ── Separator glow during quiz ───────────────────────────────────────────
  const sepGlow = f >= F(S.quiz[0]) && f < F(S.quiz[1])
    ? 0.5 + 0.5 * Math.sin(f * 0.3)
    : 0;

  // ── Intro label fade sequence ────────────────────────────────────────────
  const labelAnodeOp = fade(f, F(3.4), F(5.0));
  const labelSepOp   = fade(f, F(4.6), F(6.2));
  const labelCathOp  = fade(f, F(5.4), F(7.2));

  // ── Quiz: electron bounce ────────────────────────────────────────────────
  const quizActive = f >= F(S.quiz[0]) && f < F(S.quiz[1]);
  const quizT      = prog(f, F(S.quiz[0]), F(S.quiz[1]));
  const bounce     = quizActive ? Math.sin(quizT * Math.PI * 4) : 0;

  // ── Twist chip ────────────────────────────────────────────────────────────
  const twistChipOp = fade(f, F(21.0), F(24.5));

  // ── Loop headline ─────────────────────────────────────────────────────────
  const loopHeadOp = fade(f, F(25.2), F(30.0), 0.4, 0);

  // ── Flow progress ─────────────────────────────────────────────────────────
  const dischP = easeInOut(prog(f, F(S.disch[0]), F(S.disch[1])));
  const twistP = easeInOut(prog(f, F(S.twist[0]), F(S.twist[1])));

  // ── Rocking chair swing ───────────────────────────────────────────────────
  const chairSwing = f >= F(S.twist[0]) ? Math.sin(f * 0.22) * 0.5 : 0;

  return (
    <AbsoluteFill style={{ background: INK }}>
      <ShortsBackdrop base={INK} glow="#1a1028" />

      <div style={{ transform: `scale(${punch})`, transformOrigin: 'center center' }}>

        {/* Phone (top) — visible from frame 0 */}
        <Phone opacity={cellOp} lit={screenLit} />

        {/* Hook title + subtitle (on at f0, clears as intro begins) */}
        {hookTitleOp > 0.01 && (
          <div style={{
            position: 'absolute', top: 200, left: 0, right: 0,
            textAlign: 'center', opacity: hookTitleOp,
          }}>
            <div style={{
              fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 72,
              color: WHITE, letterSpacing: 3, textTransform: 'uppercase',
              textShadow: '0 4px 32px rgba(0,0,0,0.6)',
            }}>
              PIN ĐIỆN THOẠI
            </div>
            <div style={{
              fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 40,
              color: GOLD, letterSpacing: 2, marginTop: 12,
              textShadow: '0 4px 24px rgba(0,0,0,0.6)',
            }}>
              KHÔNG CHỨA SẴN ĐIỆN
            </div>
          </div>
        )}

        {/* Battery cell (persistent) */}
        <Electrolyte opacity={cellOp * 0.5} />
        <Separator opacity={cellOp} glow={sepGlow} label={fade(f, F(4.6), F(S.intro[1]))} />
        <Anode opacity={cellOp} storedP={anodeStore} label={labelAnodeOp} />
        <Cathode opacity={cellOp} depletedP={cathodeDeplete} label={labelCathOp} />

        {/* Quiz: electron blocked */}
        {quizActive && (
          <ElectronBlocked
            opacity={fade(f, F(S.quiz[0]), F(S.quiz[1]), 0.2, 0.3)}
            bounce={bounce}
          />
        )}

        {/* Discharge: ions left→right, electrons through wire */}
        <Sequence from={F(S.disch[0])} durationInFrames={F(S.disch[1] - S.disch[0])}>
          <IonFlow direction="discharge" progress={dischP} opacity={fade(f, F(S.disch[0]), F(S.disch[1]), 0.3, 0.3)} />
          <ElectronFlow progress={dischP} opacity={fade(f, F(S.disch[0]), F(S.disch[1]), 0.3, 0.3)} />
        </Sequence>

        {/* Twist/Charge: ions right→left, rocking chair, cable */}
        <Sequence from={F(S.twist[0])} durationInFrames={F(30.0 - S.twist[0])}>
          <IonFlow direction="charge" progress={twistP} opacity={fade(f, F(S.twist[0]), F(S.twist[1]), 0.3, 0.3)} />
          <ElectronFlow progress={twistP} opacity={fade(f, F(S.twist[0]), F(S.twist[1]), 0.3, 0.3)} reverse />
          <ChargingCable opacity={fade(f, F(S.twist[0]), F(S.twist[1]), 0.3, 0.3)} />
        </Sequence>

        {/* Rocking chair + chip: appear at 21s (root-level, outside Sequence), hold through loop */}
        {f >= F(21.0) && f < F(28.5) && (
          <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920 }}>
            <RockingChair
              swing={Math.sin(f * 0.22) * 0.5}
              opacity={fade(f, F(21.0), F(24.5), 0.4, 0.5)}
            />
            <div style={{
              position: 'absolute', left: 540, top: CELL_BOT + 150,
              transform: 'translateX(-50%)',
              opacity: fade(f, F(21.5), F(24.5), 0.3, 0.5),
              fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 24,
              color: TEAL, letterSpacing: 2, textTransform: 'uppercase',
              border: `2px solid ${TEAL}66`, borderRadius: 10,
              padding: '10px 24px', background: 'rgba(10,12,18,0.9)',
              boxShadow: `0 8px 32px rgba(0,0,0,0.5), 0 0 20px ${TEAL}22`,
              whiteSpace: 'nowrap',
            }}>
              KHÔNG CHẤT NÀO BỊ TIÊU HAO
            </div>
          </div>
        )}

      </div>

      {/* Kickers (start from the discharge beat — the hook has its own title) */}
      <Kicker text="XẢ PIN"         color={ORANGE} y={240} at={F(S.disch[0])}  until={F(S.disch[1])} />
      <Kicker text="SẠC PIN"         color={INDGO}  y={240} at={F(S.twist[0])}  until={F(S.twist[1])} />

      {/* Loop headline */}
      {loopHeadOp > 0.01 && (
        <div style={{
          position: 'absolute', left: 0, right: 0, width: 1080, top: CELL.cy - 240,
          textAlign: 'center', opacity: loopHeadOp,
        }}>
          <div style={{
            fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 44,
            color: GOLD, letterSpacing: 3, textTransform: 'uppercase',
            textShadow: '0 4px 32px rgba(0,0,0,0.7)',
          }}>
            HÀNG NGÀN LẦN
          </div>
          <div style={{
            fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 34,
            color: WHITE, letterSpacing: 2, textTransform: 'uppercase', marginTop: 8,
            textShadow: '0 4px 24px rgba(0,0,0,0.7)',
          }}>
            KHÔNG ĐỔI
          </div>
        </div>
      )}

      {/* Captions + progress */}
      <Captions lines={VO} y={1500} accent={GOLD} size={52} />
      <ProgressBar color={INDGO} />
    </AbsoluteFill>
  );
};

export default Short22Battery;
