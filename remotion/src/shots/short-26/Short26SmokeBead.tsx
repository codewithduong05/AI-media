import React from 'react';
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions, Kicker, ProgressBar, ShortsBackdrop, prog } from '../../lib/shorts';
import { ConclusionCard, LabelChip, SignalMeter, SmokeChamber } from '../../lib/smokebead';
import { FONT_DISPLAY_VI } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG — 50s, 1080×1920, Vietnamese (ĐỦ THỨ HAY).
// =============================================================================
export const compositionConfig = {
  id: 'Short26SmokeBead',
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
  setup: [4.0, 10.0],
  smoke: [10.0, 17.0],
  scatter: [17.0, 23.0],
  current: [23.0, 28.0],
  reveal: [28.0, 36.0],
  loop: [36.0, 50.0],
} as const;

const Short26SmokeBead: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;

  const fade = (a: number, b: number, f0 = 0.35, f1 = 0.35) =>
    prog(t, a, a + f0) * (1 - prog(t, b - f1, b));

  const hookOp = f < F(S.setup[0]) ? 1 : 1 - prog(f, F(S.setup[0]) - 10, F(S.setup[0]));
  const setupOp = fade(S.setup[0], S.setup[1]);
  const smokeOp = fade(S.smoke[0], S.smoke[1]);
  const scatterOp = fade(S.scatter[0], S.scatter[1]);
  const currentOp = fade(S.current[0], S.current[1]);
  const revealOp = fade(S.reveal[0], S.reveal[1]);

  // The loop brings the payoff text in, then lets the chamber reset toward frame 0.
  const loopBack = prog(f, F(S.loop[0]) + 2.0, END - 1.5);
  const loopTextBack = prog(f, F(S.loop[0]) + 4.0, END - 1.5);
  const endOut = 1 - loopBack;

  // Global punch: settle 1.05→1 during hook, reverse during loop for seamless loop.
  const punch = f < F(S.loop[0])
    ? 1.05 - 0.05 * EASE_INOUT(prog(f, 0, F(4.0)))
    : 1.0 + 0.05 * EASE_INOUT(prog(f, F(S.loop[0]), END));

  // Per-scene driver progress values for the smoke chamber.
  const chamberBeam = 1;
  const chamberSmoke = prog(f, F(S.smoke[0]), F(S.smoke[1])) * (1 - prog(f, F(S.loop[0]) + 1, F(S.loop[1])));
  const chamberScatter = prog(f, F(S.scatter[0]), F(S.scatter[1])) * (1 - prog(f, F(S.loop[0]), F(S.loop[1])));
  const chamberSensor = prog(f, F(S.scatter[0]) + 5, F(S.current[0])) * (1 - prog(f, F(S.loop[0]), F(S.loop[1])));
  const chamberAlarm = prog(f, F(S.current[0]) + 5, F(S.reveal[0])) * (1 - prog(f, F(S.loop[0]) + 0.5, F(S.loop[1])));

  const signalP = prog(f, F(S.current[0]), F(S.current[1]));

  const showHookOverlay = hookOp * endOut;
  const showSetup = setupOp * endOut;
  const showSmoke = smokeOp * endOut;
  const showScatter = scatterOp * endOut;
  const showCurrent = currentOp * endOut;
  const showReveal = revealOp * endOut;

  return (
    <AbsoluteFill style={{ background: INK }}>
      <ShortsBackdrop base={INK} glow="#101828" />

      <AbsoluteFill style={{ transform: `scale(${punch})` }}>

        {/* ============ PERSISTENT CHAMBER (the continuity) ============ */}
        <SmokeChamber
          pBeam={chamberBeam}
          pSmoke={chamberSmoke}
          pScatter={chamberScatter}
          pSensor={chamberSensor}
          pAlarm={chamberAlarm}
          x={540}
          y={680}
          w={820}
          opacity={1}
        />

        {/* ============ HOOK: title + kicker ============ */}
        <div style={{ opacity: showHookOverlay }}>
          <Kicker text="TIA SÁNG BÍ MẬT" color={GOLD} y={270} at={-1} until={F(S.hook[1])} />
          <div style={{ position: 'absolute', left: 540, top: 400, transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 68, color: '#fff', lineHeight: 1.12, letterSpacing: 2 }}>
              TIA SÁNG BÍ MẬT<br />
              <span style={{ color: GOLD }}>BÊN TRONG?</span>
            </div>
          </div>
        </div>

        {/* ============ SETUP: straight beam, sensor off ============ */}
        <div style={{ opacity: showSetup }}>
          <Kicker text="KHÔNG CÓ KHÓI" color={BLUE} y={270} at={F(S.setup[0])} until={F(S.setup[1])} />
          <LabelChip text="CẢM BIẾN CHƯA NHẬN TÍN HIỆU" color="rgba(255,255,255,0.7)" x={540} y={1000} at={F(S.setup[0]) + 10} />
        </div>

        {/* ============ SMOKE: particles enter ============ */}
        <div style={{ opacity: showSmoke }}>
          <Kicker text="KHÓI VÀO BUỒNG" color={PINK} y={270} at={F(S.smoke[0])} until={F(S.smoke[1])} />
        </div>

        {/* ============ SCATTER: light redirects ============ */}
        <div style={{ opacity: showScatter }}>
          <Kicker text="TÁN XẠ ÁNH SÁNG" color={GOLD} y={270} at={F(S.scatter[0])} until={F(S.scatter[1])} />
          <LabelChip text="ÁNH SÁNG CHẠM CẢM BIẾN" color={TEAL} x={540} y={1000} at={F(S.scatter[0]) + 22} />
        </div>

        {/* ============ CURRENT: signal meter fills ============ */}
        <div style={{ opacity: showCurrent }}>
          <Kicker text="DÒNG ĐIỆN TĂNG" color={TEAL} y={270} at={F(S.current[0])} until={F(S.current[1])} />
          <SignalMeter p={signalP} x={540} y={1180} w={680} h={240} />
        </div>

        {/* ============ REVEAL: conclusion card ============ */}
        <div style={{ opacity: showReveal }}>
          <Kicker text="CÂU TRẢ LỜI" color={GOLD} y={270} at={F(S.reveal[0])} until={F(S.reveal[1])} />
          <ConclusionCard
            title="BÍ MẬT = PHẢN ỨNG VỚI KHÓI"
            subtitle="Cảm biến chỉ phát sáng khi khói làm tia bị tán xạ."
            p={prog(f, F(S.reveal[0]), F(S.reveal[1]))}
            x={540}
            y={860}
            w={760}
          />
        </div>

        {/* ============ LOOP: dissolve back to hook ============ */}
        <div style={{ opacity: loopTextBack * endOut }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center', opacity: 1 - loopTextBack }}>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 68, color: '#fff', letterSpacing: 2, lineHeight: 1.12 }}>
              NÓ NHÌN THẤY<br />
              <span style={{ color: PINK }}>ÁNH SÁNG BỊ PHÁ VỠ.</span>
            </div>
          </div>
        </div>

      </AbsoluteFill>

      <Captions lines={VO} y={1460} accent={GOLD} />
      <ProgressBar color={GOLD} />
    </AbsoluteFill>
  );
};

export default Short26SmokeBead;
