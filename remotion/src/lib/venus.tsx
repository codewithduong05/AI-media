// Venus / orbit-short kit — constants + reusable visual primitives for "day vs year"
// type shorts. Reused across any short that compares planetary spin vs orbital period.
//
// Constants are the single source of truth; every bar, chip and label reads from them so
// the picture cannot drift from the script.
import React from 'react';
import { FONT_BODY, FONT_DISPLAY_VI } from '../fonts';
import { EASE_INOUT, prog, SHORT } from './shorts';

export const VENUS = {
  // sidereal rotation period (day), Earth days — exact value per NASA/JPL
  dayDays: 243 as const,
  // orbital period (year), Earth days — precise value
  yearDays: 224.7 as const,
  // how many Earth months fit into one Venus sidereal day (month ≈ 30.44 d = yr/12)
  dayInEarthMonths: 243 / 30.44,
} as const;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// -----------------------------------------------------------------------------
// DayYearBars — two horizontal progress bars, DAY on top (longer), YEAR below.
// The ratio is literal: dayWidth / yearWidth == VENUS.dayDays / VENUS.yearDays.
// -----------------------------------------------------------------------------
export const DayYearBars: React.FC<{
  p?: number;        // overall reveal progress 0..1
  dayColor?: string;
  yearColor?: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  gap?: number;
  labelY?: number;
}> = ({
  p = 1,
  dayColor = '#e8879f',
  yearColor = '#4db8a8',
  x = 140,
  y = 860,
  w = 800,
  h = 48,
  gap = 24,
  labelY = 0,
}) => {
  const ratio = VENUS.dayDays / VENUS.yearDays; // >1 always
  const filledP = clamp01(p);
  const dayFill = Math.min(1, filledP * 2);   // fills first half of p
  const yearFill = clamp01((filledP - 0.05) * 2.2); // starts slightly later
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w }}>
      {/* DAY bar */}
      <div
        style={{
          height: h,
          background: 'rgba(255,255,255,0.08)',
          borderRadius: 14,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${100 * ratio * clamp01(dayFill)}%`,
            maxWidth: `${100 * ratio}%`,
            background: `linear-gradient(90deg, ${dayColor}, #f59e0b)`,
            borderRadius: 14,
            boxShadow: `0 0 32px ${dayColor}88`,
            transition: 'none', // driven by frame prop, not CSS
          }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y + h + 6,
          fontFamily: FONT_BODY,
          fontWeight: 600,
          fontSize: 22,
          letterSpacing: 4,
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.6)',
        }}
      >
        NGÀY SAO KIM &nbsp;·&nbsp; <span style={{ color: dayColor }}>{VENUS.dayDays}</span> ngày
      </div>

      {/* YEAR bar — sits BELOW the DAY row */}
      <div
        style={{
          marginTop: gap,
          height: h,
          background: 'rgba(255,255,255,0.08)',
          borderRadius: 14,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${100 * clamp01(yearFill)}%`,
            background: `linear-gradient(90deg, ${yearColor}, #6366f1)`,
            borderRadius: 14,
            boxShadow: `0 0 32px ${yearColor}88`,
          }}
        />
      </div>
      <div
        style={{
          marginTop: 6,
          fontFamily: FONT_BODY,
          fontWeight: 600,
          fontSize: 22,
          letterSpacing: 4,
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.6)',
        }}
      >
        NĂM SAO KIM &nbsp;·&nbsp; <span style={{ color: yearColor }}>{VENUS.yearDays.toFixed(1)}</span> ngày
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// PlanetCounter — a big number with a label underneath. Replaces BigCounter's
// numeric format in favor of Venus-themed display (days/months etc).
// -----------------------------------------------------------------------------
export const PlanetCounter: React.FC<{
  value: string | number;
  label: string;
  color?: string;
  x?: number;
  y?: number;
  size?: number;
  p?: number;
  opacity?: number;
}> = ({ value, label, color = '#f5d76e', x = 540, y = 900, size = 120, p = 1, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: 'translate(-50%, -50%)',
        textAlign: 'center',
        opacity,
      }}
    >
      <div
        style={{
          fontFamily: FONT_DISPLAY_VI,
          fontWeight: 700,
          fontSize: size,
          color,
          letterSpacing: 2,
          lineHeight: 1,
        }}
      >
        {typeof value === 'number' ? value.toLocaleString('vi-VN') : value}
      </div>
      {label ? (
        <div
          style={{
            fontFamily: FONT_BODY,
            fontWeight: 600,
            fontSize: 24,
            letterSpacing: 6,
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.6)',
            marginTop: 8,
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};

// -----------------------------------------------------------------------------
// SpinArrow — retrograde rotation indicator (a curved arrow with X mark).
// -----------------------------------------------------------------------------
export const SpinArrow: React.FC<{
  x?: number;
  y?: number;
  r?: number;
  p?: number;
  opacity?: number;
  reversed?: boolean;
}> = ({ x = 540, y = 700, r = 80, p = 1, opacity = 1, reversed = false }) => {
  if (opacity <= 0.01) return null;
  const sweep = clamp01(p) * (Math.PI * 1.5);
  const sign = reversed ? -1 : 1;
  // SVG arc path
  const startAngle = -Math.PI / 2;
  const endAngle = startAngle + sign * sweep;
  const sx = x + r * Math.cos(startAngle);
  const sy = y + r * Math.sin(startAngle);
  const ex = x + r * Math.cos(endAngle);
  const ey = y + r * Math.sin(endAngle);
  const largeArc = sweep > Math.PI ? 1 : 0;
  const arc = `M ${sx} ${sy} A ${r} ${r} 0 ${largeArc} ${sign > 0 ? 1 : 0} ${ex} ${ey}`;
  return (
    <svg
      width={r * 2.4}
      height={r * 2.4}
      style={{
        position: 'absolute',
        left: x - r * 1.2,
        top: y - r * 1.2,
        opacity,
      }}
      viewBox={`0 0 ${r * 2.4} ${r * 2.4}`}
    >
      <defs>
        <marker id="arrowhead-venus" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
          <polygon points="0 0, 10 3, 0 6" fill="#f5d76e" />
        </marker>
      </defs>
      <path
        d={arc}
        fill="none"
        stroke="#f5d76e"
        strokeWidth={6}
        strokeLinecap="round"
        markerEnd="url(#arrowhead-venus)"
      />
      {reversed && (
        <text
          x={x}
          y={y + r + 28}
          textAnchor="middle"
          fill="rgba(255,255,255,0.7)"
          fontFamily={FONT_BODY}
          fontSize={18}
          fontWeight={600}
        >
          NGƯỢC chiều
        </text>
      )}
    </svg>
  );
};
