import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, ShortsBackdrop, Stamp, prog } from '../../lib/shorts';
import { VO } from './vo.gen';

export const compositionConfig = {
  id: 'Short40Glass', durationInSeconds: 50, fps: 30, width: 1080, height: 1920,
};

const NAVY = '#0E131F', PANEL = '#151B28';
const AMBER = '#F5A623', PALE = '#FCE8A6';
const CYAN = '#4ECDC4', MINT = '#64DFDF';
const CORAL = '#FF6B6B', WHITE = '#FFFFFF';
const EASE = Easing.bezier(0.33, 1, 0.68, 1);

// Cracked windshield with spider-web pattern (reusable hook + loop)
const CrackedGlass: React.FC<{ intact: number; scale: number }> = ({ intact, scale }) => (
  <div style={{ position: 'absolute', left: 90, top: 520, width: 900, height: 700, transform: `scale(${scale})`, transformOrigin: '50% 50%' }}>
    <div style={{ position: 'absolute', inset: 0, borderRadius: 40, background: 'rgba(78,205,196,0.06)', border: `8px solid ${CYAN}`, overflow: 'hidden' }}>
      {/* spider-web cracks */}
      {Array.from({ length: 10 }, (_, i) => {
        const a = i * 36 * Math.PI / 180;
        return <div key={i} style={{ position: 'absolute', left: 450, top: 350, width: 320, height: 4, background: CORAL, opacity: 0.35 + 0.5 * (1 - intact), transformOrigin: '0 50%', transform: `rotate(${a}rad)` }} />;
      })}
      {[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: 450 - (80 + i * 90), top: 350 - (80 + i * 90), width: 160 + i * 180, height: 160 + i * 180, borderRadius: '50%', border: `3px solid ${CORAL}`, opacity: 0.25 + 0.4 * (1 - intact) }} />)}
      {/* impact point */}
      <div style={{ position: 'absolute', left: 425, top: 325, width: 50, height: 50, borderRadius: 25, background: CORAL, opacity: 0.7 }} />
    </div>
  </div>
);

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <CrackedGlass intact={0.4 + 0.6 * EASE(prog(f, 15, 80))} scale={0.95 + 0.05 * EASE(prog(f, 0, 45))} />
      <BigTitle warm lines={[{ text: 'VỠ MÀ KHÔNG RƠI?', color: PALE }]} subtitle="KÍNH CHẮN GIÓ GIỮ BẰNG CÁI GÌ?" y={180} size={88} />
      <Kicker text="VIÊN ĐÁ ĐẬP VÀO" at={2} until={95} color={CORAL} y={105} />
    </AbsoluteFill>
  );
};

const Setup: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <Kicker text="CẤU TRÚC SANDWICH" at={2} until={230} color={CYAN} y={105} />
    <BigTitle warm lines={[{ text: 'KÍNH / NHỰA / KÍNH', color: PALE }]} y={180} size={90} />
    {/* cross-section stack */}
    <div style={{ position: 'absolute', left: 140, top: 540, width: 800, height: 640 }}>
      <div style={{ position: 'absolute', left: 0, top: 80, width: '100%', height: 150, background: 'rgba(78,205,196,.22)', border: `6px solid ${CYAN}`, borderRadius: 16, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 38, color: WHITE, lineHeight: '150px' }}>LỚP KÍNH</div>
      <div style={{ position: 'absolute', left: 0, top: 250, width: '100%', height: 140, background: AMBER, opacity: 0.85, border: `6px solid ${PALE}`, borderRadius: 16, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 36, color: NAVY, fontWeight: 700, lineHeight: '140px' }}>LỚP NHỰA PVB</div>
      <div style={{ position: 'absolute', left: 0, top: 410, width: '100%', height: 150, background: 'rgba(78,205,196,.22)', border: `6px solid ${CYAN}`, borderRadius: 16, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 38, color: WHITE, lineHeight: '150px' }}>LỚP KÍNH</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1250, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 36, color: WHITE }}>
      Kính dán an toàn — lớp nhựa ở giữa giữ các mảnh
    </div>
  </AbsoluteFill>
);

const Reveal: React.FC = () => {
  const f = useCurrentFrame();
  const crack = EASE(prog(f, 30, 200));
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Kicker text="KHI VA CHẠM" at={2} until={280} color={CORAL} y={105} />
      <BigTitle warm lines={[{ text: 'MẠNG NHỆN HÌNH THÀNH', color: CORAL }]} y={180} size={84} />
      <div style={{ position: 'absolute', left: 120, top: 540, width: 840, height: 600, border: `8px solid ${CYAN}`, borderRadius: 30, background: PANEL, overflow: 'hidden' }}>
        {Array.from({ length: 12 }, (_, i) => {
          const a = i * 30 * Math.PI / 180;
          return <div key={i} style={{ position: 'absolute', left: 420, top: 300, width: 360 * crack, height: 4, background: CORAL, transformOrigin: '0 50%', transform: `rotate(${a}rad)` }} />;
        })}
        {/* plastic layer holding pieces */}
        <div style={{ position: 'absolute', left: 0, top: 292, width: '100%', height: 16, background: AMBER, opacity: 0.9 }} />
        <div style={{ position: 'absolute', left: 40, top: 40, fontFamily: 'sans-serif', fontSize: 34, color: AMBER }}>NHỰA GIỮ CÁC MẢNH LẠI</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1180, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 36, color: WHITE }}>
        Vỡ theo mạng nhện nhưng không văng mảnh sắc
      </div>
    </AbsoluteFill>
  );
};

const Twist: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <Kicker text="BẢO VỆ NGƯỜI LÁI" at={2} until={260} color={PALE} y={105} />
    <BigTitle warm lines={[{ text: 'CHẶN ĐẦU, GIỮ TẦM NHÌN', color: PALE }]} y={180} size={80} />
    {/* head silhouette stopped by glass */}
    <div style={{ position: 'absolute', left: 600, top: 600, width: 260, height: 320, borderRadius: 130, background: '#243247', border: `6px solid ${CYAN}` }} />
    <div style={{ position: 'absolute', left: 420, top: 640, width: 40, height: 240, background: AMBER, opacity: 0.9 }} />
    <div style={{ position: 'absolute', left: 120, top: 620, fontFamily: 'sans-serif', fontSize: 40, color: WHITE, maxWidth: 260 }}>LỚP NHỰA CHẶN LẠI</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 36, color: WHITE }}>
      Vẫn nhìn được đường để lái đến chỗ an toàn
    </div>
    <Stamp text="SURVIVE" at={170} x={540} y={1320} rotate={-6} />
  </AbsoluteFill>
);

const Twist2: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <Kicker text="SO VỚI KÍNH CƯỜNG LỰC" at={2} until={260} color={MINT} y={105} />
    <BigTitle warm lines={[{ text: 'VỠ THÀNH HẠT LI TI', color: MINT }]} y={180} size={86} />
    <div style={{ position: 'absolute', left: 120, top: 540, width: 840, height: 560, border: `8px solid ${MINT}`, borderRadius: 24, background: PANEL }}>
      {Array.from({ length: 40 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 60 + (i * 79) % 720, top: 60 + (i * 53) % 440, width: 18, height: 18, borderRadius: 9, background: MINT, opacity: 0.6 }} />
      ))}
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1140, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 36, color: WHITE }}>
      An toàn nhưng che kín tầm nhìn → không dùng cho chắn gió
    </div>
  </AbsoluteFill>
);

const Loop: React.FC = () => {
  const f = useCurrentFrame();
  const settle = 1.06 - 0.06 * EASE(prog(f, 0, 120));
  return (
    <AbsoluteFill style={{ background: NAVY, transform: `scale(${settle})` }}>
      <CrackedGlass intact={1} scale={0.95} />
      <BigTitle warm lines={[{ text: 'VỠ MÀ KHÔNG RƠI?', color: PALE }]} subtitle="KÍNH CHẮN GIÓ GIỮ BẰNG CÁI GÌ?" y={180} size={88} />
    </AbsoluteFill>
  );
};

const Short40Glass: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <ShortsBackdrop base={NAVY} glow={PANEL} />
    <Sequence from={0} durationInFrames={195}><Hook /></Sequence>
    <Sequence from={195} durationInFrames={270}><Setup /></Sequence>
    <Sequence from={465} durationInFrames={300}><Reveal /></Sequence>
    <Sequence from={765} durationInFrames={285}><Twist /></Sequence>
    <Sequence from={1050} durationInFrames={240}><Twist2 /></Sequence>
    <Sequence from={1290} durationInFrames={210}><Loop /></Sequence>
    <Captions lines={VO} y={1500} plate accent={AMBER} />
    <ProgressBar color={AMBER} />
  </AbsoluteFill>
);

export default Short40Glass;
