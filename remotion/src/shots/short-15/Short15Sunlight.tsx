import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { BigTitle, Captions, Kicker, PauseCard, ProgressBar, ShortsBackdrop, prog } from '../../lib/shorts';
import { EARTH, Earth, EqualityChips, Gap, GravityWave, LagStamp, Photon, Sun } from '../../lib/sunlight';
import { FONT_BODY, FONT_DISPLAY } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG — 30s, physics niche.
// =============================================================================
export const compositionConfig = {
  id: 'Short15Sunlight',
  durationInSeconds: 30,
  fps: 30,
  width: 1080,
  height: 1920,
};

const INK = '#0f1216';
const GOLD = '#f5d76e';
const TEAL = '#4db8a8';
const INDIGO = '#6366f1';
const PINK = '#e8879f';
const EASE_INOUT = Easing.bezier(0.37, 0, 0.63, 1);
const F = (s: number) => Math.round(s * 30);
const END = F(30.0);

// ---- the canvas geometry -----------------------------------------------------
const SUN_C = { x: 250, y: 900, r: 130 };
const EARTH_C = { x: 830, y: 900, r: 60 };
const GAP_X0 = SUN_C.x + SUN_C.r + 40; // 420
const GAP_X1 = EARTH_C.x - EARTH_C.r - 40; // 730
const GAP_Y = 1040; // the ruler line

// ---- cue frames (global; retimed to real word times) -------------------------
const REWIND_IN = F(4.5); // 135 — the canvas resets to the dark start
const REWIND_OUT = F(5.4); // 162
const PHOTON_IN = F(5.6); // 168 — the photon leaves the Sun
const PHOTON_OUT = F(10.6); // 318 — it reaches the Earth
const QUIZ_FROM = F(11.0); // 330
const QUIZ_DUR = F(3.4); // 102
const STAMP_AT = F(14.8); // 444 — "Eight minutes"
const STAMP_OUT = F(22.6);
const GRAV_IN = F(19.0); // 570 — "and your orbit"
const GRAV_OUT = F(22.4);
const CHIPS_IN = F(19.4); // 582 — the equality locks in
const TWIST_IN = F(23.0); // 690 — "for those eight minutes"
const TWIST_OUT = F(27.0);
const LOOP = F(27.0); // 810 — restore begins
const HEAD_IN_A = F(27.4);
const HEAD_IN_B = F(28.6);

// =============================================================================
// MAIN — ONE persistent Sun->Earth canvas, mounted at frame 0 and never unmounted.
// Frame 0 IS the payoff (photon at the Earth, stamp + equality chips on); the setup
// rewinds it, the reveal re-travels it, the twist darkens it, and the loop restores it.
// =============================================================================
const Short15Sunlight: React.FC = () => {
  const f = useCurrentFrame();

  const punch =
    f < LOOP ? 1.05 - 0.05 * EASE_INOUT(prog(f, 0, F(28))) : 1.0 + 0.05 * EASE_INOUT(prog(f, LOOP, END));

  // ---- the photon's crossing: ON at f0 (at the Earth), rewound to the Sun in the
  // ---- setup, re-travelled in the reveal, held at the Earth through twist + loop.
  const light =
    f < PHOTON_IN ? (f < REWIND_OUT ? 1 - prog(f, REWIND_IN, REWIND_OUT) : 1) : prog(f, PHOTON_IN, PHOTON_OUT);

  // ---- the gravity wave: off until the reveal, then it completes the SAME crossing.
  const grav = f < GRAV_IN ? 0 : prog(f, GRAV_IN, GRAV_OUT);

  // ---- the two chips + the stamp: ON at f0, leave for the setup/quiz, back for the
  // ---- reveal, darkened for the twist, then RESTORED in the loop so the last frame
  // ---- == frame 0.
  const loopBack = prog(f, HEAD_IN_A, HEAD_IN_B); // the same restore the headline uses
  const stampOp =
    Math.min(1, 1 - prog(f, REWIND_IN, REWIND_OUT + 6) + prog(f, STAMP_AT, STAMP_AT + 8)) *
    (1 - prog(f, TWIST_IN, TWIST_IN + 6)) +
    loopBack * prog(f, TWIST_IN, TWIST_IN + 6);
  const chipsOp =
    Math.min(1, 1 - prog(f, REWIND_IN, REWIND_OUT + 6) + prog(f, CHIPS_IN, CHIPS_IN + 8)) *
    (1 - prog(f, TWIST_IN, TWIST_IN + 6)) +
    loopBack * prog(f, TWIST_IN, TWIST_IN + 6);

  // ---- the twist: the sky-stays-bright chip, over the darkened canvas.
  const twistOp = prog(f, TWIST_IN, TWIST_IN + 10) * (1 - prog(f, TWIST_OUT, TWIST_OUT + 6));
  // during the twist the Sun + photon fade to their off-state (the "darkness"):
  const dark = prog(f, TWIST_IN, TWIST_IN + 12) * (1 - prog(f, TWIST_OUT, TWIST_OUT + 6));

  // ---- the headline + label: ON at f0, off through the body, back for the loop.
  const headOp = Math.min(1, 1 - prog(f, REWIND_IN, REWIND_OUT + 6) + prog(f, HEAD_IN_A, HEAD_IN_B));

  const sunOp = headOp * (1 - dark); // the Sun is present at f0 and at the end, gone in the twist
  const earthOp = Math.min(1, 1 - prog(f, TWIST_IN, TWIST_IN + 6) + prog(f, HEAD_IN_A, HEAD_IN_B));

  return (
    <AbsoluteFill style={{ background: INK }}>
      <ShortsBackdrop base={INK} glow="#2a2410" />

      <AbsoluteFill style={{ transform: `scale(${punch})` }}>
        {/* ---- headline slot: label + EIGHT MINUTES PAST (f0 / end) ------------- */}
        <div style={{ opacity: headOp }}>
          <div
            style={{
              position: 'absolute',
              top: 250,
              left: 40,
              right: 40,
              textAlign: 'center',
              fontFamily: FONT_BODY,
              fontWeight: 600,
              fontSize: 28,
              letterSpacing: 9,
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.72)',
            }}
          >
            The sun you see
          </div>
          <BigTitle lines={[{ text: 'EIGHT MINUTES PAST' }]} subtitle="light and gravity both lag that far" y={300} size={96} warm />
        </div>

        {/* ---- THE CANVAS ------------------------------------------------------- */}
        <Sun x={SUN_C.x} y={SUN_C.y} r={SUN_C.r} op={sunOp} />
        <Earth x={EARTH_C.x} y={EARTH_C.y} r={EARTH_C.r} op={earthOp} />
        <Gap x0={GAP_X0} x1={GAP_X1} y={GAP_Y} op={Math.max(sunOp, earthOp) * (1 - dark)} />

        {/* the gravity wave (the twist: it crosses in the same 499 s) */}
        <GravityWave cx={SUN_C.x} cy={SUN_C.y} rMax={EARTH_C.x - SUN_C.x} p={grav} op={chipsOp} />

        {/* the photon: present ON at f0 (at the Earth), travels in the setup/reveal */}
        <Photon x0={GAP_X0} x1={GAP_X1} y={GAP_Y} p={light} op={sunOp * (1 - dark)} />

        {/* the hero stamp */}
        <LagStamp at={STAMP_AT} until={STAMP_OUT} x={540} y={760} color={GOLD} />
        {/* the equality chips: light == gravity, both 499 s */}
        <EqualityChips x={540} y={1240} w={720} op={chipsOp} eq={prog(f, CHIPS_IN, CHIPS_IN + 8)} />

        {/* the twist: the sky stays bright, the Earth keeps going */}
        <div style={{ position: 'absolute', left: 540, top: 900, transform: 'translate(-50%, -50%)', opacity: twistOp, width: 720 }}>
          <div style={{ background: 'rgba(12,14,20,0.94)', border: `2px solid ${PINK}66`, borderLeft: `10px solid ${PINK}`, borderRadius: 20, padding: '26px 30px', boxShadow: '0 16px 60px rgba(0,0,0,0.5)' }}>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 24, letterSpacing: 4, textTransform: 'uppercase', color: PINK }}>
              For 8 minutes
            </div>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 40, color: '#fff', marginTop: 8, lineHeight: 1.2 }}>
              The sky stays bright.<br />The Earth keeps orbiting.
            </div>
          </div>
        </div>

        {/* ---- beat labels (none at frame 0, none at the last frame) ----------- */}
        <Kicker text="The crossing" color={GOLD} y={560} at={PHOTON_IN} until={F(14)} />
        <Kicker text="Light = gravity" color={INDIGO} y={560} at={GRAV_IN} until={F(22.6)} />
      </AbsoluteFill>

      <Sequence from={QUIZ_FROM} durationInFrames={QUIZ_DUR}>
        <PauseCard title="PAUSE" subtitle="when would you find out?" durSec={3.4} accent={GOLD} y={800} />
      </Sequence>

      <Captions lines={VO} y={1450} accent={GOLD} />
      <ProgressBar color={INDIGO} />
    </AbsoluteFill>
  );
};

export default Short15Sunlight;
