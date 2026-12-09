import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, ShortsBackdrop, Stamp, prog } from '../../lib/shorts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'Short32Phosphor', durationInSeconds: 50, fps: 30, width: 1080, height: 1920,
};

const INK = '#24232B';
const PAPER = '#FFF6E4';
const BLUE = '#3D9BE9';
const YELLOW = '#F2B544';
const CORAL = '#F06A5C';
const TEAL = '#2EA9A1';
const WHITE = '#FFFFFF';
const EASE = Easing.bezier(0.33, 1, 0.68, 1);

// =============================================================================
// reusable: LED cross-section (chip + phosphor dome + glow)
// =============================================================================
const LedCross: React.FC<{ bluePower: number; phosphorAlpha: number; whiteAlpha: number }> = ({ bluePower, phosphorAlpha, whiteAlpha }) => (
  <div style={{ position: 'absolute', left: 140, top: 500, width: 800, height: 700 }}>
    {/* glass bulb */}
    <div style={{ position: 'absolute', left: 100, top: 0, width: 600, height: 560, borderRadius: '300px 300px 40px 40px', border: `8px solid ${INK}`, background: '#EAF6FF', overflow: 'hidden' }}>
      {/* phosphor dome — the yellow layer */}
      <div style={{ position: 'absolute', left: 60, top: 60, right: 60, height: 300, borderRadius: '240px 240px 20px 20px', background: YELLOW, opacity: phosphorAlpha, border: `4px solid ${INK}` }} />
      {/* blue chip at bottom */}
      <div style={{ position: 'absolute', left: 240, top: 400, width: 180, height: 90, borderRadius: 12, background: BLUE, border: `4px solid ${INK}`, boxShadow: `0 0 ${40 * bluePower}px ${BLUE}` }} />
      {/* white light mix inside */}
      <div style={{ position: 'absolute', inset: 0, background: WHITE, opacity: whiteAlpha * 0.55 }} />
    </div>
    {/* leads */}
    <div style={{ position: 'absolute', left: 320, top: 560, width: 22, height: 110, background: INK }} />
    <div style={{ position: 'absolute', left: 470, top: 560, width: 22, height: 110, background: INK }} />
  </div>
);

// =============================================================================
// HOOK
// =============================================================================
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const glow = EASE(prog(f, 0, 60));
  return (
    <AbsoluteFill style={{ background: '#0F2233' }}>
      <LedCross bluePower={1} phosphorAlpha={0.85} whiteAlpha={glow} />
      <BigTitle warm lines={[{ text: 'LỚP VÀNG', color: YELLOW }, { text: 'TRONG LED?', color: WHITE }]} subtitle="BIẾN XANH THÀNH TRẮNG" y={215} size={100} />
      <Kicker text="MỞ VỎ BÓNG LED RA" at={2} until={80} color={YELLOW}  y={105} />
    </AbsoluteFill>
  );
};

// =============================================================================
// SETUP — chip emits blue only, narrow spectrum
// =============================================================================
const Setup: React.FC = () => {
  const f = useCurrentFrame();
  const p = EASE(prog(f, 10, 80));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="CHIP CHỈ PHÁT XANH" at={2} until={210} color={BLUE}  y={105} />
      <BigTitle lines={[{ text: 'ÁNH SÁNG XANH LAM', color: BLUE }]} y={215} size={86} warm />
      <div style={{ position: 'absolute', left: 140, top: 480, width: 800, height: 420, border: `8px solid ${INK}`, borderRadius: 24, background: '#EAF6FF', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 350, top: 150, width: 140, height: 120, background: BLUE, border: `4px solid ${INK}`, borderRadius: 12, boxShadow: `0 0 60px ${BLUE}` }} />
        {/* narrow blue spectrum bar */}
        <div style={{ position: 'absolute', left: 100, top: 330, width: 600 * p, height: 40, background: BLUE, borderRadius: 20 }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 980, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 42, color: INK }}>
        Một màu đơn lẻ → không có cảm giác "trắng tự nhiên"
      </div>
    </AbsoluteFill>
  );
};

// =============================================================================
// REVEAL — Stokes shift: phosphor absorbs blue, emits yellow
// =============================================================================
const Reveal: React.FC = () => {
  const f = useCurrentFrame(); // local, scene starts G(13.5)=405
  const flow = EASE(prog(f, 20, 200));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="YAG:Ce — PHOSPHOR" at={2} until={280} color={CORAL}  y={105} />
      <BigTitle lines={[{ text: 'HẤP THỤ XANH', color: BLUE }, { text: 'PHÁT RA VÀNG', color: YELLOW }]} y={215} size={84} />
      {/* photon flow diagram */}
      <div style={{ position: 'absolute', left: 100, top: 520, width: 880, height: 420, border: `8px solid ${INK}`, borderRadius: 24, background: '#F7FBFF' }}>
        {/* chip */}
        <div style={{ position: 'absolute', left: 60, top: 150, width: 230, height: 120, background: BLUE, border: `4px solid ${INK}`, borderRadius: 12, textAlign: 'center', fontFamily: 'sans-serif', fontWeight: 700, color: WHITE, fontSize: 28, lineHeight: '120px' }}>CHIP XANH</div>
        {/* arrow */}
        <div style={{ position: 'absolute', left: 280, top: 190, width: 220, height: 12, background: BLUE, opacity: 0.3 + 0.7 * flow }} />
        <div style={{ position: 'absolute', left: 480, top: 168, width: 0, height: 0, borderTop: '28px solid transparent', borderBottom: '28px solid transparent', borderLeft: `44px solid ${BLUE}`, opacity: flow }} />
        {/* phosphor layer */}
        <div style={{ position: 'absolute', left: 540, top: 90, width: 260, height: 260, background: YELLOW, border: `4px solid ${INK}`, borderRadius: 30, textAlign: 'center', fontFamily: 'sans-serif', fontWeight: 700, fontSize: 30, color: INK, lineHeight: '260px' }}>PHOSPHOR</div>
        {/* yellow emission */}
        <div style={{ position: 'absolute', left: 820, top: 150, width: 0, height: 0, borderTop: '28px solid transparent', borderBottom: '28px solid transparent', borderLeft: `48px solid ${YELLOW}`, opacity: flow }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1000, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 38, color: INK }}>
        Photon xanh bị hấp thụ → phát lại bước sóng dài hơn (vàng)
      </div>
    </AbsoluteFill>
  );
};

// =============================================================================
// TWIST — blue + yellow = white; colour temperature by thickness
// =============================================================================
const Twist: React.FC = () => {
  const f = useCurrentFrame(); // local, scene starts G(22.5)=675
  const thick = EASE(prog(f, 20, 200));
  return (
    <AbsoluteFill style={{ background: '#0F2233' }}>
      <Kicker text="CỘNG LẠI = TRẮNG" at={2} until={280} color={WHITE}  y={105} />
      <BigTitle lines={[{ text: 'XANH + VÀNG', color: WHITE }, { text: '= ÁNH SÁNG TRẮNG', color: YELLOW }]} y={215} size={84} />
      {/* layered light mix */}
      <div style={{ position: 'absolute', left: 90, top: 500, width: 900, height: 440, border: `8px solid ${INK}`, borderRadius: 30, background: '#0B1C2C', display: 'flex', overflow: 'hidden' }}>
        <div style={{ width: '50%', background: BLUE, opacity: 0.85 }} />
        <div style={{ width: '50%', background: YELLOW, opacity: 0.85 }} />
        <div style={{ position: 'absolute', inset: 0, background: WHITE, opacity: 0.2 }} />
      </div>
      {/* thickness slider */}
      <div style={{ position: 'absolute', left: 100, top: 1010, fontFamily: 'sans-serif', fontSize: 40, color: WHITE }}>Mỏng → lạnh (6500K)</div>
      <div style={{ position: 'absolute', left: 140, top: 1080, width: 800, height: 44, background: '#334', borderRadius: 22 }}>
        <div style={{ width: `${40 + 50 * thick}%`, height: '100%', background: YELLOW, borderRadius: 22 }} />
      </div>
      <div style={{ position: 'absolute', left: 100, top: 1150, fontFamily: 'sans-serif', fontSize: 40, color: WHITE }}>Dày → ấm (2700K)</div>
      <Stamp text="ĐÚNG CÁCH LED TRẮNG" at={210} x={540} y={1320} rotate={-5} />
    </AbsoluteFill>
  );
};

// =============================================================================
// LOOP
// =============================================================================
const Loop: React.FC = () => {
  const f = useCurrentFrame();
  const settle = 1.06 - 0.06 * EASE(prog(f, 0, 120));
  return (
    <AbsoluteFill style={{ background: '#0F2233', transform: `scale(${settle})` }}>
      <LedCross bluePower={1} phosphorAlpha={0.85} whiteAlpha={1} />
      <BigTitle warm lines={[{ text: 'LỚP VÀNG', color: YELLOW }, { text: 'TRONG LED?', color: WHITE }]} subtitle="BIẾN XANH THÀNH TRẮNG" y={215} size={100} />
    </AbsoluteFill>
  );
};

const Short32Phosphor: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <ShortsBackdrop base={PAPER} glow="#FFF6E4" />
    <Sequence from={0} durationInFrames={165}><Hook /></Sequence>
    <Sequence from={165} durationInFrames={240}><Setup /></Sequence>
    <Sequence from={405} durationInFrames={270}><Reveal /></Sequence>
    <Sequence from={675} durationInFrames={315}><Twist /></Sequence>
    <Sequence from={990} durationInFrames={240}><Loop /></Sequence>
    <Sequence from={1230} durationInFrames={270}><Loop /></Sequence>
    <Captions lines={VO} y={1500} plate accent={YELLOW} />
    <ProgressBar color={YELLOW} />
  </AbsoluteFill>
);

export default Short32Phosphor;
