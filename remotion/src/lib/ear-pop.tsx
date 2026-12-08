// Ear-pop / cabin-pressure kit — constants + visual primitives for "why do ears pop
// during descent" type shorts. Reusable for any pressure / cabin / anatomy short.
//
// All numbers derive from these constants; the picture cannot drift from the script.
import React from 'react';
import { FONT_BODY, FONT_DISPLAY_VI } from '../fonts';
import { prog } from './shorts';

export const EAR = {
  cabinAltitudeM: 2400 as const,
  cabinPressureKpa: 75.0 as const,
  seaPressureKpa: 101.0 as const,
  pressureDeltaKpa: 26.0 as const,
  eustachianLengthMm: 35 as const,
} as const;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// -----------------------------------------------------------------------------
// PressureGauge — a circular gauge showing pressure. Needle rotates from 75 kPa
// (top) to 101 kPa (right) as p goes 0→1 (descent progress).
// -----------------------------------------------------------------------------
export const PressureGauge: React.FC<{
  p?: number;
  x?: number;
  y?: number;
  size?: number;
  opacity?: number;
}> = ({ p = 0, x = 540, y = 820, size = 280, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const o = clamp01(p);
  // needle angle: 0 → top (-90°), 1 → right (0°). Sweep 90°.
  const angle = -90 + 90 * o;
  const currentKpa = EAR.cabinPressureKpa + (EAR.seaPressureKpa - EAR.cabinPressureKpa) * o;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity }}>
      {/* gauge circle */}
      <svg width={size} height={size} viewBox="0 0 100 100">
        {/* outer ring */}
        <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
        {/* arc from 75 to 101 */}
        <circle
          cx="50" cy="50" r="46"
          fill="none"
          stroke="#4db8a8"
          strokeWidth="4"
          strokeDasharray={`${2 * Math.PI * 46 * 0.25} ${2 * Math.PI * 46}`}
          strokeDashoffset={`${2 * Math.PI * 46 * (1 - 0.25 * o)}`}
          transform="rotate(-270 50 50)"
          strokeLinecap="round"
        />
        {/* needle */}
        <line
          x1="50" y1="50"
          x2={50 + 40 * Math.cos((angle * Math.PI) / 180)}
          y2={50 + 40 * Math.sin((angle * Math.PI) / 180)}
          stroke="#f5d76e"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="50" cy="50" r="6" fill="#f5d76e" />
      </svg>
      {/* digital readout */}
      <div style={{
        position: 'absolute',
        left: '50%',
        top: '100%',
        transform: 'translate(-50%, 8px)',
        fontFamily: FONT_DISPLAY_VI,
        fontWeight: 700,
        fontSize: 52,
        color: '#4db8a8',
        whiteSpace: 'nowrap',
      }}>
        {currentKpa.toFixed(1)} kPa
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// Eardrum — a curved line (tympanic membrane) that bulges inward when p increases.
// p=0 is neutral, p=1 is fully bulged inward (red).
// -----------------------------------------------------------------------------
export const Eardrum: React.FC<{
  p?: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  opacity?: number;
}> = ({ p = 0, x = 540, y = 800, w = 300, h = 40, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const o = clamp01(p);
  // bulge depth: 0 → flat line, 1 → 60px inward curve
  const bulge = 60 * o;
  const color = o < 0.4 ? '#4db8a8' : o < 0.7 ? '#f5d76e' : '#e8879f';
  const cx = x, cy = y;
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, transform: 'translate(-50%,-50%)', opacity, textAlign: 'center' }}>
      <svg width={w} height={h + bulge + 40} viewBox={`0 0 ${w} ${h + bulge + 40}`}>
        {/* middle ear cavity (behind eardrum) */}
        <path
          d={`M ${w / 2 - bulge * 0.5} ${h + 20}
             C ${w / 2 - bulge} ${h / 2 + 20}, ${w / 2 + bulge} ${h / 2 + 20}, ${w / 2 + bulge * 0.5} ${h + 20}`}
          fill="rgba(232,135,159,0.25)"
          stroke={color}
          strokeWidth="3"
        />
        {/* "AIR" label on each side */}
        <text x="10" y={h / 2 + 34} fill="rgba(255,255,255,0.5)" fontFamily={FONT_BODY} fontSize="14">
          CÂN BẰNG
        </text>
        <text x={w - 90} y={h / 2 + 34} fill="rgba(255,255,255,0.5)" fontFamily={FONT_BODY} fontSize="14">
          {o > 0.5 ? 'Ù + ĐAU' : 'THOÁNG'}
        </text>
        {/* bulge indicator */}
        {o > 0.3 && (
          <text x={w / 2} y={h + bulge + 36} textAnchor="middle" fill="#e8879f" fontFamily={FONT_BODY} fontSize="16" fontWeight="600">
            MẰNG TRỐNG PHỒNG →
          </text>
        )}
      </svg>
    </div>
  );
};

// -----------------------------------------------------------------------------
// EustachianTube — a cross-section tube that "opens" when p increases.
// -----------------------------------------------------------------------------
export const EustachianTube: React.FC<{
  p?: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  opacity?: number;
}> = ({ p = 0, x = 540, y = 800, w = 500, h = 60, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const o = clamp01(p);
  // tube open amount: 0 = closed, 1 = fully open (gap 40px)
  const gap = o * 40;
  const cx = x, cy = y;
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, transform: 'translate(-50%,-50%)', opacity, textAlign: 'center' }}>
      <svg width={w} height={h + 80} viewBox={`0 0 ${w} ${h + 80}`}>
        {/* upper wall */}
        <line x1={w * 0.1} y1={h / 2} x2={w * 0.5 - 20} y2={h / 2 - gap / 2} stroke="rgba(255,255,255,0.3)" strokeWidth="4" />
        {/* lower wall */}
        <line x1={w * 0.1} y1={h / 2 + 4} x2={w * 0.5 - 20} y2={h / 2 + 4 + gap / 2} stroke="rgba(255,255,255,0.3)" strokeWidth="4" />
        {/* opening arrows (when open) */}
        {o > 0.2 && (
          <>
            <line x1={w * 0.5} y1={h / 2 - gap / 2} x2={w * 0.85} y2={h / 2} stroke="#4db8a8" strokeWidth="3" strokeDasharray="6 4" opacity={o} />
            <line x1={w * 0.5} y1={h / 2 + gap / 2} x2={w * 0.85} y2={h / 2} stroke="#4db8a8" strokeWidth="3" strokeDasharray="6 4" opacity={o} />
            <text x={w * 0.55} y={h / 2 + 4} fill="#4db8a8" fontFamily={FONT_BODY} fontSize="16" fontWeight="600" opacity={o}>
              KHÍ CÂN BẰNG →
            </text>
          </>
        )}
        {/* "POP!" when tube fully opens */}
        {o > 0.85 && (
          <text x={w * 0.5} y={h / 2 - 20} textAnchor="middle" fill="#f5d76e" fontFamily={FONT_DISPLAY_VI} fontSize="48" fontWeight="700" letterSpacing="4">
            POP!
          </text>
        )}
        {/* labels */}
        <text x={w * 0.1} y={h / 2 + 30} fill="rgba(255,255,255,0.5)" fontFamily={FONT_BODY} fontSize="14">
          TAI GIỮA
        </text>
        <text x={w * 0.8} y={h / 2 + 30} fill="rgba(255,255,255,0.5)" fontFamily={FONT_BODY} fontSize="14">
          HỌNG
        </text>
      </svg>
    </div>
  );
};

// -----------------------------------------------------------------------------
// BalanceState — two bars (left: cabin pressure, right: ear pressure) that
// converge when p goes 0→1 (cabin pressure = ear pressure).
// -----------------------------------------------------------------------------
export const BalanceState: React.FC<{
  p?: number;
  x?: number;
  y?: number;
  w?: number;
  opacity?: number;
}> = ({ p = 0, x = 540, y = 840, w = 600, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const o = clamp01(p);
  // cabin: 75 → 101 (increases as descent completes)
  const cabin = EAR.cabinPressureKpa + (EAR.seaPressureKpa - EAR.cabinPressureKpa) * o;
  // ear: starts at 101 (sea level, body still at surface), stays at 101 → balanced
  const ear = EAR.seaPressureKpa;
  const diff = Math.abs(ear - cabin);
  const color = diff < 2 ? '#4db8a8' : '#f5d76e';
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity, textAlign: 'center' }}>
      <div style={{ display: 'flex', gap: 40, alignItems: 'flex-end', justifyContent: 'center' }}>
        <div>
          <div style={{
            width: 80, height: 200,
            background: 'rgba(255,255,255,0.08)', borderRadius: 10,
            overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
          }}>
            <div style={{
              width: '100%',
              height: `${(cabin / 120) * 100}%`,
              background: 'linear-gradient(to top, #6366f1, #4db8a8)',
              borderRadius: 10,
            }} />
          </div>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 16, color: 'rgba(255,255,255,0.6)', marginTop: 6 }}>
            CABIN {cabin.toFixed(0)} kPa
          </div>
        </div>
        <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 60, color: color, lineHeight: 1 }}>
          {diff < 2 ? '=' : '≠'}
        </div>
        <div>
          <div style={{
            width: 80, height: 200,
            background: 'rgba(255,255,255,0.08)', borderRadius: 10,
            overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
          }}>
            <div style={{
              width: '100%',
              height: `${(ear / 120) * 100}%`,
              background: 'linear-gradient(to top, #e8879f, #f5d76e)',
              borderRadius: 10,
            }} />
          </div>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 16, color: 'rgba(255,255,255,0.6)', marginTop: 6 }}>
            TAI {ear.toFixed(0)} kPa
          </div>
        </div>
      </div>
      {diff < 2 && (
        <div style={{ marginTop: 16, fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, color: '#4db8a8', letterSpacing: 4 }}>
          ✓ CÂN BẰNG
        </div>
      )}
    </div>
  );
};
