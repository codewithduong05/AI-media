import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, ShortsBackdrop, Stamp, prog } from '../../lib/shorts';
import { VO } from './vo.gen';

export const compositionConfig = {
  id: 'Short35Soda', durationInSeconds: 50, fps: 30, width: 1080, height: 1920,
};

const AMPBER = '#B96A1F';
const NIGHT_COLOR = '#241A10';
const INK = '#24232B', PAPER = '#FFF6E4', AMBER = '#F2B544', TEAL = '#2EA9A1', CORAL = '#F06A5C', WHITE = '#FFFFFF';
const EASE = Easing.bezier(0.33, 1, 0.68, 1);

// Glass of soda with rising bubbles (reusable hook/loop)
const Glass: React.FC<{ bubblePhase: number; zoom: number }> = ({ bubblePhase, zoom }) => (
  <div style={{ position: 'absolute', left: 290 + (1 - zoom) * 0, top: 470, width: 500, height: 880, transform: `scale(${zoom})`, transformOrigin: '50% 80%' }}>
    <div style={{ position: 'absolute', inset: 0, border: `10px solid ${INK}`, borderRadius: '20px 20px 90px 90px', background: AMPBER, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '100%', background: 'linear-gradient(180deg, #C97B26 0%, #8B4A12 100%)' }} />
      {Array.from({ length: 26 }, (_, i) => {
        const x = 40 + ((i * 137) % 420);
        const y = 820 - ((i * 53 + bubblePhase * 300) % 780);
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 12 + (i % 3) * 6, height: 12 + (i % 3) * 6, borderRadius: 10, background: WHITE, opacity: 0.55 }} />;
      })}
    </div>
  </div>
);

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Glass bubblePhase={f / 70} zoom={0.96 + 0.04 * EASE(prog(f, 0, 45))} />
      <BigTitle warm lines={[{ text: 'BỌT TỪ ĐÂU RA?', color: CORAL }]} y={215} size={92} />
      <Kicker text="HÀNG NGÀN ĐIỂM NHỎ TRONG LY NƯỚC NGỌT" at={2} until={90} color={AMBER} y={105} />
    </AbsoluteFill>
  );
};

const Setup: React.FC = () => {
  const f = useCurrentFrame();
  const open = EASE(prog(f, 30, 130));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="CO₂ HÒA TAN" at={2} until={220} color={TEAL} y={105} />
      <BigTitle warm lines={[{ text: 'ÁP SUẤT GIẢM → KHÍ THOÁT', color: INK }]} y={215} size={76} />
      {/* bottle cross-section */}
      <div style={{ position: 'absolute', left: 240, top: 530, width: 600, height: 620, border: `8px solid ${INK}`, borderRadius: '40px 40px 30px 30px', background: '#EAF6FF', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 120 + 80 * open, bottom: 0, background: '#C97B26' }} />
        {/* cap flying off */}
        <div style={{ position: 'absolute', left: 230, top: 10 - 100 * open, width: 140, height: 60, background: TEAL, border: `4px solid ${INK}`, borderRadius: 8 }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1210, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 40, color: INK }}>
        Mở nắp → khí trở nên siêu bão hòa
      </div>
    </AbsoluteFill>
  );
};

const Reveal: React.FC = () => {
  const f = useCurrentFrame();
  const grow = EASE(prog(f, 30, 200));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="ĐIỂM MẦM — NUCLEATION" at={2} until={260} color={CORAL} y={105} />
      <BigTitle warm lines={[{ text: 'BỌT CẦN MỘT "MẦM"', color: CORAL }]} y={215} size={86} />
      {/* magnified glass wall */}
      <div style={{ position: 'absolute', left: 90, top: 500, width: 900, height: 600, border: `8px solid ${INK}`, borderRadius: 24, background: '#F7F3E8', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 120, height: '100%', background: '#C97B26', borderRight: `6px solid ${INK}` }} />
        {/* nucleation sites: crevices */}
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 100, top: 120 + i * 160, width: 70, height: 34, borderRadius: 16, background: '#6B4A22' }} />
        ))}
        {/* bubbles growing at sites */}
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 160 + 40 * grow, top: 110 + i * 160, width: 40 + 40 * grow, height: 40 + 40 * grow, borderRadius: 30, background: WHITE, border: `3px solid ${INK}`, opacity: 0.9 }} />
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 38, color: INK }}>
        Vết xước, hạt bụi, bọt khí li ti = điểm mầm
      </div>
    </AbsoluteFill>
  );
};

const Twist: React.FC = () => {
  const f = useCurrentFrame();
  const clean = EASE(prog(f, 20, 180));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="CHAI SẠCH ÍT BỌT HƠN" at={2} until={260} color={TEAL} y={105} />
      <BigTitle warm lines={[{ text: 'ÍT MẦM → ÍT BỌT', color: TEAL }]} y={215} size={92} />
      <div style={{ position: 'absolute', left: 120, top: 560, width: 380, height: 560, border: `8px solid ${INK}`, borderRadius: 24, background: '#C97B26' }}>
        {Array.from({ length: 8 }, (_, i) => <div key={i} style={{ position: 'absolute', left: 30 + (i % 4) * 80, top: 100 + Math.floor(i / 4) * 200, width: 30, height: 30, borderRadius: 15, background: WHITE, opacity: 0.8 }} />)}
      </div>
      <div style={{ position: 'absolute', left: 580, top: 560, width: 380, height: 560, border: `8px solid ${INK}`, borderRadius: 24, background: '#C97B26', opacity: 1 - 0.7 * clean }}>
        {Array.from({ length: 2 }, (_, i) => <div key={i} style={{ position: 'absolute', left: 90 + i * 170, top: 200, width: 24, height: 24, borderRadius: 12, background: WHITE, opacity: 0.5 }} />)}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1180, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 38, color: INK }}>
        Bọt mọc tại điểm mầm, rồi nổi lên
      </div>
    </AbsoluteFill>
  );
};

const Twist2: React.FC = () => {
  const f = useCurrentFrame();
  const erupt = EASE(prog(f, 30, 180));
  return (
    <AbsoluteFill style={{ background: NIGHT_COLOR }}>
      <Kicker text="MENTOS — HÀNG NGÀN ĐIỂM MẦM" at={2} until={280} color={AMBER} y={105} />
      <BigTitle warm lines={[{ text: 'MẶT XÙ XÌ → PHUN TRÀO', color: AMBER }]} y={215} size={80} />
      {/* erupting bottle */}
      <div style={{ position: 'absolute', left: 390, top: 700, width: 300, height: 620, border: `8px solid ${INK}`, borderRadius: '20px 20px 60px 60px', background: '#C97B26' }} />
      <div style={{ position: 'absolute', left: 430, top: 450 - 300 * erupt, width: 220, height: 300 + 300 * erupt, background: '#E8A44C', opacity: 0.85, borderRadius: 60, filter: 'blur(6px)' }} />
      <Stamp text="NUCLEATION!" at={200} x={540} y={1400} rotate={-7} />
    </AbsoluteFill>
  );
};
const Loop: React.FC = () => {
  const f = useCurrentFrame();
  const settle = 1.06 - 0.06 * EASE(prog(f, 0, 120));
  return (
    <AbsoluteFill style={{ background: PAPER, transform: `scale(${settle})` }}>
      <Glass bubblePhase={f / 70} zoom={0.96} />
      <BigTitle warm lines={[{ text: 'BỌT TỪ ĐÂU RA?', color: CORAL }]} y={215} size={92} />
    </AbsoluteFill>
  );
};

const Short35Soda: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <ShortsBackdrop base={PAPER} glow="#FFF6E4" />
    <Sequence from={0} durationInFrames={180}><Hook /></Sequence>
    <Sequence from={180} durationInFrames={255}><Setup /></Sequence>
    <Sequence from={435} durationInFrames={300}><Reveal /></Sequence>
    <Sequence from={735} durationInFrames={270}><Twist /></Sequence>
    <Sequence from={1005} durationInFrames={255}><Twist2 /></Sequence>
    <Sequence from={1260} durationInFrames={240}><Loop /></Sequence>
    <Captions lines={VO} y={1500} plate accent={AMBER} />
    <ProgressBar color={AMBER} />
  </AbsoluteFill>
);

export default Short35Soda;
