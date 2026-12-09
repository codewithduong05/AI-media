import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, ShortsBackdrop, Stamp, prog } from '../../lib/shorts';
import { VO } from './vo.gen';

export const compositionConfig = {
  id: 'Short36Toilet', durationInSeconds: 50, fps: 30, width: 1080, height: 1920,
};

const INK = '#24232B', PAPER = '#FFF6E4', TEAL = '#2EA9A1', CORAL = '#F06A5C', MUSTARD = '#F2B544', WHITE = '#FFFFFF';
const EASE = Easing.bezier(0.33, 1, 0.68, 1);

// Airflow arrow into the bowl (reusable)
const Airflow: React.FC<{ power: number }> = ({ power }) => (
  <div style={{ position: 'absolute', left: 180, top: 700, width: 720, height: 40, opacity: power }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ position: 'absolute', left: i * 240, top: 0, width: 200, height: 16, background: TEAL, borderRadius: 8 }} />
    ))}
    <div style={{ position: 'absolute', right: 0, top: -18, width: 0, height: 0, borderTop: '38px solid transparent', borderBottom: '38px solid transparent', borderLeft: '60px solid TEAL' }} />
  </div>
);

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const power = 0.4 + 0.6 * EASE(prog(f, 10, 70));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      {/* bowl */}
      <div style={{ position: 'absolute', left: 240, top: 620, width: 600, height: 420, border: `10px solid ${INK}`, borderRadius: '40px 40px 200px 200px', background: WHITE, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 80, right: 80, top: 140, bottom: 40, background: '#DCEAF2', borderRadius: 100 }} />
      </div>
      <Airflow power={power} />
      <BigTitle warm lines={[{ text: 'HÚT MẠNH NHƯ', color: CORAL }, { text: 'MÁY HÚT BỤI?', color: TEAL }]} y={215} size={82} />
      <Kicker text="THỰC RA NÓ KHÔNG HÚT — MÀ ĐẨY" at={2} until={80} color={CORAL} y={105} />
    </AbsoluteFill>
  );
};

const Setup: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <Kicker text="SO SÁNH" at={2} until={230} color={TEAL} y={105} />
    <BigTitle warm lines={[{ text: 'ÍT NƯỚC — NHẸ HƠN', color: INK }]} y={215} size={88} />
    <div style={{ position: 'absolute', left: 80, top: 560, width: 420, height: 520, border: `8px solid ${INK}`, borderRadius: 24, background: '#EAF6FF', textAlign: 'center' }}>
      <div style={{ marginTop: 170, fontFamily: 'sans-serif', fontSize: 44, color: INK }}>BỒN NHÀ</div>
      <div style={{ marginTop: 30, fontFamily: 'sans-serif', fontSize: 34, color: INK }}>nhiều nước</div>
    </div>
    <div style={{ position: 'absolute', left: 580, top: 560, width: 420, height: 520, border: `8px solid ${INK}`, borderRadius: 24, background: '#F6E9CF', textAlign: 'center' }}>
      <div style={{ marginTop: 170, fontFamily: 'sans-serif', fontSize: 44, color: CORAL }}>MÁY BAY</div>
      <div style={{ marginTop: 30, fontFamily: 'sans-serif', fontSize: 34, color: INK }}>&lt; 0.25 lít / lần</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 38, color: INK }}>
      Mỗi giọt nước đều là trọng lượng trên máy bay
    </div>
  </AbsoluteFill>
);

const Reveal: React.FC = () => {
  const f = useCurrentFrame();
  const flow = EASE(prog(f, 30, 210));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="CHÊNH ÁP SUẤT" at={2} until={300} color={CORAL} y={105} />
      <BigTitle warm lines={[{ text: 'CABIN CAO → BÌNH THẤP', color: CORAL }]} y={215} size={80} />
      {/* cross-section */}
      <div style={{ position: 'absolute', left: 80, top: 520, width: 920, height: 580, border: `8px solid ${INK}`, borderRadius: 24, background: '#EAF6FF' }}>
        <div style={{ position: 'absolute', left: 20, top: 20, width: 340, height: 540, background: '#DCEAF2', border: `4px solid ${INK}`, borderRadius: 12, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 38, color: INK, lineHeight: '540px' }}>CABIN</div>
        <div style={{ position: 'absolute', right: 20, top: 20, width: 400, height: 540, background: '#F6E9CF', border: `4px solid ${INK}`, borderRadius: 12, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 38, color: INK, lineHeight: '540px' }}>BÌNH CHỨA</div>
        {/* valve + airflow */}
        <div style={{ position: 'absolute', left: 370, top: 260, width: 160, height: 30, background: flow > 0.3 ? TEAL : '#9BA6AE' }} />
        <div style={{ position: 'absolute', left: 500, top: 240, width: 0, height: 0, borderTop: '36px solid transparent', borderBottom: '36px solid transparent', borderLeft: `52px solid ${TEAL}`, opacity: flow }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1140, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 38, color: INK }}>
        Bấm nút → van mở → không khí ập vào
      </div>
    </AbsoluteFill>
  );
};

const Twist: React.FC = () => {
  const f = useCurrentFrame();
  const wave = 0.5 + 0.5 * Math.sin(f / 4);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="ĐỌC ÁP SUẤT" at={2} until={260} color={TEAL} y={105} />
      <BigTitle warm lines={[{ text: 'CHÊNH ÁP CÀNG LỚN', color: TEAL }, { text: 'DÒNG KHÍ CÀNG MẠNH', color: CORAL }]} y={215} size={78} />
      {/* pressure bars */}
      <div style={{ position: 'absolute', left: 120, top: 600, width: 840, height: 80, background: '#DCEAF2', borderRadius: 40, border: `4px solid ${INK}` }}>
        <div style={{ width: '85%', height: '100%', background: CORAL, borderRadius: 36 }} />
      </div>
      <div style={{ position: 'absolute', left: 120, top: 740, width: 840, height: 80, background: '#DCEAF2', borderRadius: 40, border: `4px solid ${INK}` }}>
        <div style={{ width: '25%', height: '100%', background: TEAL, borderRadius: 36 }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 900, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 42, color: INK }}>CABIN △P BÌNH</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1030, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 88, color: CORAL, opacity: 0.6 + 0.4 * wave }}>ỪMM!</div>
    </AbsoluteFill>
  );
};

const Twist2: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <Kicker text="XẢ KHI HẠ CÁNH" at={2} until={260} color={MUSTARD} y={105} />
    <BigTitle warm lines={[{ text: 'BÌNH KÍN → XỐI RA NGOÀI', color: INK }]} y={215} size={80} />
    <div style={{ position: 'absolute', left: 250, top: 560, width: 580, height: 480, border: `8px solid ${INK}`, borderRadius: 24, background: '#F6E9CF' }}>
      <div style={{ position: 'absolute', left: 60, top: 120, width: 460, height: 240, background: '#C97B26', borderRadius: 16 }} />
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1120, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 38, color: INK }}>
      Chất thải giữ trong bình kín, xả khi máy bay đất
    </div>
    <Stamp text="TIẾT KIỆM TRỌNG LƯỢNG" at={160} x={540} y={1280} rotate={-5} />
  </AbsoluteFill>
);

const Loop: React.FC = () => {
  const f = useCurrentFrame();
  const settle = 1.06 - 0.06 * EASE(prog(f, 0, 120));
  return (
    <AbsoluteFill style={{ background: PAPER, transform: `scale(${settle})` }}>
      <div style={{ position: 'absolute', left: 240, top: 620, width: 600, height: 420, border: `10px solid ${INK}`, borderRadius: '40px 40px 200px 200px', background: WHITE, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 80, right: 80, top: 140, bottom: 40, background: '#DCEAF2', borderRadius: 100 }} />
      </div>
      <Airflow power={0.8} />
      <BigTitle warm lines={[{ text: 'HÚT MẠNH NHƯ', color: CORAL }, { text: 'MÁY HÚT BỤI?', color: TEAL }]} y={215} size={82} />
    </AbsoluteFill>
  );
};

const Short36Toilet: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <ShortsBackdrop base={PAPER} glow="#FFF6E4" />
    <Sequence from={0} durationInFrames={165}><Hook /></Sequence>
    <Sequence from={165} durationInFrames={255}><Setup /></Sequence>
    <Sequence from={420} durationInFrames={345}><Reveal /></Sequence>
    <Sequence from={765} durationInFrames={270}><Twist /></Sequence>
    <Sequence from={1035} durationInFrames={255}><Twist2 /></Sequence>
    <Sequence from={1290} durationInFrames={210}><Loop /></Sequence>
    <Captions lines={VO} y={1500} plate accent={TEAL} />
    <ProgressBar color={TEAL} />
  </AbsoluteFill>
);

export default Short36Toilet;
