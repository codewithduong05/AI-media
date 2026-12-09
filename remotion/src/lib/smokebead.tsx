// Smoke detector photoelectric kit — a dark chamber with an LED beam and a
// photodiode that only sees light when smoke scatters the beam onto it.
// Reusable for any "hidden mechanism" or light-scattering short.
import React from 'react';
import { Easing, useCurrentFrame } from 'remotion';
import { FONT_BODY, FONT_DISPLAY_VI } from '../fonts';
import { prog } from './shorts';

const easeOut = Easing.bezier(0.33, 1, 0.68, 1);

const seededRandom = (seed: number): number => {
  const x = Math.sin(seed * 9999) * 10000;
  return x - Math.floor(x);
};

// Pre-generated smoke particles (deterministic; no flicker).
const SMOKE_PARTICLES = Array.from({ length: 28 }).map((_, i) => ({
  id: i,
  x: 0.32 + seededRandom(i * 7 + 3) * 0.42,
  y: 0.30 + seededRandom(i * 13 + 11) * 0.38,
  r: 6 + seededRandom(i * 5 + 17) * 10,
  phase: seededRandom(i * 23 + 29) * Math.PI * 2,
  drift: 0.02 + seededRandom(i * 31 + 41) * 0.04,
}));

// Pre-generated scatter ray angles (from the main beam toward the sensor).
const SCATTER_RAYS = Array.from({ length: 14 }).map((_, i) => ({
  id: i,
  angle: 28 + (i / 13) * 60 + seededRandom(i * 41 + 53) * 5, // degrees from horizontal
  width: 2 + seededRandom(i * 47 + 67) * 3,
  opacity: 0.3 + seededRandom(i * 59 + 71) * 0.5,
}));

export const SMOKEBEAD = {
  beamColor: '#fff3b0',
  sensorColor: '#4db8a8',
  smokeColor: 'rgba(235,235,245,0.55)',
  alarmColor: '#f5d76e',
} as const;

// -----------------------------------------------------------------------------
// Chamber — a dark rounded detector body with an LED, beam, and photodiode.
// p0..pN drive different phases; all are 0..1, clamped.
// -----------------------------------------------------------------------------
export const SmokeChamber: React.FC<{
  pBeam?: number;
  pSmoke?: number;
  pScatter?: number;
  pSensor?: number;
  pAlarm?: number;
  x?: number;
  y?: number;
  w?: number;
  opacity?: number;
}> = ({
  pBeam = 1,
  pSmoke = 0,
  pScatter = 0,
  pSensor = 0,
  pAlarm = 0,
  x = 540,
  y = 820,
  w = 760,
  opacity = 1,
}) => {
  if (opacity <= 0.01) return null;
  const h = w * 0.62;
  const chamberX = x - w / 2;
  const chamberY = y - h / 2;

  // LED sits on the left wall; photodiode on the upper-right wall, off-axis.
  const ledX = chamberX + 60;
  const ledY = y + h * 0.18;
  const sensorX = chamberX + w - 100;
  const sensorY = y - h * 0.12;

  // Main beam goes from LED to right wall, slightly below the sensor.
  const beamEndX = chamberX + w - 60;
  const beamEndY = ledY + 12;

  // Scatter rays fan out from a point along the main beam toward the sensor.
  const scatterStartX = chamberX + w * 0.55;
  const scatterStartY = ledY + 8;

  const smokeP = prog(pSmoke, 0, 1);
  const scatterP = prog(pScatter, 0, 1);
  const sensorP = prog(pSensor, 0, 1);
  const alarmP = prog(pAlarm, 0, 1);

  return (
    <div
      style={{
        position: 'absolute',
        left: chamberX,
        top: chamberY,
        width: w,
        height: h,
        opacity,
      }}
    >
      {/* chamber body */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 36,
          background: 'radial-gradient(circle at 50% 45%, #1a2030 0%, #0c1018 80%)',
          border: '3px solid #2a3245',
          boxShadow: '0 24px 80px rgba(0,0,0,0.65), inset 0 0 60px rgba(0,0,0,0.55)',
        }}
      />

      {/* subtle grid lines inside the chamber */}
      <svg width={w} height={h} style={{ position: 'absolute', inset: 0, opacity: 0.08 }}>
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={`v${i}`} x1={(i + 1) * (w / 10)} y1={20} x2={(i + 1) * (w / 10)} y2={h - 20} stroke="#fff" strokeWidth={1} />
        ))}
        {Array.from({ length: 5 }).map((_, i) => (
          <line key={`h${i}`} x1={20} y1={(i + 1) * (h / 6)} x2={w - 20} y2={(i + 1) * (h / 6)} stroke="#fff" strokeWidth={1} />
        ))}
      </svg>

      {/* main beam */}
      {pBeam > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: ledX,
            top: ledY,
            width: Math.max(0, beamEndX - ledX),
            height: 5,
            background: `linear-gradient(90deg, ${SMOKEBEAD.beamColor}ee 0%, ${SMOKEBEAD.beamColor}44 80%, transparent)`,
            borderRadius: 3,
            boxShadow: `0 0 18px ${SMOKEBEAD.beamColor}88, 0 0 36px ${SMOKEBEAD.beamColor}44`,
            opacity: Math.min(1, pBeam) * (1 - 0.45 * smokeP),
            transform: `translateY(-50%) scaleX(${0.9 + 0.1 * easeOut(prog(pBeam, 0, 1))})`,
          }}
        />
      )}

      {/* LED */}
      <div
        style={{
          position: 'absolute',
          left: ledX - 18,
          top: ledY - 18,
          width: 36,
          height: 36,
          borderRadius: '50%',
          background: pBeam > 0.01 ? 'radial-gradient(circle, #fff, #ffe66d88 70%)' : '#2a3245',
          border: '2px solid #3a4255',
          boxShadow: pBeam > 0.01 ? '0 0 24px #ffe66daa, 0 0 48px #ffe66d55' : 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: ledX - 64,
          top: ledY + 28,
          fontFamily: FONT_BODY,
          fontWeight: 600,
          fontSize: 18,
          color: 'rgba(255,255,255,0.55)',
          letterSpacing: 2,
        }}
      >
        LED
      </div>

      {/* photodiode / sensor */}
      <div
        style={{
          position: 'absolute',
          left: sensorX - 22,
          top: sensorY - 22,
          width: 44,
          height: 44,
          borderRadius: 12,
          background: sensorP > 0.05 ? `radial-gradient(circle, #fff8, ${SMOKEBEAD.sensorColor}cc 55%, transparent)` : '#1e2533',
          border: `3px solid ${sensorP > 0.05 ? SMOKEBEAD.sensorColor : '#2a3245'}`,
          boxShadow: sensorP > 0.05 ? `0 0 28px ${SMOKEBEAD.sensorColor}bb, 0 0 56px ${SMOKEBEAD.sensorColor}55` : 'none',
          opacity: 1,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: sensorX - 70,
          top: sensorY - 54,
          fontFamily: FONT_BODY,
          fontWeight: 600,
          fontSize: 18,
          color: sensorP > 0.05 ? SMOKEBEAD.sensorColor : 'rgba(255,255,255,0.55)',
          letterSpacing: 2,
        }}
      >
        CẢM BIẾN
      </div>

      {/* smoke particles */}
      {SMOKE_PARTICLES.map((p) => {
        const pOpacity = smokeP * (0.35 + 0.65 * seededRandom(p.id * 97 + 13));
        const dx = Math.sin(p.phase) * 10 * p.drift * 30 * smokeP;
        const dy = Math.cos(p.phase) * 8 * p.drift * 30 * smokeP;
        return (
          <div
            key={p.id}
            style={{
              position: 'absolute',
              left: p.x * w + dx,
              top: p.y * h + dy,
              width: p.r,
              height: p.r,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(235,235,245,0.75), rgba(235,235,245,0.15) 70%, transparent)',
              filter: 'blur(2px)',
              opacity: pOpacity,
            }}
          />
        );
      })}

      {/* scatter rays from the beam to the sensor */}
      {SCATTER_RAYS.map((ray) => {
        const rad = (ray.angle * Math.PI) / 180;
        const len = 180 + ray.id * 4;
        const endX = scatterStartX + Math.cos(rad) * len;
        const endY = scatterStartY - Math.sin(rad) * len;
        const o = scatterP * ray.opacity * (1 - 0.35 * Math.abs(ray.angle - 48) / 40);
        if (o <= 0.01) return null;
        return (
          <div
            key={ray.id}
            style={{
              position: 'absolute',
              left: scatterStartX,
              top: scatterStartY,
              width: len,
              height: ray.width,
              background: `linear-gradient(90deg, ${SMOKEBEAD.beamColor}aa 0%, ${SMOKEBEAD.beamColor}22 80%, transparent)`,
              borderRadius: 2,
              transformOrigin: 'left center',
              transform: `rotate(${-ray.angle}deg) scaleX(${easeOut(prog(scatterP, 0, 1))})`,
              opacity: o,
              boxShadow: `0 0 10px ${SMOKEBEAD.beamColor}44`,
            }}
          />
        );
      })}

      {/* sensor glow ring when active */}
      {sensorP > 0.05 && (
        <div
          style={{
            position: 'absolute',
            left: sensorX - 34,
            top: sensorY - 34,
            width: 68,
            height: 68,
            borderRadius: '50%',
            border: `3px solid ${SMOKEBEAD.sensorColor}`,
            opacity: sensorP * 0.6,
            boxShadow: `0 0 40px ${SMOKEBEAD.sensorColor}88, inset 0 0 20px ${SMOKEBEAD.sensorColor}44`,
            transform: `scale(${0.9 + 0.15 * easeOut(sensorP)})`,
          }}
        />
      )}

      {/* alarm pulse */}
      {alarmP > 0.01 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: x - 180,
              top: y - 130,
              width: 360,
              height: 360,
              borderRadius: '50%',
              border: `4px solid ${SMOKEBEAD.alarmColor}`,
              opacity: alarmP * 0.25,
              transform: `scale(${0.92 + 0.08 * easeOut(alarmP)})`,
              boxShadow: `0 0 80px ${SMOKEBEAD.alarmColor}66`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: x - 120,
              top: y - 90,
              width: 240,
              height: 240,
              borderRadius: '50%',
              border: `3px solid ${SMOKEBEAD.alarmColor}`,
              opacity: alarmP * 0.4,
              transform: `scale(${0.95 + 0.05 * easeOut(alarmP)})`,
            }}
          />
        </>
      )}
    </div>
  );
};

// -----------------------------------------------------------------------------
// SignalMeter — a vertical bar showing photodiode output rising as scattered
// light increases.
// -----------------------------------------------------------------------------
export const SignalMeter: React.FC<{
  p?: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  opacity?: number;
}> = ({ p = 0, x = 540, y = 1250, w = 680, h = 260, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const o = prog(p, 0, 1);
  const fill = o;
  const barW = w * 0.22;
  const threshold = 0.72;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        opacity,
      }}
    >
      <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 32, color: '#fff', letterSpacing: 3, marginBottom: 14 }}>
        DÒNG ĐIỆN CẢM BIẾN
      </div>
      <div style={{ position: 'relative', width: w, height: h * 0.55, background: 'rgba(255,255,255,0.06)', borderRadius: 12 }}>
        {/* threshold line */}
        <div
          style={{
            position: 'absolute',
            left: threshold * w,
            top: 0,
            bottom: 0,
            width: 3,
            background: SMOKEBEAD.alarmColor,
            opacity: 0.7,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: `${fill * 100}%`,
            background: fill > threshold ? `linear-gradient(90deg, ${SMOKEBEAD.sensorColor}, ${SMOKEBEAD.alarmColor})` : `linear-gradient(90deg, #4db8a8, #3b9df8)`,
            borderRadius: 12,
            boxShadow: fill > threshold ? `0 0 24px ${SMOKEBEAD.alarmColor}88` : `0 0 18px ${SMOKEBEAD.sensorColor}66`,
          }}
        />
        {/* tick labels */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <div
            key={t}
            style={{
              position: 'absolute',
              left: t * w,
              bottom: -26,
              transform: 'translateX(-50%)',
              fontFamily: FONT_BODY,
              fontWeight: 500,
              fontSize: 16,
              color: 'rgba(255,255,255,0.45)',
            }}
          >
            {Math.round(t * 100)}%
          </div>
        ))}
      </div>
      {fill > threshold && (
        <div
          style={{
            marginTop: 36,
            fontFamily: FONT_DISPLAY_VI,
            fontWeight: 700,
            fontSize: 30,
            color: SMOKEBEAD.alarmColor,
            letterSpacing: 3,
            textAlign: 'center',
          }}
        >
          VƯỢT NGƯỠNG — BÁO ĐỘNG
        </div>
      )}
    </div>
  );
};

// -----------------------------------------------------------------------------
// LabelChip — a small status pill for a state (e.g. "CHƯA NHẬN TÍN HIỆU").
// -----------------------------------------------------------------------------
export const LabelChip: React.FC<{
  text: string;
  color?: string;
  x?: number;
  y?: number;
  at?: number;
  until?: number;
  opacity?: number;
}> = ({ text, color = SMOKEBEAD.sensorColor, x = 540, y = 1080, at = 0, until, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const p = easeOut(prog(frame, at, at + 10));
  const out = until === undefined ? 1 : 1 - prog(frame, until - 10, until);
  const o = p * out * opacity;
  if (o <= 0.01) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: 'translate(-50%, -50%)',
        opacity: o,
        background: 'rgba(12,14,20,0.88)',
        border: `2px solid ${color}55`,
        borderRadius: 14,
        padding: '14px 28px',
        fontFamily: FONT_DISPLAY_VI,
        fontWeight: 600,
        fontSize: 28,
        letterSpacing: 3,
        color,
        whiteSpace: 'nowrap',
        boxShadow: '0 12px 40px rgba(0,0,0,0.4)',
      }}
    >
      {text}
    </div>
  );
};

// -----------------------------------------------------------------------------
// ConclusionCard — final reveal card.
// -----------------------------------------------------------------------------
export const ConclusionCard: React.FC<{
  title: string;
  subtitle: string;
  p?: number;
  x?: number;
  y?: number;
  w?: number;
  opacity?: number;
}> = ({ title, subtitle, p = 0, x = 540, y = 940, w = 780, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const o = easeOut(prog(p, 0, 1));
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${0.94 + 0.06 * o})`,
        width: w,
        opacity,
        background: 'rgba(12,14,20,0.92)',
        border: `2px solid ${SMOKEBEAD.alarmColor}66`,
        borderRadius: 28,
        padding: '44px 48px',
        textAlign: 'center',
        boxShadow: `0 20px 80px rgba(0,0,0,0.55), 0 0 60px ${SMOKEBEAD.alarmColor}22`,
      }}
    >
      <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 48, color: SMOKEBEAD.alarmColor, letterSpacing: 2, lineHeight: 1.15 }}>
        {title}
      </div>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 500, fontSize: 30, color: 'rgba(255,255,255,0.85)', marginTop: 14, lineHeight: 1.35 }}>
        {subtitle}
      </div>
    </div>
  );
};
