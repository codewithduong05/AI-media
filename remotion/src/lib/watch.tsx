// Mechanical watch / horology kit — constants + visual primitives for "how a
// mechanical watch runs for days" type shorts. Reusable for any horology short.
//
// All numbers derive from these constants; the picture cannot drift from the script.
import React from 'react';
import { FONT_BODY, FONT_DISPLAY_VI } from '../fonts';
import { prog } from './shorts';

export const WATCH = {
  beatsPerHour: 21_600 as const,      // 21,600 bph = 3 Hz, the "21,600" of most Swiss movements
  oscillationsPerSec: 3 as const,
  powerReserveHours: 48 as const,
  gearsInTrain: 4 as const,
} as const;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// -----------------------------------------------------------------------------
// Mainspring — a spiral spring. `p` 0..1 = how much energy is stored (tight = full).
// Drawn as an SVG spiral that "winds up" (uncoils slightly) as p decreases.
// -----------------------------------------------------------------------------
export const Mainspring: React.FC<{
  p?: number;
  x?: number;
  y?: number;
  r?: number;
  opacity?: number;
  color?: string;
}> = ({ p = 1, x = 540, y = 800, r = 130, opacity = 1, color = '#c9a227' }) => {
  if (opacity <= 0.01) return null;
  const o = clamp01(p);
  // number of spiral turns grows with stored energy (full spring = tightly wound)
  const turns = 3 + o * 5;
  const points: string[] = [];
  const steps = 240;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const theta = t * turns * Math.PI * 2;
    const radius = r * (1 - t * 0.25); // spiral inward slightly
    const px = x + Math.cos(theta) * radius;
    const py = y + Math.sin(theta) * radius;
    points.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
  }
  const energyPct = Math.round(o * 100);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity }}>
      <svg width={r * 2 + 40} height={r * 2 + 40} style={{ position: 'absolute', left: -r - 20, top: -r - 20 }}>
        <path
          d={points.join(' ')}
          fill="none"
          stroke={color}
          strokeWidth={6}
          strokeLinecap="round"
          opacity={0.9}
        />
      </svg>
      <div style={{
        position: 'absolute',
        left: -80,
        top: r + 30,
        width: 240,
        textAlign: 'center',
        fontFamily: FONT_BODY,
        fontWeight: 600,
        fontSize: 20,
        color: 'rgba(255,255,255,0.7)',
        letterSpacing: 3,
      }}>
        NĂNG LƯỢNG DỮ TRỮ
      </div>
      <div style={{
        position: 'absolute',
        left: -40,
        top: r + 64,
        width: 160,
        textAlign: 'center',
        fontFamily: FONT_DISPLAY_VI,
        fontWeight: 700,
        fontSize: 44,
        color: color,
        letterSpacing: 2,
      }}>
        {energyPct}%
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// GearTrain — a row of meshing gears rotating. `p` drives rotation angle.
// -----------------------------------------------------------------------------
export const GearTrain: React.FC<{
  p?: number;
  x?: number;
  y?: number;
  w?: number;
  opacity?: number;
}> = ({ p = 0, x = 540, y = 800, w = 620, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const o = clamp01(p);
  const angle = o * 360; // one full rotation over the scene
  const gear = (key: number, cx: number, cy: number, size: number, teeth: number, dir: number, color: string) => {
    const r = size / 2;
    const toothLen = r * 0.22;
    let pts = '';
    for (let i = 0; i < teeth; i++) {
      const a1 = (i / teeth) * 360;
      const a2 = ((i + 0.5) / teeth) * 360;
      const a3 = ((i + 0.8) / teeth) * 360;
      const x1 = cx + Math.cos((a1 * Math.PI) / 180) * (r + toothLen);
      const y1 = cy + Math.sin((a1 * Math.PI) / 180) * (r + toothLen);
      const x2 = cx + Math.cos((a2 * Math.PI) / 180) * r;
      const y2 = cy + Math.sin((a2 * Math.PI) / 180) * r;
      const x3 = cx + Math.cos((a3 * Math.PI) / 180) * r;
      const y3 = cy + Math.sin((a3 * Math.PI) / 180) * r;
      if (i === 0) pts += `M ${x1.toFixed(1)} ${y1.toFixed(1)} `;
      else pts += `L ${x1.toFixed(1)} ${y1.toFixed(1)} `;
      pts += `L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} `;
    }
    pts += 'Z';
    return (
      <g key={key} transform={`rotate(${angle * dir} ${cx} ${cy})`} style={{ opacity: 0.95 }}>
        <path d={pts} fill={color} stroke="rgba(0,0,0,0.3)" strokeWidth="1.5" />
        <circle cx={cx} cy={cy} r={r * 0.32} fill="#1a1a2e" />
        <circle cx={cx} cy={cy} r={r * 0.12} fill={color} />
      </g>
    );
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity }}>
      <svg width={w} height={160} viewBox={`0 0 ${w} 160`} style={{ display: 'block' }}>
        {gear(0, w * 0.15, 80, 90, 12, 1, '#c9a227')}
        {gear(1, w * 0.42, 80, 76, 10, -1, '#9b7cc4')}
        {gear(2, w * 0.66, 80, 68, 9, 1, '#4db8a8')}
        {gear(3, w * 0.86, 80, 58, 8, -1, '#6366f1')}
      </svg>
      <div style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 170,
        textAlign: 'center',
        fontFamily: FONT_BODY,
        fontWeight: 600,
        fontSize: 18,
        color: 'rgba(255,255,255,0.55)',
        letterSpacing: 3,
      }}>
        BARREL → CENTRE → THIRD → FOURTH
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// BalanceWheel — an oscillating wheel. `phase` drives the swing; ticks at extremes.
// -----------------------------------------------------------------------------
export const BalanceWheel: React.FC<{
  p?: number;
  x?: number;
  y?: number;
  r?: number;
  opacity?: number;
}> = ({ p = 0, x = 540, y = 780, r = 110, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const o = clamp01(p);
  // oscillate: sin over the scene, 4 half-swings
  const swing = Math.sin(o * Math.PI * 4) * 14; // degrees
  // "tick" flash near the extremes (0, 0.25, 0.5, 0.75, 1)
  const nearExtreme =
    Math.abs(Math.sin(o * Math.PI * 4)) > 0.94;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity }}>
      <div style={{
        position: 'relative',
        width: r * 2,
        height: r * 2,
        transform: `rotate(${swing}deg)`,
      }}>
        {/* wheel ring */}
        <div style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          border: '5px solid #c9a227',
          boxShadow: '0 0 40px rgba(201,162,39,0.4), inset 0 0 30px rgba(201,162,39,0.2)',
        }} />
        {/* cross bar */}
        <div style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: r * 1.6,
          height: 6,
          background: '#c9a227',
          transform: 'translate(-50%,-50%)',
        }} />
        <div style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 6,
          height: r * 1.6,
          background: '#c9a227',
          transform: 'translate(-50%,-50%)',
        }} />
        {/* hub */}
        <div style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 30,
          height: 30,
          borderRadius: '50%',
          background: '#f5d76e',
          transform: 'translate(-50%,-50%)',
        }} />
      </div>
      {/* tick flash */}
      {nearExtreme && (
        <div style={{
          position: 'absolute',
          left: '50%',
          top: -r * 1.6,
          transform: 'translateX(-50%)',
          fontFamily: FONT_DISPLAY_VI,
          fontWeight: 700,
          fontSize: 34,
          color: '#f5d76e',
          letterSpacing: 6,
        }}>
          T-I-C-K
        </div>
      )}
      <div style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: r + 30,
        textAlign: 'center',
        fontFamily: FONT_BODY,
        fontWeight: 600,
        fontSize: 20,
        color: 'rgba(255,255,255,0.6)',
        letterSpacing: 3,
      }}>
        CON LẮC · {WATCH.beatsPerHour.toLocaleString('vi-VN')} DAO ĐỘNG/H
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// PowerReserve — a horizontal bar filling 0 → 48 hours, with a "many days" marker.
// -----------------------------------------------------------------------------
export const PowerReserve: React.FC<{
  p?: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  opacity?: number;
}> = ({ p = 0, x = 540, y = 820, w = 640, h = 60, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const o = clamp01(p);
  const hours = Math.round(WATCH.powerReserveHours * o);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity }}>
      <div style={{
        width: w,
        height: h,
        background: 'rgba(255,255,255,0.08)',
        borderRadius: 14,
        overflow: 'hidden',
        position: 'relative',
        border: '2px solid rgba(255,255,255,0.12)',
      }}>
        <div style={{
          width: `${o * 100}%`,
          height: '100%',
          background: 'linear-gradient(90deg,#4db8a8,#c9a227)',
          borderRadius: 14,
        }} />
        {/* marker at "many days" */}
        <div style={{
          position: 'absolute',
          left: '78%',
          top: -8,
          bottom: -8,
          width: 3,
          background: '#f5d76e',
          boxShadow: '0 0 12px #f5d76e',
        }} />
        <div style={{
          position: 'absolute',
          left: '78%',
          top: h + 14,
          transform: 'translateX(-50%)',
          fontFamily: FONT_BODY,
          fontWeight: 600,
          fontSize: 16,
          color: '#f5d76e',
          letterSpacing: 2,
        }}>
          NHIỀU NGÀY
        </div>
      </div>
      <div style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: h + 44,
        textAlign: 'center',
        fontFamily: FONT_DISPLAY_VI,
        fontWeight: 700,
        fontSize: 52,
        color: '#4db8a8',
        letterSpacing: 2,
      }}>
        {hours} GIỜ
      </div>
    </div>
  );
};
