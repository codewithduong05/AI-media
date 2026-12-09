// Fire-sprinkler kit — a pendent sprinkler head with a heat-sensitive glass bulb
// that holds the pipe cap; when the liquid expands at the rated temperature the
// bulb breaks, the cap drops, and pressurized water sprays through the deflector.
// Reusable for any fire-safety / "only the affected head opens" short.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { FONT_BODY, FONT_DISPLAY_VI } from '../fonts';
import { prog } from './shorts';

export const SPRINKLER = {
  activationTempC: 68 as const,
  ambientTempC: 20 as const,
  bulbColors: { 57: '#f97316', 68: '#e8879f', 93: '#4db8a8', 121: '#6366f1' } as const,
} as const;

const easeOut = (p: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);

// -----------------------------------------------------------------------------
// SprinklerHead — one pendent head. pBroken 0..1 drives the bulb shatter + cap
// release; pSpray 0..1 drives the water fan under the deflector.
// -----------------------------------------------------------------------------
export const SprinklerHead: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  pBroken?: number;
  pSpray?: number;
  hot?: number; // 0..1 how heated the head is (drives the bulb color shift)
  opacity?: number;
}> = ({ x = 540, y = 620, scale = 1, pBroken = 0, pSpray = 0, hot = 0, opacity = 1 }) => {
  const frame = useCurrentFrame();
  if (opacity <= 0.01) return null;

  const b = Math.min(1, Math.max(0, pBroken));
  const s = Math.min(1, Math.max(0, pSpray));
  const h = Math.min(1, Math.max(0, hot));

  // Shiver once the head is hot and just before it breaks.
  const shiver = b > 0.05 && b < 0.9 ? Math.sin(frame * 1.7) * 2.2 * b : 0;

  // Bulb color: from the red 68°C dye toward a molten white-hot as it nears break.
  const bulbFill = h > 0.85 ? '#ff6a5a' : SPRINKLER.bulbColors[68];
  const bulbGlow = b > 0.05 ? '0 0 26px rgba(255,120,80,' + (0.5 + 0.4 * b) + ')' : 'none';

  const capFall = b * 60; // px the cap drops after the bulb breaks
  const capOpen = b > 0.35;

  return (
    <div style={{
      position: 'absolute',
      left: x,
      top: y,
      width: 0,
      height: 0,
      opacity,
      transform: `translate(${shiver}px, 0) scale(${scale})`,
      transformOrigin: 'top center',
    }}>
      {/* supply pipe stub above the head */}
      <div style={{
        position: 'absolute',
        left: -10,
        top: -34,
        width: 20,
        height: 34,
        background: 'linear-gradient(90deg,#5b6472,#8b949e,#5b6472)',
        borderRadius: '0 0 6px 6px',
      }} />

      {/* body (the head housing) */}
      <div style={{
        position: 'absolute',
        left: -34,
        top: 0,
        width: 68,
        height: 46,
        background: 'linear-gradient(180deg,#d7dbe4,#9aa3b2)',
        clipPath: 'polygon(18% 0, 82% 0, 100% 100%, 0 100%)',
        boxShadow: '0 4px 18px rgba(0,0,0,0.4)',
      }} />

      {/* glass bulb (the heat-sensitive element) */}
      <div style={{
        position: 'absolute',
        left: -13,
        top: -30,
        width: 26,
        height: 30,
        borderRadius: '50% 50% 8px 8px',
        background: `linear-gradient(180deg, rgba(255,255,255,0.5) 0%, ${bulbFill} 30%, ${bulbFill} 75%, rgba(0,0,0,0.2))`,
        border: '1.5px solid rgba(255,255,255,0.55)',
        boxShadow: bulbGlow,
        transform: b > 0.6 ? 'translateY(6px) rotate(8deg) scaleY(0.4)' : 'none',
        opacity: b > 0.6 ? 0.35 : 1,
      }}>
        {/* liquid fill inside the bulb */}
        <div style={{
          position: 'absolute',
          left: 3,
          right: 3,
          bottom: 3,
          height: '58%',
          background: `linear-gradient(180deg, ${bulbFill}cc, ${bulbFill})`,
          borderRadius: '0 0 6px 6px',
          opacity: 0.9,
        }} />
      </div>

      {/* pipe cap / plug */}
      <div style={{
        position: 'absolute',
        left: -9,
        top: 46 + capFall,
        width: 18,
        height: 16,
        background: capOpen ? 'linear-gradient(180deg,#c9d1d9,#8b949e)' : 'linear-gradient(180deg,#8b949e,#6b6b7b)',
        borderRadius: 4,
        opacity: b > 0.55 ? 0.35 : 1,
        boxShadow: capOpen ? 'none' : '0 2px 8px rgba(0,0,0,0.35)',
      }} />

      {/* deflector */}
      <div style={{
        position: 'absolute',
        left: -26,
        top: 40,
        width: 52,
        height: 8,
        background: 'repeating-linear-gradient(90deg,#c9d1d9 0 4px,#8b949e 4px 8px)',
        borderRadius: 3,
      }} />

      {/* water fan under the deflector */}
      {s > 0.05 && (
        <div style={{ position: 'absolute', left: 0, top: 48 }}>
          <svg width={220} height={220} style={{ position: 'absolute', left: -110, opacity: s }}>
            <defs>
              <linearGradient id={`spray-${x}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4db8a8" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#4db8a8" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`M -60 210 Q 0 ${48 + 40 * (1 - s)} 60 210 L 40 210 Q 0 ${64 + 40 * (1 - s)} -40 210 Z`}
              fill={`url(#spray-${x})`} />
            {[-46, -28, -10, 10, 28, 46].map((dx, i) => (
              <line key={i} x1={0} y1={54} x2={dx * (0.4 + s * 0.6)} y2={210}
                stroke={`url(#spray-${x})`} strokeWidth={i % 2 ? 2.5 : 4} opacity={0.35 + s * 0.5} />
            ))}
          </svg>
        </div>
      )}
    </div>
  );
};

// -----------------------------------------------------------------------------
// CeilingRow — a row of sprinkler heads on a ceiling plane. The `active` index
// gets the fire + spray; the others stay closed.
// -----------------------------------------------------------------------------
export const CeilingRow: React.FC<{
  x?: number;
  y?: number;
  active?: number;
  pBroken?: number;
  pSpray?: number;
  flameOn?: boolean;
  opacity?: number;
}> = ({ x = 540, y = 480, active = 2, pBroken = 0, pSpray = 0, flameOn = false, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const n = 5;
  const gap = 150;
  const startX = x - ((n - 1) * gap) / 2;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity }}>
      {/* ceiling plane */}
      <div style={{
        position: 'absolute',
        left: x - 420,
        top: y - 90,
        width: 840,
        height: 130,
        background: 'linear-gradient(180deg,#232a36,#1a2028)',
        borderRadius: 10,
        border: '2px solid #2f3744',
        boxShadow: '0 14px 50px rgba(0,0,0,0.5)',
      }} />
      <div style={{
        position: 'absolute',
        left: x - 420,
        top: y + 34,
        width: 840,
        height: 24,
        background: 'linear-gradient(180deg,#0f1216,transparent)',
      }} />
      {Array.from({ length: n }).map((_, i) => {
        const isActive = i === active;
        return (
          <React.Fragment key={i}>
            <SprinklerHead
              x={startX + i * gap}
              y={y + 40}
              scale={0.62}
              pBroken={isActive ? pBroken : 0}
              pSpray={isActive ? pSpray : 0}
              hot={isActive ? Math.min(1, pBroken + 0.3) : 0}
              opacity={1}
            />
            {isActive && flameOn && <FirePuddle x={startX + i * gap} y={y + 150} p={Math.max(pSpray, 0.5)} />}
            {isActive && pSpray > 0.3 && (
              <div style={{
                position: 'absolute',
                left: startX + i * gap,
                top: y + 330,
                transform: 'translateX(-50%)',
                fontFamily: FONT_DISPLAY_VI,
                fontWeight: 700,
                fontSize: 26,
                color: '#4db8a8',
                letterSpacing: 3,
                opacity: pSpray,
              }}>
                ĐANG PHUN
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// A small flame + smoke column under the active head.
const FirePuddle: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) => {
  const frame = useCurrentFrame();
  const flick = 0.85 + 0.15 * Math.sin(frame * 0.9);
  const h = Math.min(1, p);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)' }}>
      <div style={{
        width: 90 * flick,
        height: 70 * flick,
        borderRadius: '50% 50% 42% 42% / 62% 62% 38% 38%',
        background: 'radial-gradient(circle at 50% 70%, #ffd27a, #ff7a45 55%, #ff4d2e)',
        filter: 'blur(1px)',
        opacity: 0.35 + 0.65 * h,
        boxShadow: '0 0 40px rgba(255,120,40,0.7)',
      }} />
      {h > 0.4 && (
        <div style={{
          position: 'absolute',
          left: 12,
          top: -46 * h,
          width: 50,
          height: 60 * h,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(120,120,130,0.55), transparent)',
          filter: 'blur(8px)',
        }} />
      )}
    </div>
  );
};

// -----------------------------------------------------------------------------
// ThermometerBar — a horizontal thermometer from ambient to activation.
// p 0..1 fills the mercury; the 68°C marker sits at the rated position.
// -----------------------------------------------------------------------------
export const ThermometerBar: React.FC<{
  p?: number;
  x?: number;
  y?: number;
  w?: number;
  opacity?: number;
}> = ({ p = 0, x = 540, y = 1180, w = 700, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const o = Math.min(1, Math.max(0, p));
  const ambient = SPRINKLER.ambientTempC;
  const act = SPRINKLER.activationTempC;
  const span = act - ambient + 10; // a little headroom above the mark
  const ambientFrac = 0.1;
  const actFrac = 0.72;
  const fillFrac = ambientFrac + (actFrac - ambientFrac) * o;
  const shownTemp = Math.round(ambient + o * (act - ambient));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', width: w, opacity }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        fontFamily: FONT_BODY,
        fontWeight: 600,
        fontSize: 20,
        color: 'rgba(255,255,255,0.6)',
        letterSpacing: 2,
        marginBottom: 10,
      }}>
        <span>{ambient}°C</span>
        <span style={{ color: '#e8879f' }}>{act}°C — MẤT CHÙY</span>
      </div>
      <div style={{
        position: 'relative',
        height: 34,
        background: 'rgba(255,255,255,0.08)',
        borderRadius: 17,
        overflow: 'hidden',
        border: '2px solid rgba(255,255,255,0.14)',
      }}>
        <div style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: `${fillFrac * 100}%`,
          background: 'linear-gradient(90deg,#4db8a8,#f5d76e 70%,#e8879f)',
          borderRadius: 17,
          transition: 'none',
        }} />
        {/* activation marker */}
        <div style={{
          position: 'absolute',
          left: `${actFrac * 100}%`,
          top: -6,
          bottom: -6,
          width: 4,
          background: '#e8879f',
          transform: 'translateX(-50%)',
        }} />
      </div>
      <div style={{
        marginTop: 12,
        textAlign: 'center',
        fontFamily: FONT_DISPLAY_VI,
        fontWeight: 700,
        fontSize: 40,
        color: o > 0.8 ? '#e8879f' : '#f5d76e',
      }}>
        {o > 0.95 ? act : shownTemp}°C
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// CloseupHead — a large, single sprinkler head for the hero scene. Drives the
// bulb shatter + cap drop + spray in one component so all cues stay in sync.
// -----------------------------------------------------------------------------
export const CloseupHead: React.FC<{
  x?: number;
  y?: number;
  pBroken?: number;
  pSpray?: number;
  hot?: number;
  opacity?: number;
}> = ({ x = 540, y = 780, pBroken = 0, pSpray = 0, hot = 0, opacity = 1 }) => (
  <SprinklerHead
    x={x}
    y={y}
    scale={2.1}
    pBroken={pBroken}
    pSpray={pSpray}
    hot={hot}
    opacity={opacity}
  />
);
