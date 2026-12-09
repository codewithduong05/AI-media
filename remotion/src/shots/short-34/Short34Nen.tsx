import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, ShortsBackdrop, Stamp, prog } from '../../lib/shorts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'Short34Nen', durationInSeconds: 50, fps: 30, width: 1080, height: 1920,
};

const INK = '#24232B';
const PAPER = '#FFF6E4';
const CORAL = '#F06A5C';
const YELLOW = '#F2B544';
const TEAL = '#2EA9A1';
const BLUE = '#3D9BE9';
const WHITE = '#FFFFFF';
const EASE = Easing.bezier(0.33, 1, 0.68, 1);

// =============================================================================
// Flame + candle (reusable)
// =============================================================================
const Candle: React.FC<{ flameOn: number; vapor: number }> = ({ flameOn, vapor }) => (
  <div style={{ position: 'absolute', left: 340, top: 430, width: 400, height: 1200 }}>
    {/* flame outer */}
    {flameOn > 0 && (
      <div style={{ position: 'absolute', left: 145, top: 0, width: 110, height: 260, borderRadius: '90px 90px 30px 30px', background: YELLOW, opacity: 0.9 * flameOn, transform: 'rotate(45deg) scale(0.8)', filter: 'blur(1px)', boxShadow: `0 0 80px 20px ${YELLOW}` }} />
    )}
    {/* blue base zone */}
    {flameOn > 0 && (
      <div style={{ position: 'absolute', left: 168, top: 185, width: 64, height: 80, borderRadius: 40, background: BLUE, opacity: 0.8 * flameOn }} />
    )}
    {/* vapor rising */}
    {Array.from({ length: 6 }, (_, i) => (
      <div key={i} style={{ position: 'absolute', left: 180 + (i % 2) * 24, top: 240 - i * 42, width: 30, height: 30, borderRadius: 15, background: '#D8E2E8', opacity: vapor * (0.6 - i * 0.08) }} />
    ))}
    {/* wick */}
    <div style={{ position: 'absolute', left: 190, top: 250, width: 20, height: 180, background: INK }} />
    {/* wax body */}
    <div style={{ position: 'absolute', left: 80, top: 400, width: 240, height: 700, background: '#FFF4D8', border: `8px solid ${INK}`, borderRadius: '20px 20px 8px 8px' }} />
    {/* melted wax pool */}
    <div style={{ position: 'absolute', left: 90, top: 410, width: 220, height: 60, background: '#F6E1A8', borderRadius: 12 }} />
  </div>
);

// =============================================================================
// HOOK
// =============================================================================
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const rise = EASE(prog(f, 0, 90));
  return (
    <AbsoluteFill style={{ background: '#241E18' }}>
      <Candle flameOn={1} vapor={rise} />
      <BigTitle warm lines={[{ text: 'SÁP LỎNG', color: YELLOW }, { text: 'BIẾN THÀNH GÌ?', color: WHITE }]} subtitle="TIM NẾN HÚT — LỬA LẠI ĐỐT HƠI" y={215} size={92} />
      <Kicker text="CẬN CẢNH NGỌN NẾN" at={2} until={90} color={YELLOW}  y={105} />
    </AbsoluteFill>
  );
};

// =============================================================================
// SETUP — capillary action in the wick
// =============================================================================
const Setup: React.FC = () => {
  const f = useCurrentFrame();
  const rise = EASE(prog(f, 20, 170));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="MAO DẪN" at={2} until={270} color={TEAL}  y={105} />
      <BigTitle lines={[{ text: 'SÁP TỰ "TRÈO" LÊN', color: INK }]} y={215} size={86} warm />
      {/* wick cross-section with fibers */}
      <div style={{ position: 'absolute', left: 140, top: 480, width: 800, height: 620, border: `8px solid ${INK}`, borderRadius: 24, background: '#FFF9EC' }}>
        {/* wick fibers */}
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 330 + i * 70, top: 80, width: 26, height: 460, background: '#C9BBA2', borderRadius: 13 }} />
        ))}
        {/* rising liquid wax */}
        <div style={{ position: 'absolute', left: 320, top: 540 - 400 * rise, width: 400, height: 60 + 400 * rise, background: '#F6D98A', opacity: 0.75, borderRadius: 20 }} />
        {/* droplet arrow */}
        <div style={{ position: 'absolute', left: 90, top: 200, fontFamily: 'sans-serif', fontSize: 46, color: TEAL }}>↑</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1160, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 40, color: INK }}>
        Sợi bông có vô số mao quản → hút sáp lỏng lên
      </div>
    </AbsoluteFill>
  );
};

// =============================================================================
// REVEAL — liquid wax vaporizes; wax vapor burns with oxygen
// =============================================================================
const Reveal: React.FC = () => {
  const f = useCurrentFrame();
  const vap = EASE(prog(f, 20, 200));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="CHÁY HƠI SÁP" at={2} until={340} color={CORAL}  y={105} />
      <BigTitle lines={[{ text: 'SÁP LỎNG → HƠI', color: CORAL }, { text: '→ NGỌN LỬA', color: YELLOW }]} y={215} size={86} />
      {/* mini diagram */}
      <div style={{ position: 'absolute', left: 90, top: 490, width: 900, height: 500, border: `8px solid ${INK}`, borderRadius: 24, background: '#FFF9EC', overflow: 'hidden' }}>
        {/* pool */}
        <div style={{ position: 'absolute', left: 80, top: 380, width: 740, height: 80, background: '#F6D98A', border: `4px solid ${INK}`, borderRadius: 12 }} />
        {/* wick */}
        <div style={{ position: 'absolute', left: 420, top: 120, width: 30, height: 280, background: INK }} />
        {/* vapor rising under flame */}
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 405 + (i % 2) * 30, top: 260 - i * 55, width: 60, height: 60, borderRadius: 30, background: '#C8D6DF', opacity: vap * (0.8 - i * 0.15) }} />
        ))}
        {/* flame */}
        <div style={{ position: 'absolute', left: 390, top: 30, width: 90, height: 140, borderRadius: '70px 70px 20px 20px', background: YELLOW, opacity: 0.85, transform: 'rotate(45deg) scale(0.75)' }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1040, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 40, color: INK }}>
        Hơi sáp + oxy → nhiệt, ánh sáng, CO₂ + H₂O
      </div>
    </AbsoluteFill>
  );
};

// =============================================================================
// TWIST — smoke relights (Faraday's classic demonstration)
// =============================================================================
const Twist: React.FC = () => {
  const f = useCurrentFrame(); // local, scene starts G(25.5)=765
  const stage = prog(f, 30, 180);
  const flameOn = stage < 0.5 ? 0 : 1;
  return (
    <AbsoluteFill style={{ background: '#241E18' }}>
      <Kicker text="BẰNG CHỨNG CỦA FARADAY" at={2} until={310} color={YELLOW}  y={105} />
      <BigTitle lines={[{ text: "THỔI TẮT NẾN", color: WHITE }, { text: 'CHÂM LỬA VÀO KHÓI', color: YELLOW }]} y={215} size={80} />
      <Candle flameOn={flameOn} vapor={1} />
      {/* smoke trail going up */}
      <div style={{ position: 'absolute', left: 505, top: 200, width: 70, height: 220, background: '#E8EEF2', opacity: 0.55, borderRadius: 40, filter: 'blur(6px)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1200, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 40, color: WHITE }}>
        Khói trắng chính là hơi sáp chưa kịp cháy
      </div>
      <Stamp text="CHÁY NGƯỢC XUỐNG" at={190} x={540} y={1380} rotate={-6} />
    </AbsoluteFill>
  );
};

// =============================================================================
// ZONES — blue oxygen-rich base vs yellow glowing soot
// =============================================================================
const Zones: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <Kicker text="GIẢI PHẪU NGỌN LỬA" at={2} until={260} color={CORAL}  y={105} />
    <BigTitle lines={[{ text: 'VÙNG XANH — VÙNG VÀNG', color: INK }]} y={215} size={80} warm />
    <div style={{ position: 'absolute', left: 140, top: 500, width: 800, height: 620, border: `8px solid ${INK}`, borderRadius: 24, background: '#FFF9EC' }}>
      {/* flame zones stacked */}
      <div style={{ position: 'absolute', left: 280, top: 80, width: 240, height: 220, borderRadius: '120px 120px 20px 20px', background: YELLOW, opacity: 0.9, transform: 'rotate(4deg)' }} />
      <div style={{ position: 'absolute', left: 320, top: 280, width: 160, height: 180, borderRadius: 80, background: '#F6E1A8' }} />
      <div style={{ position: 'absolute', left: 350, top: 360, width: 100, height: 90, borderRadius: 50, background: BLUE }} />
      <div style={{ position: 'absolute', left: 60, top: 120, fontFamily: 'sans-serif', fontSize: 40, color: INK }}>VÀNG: hạt than nóng phát sáng</div>
      <div style={{ position: 'absolute', left: 60, top: 620, fontFamily: 'sans-serif', fontSize: 40, color: BLUE }}>XANH: oxy dư, cháy sạch</div>
    </div>
  </AbsoluteFill>
);

// =============================================================================
// LOOP
// =============================================================================
const Loop: React.FC = () => {
  const f = useCurrentFrame();
  const settle = 1.06 - 0.06 * EASE(prog(f, 0, 120));
  return (
    <AbsoluteFill style={{ background: '#241E18', transform: `scale(${settle})` }}>
      <Candle flameOn={1} vapor={1} />
      <BigTitle warm lines={[{ text: 'SÁP LỎNG', color: YELLOW }, { text: 'BIẾN THÀNH GÌ?', color: WHITE }]} subtitle="TIM NẾN HÚT — LỬA LẠI ĐỐT HƠI" y={215} size={92} />
    </AbsoluteFill>
  );
};

const Short34Nen: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <ShortsBackdrop base={PAPER} glow="#FFF6E4" />
    <Sequence from={0} durationInFrames={210}><Hook /></Sequence>
    <Sequence from={210} durationInFrames={255}><Setup /></Sequence>
    <Sequence from={465} durationInFrames={300}><Reveal /></Sequence>
    <Sequence from={765} durationInFrames={300}><Twist /></Sequence>
    <Sequence from={1065} durationInFrames={240}><Zones /></Sequence>
    <Sequence from={1305} durationInFrames={195}><Loop /></Sequence>
    <Captions lines={VO} y={1500} plate accent={YELLOW} />
    <ProgressBar color={YELLOW} />
  </AbsoluteFill>
);

export default Short34Nen;
