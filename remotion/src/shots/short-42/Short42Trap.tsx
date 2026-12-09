import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, ShortsBackdrop, Stamp, prog } from '../../lib/shorts';
import { VO } from './vo.gen';

export const compositionConfig = {
  id: 'Short42Trap', durationInSeconds: 50, fps: 30, width: 1080, height: 1920,
};

const NAVY = '#0E131F', PANEL = '#151B28';
const AMBER = '#F5A623', PALE = '#FCE8A6';
const CYAN = '#4ECDC4', MINT = '#64DFDF';
const CORAL = '#FF6B6B', WHITE = '#FFFFFF';
const EASE = Easing.bezier(0.33, 1, 0.68, 1);

// P-trap cross-section with water seal (reusable)
const Trap: React.FC<{ water: number; gasBlocked: boolean; scale: number }> = ({ water, gasBlocked, scale }) => (
  <div style={{ position: 'absolute', left: 200, top: 500, width: 680, height: 800, transform: `scale(${scale})`, transformOrigin: '50% 50%' }}>
    {/* pipe U shape drawn with borders */}
    <div style={{ position: 'absolute', left: 160, top: 100, width: 120, height: 360, border: `10px solid ${CYAN}`, borderBottom: 'none', borderRadius: '60px 60px 0 0', background: 'transparent' }} />
    <div style={{ position: 'absolute', left: 160, top: 420, width: 360, height: 120, border: `10px solid ${CYAN}`, borderTop: 'none', borderRadius: '0 0 60px 60px' }} />
    <div style={{ position: 'absolute', left: 400, top: 180, width: 120, height: 360, border: `10px solid ${CYAN}`, borderBottom: 'none', borderRadius: '60px 60px 0 0' }} />
    {/* water in the U */}
    <div style={{ position: 'absolute', left: 170, top: 420 + (1 - water) * 120, width: 340, height: 110 * water, background: MINT, opacity: 0.55, borderRadius: 20 }} />
    {/* sewer gas arrows from right */}
    {[0, 1].map((i) => (
      <div key={i} style={{ position: 'absolute', left: 560, top: 300 + i * 60, width: 90, height: 20, background: CORAL, opacity: gasBlocked ? 0.35 : 0.9, borderRadius: 10 }} />
    ))}
    {!gasBlocked && <div style={{ position: 'absolute', left: 200, top: 180, width: 0, height: 0, borderLeft: '30px solid transparent', borderRight: '30px solid transparent', borderBottom: `50px solid ${CORAL}` }} />}
  </div>
);

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Trap water={1} gasBlocked={true} scale={0.94 + 0.06 * EASE(prog(f, 0, 45))} />
      <BigTitle warm lines={[{ text: 'ỐNG CONG CHẶN GÌ?', color: PALE }]} subtitle="DƯỚI BỒN RỬA KHÔNG CHỈ ĐỂ THOÁT NƯỚC" y={180} size={88} />
      <Kicker text="KHÍ TỪ CỐNG TRÀN LÊN?" at={2} until={95} color={CORAL} y={105} />
    </AbsoluteFill>
  );
};

const Setup: React.FC = () => {
  const f = useCurrentFrame();
  const fill = EASE(prog(f, 20, 130));
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Kicker text="NẮP NƯỚC" at={2} until={230} color={CYAN} y={105} />
      <BigTitle warm lines={[{ text: 'NƯỚC ĐỌNG LẠI', color: MINT }]} y={180} size={92} />
      <div style={{ position: 'absolute', left: 200, top: 520, width: 680, height: 720, border: `8px solid ${CYAN}`, borderRadius: 24, background: PANEL }}>
        <div style={{ position: 'absolute', left: 100, top: 300, width: 480, height: 160 * fill, borderRadius: 20, background: MINT, opacity: 0.5 }} />
        <div style={{ position: 'absolute', left: 100, top: 80, fontFamily: 'sans-serif', fontSize: 38, color: WHITE }}>Nước chảy qua... rồi đọng lại ở khúc U</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1260, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 36, color: WHITE }}>
        Lượng nước nhỏ tạo thành một nắp kín
      </div>
    </AbsoluteFill>
  );
};

const Reveal: React.FC = () => {
  const f = useCurrentFrame();
  const push = EASE(prog(f, 30, 210));
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Kicker text="KHÍ CỐNG" at={2} until={290} color={CORAL} y={105} />
      <BigTitle warm lines={[{ text: 'KHÍ ĐỘC BỊ CHẶN', color: CORAL }]} y={180} size={92} />
      <div style={{ position: 'absolute', left: 120, top: 540, width: 840, height: 620, border: `8px solid ${CYAN}`, borderRadius: 24, background: PANEL }}>
        {/* gas from right */}
        {[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', right: 20 + i * 30, top: 200 + i * 90, width: 160 + 40 * push, height: 24, background: CORAL, opacity: 0.75, borderRadius: 12 }} />)}
        {/* water seal barrier */}
        <div style={{ position: 'absolute', left: 220, top: 380, width: 420, height: 110, borderRadius: 20, background: MINT, opacity: 0.6 }} />
        <div style={{ position: 'absolute', left: 60, top: 80, fontFamily: 'sans-serif', fontSize: 36, color: MINT }}>NẮP NƯỚC CHẶN KHÍ</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1200, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 36, color: WHITE }}>
        H₂S mùi trứng thối, dễ cháy — không được vào nhà
      </div>
    </AbsoluteFill>
  );
};

const Twist: React.FC = () => {
  const f = useCurrentFrame();
  const dry = EASE(prog(f, 30, 170));
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Kicker text="BỐC HƠI" at={2} until={260} color={AMBER} y={105} />
      <BigTitle warm lines={[{ text: 'NƯỚC BAY HẾT → MÙI TRÀN', color: CORAL }]} y={180} size={80} />
      <Trap water={1 - dry} gasBlocked={dry < 0.5} scale={0.72} />
      {/* evaporation particles */}
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 420 + (i % 3) * 60, top: 900 - i * 70 * dry, width: 20, height: 20, borderRadius: 10, background: MINT, opacity: 0.5 * dry }} />
      ))}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1230, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 36, color: WHITE }}>
        Bồn ít dùng → cạn nắp → có mùi hôi
      </div>
    </AbsoluteFill>
  );
};

const Twist2: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <Kicker text="CỨ ĐỔ THÊM NƯỚC" at={2} until={260} color={PALE} y={105} />
    <BigTitle warm lines={[{ text: 'NẮP LẠI KÍN', color: PALE }]} y={180} size={96} />
    <Trap water={1} gasBlocked={true} scale={0.72} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1230, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 36, color: WHITE }}>
      Phát minh từ năm 1775, vẫn cứu nhà bạn mỗi ngày
    </div>
    <Stamp text="WATER SEAL" at={160} x={540} y={1380} rotate={-6} />
  </AbsoluteFill>
);

const Loop: React.FC = () => {
  const f = useCurrentFrame();
  const settle = 1.06 - 0.06 * EASE(prog(f, 0, 120));
  return (
    <AbsoluteFill style={{ background: NAVY, transform: `scale(${settle})` }}>
      <Trap water={1} gasBlocked={true} scale={0.94} />
      <BigTitle warm lines={[{ text: 'ỐNG CONG CHẶN GÌ?', color: PALE }]} subtitle="DƯỚI BỒN RỬA KHÔNG CHỈ ĐỂ THOÁT NƯỚC" y={180} size={88} />
    </AbsoluteFill>
  );
};

const Short42Trap: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <ShortsBackdrop base={NAVY} glow={PANEL} />
    <Sequence from={0} durationInFrames={225}><Hook /></Sequence>
    <Sequence from={225} durationInFrames={225}><Setup /></Sequence>
    <Sequence from={450} durationInFrames={345}><Reveal /></Sequence>
    <Sequence from={795} durationInFrames={255}><Twist /></Sequence>
    <Sequence from={1050} durationInFrames={240}><Twist2 /></Sequence>
    <Sequence from={1290} durationInFrames={210}><Loop /></Sequence>
    <Captions lines={VO} y={1500} plate accent={AMBER} />
    <ProgressBar color={AMBER} />
  </AbsoluteFill>
);

export default Short42Trap;
