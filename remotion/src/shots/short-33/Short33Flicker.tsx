import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, ShortsBackdrop, Stamp, prog } from '../../lib/shorts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'Short33Flicker', durationInSeconds: 50, fps: 30, width: 1080, height: 1920,
};

const INK = '#24232B';
const PAPER = '#FFF6E4';
const NIGHT = '#10202F';
const TEAL = '#2EA9A1';
const CORAL = '#F06A5C';
const MUSTARD = '#F2B544';
const WHITE = '#FFFFFF';
const EASE = Easing.bezier(0.33, 1, 0.68, 1);

// =============================================================================
// Phone with LED banding on screen (reused in hook + twist + loop)
// =============================================================================
const Phone: React.FC<{ scanY: number; bands: boolean }> = ({ scanY, bands }) => (
  <div style={{ position: 'absolute', left: 290, top: 380, width: 500, height: 980, background: INK, borderRadius: 60, padding: 18, boxShadow: '0 30px 80px rgba(0,0,0,.5)' }}>
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 44, background: NIGHT, overflow: 'hidden' }}>
      {/* the LED seen by the camera */}
      <div style={{ position: 'absolute', left: 170, top: 120, width: 160, height: 160, borderRadius: 90, background: WHITE, opacity: 0.9, boxShadow: `0 0 80px 30px ${WHITE}` }} />
      {/* PWM bands alternating dark/bright when captured */}
      {bands && Array.from({ length: 14 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 0, top: 300 + i * 40, width: '100%', height: 22, background: i % 2 === 0 ? '#000000' : WHITE, opacity: i % 2 === 0 ? 0.6 : 0.14 }} />
      ))}
      {/* rolling shutter scan line */}
      <div style={{ position: 'absolute', left: 0, top: scanY * 940, width: '100%', height: 6, background: TEAL, boxShadow: `0 0 24px ${TEAL}` }} />
    </div>
  </div>
);

// =============================================================================
// HOOK — frame 0: phone showing LED with dark bands already visible
// =============================================================================
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const scan = (f % 60) / 60;
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <Phone scanY={scan} bands />
      <BigTitle warm lines={[{ text: 'ĐÈN NHẤP NHÁY', color: CORAL }, { text: 'TRÊN VIDEO?', color: WHITE }]} subtitle="NHÌN THÌ ĐƯỢC, QUAY THÌ KHÔNG?" y={215} size={86} />
      <Kicker text="VẠCH ĐEN CHẠY NGANG" at={2} until={90} color={CORAL}  y={105} />
    </AbsoluteFill>
  );
};

// =============================================================================
// SETUP — PWM: LED switches on/off rapidly
// =============================================================================
const Setup: React.FC = () => {
  const f = useCurrentFrame();
  const phase = (f % 20) / 20;
  const on = phase < 0.5;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="PWM — BẬT/TẮT LIÊN TỤC" at={2} until={240} color={TEAL}  y={105} />
      <BigTitle lines={[{ text: 'HÀNG NGHÌN LẦN / GIÂY', color: INK }]} y={215} size={78} warm />
      {/* bulb that blinks with PWM */}
      <div style={{ position: 'absolute', left: 390, top: 480, width: 300, height: 300, borderRadius: 150, background: on ? MUSTARD : '#C9CDD0', border: `8px solid ${INK}`, boxShadow: on ? `0 0 100px 30px ${MUSTARD}` : 'none' }} />
      {/* PWM square wave */}
      <div style={{ position: 'absolute', left: 90, top: 870, width: 900, height: 260, border: `6px solid ${INK}`, background: '#F7F3E8' }}>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: 20 + i * 110, top: 40, width: 50, height: 140, background: TEAL }} />
        ))}
        <div style={{ position: 'absolute', left: 20, top: 40, width: 860, height: 4, background: INK }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1170, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 40, color: INK }}>
        Mắt người tích lũy → thấy sáng liên tục
      </div>
    </AbsoluteFill>
  );
};

// =============================================================================
// REVEAL — rolling shutter reads rows top-to-bottom, catching different phases
// =============================================================================
const Reveal: React.FC = () => {
  const f = useCurrentFrame(); // local, scene starts G(14)=420
  const scan = EASE(prog(f % 120, 0, 120));
  const phase = (f % 18) / 18;
  const on = phase < 0.5;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="ROLLING SHUTTER" at={2} until={330} color={CORAL}  y={105} />
      <BigTitle lines={[{ text: 'ĐỌC TỪNG DÒNG', color: INK }]} y={215} size={88} warm />
      {/* sensor grid */}
      <div style={{ position: 'absolute', left: 120, top: 460, width: 840, height: 700, border: `8px solid ${INK}`, borderRadius: 20, background: '#F7F3E8', overflow: 'hidden' }}>
        {Array.from({ length: 16 }, (_, i) => {
          const rowOn = (i + Math.floor(f / 6)) % 4 < 2;
          return (
            <div key={i} style={{ position: 'absolute', left: 0, top: i * 43, width: '100%', height: 36, background: rowOn ? MUSTARD : '#9BA6AE', opacity: 0.75 }} />
          );
        })}
        {/* scan line moving down */}
        <div style={{ position: 'absolute', left: 0, top: scan * 700, width: '100%', height: 6, background: TEAL, boxShadow: `0 0 20px ${TEAL}` }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1210, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 38, color: INK }}>
        Mỗi dòng chụp ở một thời điểm khác nhau
      </div>
    </AbsoluteFill>
  );
};

// =============================================================================
// TWIST — the resulting banding artifact on the phone screen
// =============================================================================
const Twist: React.FC = () => {
  const f = useCurrentFrame();
  const scan = (f % 60) / 60;
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <Kicker text="KHÔNG PHẢI ĐÈN HỎNG" at={2} until={300} color={MUSTARD}  y={105} />
      <BigTitle lines={[{ text: 'LÀ NHỊP PWM', color: WHITE }, { text: 'BỊ MÁY ẢNH CẮT', color: MUSTARD }]} y={215} size={80} />
      <Phone scanY={scan} bands />
      <Stamp text="BANDING" at={160} x={540} y={1440} rotate={-7} />
    </AbsoluteFill>
  );
};

// =============================================================================
// LOOP
// =============================================================================
const Loop: React.FC = () => {
  const f = useCurrentFrame();
  const settle = 1.06 - 0.06 * EASE(prog(f, 0, 120));
  const scan = (f % 60) / 60;
  return (
    <AbsoluteFill style={{ background: NIGHT, transform: `scale(${settle})` }}>
      <Phone scanY={scan} bands />
      <BigTitle warm lines={[{ text: 'ĐÈN NHẤP NHÁY', color: CORAL }, { text: 'TRÊN VIDEO?', color: WHITE }]} subtitle="NHÌN THÌ ĐƯỢC, QUAY THÌ KHÔNG?" y={215} size={86} />
    </AbsoluteFill>
  );
};

const Short33Flicker: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <ShortsBackdrop base={PAPER} glow="#FFF6E4" />
    <Sequence from={0} durationInFrames={195}><Hook /></Sequence>
    <Sequence from={195} durationInFrames={225}><Setup /></Sequence>
    <Sequence from={420} durationInFrames={300}><Reveal /></Sequence>
    <Sequence from={720} durationInFrames={300}><Twist /></Sequence>
    <Sequence from={1020} durationInFrames={225}><Twist /></Sequence>
    <Sequence from={1245} durationInFrames={255}><Loop /></Sequence>
    <Captions lines={VO} y={1500} plate accent={CORAL} />
    <ProgressBar color={CORAL} />
  </AbsoluteFill>
);

export default Short33Flicker;
