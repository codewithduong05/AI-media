// Battery cell cross-section — constants + primitives for phone-battery shorts.
// All values derive from this module so the screen cannot disagree with the script.
import React from 'react';
import { Easing } from 'remotion';
import { FONT_DISPLAY_VI, FONT_BODY, FONT_MONO } from '../fonts';
import { prog } from './shorts';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = Easing.bezier(0.33, 1, 0.68, 1);
const easeInOut = Easing.bezier(0.37, 0, 0.63, 1);

export const BATTERY = {
  // Core chemistry
  anodeMaterial: 'graphite' as const,
  cathodeMaterial: 'LiCoO₂' as const,
  nominalVoltage: 3.7 as const,      // volts
  capacityMah: 4500 as const,       // mAh typical phone cell
  ionCount: 12 as const,            // visual lithium particles
  // Geometry (px)
  cellX: 540 as const,
  cellY: 820 as const,
  cellW: 720 as const,
  cellH: 420 as const,
  layerPad: 14 as const,
  termW: 90 as const,
  termH: 70 as const,
} as const;

// ─── Anode (negative, graphite host) ────────────────────────────────────────
export const AnodeBlock: React.FC<{
  x?: number; y?: number; w?: number; h?: number;
  opacity?: number; storedP?: number;
}> = ({ x = BATTERY.cellX, y = BATTERY.cellY, w = BATTERY.cellW, h = BATTERY.cellH,
        opacity = 1, storedP = 1 }) => {
  if (opacity <= 0.01) return null;
  const s = clamp01(storedP);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, opacity }}>
      {/* layered graphite sheets */}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{
          position: 'absolute',
          left: 0, right: 0,
          top: 18 + i * 56,
          height: 36,
          borderRadius: 8,
          background: `linear-gradient(90deg, #f97316cc 0%, #fb923c99 ${20 + i * 15}%, #f97316aa 100%)`,
          border: '1px solid rgba(255,255,255,0.12)',
          boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.25)',
        }} />
      ))}
      {/* Li atoms sitting between layers */}
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={`a${i}`} style={{
          position: 'absolute',
          left: 60 + i * 105,
          top: 28 + (i % 3) * 52,
          width: 22, height: 22,
          borderRadius: '50%',
          background: `radial-gradient(circle at 35% 30%, #fed7aa, #ea580c)`,
          boxShadow: '0 0 10px #f97316aa',
          transform: `scale(${0.85 + 0.25 * s})`,
          opacity: s > 0.1 ? 1 : 0.15,
        }} />
      ))}
      {/* label */}
      <div style={{
        position: 'absolute', bottom: -36, left: 0, right: 0, textAlign: 'center',
        fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 28,
        color: '#f97316', letterSpacing: 5, textTransform: 'uppercase',
      }}>
        CỰC ÂM · ANODE
      </div>
      <div style={{
        position: 'absolute', bottom: -58, left: 0, right: '50%', textAlign: 'right',
        fontFamily: FONT_MONO, fontWeight: 500, fontSize: 18, color: 'rgba(255,255,255,0.45)',
      }}>
        C than chì · Graphite
      </div>
    </div>
  );
};

// ─── Cathode (positive, transition-metal oxide) ──────────────────────────────
export const CathodeBlock: React.FC<{
  x?: number; y?: number; w?: number; h?: number;
  opacity?: number; depletedP?: number;
}> = ({ x = BATTERY.cellX, y = BATTERY.cellY + BATTERY.cellH + 28, w = BATTERY.cellW, h = BATTERY.cellH,
        opacity = 1, depletedP = 1 }) => {
  if (opacity <= 0.01) return null;
  const d = clamp01(depletedP);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, opacity }}>
      {/* layered metal-oxide sheets */}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{
          position: 'absolute',
          left: 0, right: 0,
          top: 18 + i * 56,
          height: 36,
          borderRadius: 8,
          background: `linear-gradient(90deg, #dc2636cc 0%, #ef444499 ${20 + i * 15}%, #dc2636aa 100%)`,
          border: '1px solid rgba(255,255,255,0.12)',
          boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.25)',
        }} />
      ))}
      {/* empty Li slots (gaps where Li used to be) */}
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={`c${i}`} style={{
          position: 'absolute',
          left: 60 + i * 105,
          top: 28 + (i % 3) * 52,
          width: 22, height: 22,
          borderRadius: '50%',
          background: d > 0.5 ? 'transparent' : `radial-gradient(circle at 35% 30%, #fca5a5, #dc2626)`,
          boxShadow: d > 0.5 ? 'none' : '0 0 10px #ef4444aa',
          border: d > 0.5 ? '2px dashed rgba(239,68,68,0.4)' : 'none',
          transform: `scale(${1 - 0.2 * d})`,
          opacity: d < 0.9 ? 1 : 0.2,
        }} />
      ))}
      {/* label */}
      <div style={{
        position: 'absolute', bottom: -36, left: 0, right: 0, textAlign: 'center',
        fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 28,
        color: '#ef4444', letterSpacing: 5, textTransform: 'uppercase',
      }}>
        CỰC DƯƠNG · CATHODE
      </div>
      <div style={{
        position: 'absolute', bottom: -58, left: 0, right: '50%', textAlign: 'right',
        fontFamily: FONT_MONO, fontWeight: 500, fontSize: 18, color: 'rgba(255,255,255,0.45)',
      }}>
        LiCoO₂ · Lithium cobalt oxide
      </div>
    </div>
  );
};

// ─── Separator (porous polymer membrane) ─────────────────────────────────────
export const SeparatorPanel: React.FC<{
  x?: number; y?: number; w?: number; h?: number;
  opacity?: number;
}> = ({ x = BATTERY.cellX, y = BATTERY.cellY + BATTERY.cellH / 2 - 18, w = BATTERY.cellW - 40, h = 36,
        opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  return (
    <div style={{
      position: 'absolute', left: x - w / 2, top: y, width: w, height: h, opacity,
      background: 'repeating-linear-gradient(90deg, rgba(139,92,246,0.18) 0px, rgba(139,92,246,0.18) 4px, transparent 4px, transparent 12px)',
      border: '2px dashed rgba(139,92,246,0.45)',
      borderRadius: 8,
    }}>
      <div style={{
        position: 'absolute', top: -26, left: 0, right: 0, textAlign: 'center',
        fontFamily: FONT_BODY, fontWeight: 600, fontSize: 20,
        color: 'rgba(139,92,246,0.85)', letterSpacing: 3, textTransform: 'uppercase',
      }}>
        MEMBRANE PHÂN CÁCH
      </div>
    </div>
  );
};

// ─── Electrolyte zone (ion-conducting gel, spans the gap) ────────────────────
export const ElectrolyteZone: React.FC<{
  x?: number; y?: number; w?: number; h?: number;
  opacity?: number;
}> = ({ x = BATTERY.cellX, y = BATTERY.cellY + 10, w = BATTERY.cellW - 40, h = BATTERY.cellH - 20,
        opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  return (
    <div style={{
      position: 'absolute', left: x - w / 2, top: y, width: w, height: h, opacity,
      background: 'rgba(99,102,241,0.07)',
      borderRadius: 14,
      border: '1px solid rgba(99,102,241,0.18)',
    }} />
  );
};

// ─── Terminal blocks ─────────────────────────────────────────────────────────
export const PosTerminal: React.FC<{
  x?: number; y?: number; opacity?: number; glow?: boolean;
}> = ({ x = BATTERY.cellX + BATTERY.cellW / 2 + 50, y = BATTERY.cellY + 20, opacity = 1, glow = false }) => {
  if (opacity <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity }}>
      <div style={{
        width: BATTERY.termW, height: BATTERY.termH,
        borderRadius: 8,
        background: glow
          ? 'linear-gradient(135deg, #fbbf24, #f59e0b)'
          : 'linear-gradient(135deg, #d97706, #b45309)',
        border: '2px solid rgba(255,255,255,0.25)',
        boxShadow: glow ? '0 0 24px #fbbf24aa' : '0 4px 12px rgba(0,0,0,0.4)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: FONT_MONO, fontWeight: 700, fontSize: 28, color: '#fff',
      }}>
        +
      </div>
      <div style={{
        position: 'absolute', top: BATTERY.termH + 8, left: 0, right: 0, textAlign: 'center',
        fontFamily: FONT_BODY, fontWeight: 600, fontSize: 16, color: '#fbbf24', letterSpacing: 2,
      }}>
        CONTACT (+)
      </div>
    </div>
  );
};

export const NegTerminal: React.FC<{
  x?: number; y?: number; opacity?: number; glow?: boolean;
}> = ({ x = BATTERY.cellX - BATTERY.cellW / 2 - 50 - BATTERY.termW, y = BATTERY.cellY + BATTERY.cellH - 90, opacity = 1, glow = false }) => {
  if (opacity <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity }}>
      <div style={{
        width: BATTERY.termW, height: BATTERY.termH,
        borderRadius: 8,
        background: glow
          ? 'linear-gradient(135deg, #fb923c, #f97316)'
          : 'linear-gradient(135deg, #ea580c, #c2410c)',
        border: '2px solid rgba(255,255,255,0.25)',
        boxShadow: glow ? '0 0 24px #fb923caa' : '0 4px 12px rgba(0,0,0,0.4)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: FONT_MONO, fontWeight: 700, fontSize: 28, color: '#fff',
      }}>
        −
      </div>
      <div style={{
        position: 'absolute', top: BATTERY.termH + 8, left: 0, right: 0, textAlign: 'center',
        fontFamily: FONT_BODY, fontWeight: 600, fontSize: 16, color: '#fb923c', letterSpacing: 2,
      }}>
        CONTACT (−)
      </div>
    </div>
  );
};

// ─── Ion trail path definitions (for SVG stroke-dashoffset animation) ───────
// Anode → Cathode during discharge (downward flow), Cathode → Anode during charge (upward).
const ION_PATH_D = 'M 430 910 Q 540 970 650 910';   // anode-side curve
const ION_PATH_U = 'M 650 1170 Q 540 1110 430 1170'; // cathode-side curve (return)
const ELECTRON_PATH = 'M 150 1200 L 150 1350 Q 150 1400 200 1400 L 880 1400 Q 930 1400 930 1350 L 930 1200';

export const IonFlow: React.FC<{
  direction?: 'discharge' | 'charge';
  progress?: number;   // 0→1: full sweep through
  opacity?: number;
}> = ({ direction = 'discharge', progress = 0, opacity = 1 }) => {
  const p = clamp01(progress);
  const n = BATTERY.ionCount;
  // We show N ions staggered along the path; each one trails the previous by 1/n of a lap
  const ionPositions: { left: number; top: number }[] = [];

  // Interpolate along the active path based on direction
  const getPos = (t: number): { left: number; top: number } => {
    // Simple linear interpolation for now; paths curve but we approximate
    if (direction === 'discharge') {
      const sx = 430, sy = 910, ex = 650, ey = 1170;
      return { left: sx + (ex - sx) * t, top: sy + (ey - sy) * t };
    } else {
      const sx = 650, sy = 1170, ex = 430, ey = 910;
      return { left: sx + (ex - sx) * t, top: sy + (ey - sy) * t };
    }
  };

  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity }}>
      {/* SVG path guides (faint) */}
      <svg width={1080} height={1920} style={{ position: 'absolute', top: 0, left: 0 }}>
        <defs>
          <marker id={`arrow-${direction}`} markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="rgba(255,255,255,0.4)" />
          </marker>
        </defs>
        <path
          d={direction === 'discharge' ? ION_PATH_D : ION_PATH_U}
          fill="none"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth={2}
          strokeDasharray="8 6"
        />
      </svg>
      {/* Moving Li+ particles */}
      {Array.from({ length: n }).map((_, i) => {
        const phase = ((p * 2 - i / n) % 1 + 1) % 1;
        const pos = getPos(phase);
        const alpha = phase < 0.05 || phase > 0.95 ? phase < 0.05 ? phase * 20 : (1 - phase) * 20 : 1;
        return (
          <div key={i} style={{
            position: 'absolute',
            left: pos.left - 10,
            top: pos.top - 10,
            width: 20, height: 20,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 30%, #fef3c7, #f59e0b)',
            boxShadow: '0 0 12px #f59e0baa',
            opacity: alpha,
          }} />
        );
      })}
    </div>
  );
};

// ─── Electron flow (external wire, top arc) ──────────────────────────────────
export const ElectronFlow: React.FC<{
  progress?: number;
  opacity?: number;
}> = ({ progress = 0, opacity = 1 }) => {
  const p = clamp01(progress);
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
          d="M 200 1200 L 200 1370 Q 200 1420 250 1420 L 830 1420 Q 880 1420 880 1370 L 880 1200"
          fill="none"
          stroke="rgba(251,191,36,0.35)"
          strokeWidth={6}
          strokeLinecap="round"
        />
        {/* Moving electron dots */}
        {Array.from({ length: 8 }).map((_, i) => {
          const phase = ((p * 1.8 - i / 8) % 1 + 1) % 1;
          // Position along the U-shaped path
          let px: number, py: number;
          if (phase < 0.25) {
            const t = phase / 0.25;
            px = 200; py = 1200 + 170 * t;
          } else if (phase < 0.75) {
            const t = (phase - 0.25) / 0.5;
            px = 200 + 680 * t; py = 1370;
          } else {
            const t = (phase - 0.75) / 0.25;
            px = 880; py = 1370 - 170 * t;
          }
          return (
            <circle
              key={i}
              cx={px} cy={py} r={6}
              fill="#fbbf24"
              filter="url(#eglow)"
              opacity={phase < 0.05 || phase > 0.95 ? (phase < 0.05 ? phase * 20 : (1 - phase) * 20) : 1}
            />
          );
        })}
        {/* Direction arrow */}
        <polygon points="540,1438 530,1428 550,1428" fill="rgba(251,191,36,0.7)" />
      </svg>
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 1450, textAlign: 'center',
        fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 26,
        color: '#fbbf24', letterSpacing: 6, textTransform: 'uppercase',
      }}>
        ELECTRON FLOW · DÒNG ĐIỆN TỬ
      </div>
    </div>
  );
};

// ─── Rocking-chair metaphor icon ────────────────────────────────────────────
export const RockingChairIcon: React.FC<{
  swing?: number;   // -1..1
  opacity?: number;
}> = ({ swing = 0, opacity = 1 }) => {
  const s = clamp01(Math.abs(swing)) * (swing >= 0 ? 1 : -1);
  return (
    <div style={{ position: 'absolute', left: 540, top: 1560, transform: 'translateX(-50%)', opacity, textAlign: 'center' }}>
      <div style={{
        fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 32,
        color: '#9b7cc4', letterSpacing: 4, textTransform: 'uppercase', marginBottom: 8,
      }}>
        CƠ CHẾ GHẾ ĐÁU
      </div>
      {/* rocking chair silhouette */}
      <svg width={200} height={80} viewBox="0 0 200 80">
        <ellipse cx={100} cy={60} rx={80} ry={8} fill="rgba(155,124,196,0.2)" />
        <path d="M 40 60 Q 20 30 60 20 L 60 60" fill="none" stroke="#9b7cc4" strokeWidth={3} strokeLinecap="round" />
        <path d="M 160 60 Q 180 30 140 20 L 140 60" fill="none" stroke="#9b7cc4" strokeWidth={3} strokeLinecap="round" />
        <line x1="50" y1="38" x2="150" y2="38" stroke="#9b7cc4" strokeWidth={3} strokeLinecap="round"
          transform={`rotate(${s * 8} 100 60)`} />
        <circle cx={100} cy={55} r={6} fill="#f5d76e"
          transform={`translate(${s * 12}, ${Math.abs(s) * 4})`} />
      </svg>
      <div style={{
        fontFamily: FONT_BODY, fontWeight: 500, fontSize: 20,
        color: 'rgba(255,255,255,0.55)', marginTop: 4,
      }}>
        Li⁺ dao động qua lại giữa hai cực
      </div>
    </div>
  );
};

// ─── State chips: charged / discharged labels ────────────────────────────────
export const StateChip: React.FC<{
  text: string; color: string;
  at?: number; until?: number;
  x?: number; y?: number;
}> = ({ text, color, at = 0, until, x = 540, y = 700 }) => {
  // This is meant to be called from a Sequence with explicit frame control
  return (
    <div style={{
      position: 'absolute', left: x, top: y, transform: 'translateX(-50%)',
      fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 36,
      color, letterSpacing: 4, textTransform: 'uppercase',
      border: `3px solid ${color}88`, borderRadius: 14,
      padding: '14px 36px', background: 'rgba(10,12,18,0.88)',
      boxShadow: `0 8px 32px rgba(0,0,0,0.5), 0 0 24px ${color}33`,
    }}>
      {text}
    </div>
  );
};
