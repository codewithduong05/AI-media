import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { Captions, Kicker, ProgressBar, ShortsBackdrop, prog } from '../../lib/shorts';
import { BalanceWheel, GearTrain, Mainspring, PowerReserve, WATCH } from '../../lib/watch';
import { FONT_DISPLAY_VI, FONT_BODY } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG — 30s, 1080×1920, Vietnamese (ĐỦ THỨ HAY).
// =============================================================================
export const compositionConfig = {
  id: 'Short21Watch',
  durationInSeconds: 30,
  fps: 30,
  width: 1080,
  height: 1920,
};

const GOLD = '#f5d76e';
const INDIGO = '#6366f1';
const TEAL = '#4db8a8';
const BRASS = '#c9a227';
const PINK = '#e8879f';
const INK = '#0f1216';
const EASE_INOUT = Easing.bezier(0.37, 0, 0.63, 1);
const F = (s: number) => Math.round(s * 30);
const END = F(30.0);

const S = {
  hook: [0.0, 4.0],
  s2: [4.0, 9.0],
  s3: [9.0, 15.0],
  s4: [15.0, 21.0],
  s5: [21.0, 26.0],
  loop: [26.0, 30.0],
} as const;

const Short21Watch: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;

  const fade = (a: number, b: number, f0 = 0.4, f1 = 0.4) =>
    prog(t, a, a + f0) * (1 - prog(t, b - f1, b));

  const hookOp = f < F(S.hook[1]) ? 1 : 1 - prog(f, F(S.hook[1]), F(S.hook[1]) + 12);
  const s2Op = fade(S.s2[0], S.s2[1]);
  const s3Op = fade(S.s3[0], S.s3[1]);
  const s4Op = fade(S.s4[0], S.s4[1]);
  const s5Op = fade(S.s5[0], S.s5[1]);

  const loopBack = prog(f, F(S.loop[0]) + 2, F(S.loop[1]) - 0.5);
  const endOut = 1 - loopBack;

  const punch = f < F(S.loop[0])
    ? 1.05 - 0.05 * EASE_INOUT(prog(f, 0, F(3.5)))
    : 1.0 + 0.05 * EASE_INOUT(prog(f, F(S.loop[0]), END));

  return (
    <AbsoluteFill style={{ background: INK }}>
      <ShortsBackdrop base={INK} glow="#1a1505" />

      <AbsoluteFill style={{ transform: `scale(${punch})` }}>

        {/* ============ HOOK: movement overview + headline ============ */}
        <div style={{ opacity: Math.max(hookOp, loopBack) }}>
          <Kicker text="ĐỒNG HỒ CƠ" color={GOLD} y={300} at={-1} until={F(S.hook[1])} />
          <div style={{ position: 'absolute', left: 540, top: 520, transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 60, color: '#fff', lineHeight: 1.15, letterSpacing: 2 }}>
              CHẠY NHIỀU NGÀY<br />
              <span style={{ color: BRASS }}>MÀ KHÔNG CẦN PIN?</span>
            </div>
          </div>
          <Mainspring p={1} x={540} y={840} r={120} color={BRASS} />
        </div>

        {/* ============ CẢNH 2: mainspring stores energy ============ */}
        <div style={{ opacity: s2Op }}>
          <Kicker text="NĂNG LƯỢNG DỮ TRỮ" color={BRASS} y={300} at={F(S.s2[0])} until={F(S.s2[1])} />
          {/* spring "unwinds" as p goes 1→0 over the scene (releasing stored energy) */}
          <Mainspring p={1 - prog(f, F(S.s2[0]) + 1, F(S.s2[1]))} x={540} y={800} r={140} color={BRASS} />
        </div>

        {/* ============ CẢNH 3: gear train transmits ============ */}
        <div style={{ opacity: s3Op }}>
          <Kicker text="TRUYỀN ĐỘNG" color={TEAL} y={300} at={F(S.s3[0])} until={F(S.s3[1])} />
          <GearTrain p={prog(f, F(S.s3[0]) + 1, F(S.s3[1]))} x={540} y={780} w={640} />
        </div>

        {/* ============ CẢNH 4: balance wheel ticks ============ */}
        <div style={{ opacity: s4Op }}>
          <Kicker text="TIM CỦA ĐỒNG HỒ" color={PINK} y={300} at={F(S.s4[0])} until={F(S.s4[1])} />
          <BalanceWheel p={prog(f, F(S.s4[0]) + 1, F(S.s4[1]))} x={540} y={780} r={110} />
        </div>

        {/* ============ CẢNH 5: power reserve bar ============ */}
        <div style={{ opacity: s5Op }}>
          <Kicker text="DƯ LƯỢNG 48 GIỜ" color={TEAL} y={300} at={F(S.s5[0])} until={F(S.s5[1])} />
          <PowerReserve p={prog(f, F(S.s5[0]) + 1, F(S.s5[1]))} x={540} y={800} w={620} />
        </div>

        {/* ============ LOOP: dissolve back to hook ============ */}
        <div style={{ opacity: prog(t, S.loop[0], S.loop[0] + 0.5) * endOut }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 680, textAlign: 'center', opacity: 1 - loopBack }}>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 72, color: '#fff', letterSpacing: 2, lineHeight: 1.15 }}>
              DỮ TRỮ + KIỂM SOÁT
              <br />
              <span style={{ color: BRASS }}>CHẠY HÀNG NĂM TRỜI.</span>
            </div>
          </div>
        </div>

      </AbsoluteFill>

      <Captions lines={VO} y={1460} accent={GOLD} />
      <ProgressBar color={INDIGO} />
    </AbsoluteFill>
  );
};

export default Short21Watch;
