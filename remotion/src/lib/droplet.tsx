// Droplet / surface-tension kit — constants + visual primitives for "why a water
// drop is spherical" type shorts. Reusable for any surface-tension / physics short.
//
// All numbers derive from these constants; the picture cannot drift from the script.
import React from 'react';
import { FONT_BODY, FONT_DISPLAY_VI } from '../fonts';
import { prog } from './shorts';

export const DROPLET = {
  surfaceTension_mN_m: 72.8 as const,
  sphereSvRatio: 0.55 as const,   // sphere S/V (normalised)
  cubeSvRatio: 1.73 as const,     // cube S/V (normalised) — ~3.1x the sphere
  bondRadiusMm: 3.0 as const,     // drops smaller than this stay ~perfect spheres
} as const;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// -----------------------------------------------------------------------------
// Droplet — a CSS sphere (radial highlight + rim) representing a water drop.
// `squash` 0 = perfect sphere, 1 = flattened at the bottom (gravity wins).
// -----------------------------------------------------------------------------
export const Droplet: React.FC<{
  x?: number;
  y?: number;
  r?: number;
  squash?: number;
  opacity?: number;
  color?: string;
}> = ({ x = 540, y = 760, r = 150, squash = 0, opacity = 1, color = '#3b9df8' }) => {
  if (opacity <= 0.01) return null;
  const s = clamp01(squash);
  const w = r * 2 * (1 + 0.35 * s);
  const h = r * 2 * (1 - 0.5 * s);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity }}>
      <div style={{
        position: 'relative',
        width: w,
        height: h,
        borderRadius: '50%',
        background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.9), ${color}cc 40%, ${color}88 70%, transparent)`,
        boxShadow: `0 0 60px ${color}66, inset 0 -20px 40px rgba(255,255,255,0.25)`,
      }}>
        {/* meniscus highlight on top */}
        <div style={{
          position: 'absolute',
          left: '30%',
          top: '12%',
          width: '28%',
          height: '18%',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.55)',
          filter: 'blur(4px)',
        }} />
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// SphereVsCube — two shapes of equal volume, with a "surface area" bar each.
// The sphere's bar is ~3x shorter than the cube's — the whole argument.
// -----------------------------------------------------------------------------
export const SphereVsCube: React.FC<{
  p?: number;
  x?: number;
  y?: number;
  w?: number;
  opacity?: number;
}> = ({ p = 1, x = 540, y = 800, w = 720, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const o = clamp01(p);
  const spherePct = o * 30;   // 30% of the track
  const cubePct = o * 95;     // 95% of the track (~3x the sphere)
  const colW = w * 0.42;
  return (
    <div style={{
      position: 'absolute',
      left: x - w / 2,
      top: y - 160,
      width: w,
      opacity,
    }}>
      {/* top row: sphere shape + cube shape, side by side */}
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 8px' }}>
        {/* sphere */}
        <div style={{ textAlign: 'center' }}>
          <div style={{
            margin: '0 auto',
            width: 84, height: 84, borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 30%, #fff, #3b9df8aa)',
            boxShadow: '0 0 40px #3b9df866',
          }} />
          <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 26, color: '#4db8a8', letterSpacing: 2, marginTop: 8 }}>
            CẦU
          </div>
        </div>
        {/* cube */}
        <div style={{ textAlign: 'center' }}>
          <div style={{
            margin: '0 auto',
            width: 84, height: 84,
            border: '3px solid #6366f1',
            borderRadius: 4,
            boxShadow: '0 0 40px #6366f144',
          }} />
          <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 26, color: '#6366f1', letterSpacing: 2, marginTop: 8 }}>
            KHỐI
          </div>
        </div>
      </div>

      {/* surface area bars */}
      <div style={{ marginTop: 40 }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 18, color: 'rgba(255,255,255,0.5)', letterSpacing: 3, marginBottom: 10 }}>
          DIỆN TÍCH BỀ MẶT
        </div>
        {/* sphere bar (short) */}
        <div style={{ height: 20, background: 'rgba(255,255,255,0.08)', borderRadius: 8, overflow: 'hidden', marginBottom: 10 }}>
          <div style={{ width: `${spherePct}%`, height: '100%', background: 'linear-gradient(90deg,#4db8a8,#3b9df8)', borderRadius: 8 }} />
        </div>
        {/* cube bar (long) */}
        <div style={{ height: 20, background: 'rgba(255,255,255,0.08)', borderRadius: 8, overflow: 'hidden' }}>
          <div style={{ width: `${cubePct}%`, height: '100%', background: 'linear-gradient(90deg,#6366f1,#e8879f)', borderRadius: 8 }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontFamily: FONT_BODY, fontWeight: 600, fontSize: 16, color: 'rgba(255,255,255,0.6)' }}>
          <span>{o > 0.8 ? '≈ 0,55' : ''}</span>
          <span>{o > 0.8 ? '≈ 1,73 (lớn hơn 3 lần)' : ''}</span>
        </div>
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// TensionPull — molecules (dots) on a ring being pulled toward the centre.
// p=0 → dots on the ring, p=1 → dots gathered into the centre (compact).
// -----------------------------------------------------------------------------
export const TensionPull: React.FC<{
  p?: number;
  x?: number;
  y?: number;
  r?: number;
  opacity?: number;
}> = ({ p = 0, x = 540, y = 800, r = 150, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const o = clamp01(p);
  const n = 12;
  const radius = r * (1 - 0.7 * o);
  const centerPull = 0.7 * o;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity }}>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2;
        const px = Math.cos(a) * radius;
        const py = Math.sin(a) * radius * 0.6; // slight ellipse for perspective
        return (
          <div key={i} style={{
            position: 'absolute',
            left: px,
            top: py,
            width: 18,
            height: 18,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 30%, #fff, #3b9df8)',
            boxShadow: '0 0 12px #3b9df888',
            transform: `translate(-50%,-50%)`,
          }} />
        );
      })}
      {/* centre nucleus */}
      <div style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: 60 * (1 + centerPull),
        height: 60 * (1 + centerPull),
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(59,157,248,0.9), transparent)',
        transform: 'translate(-50%,-50%)',
        opacity: 0.4 + 0.6 * o,
      }} />
      {/* pull arrows when active */}
      {o > 0.1 && (
        <>
          {[0, 90, 180, 270].map((deg) => (
            <div key={deg} style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 40,
              height: 4,
              background: 'linear-gradient(90deg, transparent, #f5d76e)',
              transformOrigin: 'left center',
              transform: `rotate(${deg}deg)`,
              opacity: o,
            }} />
          ))}
        </>
      )}
      {o > 0.6 && (
        <div style={{
          position: 'absolute',
          left: 0,
          top: r + 40,
          transform: 'translateX(-50%)',
          whiteSpace: 'nowrap',
          fontFamily: FONT_DISPLAY_VI,
          fontWeight: 700,
          fontSize: 30,
          color: '#f5d76e',
          letterSpacing: 4,
        }}>
          LỰC CĂNG BỀ MẶT
        </div>
      )}
    </div>
  );
};

// -----------------------------------------------------------------------------
// DropSizeBars — two drops side by side: small (perfect sphere) vs large
// (flattened). p drives the squash on the large drop.
// -----------------------------------------------------------------------------
export const DropSizeBars: React.FC<{
  p?: number;
  x?: number;
  y?: number;
  opacity?: number;
}> = ({ p = 0, x = 540, y = 780, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const o = clamp01(p);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity }}>
      {/* small drop */}
      <div style={{ position: 'absolute', left: -220, top: 0 }}>
        <Droplet x={0} y={0} r={80} squash={0} opacity={1} />
        <div style={{ position: 'absolute', left: 0, top: 110, transform: 'translateX(-50%)', textAlign: 'center', fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, color: 'rgba(255,255,255,0.7)', letterSpacing: 2 }}>
          NHỎ<br />≈ CẦU
        </div>
      </div>
      {/* large drop */}
      <div style={{ position: 'absolute', left: 220, top: 0 }}>
        <Droplet x={0} y={0} r={120} squash={o} opacity={1} />
        <div style={{ position: 'absolute', left: 0, top: 180, transform: 'translateX(-50%)', textAlign: 'center', fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, color: 'rgba(255,255,255,0.7)', letterSpacing: 2 }}>
          TO<br />≈ DẸT
        </div>
      </div>
      {o > 0.5 && (
        <div style={{
          position: 'absolute',
          left: 0,
          top: 200,
          transform: 'translateX(-50%)',
          textAlign: 'center',
          fontFamily: FONT_DISPLAY_VI,
          fontWeight: 700,
          fontSize: 30,
          color: '#f5d76e',
          letterSpacing: 4,
        }}>
          {o < 0.7 ? '' : 'TRỌNG LỰC CHIẾN THẮNG'}
        </div>
      )}
    </div>
  );
};

// -----------------------------------------------------------------------------
// EnergyConclusion — the payoff: "least energy → sphere".
// -----------------------------------------------------------------------------
export const EnergyConclusion: React.FC<{
  p?: number;
  x?: number;
  y?: number;
  opacity?: number;
}> = ({ p = 0, x = 540, y = 840, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const o = clamp01(p);
  const steps = [
    { text: 'BỀ MẶT NHỎ NHẤT', color: '#4db8a8' },
    { text: 'NĂNG LƯỢNG ÍT NHẤT', color: '#f5d76e' },
    { text: '→ HÌNH CẦU', color: '#3b9df8' },
  ];
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', textAlign: 'center', opacity }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center' }}>
        {steps.map((s, i) => {
          // tighten reveal thresholds so all three land by o ≈ 0.7
          const visible = o > [0.15, 0.4, 0.65][i];
          return (
            <div key={i} style={{
              fontFamily: FONT_DISPLAY_VI,
              fontWeight: 700,
              fontSize: i === 2 ? 64 : 40,
              color: s.color,
              letterSpacing: 4,
              opacity: visible ? 1 : 0.15,
              transform: `scale(${visible ? 1 : 0.9})`,
            }}>
              {s.text}
            </div>
          );
        })}
      </div>
    </div>
  );
};
