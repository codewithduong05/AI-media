import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, ShortsBackdrop, Stamp, prog } from '../../lib/shorts';
import { VO } from './vo.gen';

export const compositionConfig = {
  id: 'Short37Lights', durationInSeconds: 50, fps: 30, width: 1080, height: 1920,
};

const INK = '#24232B', PAPER = '#FFF6E4', NIGHT = '#10243A', CORAL = '#F06A5C', MUSTARD = '#F2B544', TEAL = '#2EA9A1', WHITE = '#FFFFFF';
const EASE = Easing.bezier(0.33, 1, 0.68, 1);

// Cabin with dimmable lights (reusable)
const Cabin: React.FC<{ light: number }> = ({ light }) => (
  <div style={{ position: 'absolute', left: 80, top: 520, width: 920, height: 720, border: `8px solid ${INK}`, borderRadius: 40, background: NIGHT, overflow: 'hidden' }}>
    {/* window row */}
    {[0, 1, 2, 3].map((i) => (
      <div key={i} style={{ position: 'absolute', left: 100 + i * 200, top: 90, width: 130, height: 130, borderRadius: 65, background: '#1C4A78', border: `6px solid ${INK}` }} />
    ))}
    {/* ceiling lights */}
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ position: 'absolute', left: 220 + i * 260, top: 300, width: 120, height: 30, borderRadius: 15, background: MUSTARD, opacity: light, boxShadow: light > 0.3 ? `0 0 60px 10px ${MUSTARD}` : 'none' }} />
    ))}
    {/* seats */}
    {[0, 1, 2, 3].map((i) => (
      <div key={i} style={{ position: 'absolute', left: 100 + i * 200, top: 500, width: 130, height: 180, borderRadius: 20, background: '#2A3B4C', border: `4px solid ${INK}` }} />
    ))}
  </div>
);

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const light = 1 - EASE(prog(f, 20, 100));
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <Cabin light={light} />
      <BigTitle warm lines={[{ text: 'SAO TẮT ĐÈN?', color: CORAL }]} subtitle="VỪA CẤT CÁNH — TIẾP VIÊN GIẢM ĐÈN NGAY" y={215} size={96} />
      <Kicker text="KHÔNG PHẢI TIẾT KIỆM ĐIỆN" at={2} until={90} color={MUSTARD} y={105} />
    </AbsoluteFill>
  );
};

const Setup: React.FC = () => {
  const f = useCurrentFrame();
  const tick = EASE(prog(f, 20, 180));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="90 GIÂY QUYẾT ĐỊNH" at={2} until={230} color={CORAL} y={105} />
      <BigTitle warm lines={[{ text: 'GIAI ĐOẠN NGUY HIỂM', color: CORAL }]} y={215} size={88} />
      {/* timer */}
      <div style={{ position: 'absolute', left: 240, top: 560, width: 600, height: 600, borderRadius: 300, border: `14px solid ${INK}`, background: '#F7F3E8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontFamily: 'sans-serif', fontSize: 160, fontWeight: 800, color: CORAL }}>{Math.max(0, 90 - Math.floor(tick * 90))}</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1200, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 38, color: INK }}>
        Cất cánh & hạ cánh — sự cố thì chỉ có vài chục giây
      </div>
    </AbsoluteFill>
  );
};

const Reveal: React.FC = () => {
  const f = useCurrentFrame();
  const rise = EASE(prog(f, 30, 210));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="THÍCH NGHI MẮT" at={2} until={280} color={TEAL} y={105} />
      <BigTitle warm lines={[{ text: 'MẮT CẦN THỜI GIAN', color: TEAL }]} y={215} size={88} />
      {/* adaptation chart */}
      <div style={{ position: 'absolute', left: 90, top: 540, width: 900, height: 560, border: `8px solid ${INK}`, borderRadius: 24, background: '#F7F3E8' }}>
        {/* axes */}
        <div style={{ position: 'absolute', left: 80, top: 60, bottom: 60, width: 4, background: INK }} />
        <div style={{ position: 'absolute', left: 80, right: 40, bottom: 60, height: 4, background: INK }} />
        {/* cone curve (fast) */}
        <div style={{ position: 'absolute', left: 80, top: 300, width: 180 * rise, height: 6, background: MUSTARD }} />
        {/* rod curve (slow) */}
        <div style={{ position: 'absolute', left: 80, top: 130, width: 700 * rise, height: 6, background: TEAL }} />
        <div style={{ position: 'absolute', left: 120, top: 240, fontFamily: 'sans-serif', fontSize: 34, color: MUSTARD }}>QUE: 9–10 phút</div>
        <div style={{ position: 'absolute', left: 120, top: 70, fontFamily: 'sans-serif', fontSize: 34, color: TEAL }}>ROD: đến ~2 giờ</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1140, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 36, color: INK }}>
        Phải tái tạo sắc tố → mới nhìn được trong tối
      </div>
    </AbsoluteFill>
  );
};

const Twist: React.FC = () => {
  const f = useCurrentFrame();
  const dark = EASE(prog(f, 30, 170));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="SO SÁNH" at={2} until={250} color={CORAL} y={105} />
      <BigTitle warm lines={[{ text: 'SÁNG → TỐI ĐỘT NGỘT', color: CORAL }]} y={215} size={84} />
      <div style={{ position: 'absolute', left: 90, top: 550, width: 420, height: 500, border: `8px solid ${INK}`, borderRadius: 24, background: WHITE, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontFamily: 'sans-serif', fontSize: 80, color: INK }}>☀</div>
      </div>
      <div style={{ position: 'absolute', left: 570, top: 550, width: 420, height: 500, border: `8px solid ${INK}`, borderRadius: 24, background: `rgba(8,16,28,${dark})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontFamily: 'sans-serif', fontSize: 80, color: dark > 0.6 ? '#445' : INK }}>◐</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1110, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 38, color: CORAL }}>
        Mắt "mù" vài giây đầu — quá trễ để thoát hiểm
      </div>
    </AbsoluteFill>
  );
};

const Twist2: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <Kicker text="ĐÈN THOÁT HIỂM" at={2} until={250} color={MUSTARD} y={105} />
    <BigTitle warm lines={[{ text: 'MẮT ĐÃ QUEN → THẤY NGAY', color: MUSTARD }]} y={215} size={80} />
    <Cabin light={0.15} />
    {/* exit signs glowing */}
    {[0, 1].map((i) => (
      <div key={i} style={{ position: 'absolute', left: 140 + i * 640, top: 1320, width: 160, height: 60, borderRadius: 12, background: TEAL, boxShadow: `0 0 40px ${TEAL}`, textAlign: 'center', fontFamily: 'sans-serif', fontWeight: 700, fontSize: 28, color: INK, lineHeight: '60px' }}>THOÁT</div>
    ))}
    <Stamp text="READY" at={160} x={540} y={1450} rotate={-6} />
  </AbsoluteFill>
);

const Loop: React.FC = () => {
  const f = useCurrentFrame();
  const settle = 1.06 - 0.06 * EASE(prog(f, 0, 120));
  return (
    <AbsoluteFill style={{ background: NIGHT, transform: `scale(${settle})` }}>
      <Cabin light={0.3} />
      <BigTitle warm lines={[{ text: 'SAO TẮT ĐÈN?', color: CORAL }]} subtitle="VỪA CẤT CÁNH — TIẾP VIÊN GIẢM ĐÈN NGAY" y={215} size={96} />
    </AbsoluteFill>
  );
};

const Short37Lights: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <ShortsBackdrop base={PAPER} glow="#FFF6E4" />
    <Sequence from={0} durationInFrames={180}><Hook /></Sequence>
    <Sequence from={180} durationInFrames={255}><Setup /></Sequence>
    <Sequence from={435} durationInFrames={300}><Reveal /></Sequence>
    <Sequence from={735} durationInFrames={270}><Twist /></Sequence>
    <Sequence from={1005} durationInFrames={255}><Twist2 /></Sequence>
    <Sequence from={1260} durationInFrames={240}><Loop /></Sequence>
    <Captions lines={VO} y={1500} plate accent={CORAL} />
    <ProgressBar color={CORAL} />
  </AbsoluteFill>
);

export default Short37Lights;
