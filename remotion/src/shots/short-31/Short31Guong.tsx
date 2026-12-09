import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, ShortsBackdrop, Stamp, prog } from '../../lib/shorts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'Short31Guong',
  durationInSeconds: 50,
  fps: 30,
  width: 1080,
  height: 1920,
};

// =============================================================================
// STYLE — dark night scene (story reason: night driving), ink outlines on colour
// =============================================================================
const INK = '#24232B';
const PAPER = '#FFF6E4';
const NIGHT = '#14283F';
const TEAL = '#2EA9A1';
const CORAL = '#F06A5C';
const MUSTARD = '#F2B544';
const WHITE = '#FFFFFF';
const EASE = Easing.bezier(0.33, 1, 0.68, 1);

// Global frame helpers: 1s = 30 frames. Scene cues use GLOBAL frames.
const S = { hook: [0, 150], setup: [150, 360], reveal: [360, 660], twist: [660, 990], loop: [990, 1230], end: [1230, 1500] };
const G = (sec: number) => Math.round(sec * 30);

// =============================================================================
// HOOK — frame 0 fully composed: night road, headlights, mirror dimming
// =============================================================================
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const dim = EASE(prog(f, 15, 90)); // mirror darkens slowly from frame 15
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      {/* road & car silhouette */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1150, height: 770, background: '#0C1A2B' }} />
      <div style={{ position: 'absolute', left: 110, top: 1290, width: 860, height: 380, background: '#1B3550', borderRadius: 40 }} />
      {/* headlight beams from behind */}
      {[0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 210 + i * 420, top: 1080, width: 80, height: 260, background: WHITE, opacity: 0.75, filter: 'blur(18px)', transform: 'perspective(200px) rotateX(35deg)' }} />
      ))}
      {/* the mirror: rounded rect, glass surface */}
      <div style={{ position: 'absolute', left: 190, top: 430, width: 700, height: 430, borderRadius: 48, background: '#DCE8F0', border: `10px solid ${INK}`, overflow: 'hidden' }}>
        {/* reflection of headlights (bright → dim) */}
        <div style={{ position: 'absolute', left: 130, top: 130, width: 180, height: 180, borderRadius: 90, background: WHITE, opacity: 0.85 - 0.6 * dim, filter: 'blur(10px)' }} />
        <div style={{ position: 'absolute', left: 400, top: 130, width: 180, height: 180, borderRadius: 90, background: WHITE, opacity: 0.85 - 0.6 * dim, filter: 'blur(10px)' }} />
        {/* electrochromic tint overlay */}
        <div style={{ position: 'absolute', inset: 0, background: '#1D3557', opacity: 0.72 * dim }} />
        {/* frame highlights */}
        <div style={{ position: 'absolute', left: 20, top: 20, width: 660, height: 20, background: WHITE, opacity: 0.25, borderRadius: 10 }} />
      </div>
      <BigTitle warm lines={[{ text: 'LÓA CHÓI?', color: CORAL }, { text: 'BIẾN MẤT', color: MUSTARD }]} subtitle="GƯƠNG CHIẾU HẬU TỰ CHỐNG CHÓI" y={215} size={96} />
      <Kicker text="BAN ĐÊM" at={2} until={86} color={MUSTARD}  y={105} />
    </AbsoluteFill>
  );
};

// =============================================================================
// SETUP — cross-section: silvered back (strong) + front glass (weak reflection)
// =============================================================================
const Setup: React.FC = () => {
  const f = useCurrentFrame(); // local (scene starts at G(5)=150)
  const p = EASE(prog(f, 6, 60));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="CẤU TẠO" at={2} until={190} color={TEAL}  y={105} />
      <BigTitle lines={[{ text: 'HAI BỀ MẶT', color: INK }]} y={215} size={92} warm />
      {/* cross-section wedge */}
      <div style={{ position: 'absolute', left: 90, top: 520, width: 900, height: 520, border: `8px solid ${INK}`, background: '#DCEAF2', transform: `skewY(${2 - 2 * p}deg)`, borderRadius: 12 }}>
        {/* silvered back layer */}
        <div style={{ position: 'absolute', left: 0, top: 0, right: 0, height: 90, background: '#B9C7D4', borderBottom: `6px solid ${INK}` }} />
        {/* front glass coating */}
        <div style={{ position: 'absolute', left: 0, bottom: 0, right: 0, height: 70, background: '#A9DCD8', borderTop: `6px solid ${INK}` }} />
        <div style={{ position: 'absolute', left: 24, top: 130, fontFamily: 'sans-serif', fontSize: 44, fontWeight: 700, color: INK }}>MẶT BẠC SAU</div>
        <div style={{ position: 'absolute', left: 24, bottom: 100, fontFamily: 'sans-serif', fontSize: 44, fontWeight: 700, color: TEAL }}>MẶT KÍNH TRƯỚC</div>
      </div>
      {/* light rays showing two reflection strengths */}
      <div style={{ position: 'absolute', left: 110, top: 1130, width: 860, fontFamily: 'sans-serif', fontSize: 38, color: INK, textAlign: 'center' }}>
        Ban ngày: mặt bạc cho ảnh sáng, mặt kính cho ảnh mờ.
      </div>
    </AbsoluteFill>
  );
};

// =============================================================================
// REVEAL — electrochromic gel + two photosensors + intensity bar
// =============================================================================
const Reveal: React.FC = () => {
  const f = useCurrentFrame(); // local; scene starts G(21)=630
  const dark = EASE(prog(f, 30, 210));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="CƠ CHẾ TỰ ĐỘNG" at={2} until={280} color={CORAL}  y={105} />
      <BigTitle lines={[{ text: 'GEL ĐỔI MÀU', color: INK }]} y={215} size={88} warm />
      {/* the mirror interior layers */}
      <div style={{ position: 'absolute', left: 90, top: 460, width: 900, height: 460, border: `8px solid ${INK}`, borderRadius: 24, overflow: 'hidden', background: '#EAF2F7' }}>
        {/* electrochromic layer that darkens */}
        <div style={{ position: 'absolute', inset: 0, background: TEAL, opacity: 0.08 + 0.72 * dark }} />
        <div style={{ position: 'absolute', left: 30, top: 30, fontFamily: 'sans-serif', fontSize: 42, fontWeight: 700, color: WHITE, textShadow: '0 2px 6px rgba(0,0,0,.6)' }}>LỚP GEL ELECTROCHROMIC</div>
      </div>
      {/* two photosensors */}
      {[0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 230 + i * 420, top: 960, width: 120, height: 120, borderRadius: 60, background: MUSTARD, border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif', fontWeight: 800, fontSize: 44, color: INK }}>
          {i === 0 ? '☀' : '◉'}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1100, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 36, color: INK }}>
        Cảm biến trước ↔ sau so sánh ánh sáng
      </div>
      {/* intensity bar */}
      <div style={{ position: 'absolute', left: 140, top: 1210, width: 800, height: 56, borderRadius: 28, background: '#DCE3E9', border: `4px solid ${INK}` }}>
        <div style={{ width: `${100 - 55 * dark}%`, height: '100%', borderRadius: 24, background: CORAL }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1290, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 40, color: CORAL, fontWeight: 700 }}>
        Cường độ phản xạ giảm &gt; 50%
      </div>
    </AbsoluteFill>
  );
};

// =============================================================================
// PROBLEM — night glare: headlights bounce off the silvered back into the eye
// =============================================================================
const Problem: React.FC = () => {
  const f = useCurrentFrame(); // local; scene starts G(12.5)=375
  const switchToGlass = EASE(prog(f, 90, 210));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="BAN ĐÊM — LÓA CHÓI" at={2} until={230} color={CORAL}  y={105} />
      <BigTitle lines={[{ text: 'ÁNH ĐÈN DỘI VÀO MẮT', color: CORAL }]} y={215} size={82} warm />
      {/* eye on the right */}
      <div style={{ position: 'absolute', left: 800, top: 640, width: 160, height: 100, borderRadius: 80, background: WHITE, border: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 50, height: 50, borderRadius: 25, background: INK }} />
      </div>
      {/* light rays from mirror to eye (strong → weak) */}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 470, top: 660 + i * 50, width: 330, height: 12, background: CORAL, opacity: (0.8 - 0.65 * switchToGlass) * (1 - i * 0.2) }} />
      ))}
      {/* mirror cross-section */}
      <div style={{ position: 'absolute', left: 90, top: 560, width: 360, height: 260, border: `8px solid ${INK}`, borderRadius: 16, background: '#DCE8F0' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, right: 0, height: 50, background: '#B9C7D4', borderBottom: `4px solid ${INK}` }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 980, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 38, color: INK }}>
        Mặt bạc phản chiếu mạnh → lóa. Mặt kính trước phản chiếu yếu → vừa đủ nhìn.
      </div>
    </AbsoluteFill>
  );
};

// =============================================================================
// TWIST — covering the rear sensor makes the mirror brighten again
// =============================================================================
const Twist: React.FC = () => {
  const f = useCurrentFrame(); // local; scene starts G(33)=990
  const cover = EASE(prog(f, 30, 150));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="THỬ MỘT CÁI" at={2} until={280} color={MUSTARD}  y={105} />
      <BigTitle lines={[{ text: 'NÓ NHÌN THAY BẠN', color: INK }]} y={215} size={82} warm />
      {/* simplified mirror with sensor */}
      <div style={{ position: 'absolute', left: 190, top: 480, width: 700, height: 400, borderRadius: 40, background: `rgba(220,232,240,1)`, border: `10px solid ${INK}` }} />
      {/* rear sensor */}
      <div style={{ position: 'absolute', left: 480, top: 900, width: 120, height: 120, borderRadius: 60, background: cover > 0.5 ? INK : MUSTARD, border: `6px solid ${INK}` }} />
      {/* hand covering sensor */}
      <div style={{ position: 'absolute', left: 380 + 100 * (1 - cover), top: 830, width: 320, height: 240, borderRadius: 120, background: '#F2C6A0', border: `6px solid ${INK}`, opacity: cover }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1180, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 44, color: INK }}>
        Che cảm biến sau → gương sáng lại
      </div>
      <Stamp text="AUTO-DIMMING" at={170} x={540} y={1380} rotate={-6} />
    </AbsoluteFill>
  );
};

// =============================================================================
// LOOP — lights off, mirror clears; last frame rhymes with hook
// =============================================================================
const Loop: React.FC = () => {
  const f = useCurrentFrame();
  const settle = 1.06 - 0.06 * EASE(prog(f, 0, 120));
  return (
    <AbsoluteFill style={{ background: NIGHT, transform: `scale(${settle})` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1150, height: 770, background: '#0C1A2B' }} />
      <div style={{ position: 'absolute', left: 110, top: 1290, width: 860, height: 380, background: '#1B3550', borderRadius: 40 }} />
      {[0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 210 + i * 420, top: 1080, width: 80, height: 260, background: WHITE, opacity: 0.75, filter: 'blur(18px)', transform: 'perspective(200px) rotateX(35deg)' }} />
      ))}
      <div style={{ position: 'absolute', left: 190, top: 430, width: 700, height: 430, borderRadius: 48, background: '#DCE8F0', border: `10px solid ${INK}`, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 130, top: 130, width: 180, height: 180, borderRadius: 90, background: WHITE, opacity: 0.85, filter: 'blur(10px)' }} />
        <div style={{ position: 'absolute', left: 400, top: 130, width: 180, height: 180, borderRadius: 90, background: WHITE, opacity: 0.85, filter: 'blur(10px)' }} />
      </div>
      <BigTitle warm lines={[{ text: 'LÓA CHÓI?', color: CORAL }, { text: 'BIẾN MẤT', color: MUSTARD }]} subtitle="GƯƠNG CHIẾU HẬU TỰ CHỐNG CHÓI" y={215} size={96} />
    </AbsoluteFill>
  );
};

// =============================================================================
// MAIN
// =============================================================================
const Short31Guong: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <ShortsBackdrop base={NIGHT} glow="#1D3557" />
    <Sequence from={0} durationInFrames={165}><Hook /></Sequence>
    <Sequence from={165} durationInFrames={210}><Setup /></Sequence>
    <Sequence from={375} durationInFrames={270}><Problem /></Sequence>
    <Sequence from={645} durationInFrames={360}><Reveal /></Sequence>
    <Sequence from={1005} durationInFrames={240}><Twist /></Sequence>
    <Sequence from={1245} durationInFrames={255}><Loop /></Sequence>
    <Captions lines={VO} y={1500} plate accent={MUSTARD} />
    <ProgressBar color={MUSTARD} />
  </AbsoluteFill>
);

export default Short31Guong;
