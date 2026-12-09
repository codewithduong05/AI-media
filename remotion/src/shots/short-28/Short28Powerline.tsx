import React from 'react';
import { AbsoluteFill, Easing, staticFile, useCurrentFrame } from 'remotion';
import { Captions, Kicker, ProgressBar, ShortsBackdrop, Stamp, StatChip, prog } from '../../lib/shorts';
import {
  DAMPER,
  FatigueMark,
  PowerLineSpan,
  VortexWake,
  WaveGraph,
} from '../../lib/powerline';
import { FONT_DISPLAY_VI } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG — 50s, 1080×1920, Vietnamese (ĐỦ THỨ HAY).
// "Những quả tạ nhỏ treo trên dây điện dùng để làm gì?"
// =============================================================================
export const compositionConfig = {
  id: 'Short28Powerline',
  durationInSeconds: 50,
  fps: 30,
  width: 1080,
  height: 1920,
};

const INK = '#0a0c10';
const GOLD = '#f5d76e';
const TEAL = '#4db8a8';
const PINK = '#e8879f';
const RED = '#ff5a4e';
const EASE_INOUT = Easing.bezier(0.37, 0, 0.63, 1);

const F = (s: number) => Math.round(s * 30);
const END = F(50.0);

const S = {
  hook: [0.0, 4.0],
  setup: [4.0, 9.0],
  why: [9.0, 17.5],
  reveal: [17.5, 28.5],
  compare: [28.5, 35.5],
  loop: [35.5, 50.0],
} as const;

// =============================================================================
// SCENE OPACITIES — each scene fades in/out on its own window; the loop
// dissolves everything back to the frame-0 hook state so the video replays
// seamlessly (last frame == frame 0).
// =============================================================================
const Short28Powerline: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;

  const sceneOp = (id: 'hook' | 'setup' | 'why' | 'reveal' | 'compare') => {
    if (id === 'hook') return f < F(S.setup[0]) ? 1 : 1 - prog(f, F(S.setup[0]) - 10, F(S.setup[0]));
    const a = S[id][0];
    const b = S[id][1];
    return prog(t, a + 0.1, a + 0.5) * (1 - prog(t, b - 0.5, b - 0.1));
  };

  const hookOp = f < F(S.setup[0]) ? 1 : 1 - prog(f, F(S.setup[0]) - 10, F(S.setup[0]));

  // The loop brings the payoff text in, then the hook returns to close the loop.
  const loopTextBack = prog(f, F(S.loop[0]) + 3.5, F(S.loop[1]) - 4.5);
  const hookReturn = prog(f, F(S.loop[1]) - 4.5, F(S.loop[1]) - 1.0);

  // Global camera punch: a gentle push-in over the hook, settle; the loop
  // grows back out (1.06 -> 1) so frame 0 == last frame.
  const punch = f < F(S.loop[0])
    ? 1.05 - 0.05 * EASE_INOUT(prog(f, 0, F(4.0)))
    : 1.0 + 0.05 * EASE_INOUT(prog(f, F(S.loop[0]), END - 1.0));

  // ---- vibration & damper state machines (the "physics" of the short) ----
  // Wave (vibration) turns on in WHY, stays on through REVEAL, and dies down
  // as the damper takes effect.
  const waveOn = prog(f, F(S.why[0]) + 0.6, F(S.why[0]) + 2.0);
  const dampOut = prog(f, F(S.reveal[0]) + 2.0, F(S.reveal[1]) - 1.0); // the payoff
  // The damper's out-of-phase swing grows with the reveal, then relaxes.
  const revealSwing = prog(f, F(S.reveal[0]) + 0.6, F(S.reveal[0]) + 3.0);
  // After the loop, everything rewinds to the quiet hook state (last frame ≈ frame 0).
  const reset = 1 - prog(f, F(S.loop[0]) + 2.0, END - 1.0);
  const wave = waveOn * dampOut * 0 + waveOn * (1 - dampOut) * reset; // on in why, off after reveal via loop
  const waveFinal = waveOn * (1 - dampOut * (f > F(S.loop[0]) ? 1 : 0)) * reset;
  const revealFinal = revealSwing * reset;

  const showHook = (hookOp + hookReturn) * 1;
  const showSetup = sceneOp('setup');
  const showWhy = sceneOp('why');
  const showReveal = sceneOp('reveal');
  const showCompare = sceneOp('compare');

  return (
    <AbsoluteFill style={{ background: INK }}>
      <ShortsBackdrop base={INK} glow="#141a24" />

      <AbsoluteFill style={{ transform: `scale(${punch})`, transformOrigin: '50% 46%' }}>

        {/* ============ HOOK: the span + dampers, question on top ============ */}
        <div style={{ opacity: showHook }}>
          <Kicker text="CÂU HỎI LỚN NHỎ?" color={GOLD} y={240} at={-1} until={F(S.hook[1]) + 6} />
          <div style={{ position: 'absolute', left: 540, top: 400, transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 62, color: '#fff', lineHeight: 1.14, letterSpacing: 2 }}>
              NHỮNG QUẢ TẠ<br />
              <span style={{ color: GOLD }}>TRÊN DÂY ĐIỆN</span><br />
              LÀM GÌ?
            </div>
          </div>
          <PowerLineSpan wave={0.12} reveal={0} damp={0} glow={0.4} />
        </div>

        {/* ============ SETUP: close up on one damper ============ */}
        <div style={{ opacity: showSetup }}>
          <Kicker text="BỘ GIẢM CHẤN" color={TEAL} y={240} at={F(S.setup[0])} until={F(S.setup[1])} />
          <PowerLineSpan wave={0} reveal={0} damp={0} glow={0.6} />
          <StatChip label="QUẢ TẠ CHÌ" value={`${DAMPER.massKgMin}–${DAMPER.massKgMax} KG — KẸP GIỮA DÂY`}
            color={TEAL} x={210} y={1060} w={660} at={F(S.setup[0]) + 8} />
        </div>

        {/* ============ WHY: vortex shedding + fatigue at the clamp ============ */}
        <div style={{ opacity: showWhy }}>
          <Kicker text="GIÓ TẠO XOÁY" color={GOLD} y={240} at={F(S.why[0])} until={F(S.why[1])} />
          <PowerLineSpan wave={wave} reveal={0} glow={0.15} frame={f} />
          <VortexWake x={540} y={430} phase={(f / 30) * 2.4} opacity={showWhy} />
          <FatigueMark x={340} y={392} pulse={prog(f, F(S.why[0]) + 2.5, F(S.why[0]) + 4.5)} />
          <FatigueMark x={740} y={392} pulse={prog(f, F(S.why[0]) + 2.5, F(S.why[0]) + 4.5)} />
          <StatChip label="VORTEX SHEDDING" value={`Rung ~${DAMPER.vibrationHz} Hz — mỏi kim loại quanh chốt`}
            color={RED} x={170} y={1080} w={740} at={F(S.why[0]) + 10} />
        </div>

        {/* ============ REVEAL: tuned-mass damper — the satisfying fix ============ */}
        <div style={{ opacity: showReveal }}>
          <Kicker text="LẮC NGƯỢC PHA" color={PINK} y={240} at={F(S.reveal[0])} until={F(S.reveal[1])} />
          <PowerLineSpan wave={waveFinal} reveal={revealFinal} damp={dampOut} glow={0.9} frame={f} />
          <WaveGraph x={260} y={980} damp={dampOut} t={prog(f, F(S.reveal[0]), F(S.reveal[1]))}
            opacity={showReveal} />
          <Stamp text={`${DAMPER.patentYear}`} at={F(S.reveal[0]) + 8} color={GOLD}
            x={540} y={760} size={84} rotate={-6} />
          <StatChip label="NGƯỢC PHA — HẲM RUNG" value="Sóng tắt dần, dây im lặng"
            color={PINK} x={260} y={1210} w={560} at={F(S.reveal[0]) + 10} />
        </div>

        {/* ============ COMPARE: real photograph + the 1928 chip ============ */}
        <div style={{ opacity: showCompare }}>
          <div style={{ position: 'absolute', left: 60, right: 60, top: 300, height: 760, borderRadius: 24, overflow: 'hidden', border: '2px solid rgba(255,255,255,0.14)', boxShadow: '0 24px 80px rgba(0,0,0,0.55)' }}>
            <img src={staticFile('projects/short-28-powerline/images/damper-400kv-arp.jpg')}
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 42%' }} />
            <div style={{ position: 'absolute', left: 16, top: 16, background: 'rgba(10,10,14,0.82)', borderRadius: 12, padding: '8px 16px', fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 26, letterSpacing: 2, color: '#fff' }}>
              ẢNH THẬT — DÂY 400 kV
            </div>
          </div>
          <StatChip label="TỪ 1928" value="Vẫn là giải pháp rẻ nhất & hiệu quả nhất"
            color={GOLD} x={210} y={1120} w={660} at={F(S.compare[0]) + 6} />
        </div>

        {/* ============ LOOP: payoff + dissolve back to the hook ============ */}
        <div style={{ opacity: loopTextBack * (1 - hookReturn) }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 430, textAlign: 'center', opacity: 1 - hookReturn }}>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 70, color: '#fff', letterSpacing: 2, lineHeight: 1.16 }}>
              TẠ KHÔNG<br />
              <span style={{ color: GOLD }}>PHẢI TRANG TRÍ.</span>
            </div>
            <div style={{ marginTop: 26, fontFamily: FONT_DISPLAY_VI, fontWeight: 600, fontSize: 34, color: TEAL, letterSpacing: 1 }}>
              Mà là lá chắn vô hình cho lưới điện.
            </div>
          </div>
        </div>

        {/* The hook scene re-emerges under the loop so frame last == frame 0 */}
        <div style={{ opacity: hookReturn * 1 }}>
          <PowerLineSpan wave={0.12} reveal={0} damp={0} glow={0.4} />
        </div>

      </AbsoluteFill>

      <Captions lines={VO} y={1480} accent={GOLD} />
      <ProgressBar color={GOLD} />
    </AbsoluteFill>
  );
};

export default Short28Powerline;
