// Sunlight kit — the "what if the sun vanished" physics niche lib (IDEAS #11, after orbit).
// The canvas is ONE Sun->Earth light-travel scene: the Sun on the left, the Earth on the
// right, and the 1-AU gap between them. A photon (light) and a gravity wave both cross that
// gap in the SAME 499 s, so the equality "the light you see and the gravity that holds you
// are the same 8-minute-old message" is drawn, not asserted. Two independent, seeded,
// staggered progresses (light = the photon, gravity = the ring) drive it, so a given frame
// always renders the same pixels.
// First used by shorts/short-15-sunlight; generic enough for any "the signal lags the source"
// short.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { FONT_BODY, FONT_DISPLAY } from '../fonts';
import { EASE_OUT, prog } from './shorts';

// -----------------------------------------------------------------------------
// THE NUMBERS — one source of truth: both the light-lag and the gravity-lag read
// from the SAME two constants, so the two chips can't drift apart.
//   LAG_S = 1 AU / c = 149,597,870,700 m / 299,792,458 m/s = 499.0 s = 8 m 19 s.
// Gravity also propagates at c (Einstein 1916), so its lag equals the light's.
// -----------------------------------------------------------------------------
export const SUNLIGHT = {
  auM: 149_597_870_700, // 1 AU, IAU 2012
  c: 299_792_458, // m/s, exact
  lagS: 149_597_870_700 / 299_792_458, // 499.0 s
  lagDisplay: '8 MIN 19 S',
  auDisplay: '149.6 M KM',
  orbitalKms: 29.8,
} as const;

export const LAG_S = SUNLIGHT.lagS; // light == gravity, by construction

export const SUN = '#f5d76e';
export const EARTH = '#4db8a8';
export const LIGHT = '#f5d76e';
export const GRAV = '#6366f1';
export const PINK = '#e8879f';

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

// -----------------------------------------------------------------------------
// THE SUN — a glowing disc with a radial falloff. `op` lets it fade to the dark
// "vanished" state for the twist.
// -----------------------------------------------------------------------------
export const Sun: React.FC<{
  x: number;
  y: number;
  r: number;
  op?: number; // 0..1
}> = ({ x, y, r, op = 1 }) => {
  if (op <= 0.01) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: '50%',
        background: `radial-gradient(circle at 42% 40%, #fff 0%, ${SUN} 38%, #e8879f 78%, rgba(232,135,159,0) 100%)`,
        opacity: op,
        transform: `scale(${0.9 + 0.1 * op})`,
        boxShadow: `0 0 ${Math.round(60 * op)}px ${SUN}88, 0 0 ${Math.round(120 * op)}px ${SUN}44`,
      }}
    />
  );
};

// -----------------------------------------------------------------------------
// THE EARTH — a small disc with a day/night terminator, tilted.
// -----------------------------------------------------------------------------
export const Earth: React.FC<{
  x: number;
  y: number;
  r: number;
  op?: number; // 0..1
}> = ({ x, y, r, op = 1 }) => {
  if (op <= 0.01) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: '50%',
        background: `radial-gradient(circle at 38% 35%, #8fd3c8 0%, ${EARTH} 55%, #234 100%)`,
        opacity: op,
        boxShadow: `inset -${Math.round(r * 0.5)}px ${Math.round(r * 0.2)}px ${Math.round(r * 0.8)}px rgba(0,0,0,0.6)`,
      }}
    />
  );
};

// -----------------------------------------------------------------------------
// THE GAP — the 1-AU ruler between the two bodies, with the distance label.
// -----------------------------------------------------------------------------
export const Gap: React.FC<{
  x0: number; // left (near the Sun's right edge)
  x1: number; // right (near the Earth's left edge)
  y: number;
  op?: number;
}> = ({ x0, x1, y, op = 1 }) => {
  if (op <= 0.01) return null;
  const w = x1 - x0;
  return (
    <>
      <div style={{ position: 'absolute', left: x0, top: y, width: w, height: 2, background: 'rgba(255,255,255,0.16)', opacity: op }} />
      {/* end ticks */}
      <div style={{ position: 'absolute', left: x0 - 1, top: y - 8, width: 2, height: 18, background: 'rgba(255,255,255,0.3)', opacity: op }} />
      <div style={{ position: 'absolute', left: x1 - 1, top: y - 8, width: 2, height: 18, background: 'rgba(255,255,255,0.3)', opacity: op }} />
      <div style={{ position: 'absolute', left: (x0 + x1) / 2, top: y - 16, transform: 'translate(-50%, -100%)', opacity: op, textAlign: 'center' }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, letterSpacing: 4, textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)' }}>
          {SUNLIGHT.auDisplay}
        </div>
      </div>
    </>
  );
};

// -----------------------------------------------------------------------------
// THE PHOTON — a glowing dot that travels the gap. `p` is its 0..1 progress from
// the Sun to the Earth; `trail` is how much of the path it has lit.
// -----------------------------------------------------------------------------
export const Photon: React.FC<{
  x0: number;
  x1: number;
  y: number;
  p: number; // 0..1 Sun -> Earth
  op?: number;
  trail?: boolean;
}> = ({ x0, x1, y, p, op = 1, trail = true }) => {
  const t = clamp01(p);
  const px = x0 + (x1 - x0) * t;
  if (op <= 0.01) return null;
  return (
    <>
      {trail ? (
        <div
          style={{
            position: 'absolute',
            left: x0,
            top: y - 2,
            width: Math.max(4, (x1 - x0) * t),
            height: 4,
            background: `linear-gradient(90deg, rgba(245,215,110,0) 0%, ${LIGHT} 100%)`,
            borderRadius: 2,
            opacity: op,
          }}
        />
      ) : null}
      <div
        style={{
          position: 'absolute',
          left: px,
          top: y,
          width: 16,
          height: 16,
          marginLeft: -8,
          marginTop: -8,
          borderRadius: '50%',
          background: '#fff',
          boxShadow: `0 0 22px 6px ${LIGHT}aa`,
          opacity: op,
        }}
      />
    </>
  );
};

// -----------------------------------------------------------------------------
// THE GRAVITY WAVE — a dashed ring that expands from the Sun and completes the same
// 1-AU crossing in the same time as the photon. `p` is 0..1.
// -----------------------------------------------------------------------------
export const GravityWave: React.FC<{
  cx: number; // the Sun's centre x
  cy: number;
  rMax: number; // distance to the Earth
  p: number; // 0..1
  op?: number;
}> = ({ cx, cy, rMax, p, op = 1 }) => {
  const t = clamp01(p);
  const r = rMax * t;
  if (op <= 0.01 || t <= 0.001) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - r,
        top: cy - r,
        width: r * 2,
        height: r * 2,
        borderRadius: '50%',
        border: `3px dashed ${GRAV}`,
        opacity: op * (0.4 + 0.6 * t),
        boxShadow: `0 0 ${Math.round(30 * t)}px ${GRAV}66`,
      }}
    />
  );
};

// -----------------------------------------------------------------------------
// THE "8 MIN 19 S" STAMP — the hero label that lands on the reveal.
// -----------------------------------------------------------------------------
export const LagStamp: React.FC<{
  at?: number;
  until?: number;
  x?: number;
  y?: number;
  color?: string;
}> = ({ at = 0, until, x = 540, y = 1040, color = SUN }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 9);
  const out = until === undefined ? 1 : 1 - prog(f, until - 10, until);
  const o = p * out;
  if (o <= 0.01) return null;
  const scale = 1.6 - 0.6 * EASE_OUT(p);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(-6deg) scale(${scale})`,
        opacity: o,
        textAlign: 'center',
        fontFamily: FONT_DISPLAY,
        fontWeight: 700,
        color,
        border: `7px solid ${color}`,
        borderRadius: 20,
        padding: '14px 40px 18px',
        background: 'rgba(10,10,14,0.78)',
        boxShadow: '0 10px 60px rgba(0,0,0,0.55)',
        whiteSpace: 'nowrap',
      }}
    >
      <div style={{ fontSize: 92, letterSpacing: 4, lineHeight: 1 }}>{SUNLIGHT.lagDisplay}</div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 26, fontWeight: 600, letterSpacing: 5, marginTop: 8, color: 'rgba(255,255,255,0.8)' }}>
        BEFORE YOU'D KNOW
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// THE EQUALITY CHIPS — "LIGHT 499 s = GRAVITY 499 s", both from the SAME LAG_S.
// Reuses the EqualityPanel shape from lib/orbit.tsx but is self-contained so the
// two values are printed from one constant.
// -----------------------------------------------------------------------------
export const EqualityChips: React.FC<{
  x?: number;
  y?: number;
  w?: number;
  op?: number;
  eq?: number; // 0..1 the "=" punching in
}> = ({ x = 540, y = 1240, w = 760, op = 1, eq = 1 }) => {
  if (op <= 0.01) return null;
  const s = String(Math.round(LAG_S)); // "499"
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: 'translate(-50%, -50%)', opacity: op }}>
      <div style={{ display: 'flex', alignItems: 'stretch', gap: 10 }}>
        {[{ label: 'LIGHT', v: s, c: LIGHT }, { label: 'GRAVITY', v: s, c: GRAV }].map((side, i) => (
          <React.Fragment key={i}>
            {i === 1 ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  fontFamily: FONT_DISPLAY,
                  fontWeight: 700,
                  fontSize: 64 + 26 * (1 - eq),
                  color: '#f5d76e',
                  opacity: eq,
                  textShadow: `0 0 26px #f5d76e88`,
                }}
              >
                =
              </div>
            ) : null}
            <div
              style={{
                flex: 1,
                background: 'rgba(12,14,20,0.92)',
                border: `2px solid ${side.c}55`,
                borderRadius: 18,
                padding: '14px 20px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 22, letterSpacing: 3, textTransform: 'uppercase', color: '#ffffffaa' }}>
                {side.label}
              </div>
              <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 46, color: side.c, marginTop: 4 }}>
                {s} <span style={{ fontSize: 24, color: 'rgba(255,255,255,0.6)' }}>s</span>
              </div>
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
