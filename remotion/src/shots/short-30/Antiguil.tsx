import React from 'react';
import { AbsoluteFill, Easing, staticFile, useCurrentFrame } from 'remotion';
import { Captions, Kicker, ProgressBar, ShortsBackdrop, StatChip, prog } from '../../lib/shorts';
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
// "Gương chiếu hậu chống chói ban đêm hoạt động như thế nào?"
// =============================================================================
export const compositionConfig = {
  id: 'Antiguil',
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
const EASE_INOUT = (p: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);

const F = (s: number) => Math.round(s * 30);
const END = F(50.0);

const S = {
  hook: [0.0, 4.0],
  setup: [4.0, 9.0],
  problem: [9.0, 16.0],
  reveal: [16.0, 24.0],
  compare: [24.0, 34.0],
  loop: [34.0, 50.0],
} as const;

const D = {
  tiltAngle: '3–5°',
  reflectance4pct: '4%',
  dimmingDb: '-3 dB',
  glassN: '1.52',
} as const;

const Short28Antiguil: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;

  const sceneOp = (id: 'hook' | 'setup' | 'problem' | 'reveal' | 'compare') => {
    if (id === 'hook') return f < S.setup[0] ? 1 : 1 - prog(f, S.setup[0] - 10, S.setup[0]);
    const a = S[id][0];
    const b = S[id][1];
    return prog(t, a + 0.1, a + 0.5) * (1 - prog(t, b - 0.5, b - 0.1));
  };

  const hookOp = f < S.setup[0] ? 1 : 1 - prog(f, S.setup[0] - 10, S.setup[0]);

  // The loop brings the payoff text in, then the hook returns to close the loop.
  const loopTextBack = prog(f, S.loop[0] + 3.5, S.loop[1] - 4.5);
  const hookReturn = prog(f, S.loop[1] - 4.5, S.loop[1] - 1.0);

  // Gentle camera punch-in that settles, then the loop grows back out (1.06 -> 1)
  // so the last frame visually equals frame 0.
  const punchIn = f < S.loop[0]
    ? 1.05 - 0.05 * EASE_INOUT(prog(f, 0, F(4.0)))
    : 1.0 + 0.05 * EASE_INOUT(prog(f, S.loop[0], END - 1.0));

  // Scene opacities
  const showHook = (hookOp + hookReturn) * 1;
  const showSetup = sceneOp('setup');
  const showProblem = sceneOp('problem');
  const showReveal = sceneOp('reveal');
  const showCompare = sceneOp('compare');

  // ---- physics‑derived constants (mirror the numbers block) ----
  const TILT = clamp01(prog(f, S.setup[0], S.problem[0])); // 0..1 over setup
  const REVEAL_TILT = clamp01(prog(f, S.reveal[0] + 1, S.reveal[1] - 1));
  const DIMMING = clamp01(prog(f, S.reveal[0] + 3, S.reveal[1] - 2)); // 0→1 as gel darkens
  const WAVE_PHASE = (f / 30) * 2;

  function clamp01(v: number) {
    return Math.max(0, Math.min(1, v));
  }

  // ---- Mirror wedge: front surface reflects 4%, back surface is the silvered prism ----
  const MirrorWedge: React.FC<{ tilt?: number; reveal?: number; opacity?: number }> = ({
    tilt = 0,
    reveal = 0,
    opacity = 1,
  }) => {
    if (opacity <= 0.01) return null;
    const baseTilt = D.tiltAngle === '3–5°' ? tilt * 5 : 0; // map 0→1 to 0→5°
    return (
      <div style={{
        position: 'absolute',
        left: 540,
        top: 340,
        transform: `translate(-50%, -50%) rotate(${baseTilt}deg)`,
        opacity,
      }}>
        <svg width={200} height={80} viewBox="0 0 200 80">
          {/* front glass (transparent, shows a faint reflection) */}
          <rect x="0" y="0" width="200" height="80" fill="rgba(255,255,255,0.04)" />
          {/* silvered back wedge */}
          <polygon points="0,80 200,80 100,0" fill="rgba(0,0,0,0.7)" />
          <line x1="0" y1="40" x2="200" y2="40" stroke="rgba(255,255,255,0.3)" strokeWidth={1} />
        </svg>
      </div>
    );
  };

  // ---- Glare wave: undulating sine that visualizes the "blinding" effect ----
  const GlareWave: React.FC<{ amp?: number; phase?: number; opacity?: number }> = ({
    amp = 15,
    phase = 0,
    opacity = 1,
  }) => {
    if (opacity <= 0.01) return null;
    const N = 30;
    const pts: string[] = [];
    for (let i = 0; i <= N; i++) {
      const fi = (i / N) * 628; // 2π * 100 roughly
      const y = Math.sin(fi + phase) * amp * (1 - prog(f, 16, 24)); // fade after reveal
      pts.push(`${i * 20} ${200 + y}`);
    }
    return (
      <svg width={600} height={260} style={{ position: 'absolute', left: -50, top: 460, opacity }}>
        <path d={pts.join(' ')} fill="none" stroke="#ff5a4e" strokeWidth={4} />
      </svg>
    );
  };

  // ---- Manual lever: a little knob that tilts when the lever is "flipped" ----
  const ManualLever: React.FC<{ progress?: number }> = ({ progress = 0 }) => {
    if (progress <= 0.01) return null;
    const angle = progress * 8; // degrees, 0→8° as lever flips
    return (
      <div style={{
        position: 'absolute',
        left: 540,
        top: 750,
        transform: `translateX(-50%) rotate(${angle}deg)`,
        opacity,
      }}>
        <svg width={80} height={30} viewBox="0 0 80 30">
          <rect x="10" y="3" width="60" height="24" rx="4" fill="rgba(255,255,255,0.3)" />
          <line x1="10" y1="15" x2="70" y2="15" stroke="#f5d76e" strokeWidth={2} />
        </svg>
      </div>
    );
  };

  // ---- Electrochromic layers: two panes of glass with gel that darkens ----
  const ElectrochromicLayers: React.FC<{ dimming?: number }> = ({ dimming = 0 }) => {
    if (dimming <= 0.01) return null;
    const darken = dimming * 0.5; // 0→0.5 opacity darkening
    return (
      <div style={{
        position: 'absolute',
        left: 200,
        top: 500,
        width: 740,
        height: 200,
        background: `rgba(0,0,0,${0.1 + darken})`,
        border: `2px solid rgba(255,255,255,0.2)`,
        borderRadius: 12,
      }}>
        <div style={{
          position: 'absolute',
          left: 20,
          top: 20,
          width: 340,
          height: 160,
          background: 'rgba(255,255,255,0.1)',
          borderRadius: 8,
        }} />
        <div style={{
          position: 'absolute',
          left: 400,
          top: 20,
          width: 340,
          height: 160,
          background: 'rgba(255,255,255,0.1)',
          borderRadius: 8,
        }} />
        <span style={{
          position: 'absolute',
          left: 20,
          top: 180,
          fontFamily: FONT_DISPLAY_VI,
          fontWeight: 600,
          fontSize: 24,
          color: '#ff5a4e',
          letterSpacing: 2,
        }}>
          {`Đ tối ${Math.round(dimming * 100)}%`}
        </span>
        <span style={{
          position: 'absolute',
          left: 420,
          top: 180,
          fontFamily: FONT_DISPLAY_VI,
          fontWeight: 600,
          fontSize: 24,
          color: '#ff5a4e',
          letterSpacing: 2,
        }}>
          {`Đ tối ${Math.round(dimming * 100)}%`}
        </span>
      </div>
    );
  };

  // ---- Comparison chart: manual vs auto side by side ----
  const ComparisonChip: React.FC<{ label: string; active?: boolean }> = ({
    label,
    active = false,
  }) => {
    const c = active ? GOLD : '#ffffff';
    return (
      <div style={{
        position: 'absolute',
        left: active ? 380 : 740,
        top: 950,
        fontFamily: FONT_DISPLAY_VI,
        fontWeight: 700,
        fontSize: 28,
        color: c,
        letterSpacing: 2,
      }}>
        {label}
      </div>
    );
  };

  return (
    <AbsoluteFill style={{ background: INK }}>
      <ShortsBackdrop base={INK} glow="#141a24" />

      <AbsoluteFill style={{ transform: `scale(${punchIn})`, transformOrigin: '50% 46%' }}>

        {/* ============ HOOK: the mirror + glare + question ============ */}
        <div style={{ opacity: showHook }}>
          <Kicker text="LÓA CHÓI NÀO?" color={GOLD} y={230} at={-1} until={S.setup[0]} />
          <div style={{ position: 'absolute', left: 540, top: 340, transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 58, color: '#fff', lineHeight: 1.16, letterSpacing: 2 }}>
              GƯƠNG CHIẾU HOU CỒNG CHÓI BAN ĐÊM?
              <br />
              <span style={{ color: GOLD }}>LÓA CHÓI NÀO?</span>
            </div>
          </div>
          <MirrorWedge tilt={0.12} reveal={0} opacity={0.4} />
          <GlareWave amp={20} phase={WAVE_PHASE} opacity={showHook} />
        </div>

        {/* ============ SETUP: prismatic wedge close-up ============ */}
        <div style={{ opacity: showSetup }}>
          <Kicker text="CẤU TRÚC KẺM" color={TEAL} y={230} at={S.setup[0]} until={S.problem[0]} />
          <MirrorWedge tilt={TILT} reveal={0} opacity={0.8} />
          <StatChip label="GÓC Nghiêng" value={`${D.tiltAngle} khi lever flip`}
            color={TEAL} x={210} y={1020} w={660} at={S.setup[0] + 6} />
          <StatChip label="REFLECTANCE Trước" value={`${D.reflectance4pct} bề mặt kính`}
            color={TEAL} x={330} y={1120} w={540} at={S.setup[0] + 12} />
        </div>

        {/* ============ PROBLEM: glare blinding the driver ============ */}
        <div style={{ opacity: showProblem }}>
          <Kicker text="LÓA CHÓI BAN ĐÊM" color={RED} y={230} at={S.problem[0]} until={S.reveal[0]} />
          <GlareWave amp={25} phase={WAVE_PHASE} opacity={showProblem} />
          <StatChip label="NGUY HIỂM" value="Mắt mỏi, mất kiểm soát tầm nhìn"
            color={RED} x={170} y={1080} w={740} at={S.problem[0] + 6} />
        </div>

        {/* ============ REVEAL: manual lever + electrochromic ============ */}
        <div style={{ opacity: showReveal }}>
          <Kicker text="CƠ CHỐNG" color={PINK} y={230} at={S.reveal[0]} until={S.compare[0]} />
          <ManualLever progress={REVEAL_TILT} />
          <ElectrochromicLayers dimming={DIMMING} />
          <StatChip label="THỦ CÔNG" value="mirror tilt" color={PINK} x={170} y={1180} w={540} at={S.reveal[0] + 6} />
          <StatChip label="AUTO" value="Gel electrochromic giảm -3 dB" color={PINK} x={740} y={1180} w={540} at={S.reveal[0] + 6} />
        </div>

        {/* ============ COMPARE: manual vs auto side by side ============ */}
        <div style={{ opacity: showCompare }}>
          <ComparisonChip label="THỦ CÔNG" active={true} />
          <ComparisonChip label="TỰ ĐIỆN" />
        </div>

        {/* ============ LOOP: payoff + dissolve back to the hook ============ */}
        <div style={{ opacity: loopTextBack * (1 - hookReturn) }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 430, textAlign: 'center', opacity: 1 - hookReturn }}>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 66, color: '#fff', letterSpacing: 2, lineHeight: 1.16 }}>
              LÓA CHÓI<br />
              <span style={{ color: GOLD }}>ĐƯỢC KIỆN CHỐNG.</span>
            </div>
            <div style={{ marginTop: 26, fontFamily: FONT_DISPLAY_VI, fontWeight: 600, fontSize: 34, color: TEAL, letterSpacing: 1 }}>
              Mọi hành trình ban đêm an toàn hơn.
            </div>
          </div>
        </div>

        {/* The hook scene re-emerges under the loop so frame last == frame 0 */}
        <div style={{ opacity: hookReturn * 1 }}>
          <MirrorWedge tilt={0} reveal={0} opacity={0.4} />
        </div>

      </AbsoluteFill>

      <Captions lines={VO} y={1480} accent={GOLD} />
      <ProgressBar color={GOLD} />
    </AbsoluteFill>
  );
};

export default Short28Antiguil;