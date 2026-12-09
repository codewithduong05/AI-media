import React from 'react';
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions, Kicker, ProgressBar, ShortsBackdrop, StatChip, prog } from '../../lib/shorts';
import { CeilingRow, CloseupHead, ThermometerBar } from '../../lib/sprinkler';
import { FONT_DISPLAY_VI } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG — 50s, 1080×1920, Vietnamese (ĐỦ THỨ HAY).
// =============================================================================
export const compositionConfig = {
  id: 'Short27Sprinkler',
  durationInSeconds: 50,
  fps: 30,
  width: 1080,
  height: 1920,
};

const INK = '#0a0c10';
const GOLD = '#f5d76e';
const TEAL = '#4db8a8';
const BLUE = '#3b9df8';
const PINK = '#e8879f';
const EASE_INOUT = Easing.bezier(0.37, 0, 0.63, 1);

const F = (s: number) => Math.round(s * 30);
const END = F(50.0);

const S = {
  hook: [0.0, 4.0],
  setup: [4.0, 11.0],
  principle: [11.0, 18.0],
  break: [18.0, 26.0],
  compare: [26.0, 33.0],
  loop: [33.0, 50.0],
} as const;

const Short27Sprinkler: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;

  const sceneOp = (id: 'hook' | 'setup' | 'principle' | 'break' | 'compare') => {
    if (id === 'hook') return f < F(S.setup[0]) ? 1 : 1 - prog(f, F(S.setup[0]) - 10, F(S.setup[0]));
    const a = S[id][0];
    const b = S[id][1];
    return prog(t, a + 0.1, a + 0.5) * (1 - prog(t, b - 0.5, b - 0.1));
  };

  const hookOp = f < F(S.setup[0]) ? 1 : 1 - prog(f, F(S.setup[0]) - 10, F(S.setup[0]));

  // The loop brings the payoff text in, then the hook returns to close the loop.
  const loopTextBack = prog(f, F(S.loop[0]) + 4.0, F(S.loop[1]) - 4.0);
  const hookReturn = prog(f, F(S.loop[1]) - 4.0, F(S.loop[1]) - 1.0);
  const endOut = 1;

  const punch = f < F(S.loop[0])
    ? 1.05 - 0.05 * EASE_INOUT(prog(f, 0, F(4.0)))
    : 1.0 + 0.05 * Easing.bezier(0.37, 0, 0.63, 1)(prog(f, F(S.loop[0]), END));

  // Scene drivers (all reset toward frame-0 state during the loop).
  const reset = 1 - prog(f, F(S.loop[0]), END - 1.5);
  const closeBroken = prog(f, F(S.break[0]) + 1, F(S.break[0]) + 3) * reset;
  const closeSpray = prog(f, F(S.break[0]) + 2, F(S.break[1]) - 1) * reset;
  const closeHot = prog(f, F(S.principle[0]), F(S.break[0]) + 2) * reset;
  const rowBroken = prog(f, F(S.break[0]), F(S.break[1])) * reset;
  const rowSpray = prog(f, F(S.break[0]) + 1, F(S.break[1])) * reset;
  const thermoP = prog(f, F(S.principle[0]) + 0.5, F(S.principle[1]) - 0.5) * reset;
  const principleThermo = Math.max(0, 1 - prog(f, F(S.break[0]) - 0.5, F(S.break[0]) + 0.5));

  const showHook = (hookOp + hookReturn) * endOut;
  const showSetup = sceneOp('setup') * endOut;
  const showPrinciple = sceneOp('principle') * endOut;
  const showBreak = sceneOp('break') * endOut;
  const showCompare = sceneOp('compare') * endOut;

  return (
    <AbsoluteFill style={{ background: INK }}>
      <ShortsBackdrop base={INK} glow="#1a1208" />

      <AbsoluteFill style={{ transform: `scale(${punch})` }}>

        {/* ============ HOOK: ceiling row + question ============ */}
        <div style={{ opacity: showHook }}>
          <Kicker text="CHỈ 1 ĐẦU BẬT?" color={GOLD} y={250} at={-1} until={F(S.hook[1])} />
          <div style={{ position: 'absolute', left: 540, top: 380, transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 66, color: '#fff', lineHeight: 1.12, letterSpacing: 2 }}>
              SAO CHỈ MỘT ĐẦU<br />
              <span style={{ color: PINK }}>PHUN NƯỚC?</span>
            </div>
          </div>
          <CeilingRow x={540} y={560} active={2} pBroken={0} pSpray={0} flameOn opacity={1} />
        </div>

        {/* ============ SETUP: close-up of the bulb ============ */}
        <div style={{ opacity: showSetup }}>
          <Kicker text="CHÙY THỦY TINH" color={BLUE} y={250} at={F(S.setup[0])} until={F(S.setup[1])} />
          <CloseupHead x={540} y={600} pBroken={0} pSpray={0} hot={0.15} opacity={1} />
          <StatChip label="CHÙY 68°C" value="Chất lỏng nhạy nhiệt" color={PINK} x={130} y={980} w={380} at={F(S.setup[0]) + 10} />
        </div>

        {/* ============ PRINCIPLE: thermometer + hot head ============ */}
        <div style={{ opacity: showPrinciple }}>
          <Kicker text="NGƯỠNG NHIỆT" color={GOLD} y={250} at={F(S.principle[0])} until={F(S.principle[1])} />
          <CloseupHead x={540} y={560} pBroken={0} pSpray={0} hot={closeHot} opacity={1} />
          <ThermometerBar p={thermoP} x={540} y={1150} w={700} opacity={principleThermo} />
        </div>

        {/* ============ BREAK: shatter + spray ============ */}
        <div style={{ opacity: showBreak }}>
          <Kicker text="VỠ — PHUN" color={TEAL} y={250} at={F(S.break[0])} until={F(S.break[1])} />
          <CloseupHead x={540} y={600} pBroken={closeBroken} pSpray={closeSpray} hot={closeHot} opacity={1} />
        </div>

        {/* ============ COMPARE: row, only one sprays ============ */}
        <div style={{ opacity: showCompare }}>
          <Kicker text="CHỈ 1/5 ĐẦU PHUN" color={PINK} y={250} at={F(S.compare[0])} until={F(S.compare[1])} />
          <CeilingRow x={540} y={560} active={2} pBroken={rowBroken} pSpray={rowSpray} flameOn opacity={1} />
          <StatChip label="90% VỤ CHÁY" value="Chỉ 1–2 đầu phun bật" color={GOLD} x={330} y={1080} w={420} at={F(S.compare[0]) + 8} />
        </div>

        {/* ============ LOOP: payoff + dissolve to hook ============ */}
        <div style={{ opacity: loopTextBack * (1 - hookReturn) }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', opacity: 1 - loopTextBack }}>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 66, color: '#fff', letterSpacing: 2, lineHeight: 1.12 }}>
              MỖI ĐẦU<br />
              <span style={{ color: GOLD }}>TỰ QUYẾT.</span>
            </div>
          </div>
        </div>

      </AbsoluteFill>

      <Captions lines={VO} y={1480} accent={GOLD} />
      <ProgressBar color={GOLD} />
    </AbsoluteFill>
  );
};

export default Short27Sprinkler;
