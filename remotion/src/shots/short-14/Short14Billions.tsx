import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { BigTitle, Captions, Kicker, PauseCard, ProgressBar, ShortsBackdrop, prog } from '../../lib/shorts';
import { AliveDots, EARTH_ROTATIONS, TimeAxis, UNIT_DAY, UNIT_YEAR } from '../../lib/timescale';
import { FONT_BODY, FONT_DISPLAY } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG — the first 60s short in the repo.
// =============================================================================
export const compositionConfig = {
  id: 'Short14Billions',
  durationInSeconds: 60,
  fps: 30,
  width: 1080,
  height: 1920,
};

const INK = '#0f1216';
const INDIGO = '#6366f1';
const TEAL = '#4db8a8';
const GOLD = '#f5d76e';
const SLEEP_C = '#f5d76e';
const EASE_INOUT = Easing.bezier(0.37, 0, 0.63, 1);
const F = (s: number) => Math.round(s * 30);
const END = F(60.0);

// =============================================================================
// THE AXIS — one persistent time ruler for the whole video. Frame 0 IS the payoff
// (counter at full, day/year bars filled, last-second chip on); the setup runs the
// counter back to 0, the reveal re-fills it, the twist lands the chip — which lets
// the loop close.
// =============================================================================
const AX = { x: 170, y: 560, h: 560 }; // the ruler; counter lives at its top
const BARX = 340; // where the unit bars start (right of the ruler)
const BARW = 540; // full-width so the computed fractions are actually readable

// ---- cue frames (global; the beats.json estimates get retimed to real word times) --
const POUR_IN = F(4.8); // 144 — the counter starts its pour
const POUR_OUT = F(7.3); // 219 — down to 0
const DAY_IN = F(17.6); // 528 — "86,400"
const DAY_OUT = F(19.0);
const YEAR_IN = F(19.6); // 588 — "31.6 million"
const YEAR_OUT = F(23.0);
const SLEEP_IN = F(28.2); // 846 — "a third of it asleep"
const SLEEP_OUT = F(31.6);
const DAYS_IN = F(33.2); // 996 — "11,606 days"
const DAYS_OUT = F(35.6);
const LAST_IN = F(40.4); // 1212 — "By the last one"
const LAST_OUT = F(52.0);
const LOOP = F(52.0); // 1560 — restore begins on the payoff line

// =============================================================================
// MAIN — the counter, the two unit bars, the sleep bar and the last-second chip
// all live on ONE canvas, mounted at frame 0 and never unmounted.
// =============================================================================
const Short14Billions: React.FC = () => {
  const f = useCurrentFrame();

  const punch =
    f < LOOP ? 1.05 - 0.05 * EASE_INOUT(prog(f, 0, F(58))) : 1.0 + 0.05 * EASE_INOUT(prog(f, LOOP, END));

  // ---- the counter's position: FULL at f0 (the payoff), poured to 0 in the setup,
  // ---- re-filled for the reveal, held full through the twist + loop.
  const pourP = prog(f, POUR_IN, POUR_OUT); // 0 -> 1 during the pour
  const counterP = f < POUR_IN ? 1 : f < POUR_OUT ? 1 - pourP : prog(f, DAY_IN, F(34));

  // ---- the two unit bars: FULL at f0, unfilled through the pour, then each
  // ---- re-fills on its own reveal cue. prog clamps to 1, so they HOLD full from
  // ---- the reveal to the loop.
  const dayP = f < POUR_IN ? 1 : f < POUR_OUT ? 1 - pourP : prog(f, DAY_IN, DAY_OUT);
  const yearP = f < POUR_IN ? 1 : f < POUR_OUT ? 1 - pourP : prog(f, YEAR_IN, YEAR_OUT);

  // ---- the sleep bar + days counter (reveal 2) -----------------------------------
  const sleepP = prog(f, SLEEP_IN, SLEEP_OUT);
  const revealOp = prog(f, SLEEP_IN, SLEEP_IN + 12); // the whole reveal-2 row, gone by the twist
  const daysOp = prog(f, DAYS_IN, DAYS_IN + 12) * (1 - prog(f, F(38), F(39.5)));

  // ---- the last-second chip (twist) ----------------------------------------------
  const lastP = prog(f, LAST_IN, LAST_IN + 14) * (1 - prog(f, LAST_OUT - 12, LAST_OUT));

  // ---- the headline + label: ON at f0 (the thumbnail), off through the body, back
  // ---- for the loop so the last frame == frame 0.
  const headOp = Math.min(
    1,
    1 - prog(f, F(4.5), F(5.4)) + prog(f, F(52.4), F(53.6)),
  );

  // ---- the seven alive dots (quiet twist reminder) --------------------------------
  const aliveP = prog(f, F(41), F(44)) * (1 - prog(f, F(50), F(51.5)));

  const barRowOp = Math.min(1, 1 - prog(f, F(4.5), F(5.4)) + prog(f, F(5.4), F(6.2)));

  return (
    <AbsoluteFill style={{ background: INK }}>
      <ShortsBackdrop base={INK} glow="#1a1830" />

      <AbsoluteFill style={{ transform: `scale(${punch})` }}>
        {/* ---- headline slot: label + 31.7 YEARS (f0 / end) ---------------------- */}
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
            One billion seconds
          </div>
          <BigTitle lines={[{ text: '31.7 YEARS' }]} subtitle="that is a whole human life" y={300} size={128} warm />
        </div>

        {/* ---- THE AXIS ---------------------------------------------------------- */}
        <TimeAxis x={AX.x} y={AX.y} h={AX.h} p={counterP} tickDay={prog(f, DAY_IN, DAY_IN + 8)} tickYear={prog(f, YEAR_IN, YEAR_IN + 8)} />

        {/* ---- the two computed unit bars ---------------------------------------- */}
        <div style={{ opacity: barRowOp }}>
          <UnitBarRow x={BARX} y={AX.y + 30} w={BARW} p={dayP} fraction={UNIT_DAY} color={INDIGO} label="1 DAY" value="86,400 s" />
          <UnitBarRow x={BARX} y={AX.y + 110} w={BARW} p={yearP} fraction={UNIT_YEAR} color={TEAL} label="1 YEAR" value="31.6 M s" />
        </div>

        {/* ---- reveal 2: the sleep share + the day count ------------------------- */}
        <div style={{ opacity: revealOp }}>
          <div style={{ position: 'absolute', left: BARX, top: AX.y + 430, width: BARW, height: 24, background: 'rgba(255,255,255,0.08)', borderRadius: 12 }}>
            <div style={{ width: `${(1 / 3) * 100 * sleepP}%`, height: '100%', background: SLEEP_C, borderRadius: 12, boxShadow: `0 0 22px ${SLEEP_C}66` }} />
          </div>
          <div style={{ position: 'absolute', left: BARX + 4, top: AX.y + 462, fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, letterSpacing: 3, textTransform: 'uppercase', color: SLEEP_C }}>
            33% ASLEEP
          </div>
        </div>
        <div style={{ opacity: daysOp * revealOp }}>
          <div style={{ position: 'absolute', left: BARX, top: AX.y + 180, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 44, color: GOLD, letterSpacing: 1 }}>
            {EARTH_ROTATIONS.toLocaleString('en-US')} <span style={{ fontSize: 24, color: 'rgba(255,255,255,0.6)' }}>DAYS</span>
          </div>
        </div>

        {/* ---- the twist: last second chip + the alive dots ------------------------ */}
        <LastSecondChip x={BARX} y={AX.y + 540} p={lastP} out={1 - prog(f, F(50), F(52))} />
        <AliveDots x={BARX} y={AX.y + 700} w={420} h={60} p={aliveP} />

        {/* ---- beat labels (none at frame 0, none at the last frame) ------------ */}
        <Kicker text="The pour" color={GOLD} y={500} at={POUR_IN} until={F(14)} />
        <Kicker text="The scale" color={INDIGO} y={500} at={DAY_IN} until={F(39)} />
        <Kicker text="The last one" color={TEAL} y={500} at={LAST_IN} until={F(51.5)} />
      </AbsoluteFill>

      <Sequence from={F(14.0)} durationInFrames={F(3.4)}>
        <PauseCard title="PAUSE" subtitle="how many seconds in a day?" durSec={3.4} accent={GOLD} y={820} />
      </Sequence>

      <Captions lines={VO} y={1420} accent={GOLD} />
      <ProgressBar color={INDIGO} />
    </AbsoluteFill>
  );
};

// =============================================================================
// FULL-WIDTH UNIT BAR — fills to a computed fraction of the scale. The fraction is
// passed in (UNIT_DAY = 0.0864, UNIT_YEAR = 0.0316) so the bar width IS the number.
// =============================================================================
const UnitBarRow: React.FC<{
  x: number;
  y: number;
  w: number;
  p: number; // 0..1 fill
  fraction: number; // 0..1 of the bar width to fill (computed in lib/timescale)
  color: string;
  label: string;
  value: string;
}> = ({ x, y, w, p, fraction, color, label, value }) => {
  const fill = w * fraction * p;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 14, background: 'rgba(255,255,255,0.08)', borderRadius: 7 }}>
        <div style={{ width: Math.max(14, fill), height: '100%', background: color, borderRadius: 7, boxShadow: `0 0 18px ${color}55` }} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 22, display: 'flex', gap: 14, alignItems: 'baseline' }}>
        <span style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, letterSpacing: 3, textTransform: 'uppercase', color }}>{label}</span>
        <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 30, color: '#fff' }}>{value}</span>
      </div>
    </div>
  );
};

// =============================================================================
// LAST-SECOND CHIP — the twist device: the very final one, and how many times the
// Earth has turned by then.
// =============================================================================
const LastSecondChip: React.FC<{
  x: number;
  y: number;
  p: number;
  out: number;
}> = ({ x, y, p, out }) => {
  const o = Math.min(p, out);
  if (o <= 0.01) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: 460,
        opacity: o,
        transform: `translateY(${(1 - o) * 18}px)`,
        background: 'rgba(12,14,20,0.92)',
        border: `2px solid ${INDIGO}66`,
        borderLeft: `10px solid ${INDIGO}`,
        borderRadius: 20,
        padding: '22px 26px',
        boxShadow: '0 16px 60px rgba(0,0,0,0.5)',
      }}
    >
      <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, letterSpacing: 4, textTransform: 'uppercase', color: INDIGO }}>
        The last one
      </div>
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 34, color: '#fff', marginTop: 8, lineHeight: 1.15 }}>
        SECOND 1,000,000,000
      </div>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 500, fontSize: 24, color: 'rgba(255,255,255,0.75)', marginTop: 10 }}>
        The Earth has already turned {EARTH_ROTATIONS.toLocaleString('en-US')} times
      </div>
    </div>
  );
};

export default Short14Billions;
