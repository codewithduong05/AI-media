import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, ShortsBackdrop, Stamp, prog } from '../../lib/shorts';
import { VO } from './vo.gen';

export const compositionConfig = {
  id: 'Short41Iron', durationInSeconds: 50, fps: 30, width: 1080, height: 1920,
};

const NAVY = '#0E131F', PANEL = '#151B28';
const AMBER = '#F5A623', PALE = '#FCE8A6';
const CYAN = '#4ECDC4', MINT = '#64DFDF';
const CORAL = '#FF6B6B', WHITE = '#FFFFFF';
const EASE = Easing.bezier(0.33, 1, 0.68, 1);

// Iron with indicator lamp (reusable hook + loop)
const Iron: React.FC<{ on: number; scale: number }> = ({ on, scale }) => (
  <div style={{ position: 'absolute', left: 240, top: 560, width: 600, height: 620, transform: `scale(${scale})`, transformOrigin: '50% 80%' }}>
    {/* soleplate */}
    <div style={{ position: 'absolute', left: 40, top: 380, width: 520, height: 110, borderRadius: '20px 20px 120px 120px', background: '#243247', border: `6px solid ${CYAN}` }} />
    {/* body */}
    <div style={{ position: 'absolute', left: 120, top: 150, width: 360, height: 260, borderRadius: '120px 120px 30px 30px', background: PANEL, border: `6px solid ${CYAN}` }} />
    {/* indicator lamp */}
    <div style={{ position: 'absolute', left: 270, top: 220, width: 60, height: 60, borderRadius: 30, background: on > 0.5 ? AMBER : '#33404F', boxShadow: on > 0.5 ? `0 0 50px ${AMBER}` : 'none' }} />
  </div>
);

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const on = 1 - EASE(prog(f, 30, 110));
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Iron on={on} scale={0.95 + 0.05 * EASE(prog(f, 0, 45))} />
      <BigTitle warm lines={[{ text: 'TỰ NGẮT ĐIỆN?', color: PALE }]} subtitle="KHÔNG CÓ CHIP — CHỈ MỘT MIẾNG KIM LOẠI" y={180} size={92} />
      <Kicker text="BÀN ỦI ĐỂ QUÊN" at={2} until={95} color={AMBER} y={105} />
    </AbsoluteFill>
  );
};

const Setup: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <Kicker text="CÔNG TẮC NHIỆT" at={2} until={230} color={CYAN} y={105} />
    <BigTitle warm lines={[{ text: 'THANH BIMETAL', color: PALE }]} y={180} size={94} />
    {/* bimetal strip + contact */}
    <div style={{ position: 'absolute', left: 120, top: 540, width: 840, height: 580, border: `8px solid ${CYAN}`, borderRadius: 24, background: PANEL }}>
      <div style={{ position: 'absolute', left: 150, top: 280, width: 500, height: 40, borderRadius: 20, background: AMBER, transform: 'rotate(-4deg)' }} />
      <div style={{ position: 'absolute', left: 660, top: 250, width: 40, height: 100, background: MINT, borderRadius: 8 }} />
      <div style={{ position: 'absolute', left: 60, top: 120, fontFamily: 'sans-serif', fontSize: 36, color: WHITE }}>Nóng → giãn nở · Nguội → co lại</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1180, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 36, color: WHITE }}>
      Hai kim loại ghép lại → tự cong khi nhiệt đổi
    </div>
  </AbsoluteFill>
);

const Reveal: React.FC = () => {
  const f = useCurrentFrame(); // local, scene starts G(14.5)=435
  const cycle = (Math.sin(f / 22) + 1) / 2;
  const bend = 20 * cycle;
  const isOn = cycle < 0.5;
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Kicker text="VÒNG BẬT — TẮT" at={2} until={300} color={CORAL} y={105} />
      <BigTitle warm lines={[{ text: 'CONG LÊN → MỞ MẠCH', color: CORAL }, { text: 'CO LẠI → ĐÓNG MẠCH', color: CYAN }]} y={180} size={78} />
      <div style={{ position: 'absolute', left: 120, top: 540, width: 840, height: 620, border: `8px solid ${CYAN}`, borderRadius: 24, background: PANEL }}>
        <div style={{ position: 'absolute', left: 200, top: 300, width: 480, height: 36, borderRadius: 18, background: isOn ? AMBER : CORAL, transform: `rotate(${-bend / 6}deg)` }} />
        <div style={{ position: 'absolute', left: 700, top: 280, width: 40, height: 100, background: MINT, opacity: isOn ? 1 : 0.3, borderRadius: 8 }} />
        <div style={{ position: 'absolute', left: 60, top: 100, fontFamily: 'sans-serif', fontSize: 40, color: isOn ? AMBER : CORAL }}>{isOn ? 'ĐIỆN CHẠY' : 'ĐIỆN CẮT'}</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1200, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 36, color: WHITE }}>
        Đế nóng → cắt · đế nguội → bật lại
      </div>
    </AbsoluteFill>
  );
};

const Twist: React.FC = () => {
  const f = useCurrentFrame();
  const wave = Math.sin(f / 12);
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Kicker text="GIỮ NHIỆT ỔN ĐỊNH" at={2} until={250} color={PALE} y={105} />
      <BigTitle warm lines={[{ text: '121–182 °C', color: PALE }]} y={180} size={96} />
      {/* temperature chart with oscillation */}
      <div style={{ position: 'absolute', left: 90, top: 540, width: 900, height: 560, border: `8px solid ${CYAN}`, borderRadius: 24, background: PANEL }}>
        <div style={{ position: 'absolute', left: 80, top: 80, bottom: 80, width: 4, background: MINT }} />
        <div style={{ position: 'absolute', left: 80, right: 60, top: 280, height: 4, background: CORAL, opacity: 0.6 }} />
        {Array.from({ length: 30 }, (_, i) => {
          const x = 100 + i * 25;
          const y = 280 + 60 * Math.sin((i + f / 8) * 0.5);
          return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 16, height: 16, borderRadius: 8, background: AMBER, opacity: 0.8 }} />;
        })}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1140, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 36, color: WHITE }}>
        Chọn lụa, len hay cotton — chỉ cần vặn nút
      </div>
    </AbsoluteFill>
  );
};

const Twist2: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <Kicker text="CÔNG TẮC THỨ HAI" at={2} until={260} color={CORAL} y={105} />
    <BigTitle warm lines={[{ text: 'ĐỂ YÊN 10–15 PHÚT', color: CORAL }, { text: '→ NGẮT HẲN', color: PALE }]} y={180} size={82} />
    {/* timer */}
    <div style={{ position: 'absolute', left: 290, top: 540, width: 500, height: 500, borderRadius: 250, border: `12px solid ${CYAN}`, background: PANEL, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontFamily: 'sans-serif', fontSize: 150, fontWeight: 800, color: AMBER }}>0</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1100, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 38, color: WHITE }}>
      Chống cháy, tiết kiệm điện, không cần ai nhớ tắt
    </div>
    <Stamp text="AUTO OFF" at={160} x={540} y={1260} rotate={-6} />
  </AbsoluteFill>
);

const Loop: React.FC = () => {
  const f = useCurrentFrame();
  const settle = 1.06 - 0.06 * EASE(prog(f, 0, 120));
  return (
    <AbsoluteFill style={{ background: NAVY, transform: `scale(${settle})` }}>
      <Iron on={0.8} scale={0.95} />
      <BigTitle warm lines={[{ text: 'TỰ NGẮT ĐIỆN?', color: PALE }]} subtitle="KHÔNG CÓ CHIP — CHỈ MỘT MIẾNG KIM LOẠI" y={180} size={92} />
    </AbsoluteFill>
  );
};

const Short41Iron: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <ShortsBackdrop base={NAVY} glow={PANEL} />
    <Sequence from={0} durationInFrames={210}><Hook /></Sequence>
    <Sequence from={210} durationInFrames={225}><Setup /></Sequence>
    <Sequence from={435} durationInFrames={360}><Reveal /></Sequence>
    <Sequence from={795} durationInFrames={240}><Twist /></Sequence>
    <Sequence from={1035} durationInFrames={255}><Twist2 /></Sequence>
    <Sequence from={1290} durationInFrames={210}><Loop /></Sequence>
    <Captions lines={VO} y={1500} plate accent={AMBER} />
    <ProgressBar color={AMBER} />
  </AbsoluteFill>
);

export default Short41Iron;
