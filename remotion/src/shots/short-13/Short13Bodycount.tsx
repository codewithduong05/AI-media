import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { BigTitle, Captions, Kicker, PauseCard, ProgressBar, ShortsBackdrop, prog } from '../../lib/shorts';
import { Ticker } from '../../lib/chart';
import { Chip, DEAD_TO_ALIVE, DotField, GONE, HUMANITY, RatioStamp, bump } from '../../lib/tally';
import { FONT_BODY } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'Short13Bodycount',
  durationInSeconds: 30,
  fps: 30,
  width: 1080,
  height: 1920,
};

const GOLD = '#f5d76e';
const INDIGO = '#6366F1';
const EASE_INOUT = Easing.bezier(0.37, 0, 0.63, 1);
const F = (s: number) => Math.round(s * 30);
const END = F(30.0);

// =============================================================================
// THE FIELD — one canvas for the whole video: 100 dots, 7 lit = the ~7% alive today.
// =============================================================================
const GRID = { x: 240, y: 555, cell: 60, size: 42 };
const ALIVE_N = 7;
const GONE_N = 100 - ALIVE_N;

// =============================================================================
// CUES — every one is a global frame; the estimates in beats.json get retimed to the
// real word times when the voice is generated. Only the PauseCard is nested.
// =============================================================================
const REWIND_IN = F(4.6); // 138 — title/chips leave, the field goes neutral
const REWIND_OUT = F(6.2); // 186
const LEGEND_BACK = F(6.2); // 186 — the legend returns under the setup
const LIGHT_IN = F(6.4); // 192 — the 7 indigo dots light on the word "alive"
const LIGHT_OUT = F(7.9); // 237
const CHIP7_IN = F(8.6); // 258 — lands ON the word "percent" (~8.6-9.1), not after it
const PAUSE_FROM = F(11.85); // 356
const PAUSE_DUR = F(3.2); // 96 — card is gone by 15.07, before the stamp lands
const TITLE_OUT_A = F(14.9); // 447
const TITLE_OUT_B = F(15.3); // 459
const STAMP_AT = F(15.35); // 461 — "Thirteen" — the 93 dots sweep pink AND the stamp lands
const GONE_OUT = F(16.5); // 495
const COUNT_IN = F(16.85); // 505 — "109 billion are already gone"
const COUNT_LAND = F(19.0); // 570
const COUNT_OUT_A = F(23.1); // 693
const COUNT_OUT_B = F(23.6); // 708
const PULSE_A = F(21.6); // 648 — "thirteen have died" — the 7 lit dots swell
const PULSE_B = F(23.0); // 690
const STAMP_UNTIL = F(23.3); // 699 — clears for the wave
const WAVE_IN = F(23.6); // 708 — "Every one of them was in that 7 percent too"
const WAVE_OUT = F(27.0); // 810
const LOOP = F(27.5); // 825 — restore begins on the last line
const TITLE_IN_A = F(27.6); // 828
const TITLE_IN_B = F(28.7); // 861

// =============================================================================
// MAIN — ONE persistent field, mounted at frame 0 and never unmounted. Frame 0 IS the
// payoff (field at final state, headline and both chips on); the setup rewinds it, the
// reveal re-draws it, the twist waves across it — which is what lets the loop close.
// =============================================================================
const Short13Bodycount: React.FC = () => {
  const f = useCurrentFrame();

  const punch =
    f < LOOP ? 1.05 - 0.05 * EASE_INOUT(prog(f, 0, F(26))) : 1.0 + 0.05 * EASE_INOUT(prog(f, LOOP, END));

  // ---- the field's three progresses -------------------------------------------------
  const rewound = EASE_INOUT(prog(f, REWIND_IN, REWIND_OUT)); // 0 -> 1 (neutralised)
  const light = Math.max(1 - rewound, prog(f, LIGHT_IN, LIGHT_OUT));
  const gone = Math.max(1 - rewound, prog(f, STAMP_AT, GONE_OUT));
  const wave = prog(f, WAVE_IN, WAVE_OUT); // band() leaves every dot settled at p = 1
  const pulse = bump(f, PULSE_A, PULSE_B);

  // ---- what sits in the headline slot ----------------------------------------------
  // headline at f0 and at the end (they must match), stamp and counter in between.
  const titleOp = Math.min(
    1,
    1 - prog(f, TITLE_OUT_A, TITLE_OUT_B) + prog(f, TITLE_IN_A, TITLE_IN_B),
  );
  const countOp = prog(f, COUNT_IN, COUNT_IN + 10) * (1 - prog(f, COUNT_OUT_A, COUNT_OUT_B));

  // ---- the two chips: ON at frame 0, off through the rewind, back for the rest -------
  const legendOp = Math.max(1 - prog(f, REWIND_IN, REWIND_IN + 24), prog(f, LEGEND_BACK, LEGEND_BACK + 24));
  const chip7Op = Math.max(1 - prog(f, REWIND_IN, REWIND_IN + 24), prog(f, CHIP7_IN, CHIP7_IN + 30));

  return (
    <AbsoluteFill style={{ background: '#0f1216' }}>
      <ShortsBackdrop base="#0f1216" glow="#241d33" />

      <AbsoluteFill style={{ transform: `scale(${punch})` }}>
        {/* ---- headline slot: label + 117 BILLION (f0 / end), counter (reveal) ---- */}
        <div style={{ opacity: titleOp }}>
          <div
            style={{
              position: 'absolute',
              top: 248,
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
            Humanity's body count
          </div>
          <BigTitle
            lines={[{ text: '117 BILLION' }]}
            subtitle="humans have ever been born"
            y={302}
            size={132}
            warm
          />
        </div>

        <div style={{ opacity: countOp }}>
          <Ticker
            value={HUMANITY.dead}
            p={1}
            label="humans already gone"
            color={GONE}
            x={540}
            y={395}
            size={84}
            format={(v) => Math.round(v).toLocaleString('en-US')}
          />
        </div>

        {/* ---- beat labels (none at frame 0, none at the last frame) ---------------- */}
        <Kicker text="Everyone who ever existed" color={GOLD} y={170} at={REWIND_IN} until={F(11.5)} />
        <Kicker text="The dead outnumber us" color={GONE} y={170} at={F(15.4)} until={F(23.2)} />
        <Kicker text="Everyone was alive once" color={INDIGO} y={170} at={WAVE_IN} until={F(27.4)} />

        {/* ---- THE FIELD ------------------------------------------------------------- */}
        <DotField x={GRID.x} y={GRID.y} cell={GRID.cell} size={GRID.size} light={light} gone={gone} wave={wave} pulse={pulse} />

        <RatioStamp
          ratio={`${Math.round(DEAD_TO_ALIVE)} : 1`}
          sub="DEAD : ALIVE"
          at={STAMP_AT}
          until={STAMP_UNTIL}
          x={540}
          y={1040}
          color={GOLD}
        />

        {/* ---- the two chips that live at frame 0 and at the last frame -------------- */}
        <Chip
          label="Alive right now"
          value="8.2 billion · 7%"
          color={INDIGO}
          x={130}
          y={1185}
          w={380}
          at={-12}
          opacity={chip7Op}
        />
        <Chip
          label="Scale"
          value="1 dot = 1.17 billion"
          color="#8b96a5"
          x={530}
          y={1185}
          w={380}
          at={-12}
          opacity={legendOp}
        />
      </AbsoluteFill>

      <Sequence from={PAUSE_FROM} durationInFrames={PAUSE_DUR}>
        <PauseCard
          title="PAUSE"
          subtitle="how much do the dead outnumber us?"
          durSec={3.2}
          accent={GOLD}
          y={800}
        />
      </Sequence>

      <Captions lines={VO} y={1390} accent={GOLD} />
      <ProgressBar color={INDIGO} />
    </AbsoluteFill>
  );
};

export default Short13Bodycount;
