import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { Captions, Kicker, PauseCard, ProgressBar, ShortsBackdrop, Stamp, prog } from '../../lib/shorts';
import { BRAIN, BrainCloud, Bulb, FrameCtx, PetabyteMeter, PowerGauge, StatRow } from '../../lib/brain';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG — 60s, 1080×1920, English.
// =============================================================================
export const compositionConfig = {
  id: 'Short20Brain',
  durationInSeconds: 60,
  fps: 30,
  width: 1080,
  height: 1920,
};

const INK = '#0f1216';
const GOLD = '#f5d76e';
const INDIGO = '#6366f1';
const TEAL = '#4db8a8';
const PINK = '#e8879f';
const EASE_INOUT = Easing.bezier(0.37, 0, 0.63, 1);
const EASE_OUT = Easing.bezier(0.33, 1, 0.68, 1);
const F = (s: number) => Math.round(s * 30);
const END = F(60.0);

const S = {
  hook: [0.0, 9.0],
  setup: [9.0, 21.0],
  quiz: [21.0, 25.2],
  r1: [25.2, 37.0],
  r2: [37.0, 44.4],
  twist: [44.4, 56.2],
  loop: [56.2, 60.0],
} as const;

const AX = { x: 540, y: 880, w: 560 };

const fadeInOut = (f: number, a: number, b: number, fin = 0.5, fout = 0.5) =>
  EASE_OUT(prog(f, F(a), F(a + fin))) * (1 - prog(f, F(b - fout), F(b)));

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

const Short20Brain: React.FC = () => {
  const f = useCurrentFrame();

  // ---- global punch: hook settles 1.06 -> 1, loop grows 1 -> 1.06 (frame 0 == last)
  const punch = f < F(S.loop[0])
    ? 1.06 - 0.06 * EASE_INOUT(prog(f, 0, F(4.0)))
    : 1.0 + 0.06 * EASE_INOUT(prog(f, F(S.loop[0]), END));

  // ---- hero: on at frame 0, off through the body, restored for the loop
  const heroOp = Math.min(1, 1 - prog(f, F(8.4), F(9.2)) + prog(f, F(56.3), F(57.4)));

  // ---- brain cloud state
  const brainDim =
    f < F(S.r2[0]) ? 1 : f < F(S.r2[1]) ? 0.38 : 1;
  const brainActivity = f < F(S.setup[0]) ? 0.35 : 0.85;
  const brainHot = prog(f, F(44.8), F(45.8)) * (1 - prog(f, F(55.6), F(56.2)));

  // ---- setup counters
  const setupOp = fadeInOut(f, S.setup[0] + 0.2, S.setup[1], 0.5, 0.5);
  const neuronP = EASE_OUT(prog(f, F(13.7), F(15.3)));
  const synapseP = EASE_OUT(prog(f, F(17.0), F(18.4)));
  const bitsOp = prog(f, F(18.8), F(19.4)) * (1 - prog(f, F(20.6), F(21.0)));

  // ---- reveal 1: video hours
  const r1Op = fadeInOut(f, S.r1[0] + 0.2, S.r1[1], 0.5, 0.5);
  const hourP = EASE_OUT(prog(f, F(26.0), F(28.8)));
  const yearsOp = fadeInOut(f, 29.4, 32.5, 0.35, 0.35);
  const roomOp = fadeInOut(f, 32.7, 36.6, 0.35, 0.4);

  // ---- reveal 2: power
  const r2Op = fadeInOut(f, S.r2[0] + 0.2, S.r2[1], 0.5, 0.5);
  const wattP = EASE_INOUT(prog(f, F(37.4), F(40.4)));
  const bulbP = prog(f, F(40.8), F(41.4)) * (1 - prog(f, F(44.0), F(44.4)));

  // ---- twist
  const twistOp = prog(f, F(44.8), F(45.6)) * (1 - prog(f, F(55.6), F(56.1)));
  const notFile = fadeInOut(f, 45.0, 48.5, 0.4, 0.4);
  const rebuilt = fadeInOut(f, 48.8, 52.9, 0.4, 0.4);
  const neverSame = fadeInOut(f, 53.1, 55.9, 0.4, 0.4);

  return (
    <FrameCtx.Provider value={f}>
      <AbsoluteFill style={{ background: INK }}>
        <ShortsBackdrop base={INK} glow="#171a34" />

        <AbsoluteFill style={{ transform: `scale(${punch})` }}>
          {/* ---- HOOK / LOOP: the payoff, fully composed at frame 0 ------------ */}
          <div style={{ opacity: heroOp }}>
            <Kicker text="Your brain" color={GOLD} y={210} at={-6} />
            <div
              style={{
                position: 'absolute',
                top: 246,
                left: 40,
                right: 40,
                textAlign: 'center',
                fontFamily: FONT_DISPLAY,
                fontWeight: 700,
                fontSize: 172,
                lineHeight: 1,
                color: GOLD,
                letterSpacing: -4,
                textShadow: '0 6px 40px rgba(0,0,0,0.55)',
              }}
            >
              2.5
            </div>
            <div
              style={{
                position: 'absolute',
                top: 416,
                left: 30,
                right: 30,
                textAlign: 'center',
                fontFamily: FONT_DISPLAY,
                fontWeight: 700,
                fontSize: 84,
                lineHeight: 1,
                letterSpacing: 2,
                color: '#ffffff',
              }}
            >
              PETABYTES
            </div>
            <div
              style={{
                position: 'absolute',
                top: 522,
                left: 40,
                right: 40,
                textAlign: 'center',
                fontFamily: FONT_BODY,
                fontWeight: 500,
                fontSize: 30,
                letterSpacing: 4,
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.6)',
              }}
            >
              ≈ {fmt(BRAIN.gigabytes)} gigabytes
            </div>
            <PetabyteMeter x={175} y={1150} w={730} p={1} />
          </div>

          {/* ---- THE PERSISTENT CANVAS — one brain, never unmounted ----------- */}
          <BrainCloud {...{ x: AX.x, y: AX.y, w: AX.w }} activity={brainActivity} hot={brainHot} dim={brainDim} />

          {/* ---- SETUP: 86 billion neurons, 100 trillion synapses ------------- */}
          <div style={{ opacity: setupOp }}>
            <Kicker text="The hardware" color={INDIGO} y={210} at={F(9.3)} until={F(21)} />
            <div
              style={{
                position: 'absolute',
                top: 578,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                opacity: bitsOp,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_BODY,
                  fontWeight: 600,
                  fontSize: 22,
                  letterSpacing: 4,
                  textTransform: 'uppercase',
                  color: TEAL,
                  border: `2px solid ${TEAL}55`,
                  borderRadius: 999,
                  padding: '10px 26px',
                  background: 'rgba(0,0,0,0.4)',
                }}
              >
                ≈ {BRAIN.bitsPerSynapse} bits per synapse
              </div>
            </div>
            <StatRow value={fmt(BRAIN.neurons * neuronP)} label="Neurons" y={1120} p={neuronP} color={GOLD} size={68} />
            <StatRow value={fmt(BRAIN.synapses * synapseP)} label="Synapses" y={1235} p={synapseP} color={TEAL} size={68} />
          </div>

          {/* ---- REVEAL 1: 3 million hours, 300+ years ------------------------ */}
          <div style={{ opacity: r1Op }}>
            <Kicker text="The storage" color={GOLD} y={210} at={F(25.6)} until={F(36.8)} />
            <div
              style={{
                position: 'absolute',
                top: 1128,
                left: 40,
                right: 40,
                textAlign: 'center',
                fontFamily: FONT_MONO,
                fontWeight: 700,
                fontSize: 84,
                lineHeight: 1,
                color: GOLD,
                letterSpacing: -2,
              }}
            >
              {fmt(BRAIN.tvHours * hourP)}
            </div>
            <div
              style={{
                position: 'absolute',
                top: 1220,
                left: 40,
                right: 40,
                textAlign: 'center',
                fontFamily: FONT_BODY,
                fontWeight: 600,
                fontSize: 24,
                letterSpacing: 6,
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.62)',
              }}
            >
              hours of television
            </div>
            <div style={{ position: 'absolute', top: 1205, left: 0, right: 0, height: 120, opacity: yearsOp }}>
              <Stamp text={`${BRAIN.yearsNonstop}+ YEARS`} at={F(29.4)} until={F(32.4)} color={INDIGO} y={1295} size={62} rotate={-3} />
            </div>
            <div style={{ position: 'absolute', top: 1205, left: 0, right: 0, height: 120, opacity: roomOp }}>
              <Stamp text="STILL ROOM LEFT" at={F(32.7)} until={F(36.5)} color={TEAL} y={1295} size={52} rotate={-2} />
            </div>
          </div>

          {/* ---- REVEAL 2: 20 watts ------------------------------------------- */}
          <div style={{ opacity: r2Op }}>
            <Kicker text="The power" color={TEAL} y={210} at={F(37.2)} until={F(44.2)} />
            <PowerGauge
              x={540}
              y={1000}
              r={168}
              p={(wattP * BRAIN.watts) / BRAIN.bulbWatts}
              watts={BRAIN.watts}
            />
            <BulbRow p={bulbP} />
          </div>

          {/* ---- TWIST: it is not a hard drive -------------------------------- */}
          <div style={{ opacity: twistOp }}>
            <Kicker text="The catch" color={PINK} y={210} at={F(44.8)} until={F(55.8)} />
            <div style={{ opacity: notFile }}>
              <Stamp text="NOT A FILE" at={F(45.0)} until={F(48.4)} color={PINK} y={1180} size={72} rotate={-5} />
            </div>
            <div
              style={{
                position: 'absolute',
                top: 1142,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                opacity: rebuilt,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_BODY,
                  fontWeight: 600,
                  fontSize: 30,
                  letterSpacing: 4,
                  textTransform: 'uppercase',
                  color: TEAL,
                  border: `2px solid ${TEAL}66`,
                  borderRadius: 18,
                  padding: '18px 30px',
                  background: 'rgba(0,0,0,0.5)',
                }}
              >
                Rebuilt on every recall
              </div>
            </div>
            <div style={{ opacity: neverSame }}>
              <Stamp text="NEVER THE SAME TWICE" at={F(53.1)} until={F(55.9)} color={GOLD} y={1300} size={46} rotate={-2} />
            </div>
          </div>
        </AbsoluteFill>

        <Sequence from={F(21.0)} durationInFrames={F(4.2)}>
          <PauseCard title="PAUSE" subtitle="how long would you watch?" durSec={4.2} accent={GOLD} y={900} />
        </Sequence>

        <Captions lines={VO} y={1420} accent={GOLD} size={56} />
        <ProgressBar color={INDIGO} />
      </AbsoluteFill>
    </FrameCtx.Provider>
  );
};

// =============================================================================
// BULB ROW — 20 W brain vs 100 W bulb. Same visual, 5x the power.
// =============================================================================
const BulbRow: React.FC<{ p: number }> = ({ p }) => {
  if (p <= 0.01) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: 1146,
        left: 90,
        right: 90,
        display: 'flex',
        justifyContent: 'space-between',
        opacity: p,
      }}
    >
      {[
        { label: 'Your brain', watts: BRAIN.watts, color: GOLD, on: 1 },
        { label: 'Dim bulb', watts: BRAIN.bulbWatts, color: '#8b8b9b', on: 0.15 },
      ].map((b) => (
        <div
          key={b.label}
          style={{
            width: 380,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            background: 'rgba(12,14,20,0.72)',
            border: `2px solid ${b.color}44`,
            borderLeft: `8px solid ${b.color}`,
            borderRadius: 18,
            padding: '16px 20px',
          }}
        >
          <div style={{ position: 'relative', width: 58, height: 64 }}>
            <Bulb x={0} y={0} size={52} on={b.on} color={b.color} />
          </div>
          <div>
            <div
              style={{
                fontFamily: FONT_BODY,
                fontWeight: 600,
                fontSize: 20,
                letterSpacing: 3,
                textTransform: 'uppercase',
                color: b.color,
              }}
            >
              {b.label}
            </div>
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 40, color: '#fff', lineHeight: 1.2 }}>
              {b.watts} W
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Short20Brain;
