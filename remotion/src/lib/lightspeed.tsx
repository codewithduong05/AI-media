// Light-speed / relativity kit — constants + visual primitives for "what if you
// travel at c" type shorts. Reusable across any relativity or velocity-themed short.
//
// All numbers derive from these constants; the picture cannot drift from the script.
import React from 'react';
import { FONT_BODY, FONT_DISPLAY_VI } from '../fonts';
import { prog, EASE_INOUT } from './shorts';

export const LIGHT = {
  speedMps: 299_792_458 as const,
  speedKmps: 299_792.458 as const,
  gamma: '∞' as const,
} as const;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// -----------------------------------------------------------------------------
// SpeedCounter — a big rolling counter that counts up to the speed of light.
// -----------------------------------------------------------------------------
export const SpeedCounter: React.FC<{
  p?: number;
  color?: string;
  x?: number;
  y?: number;
  size?: number;
  opacity?: number;
  label?: string;
}> = ({ p = 1, color = '#f5d76e', x = 540, y = 860, size = 108, opacity = 1, label = 'm/s' }) => {
  if (opacity <= 0.01) return null;
  const shown = Math.round(LIGHT.speedMps * clamp01(p));
  const fmt = shown.toLocaleString('vi-VN');
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', textAlign: 'center', opacity }}>
      <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: size, color, letterSpacing: 2, lineHeight: 1 }}>
        {fmt}
      </div>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 24, letterSpacing: 6, textTransform: 'uppercase', color: 'rgba(255,255,255,0.65)', marginTop: 4 }}>
        {label}
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// StoppedClock — a digital clock that shows 00:00:00 frozen, representing time stopped.
// -----------------------------------------------------------------------------
export const StoppedClock: React.FC<{
  p?: number;
  x?: number;
  y?: number;
  size?: number;
  color?: string;
  opacity?: number;
}> = ({ p = 1, x = 540, y = 800, size = 140, color = '#e8879f', opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const o = clamp01(p);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', textAlign: 'center', opacity }}>
      <div style={{
        fontFamily: 'JetBrains Mono, monospace',
        fontWeight: 700,
        fontSize: size,
        color,
        letterSpacing: 4,
        lineHeight: 1,
      }}>
        00 : 00 : 00
      </div>
      {o > 0.6 && (
        <div style={{
          marginTop: 14,
          fontFamily: FONT_DISPLAY_VI,
          fontWeight: 700,
          fontSize: 32,
          color: color,
          opacity: (o - 0.6) / 0.4,
        }}>
          DỪNG LẠI
        </div>
      )}
    </div>
  );
};

// -----------------------------------------------------------------------------
// FlatteningUniverse — a sphere that compresses into a flat disc (length contraction).
// -----------------------------------------------------------------------------
export const FlatteningUniverse: React.FC<{
  p?: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  opacity?: number;
}> = ({ p = 1, x = 540, y = 800, w = 360, h = 240, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const flatness = clamp01(p);
  const currentH = h * (1 - 0.92 * flatness);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - currentH / 2, opacity }}>
      <div style={{
        width: w,
        height: currentH,
        borderRadius: 999,
        background: `radial-gradient(ellipse at center, rgba(99,102,241,0.9), rgba(99,102,241,0.25) 70%, transparent)`,
        boxShadow: `0 0 ${Math.max(12, 40 * (1 - flatness))}px rgba(99,102,241,0.7)`,
      }} />
      <div style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: '50%',
        transform: 'translateY(-50%)',
        textAlign: 'center',
        fontFamily: FONT_BODY,
        fontWeight: 600,
        fontSize: 20,
        letterSpacing: 4,
        textTransform: 'uppercase',
        color: 'rgba(255,255,255,0.8)',
      }}>
        {flatness > 0.5 ? 'PHẲNG 2D' : '3D'}
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// SpectrumShift — a bar showing Doppler shift: blue on left, red on right.
// -----------------------------------------------------------------------------
export const SpectrumShift: React.FC<{
  p?: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  opacity?: number;
}> = ({ p = 1, x = 540, y = 800, w = 700, h = 72, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const o = clamp01(p);
  // Shift the spectrum colors: as p increases, the visible range compresses
  const gradient = `linear-gradient(90deg,
    #000080 0%,
    #0040ff 12%,
    #00ffff 25%,
    #ffffff ${25 + 35 * (1 - o)}%,
    #ff8000 ${25 + 35 * (1 - o) + 15}%,
    #ff0000 88%,
    #200000 100%)`;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, opacity }}>
      <div style={{
        height: h,
        borderRadius: 12,
        background: gradient,
        boxShadow: `0 0 40px rgba(99,102,241,0.5)`,
        overflow: 'hidden',
        border: '2px solid rgba(255,255,255,0.15)',
      }} />
      <div style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: h + 8,
        display: 'flex',
        justifyContent: 'space-between',
        fontFamily: FONT_BODY,
        fontWeight: 600,
        fontSize: 20,
        letterSpacing: 4,
        textTransform: 'uppercase',
      }}>
        <span style={{ color: '#4dd0ff' }}>TIỀN (X-Ray)</span>
        <span style={{ color: '#ff4444' }}>SAU (Radio)</span>
      </div>
      {o > 0.8 && (
        <div style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: h + 32,
          textAlign: 'center',
          fontFamily: FONT_BODY,
          fontWeight: 600,
          fontSize: 22,
          color: 'rgba(255,255,255,0.7)',
        }}>
          BLUE SHIFT ←→ RED SHIFT
        </div>
      )}
    </div>
  );
};

// -----------------------------------------------------------------------------
// InfinityBlock — the final "E → ∞" payoff block.
// -----------------------------------------------------------------------------
export const InfinityBlock: React.FC<{
  p?: number;
  x?: number;
  y?: number;
  color?: string;
  opacity?: number;
}> = ({ p = 1, x = 540, y = 860, color = '#f5d76e', opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const o = clamp01(p);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', textAlign: 'center', opacity }}>
      <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 160, color, letterSpacing: 4, lineHeight: 1 }}>
        γ → ∞
      </div>
      <div style={{
        marginTop: 10,
        fontFamily: FONT_BODY,
        fontWeight: 600,
        fontSize: 34,
        color: 'rgba(255,255,255,0.8)',
        letterSpacing: 4,
      }}>
        KHỐI LƯỢNG = VÔ HẠN
      </div>
    </div>
  );
};
