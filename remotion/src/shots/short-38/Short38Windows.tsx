import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, ShortsBackdrop, Stamp, prog } from '../../lib/shorts';
import { VO } from './vo.gen';

export const compositionConfig = {
  id: 'Short38Windows', durationInSeconds: 50, fps: 30, width: 1080, height: 1920,
};

const INK = '#24232B', PAPER = '#FFF6E4', SKY = '#8FC7E8', TEAL = '#2EA9A1', CORAL = '#F06A5C', MUSTARD = '#F2B544', WHITE = '#FFFFFF';
const EASE = Easing.bezier(0.33, 1, 0.68, 1);

// Aircraft window that tints (reusable hook/loop/twist2)
const Window: React.FC<{ tint: number; scale: number }> = ({ tint, scale }) => (
  <div style={{ position: 'absolute', left: 240, top: 520, width: 600, height: 600, transform: `scale(${scale})`, transformOrigin: '50% 50%' }}>
    <div style={{ position: 'absolute', inset: 0, borderRadius: 300, border: `14px solid ${INK}`, background: SKY, overflow: 'hidden' }}>
      {/* outside sky */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, background: 'linear-gradient(180deg, #8FC7E8 0%, #D8ECF7 70%, #F2B544 100%)' }} />
      {/* electrochromic tint layer */}
      <div style={{ position: 'absolute', inset: 0, background: '#123E63', opacity: 0.88 * tint }} />
      {/* edge glow when tinted */}
      {tint > 0.1 && <div style={{ position: 'absolute', inset: 0, borderRadius: 300, boxShadow: `inset 0 0 60px ${TEAL}`, opacity: tint }} />}
    </div>
  </div>
);

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const tint = EASE(prog(f, 25, 110));
  return (
    <AbsoluteFill style={{ background: '#0E1E30' }}>
      <Window tint={tint} scale={0.96 + 0.04 * EASE(prog(f, 0, 45))} />
      <BigTitle warm lines={[{ text: 'KHÔNG CÓ RÈM,', color: CORAL }, { text: 'VẪN TỐI?', color: MUSTARD }]} subtitle="BOEING 787 — CỬA SỔ ĐỔI MÀU" y={215} size={86} />
      <Kicker text="CHẠM LÀ TỐI" at={2} until={90} color={TEAL} y={105} />
    </AbsoluteFill>
  );
};

const Setup: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <Kicker text="RÈM vs KÍNH THÔNG MINH" at={2} until={240} color={TEAL} y={105} />
    <BigTitle warm lines={[{ text: 'ĐỔI ĐỘ TRONG SUỐT', color: INK }]} y={215} size={88} />
    <div style={{ position: 'absolute', left: 90, top: 560, width: 420, height: 520, border: `8px solid ${INK}`, borderRadius: 24, background: '#EAF6FF', textAlign: 'center' }}>
      <div style={{ marginTop: 170, fontFamily: 'sans-serif', fontSize: 42, color: INK }}>RÈM KÉO</div>
      <div style={{ marginTop: 30, fontFamily: 'sans-serif', fontSize: 34, color: INK }}>che vật lý</div>
    </div>
    <div style={{ position: 'absolute', left: 570, top: 560, width: 420, height: 520, border: `8px solid ${INK}`, borderRadius: 24, background: '#F6E9CF', textAlign: 'center' }}>
      <div style={{ marginTop: 170, fontFamily: 'sans-serif', fontSize: 42, color: TEAL }}>ELECTROCHROMIC</div>
      <div style={{ marginTop: 30, fontFamily: 'sans-serif', fontSize: 34, color: INK }}>đổi bằng điện áp</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1140, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 38, color: INK }}>
      Không cần rèm — kính tự tối
    </div>
  </AbsoluteFill>
);

const Reveal: React.FC = () => {
  const f = useCurrentFrame();
  const ions = EASE(prog(f, 30, 210));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="CẮT NGANG LỚP KÍNH" at={2} until={290} color={CORAL} y={105} />
      <BigTitle warm lines={[{ text: 'ION DI CHUYỂN → ĐỔI MÀU', color: CORAL }]} y={215} size={80} />
      {/* layered glass stack */}
      <div style={{ position: 'absolute', left: 100, top: 520, width: 880, height: 620, border: `8px solid ${INK}`, borderRadius: 24, background: '#F7F3E8', overflow: 'hidden' }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 60, top: 70 + i * 130, width: 760, height: 80, borderRadius: 8, border: `3px solid ${INK}`, background: i === 1 ? `rgba(18,62,99,${0.15 + 0.65 * ions})` : '#EAF6FF' }} />
        ))}
        {/* ion dots moving */}
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: 100 + i * 90, top: 120 + 30 * ions, width: 24, height: 24, borderRadius: 12, background: TEAL, opacity: 0.8 }} />
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1180, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 36, color: INK }}>
        Trong suốt → xanh đậm khi có điện
      </div>
    </AbsoluteFill>
  );
};

const Twist: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 0.5 + 0.5 * Math.sin(f / 6);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="GIỮ MÀU KHÔNG TỐN ĐIỆN" at={2} until={260} color={MUSTARD} y={105} />
      <BigTitle warm lines={[{ text: 'CHỈ CẦN MỘT XUNG ĐIỆN', color: MUSTARD }]} y={215} size={84} />
      {/* battery + pulse */}
      <div style={{ position: 'absolute', left: 390, top: 600, width: 300, height: 140, border: `8px solid ${INK}`, borderRadius: 16, background: WHITE, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 180 * pulse, height: 40, background: MUSTARD, borderRadius: 8 }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 42, color: INK }}>
        Xung ngắn → đổi trạng thái → tự giữ màu
      </div>
      <div style={{ position: 'absolute', left: 340, top: 960, width: 400, height: 300, borderRadius: 150, background: '#123E63', opacity: 0.8 }} />
      <Stamp text="LOW POWER" at={160} x={540} y={1280} rotate={-6} />
    </AbsoluteFill>
  );
};

const Twist2: React.FC = () => {
  const f = useCurrentFrame();
  const tint = EASE(prog(f, 20, 160));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Kicker text="VẪN NHÌN RA NGOÀI" at={2} until={250} color={TEAL} y={105} />
      <BigTitle warm lines={[{ text: 'CHẶN NẮNG, GIỮ TẦM NHÌN', color: TEAL }]} y={215} size={80} />
      <Window tint={0.65 * tint} scale={0.85} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1180, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 38, color: INK }}>
        Nắng và nhiệt bị chặn, bạn vẫn thấy rõ
      </div>
    </AbsoluteFill>
  );
};

const Loop: React.FC = () => {
  const f = useCurrentFrame();
  const settle = 1.06 - 0.06 * EASE(prog(f, 0, 120));
  const tint = 1 - EASE(prog(f, 0, 120));
  return (
    <AbsoluteFill style={{ background: '#0E1E30', transform: `scale(${settle})` }}>
      <Window tint={tint} scale={0.96} />
      <BigTitle warm lines={[{ text: 'KHÔNG CÓ RÈM,', color: CORAL }, { text: 'VẪN TỐI?', color: MUSTARD }]} subtitle="BOEING 787 — CỬA SỔ ĐỔI MÀU" y={215} size={86} />
    </AbsoluteFill>
  );
};

const Short38Windows: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <ShortsBackdrop base={PAPER} glow="#FFF6E4" />
    <Sequence from={0} durationInFrames={180}><Hook /></Sequence>
    <Sequence from={180} durationInFrames={285}><Setup /></Sequence>
    <Sequence from={465} durationInFrames={300}><Reveal /></Sequence>
    <Sequence from={765} durationInFrames={270}><Twist /></Sequence>
    <Sequence from={1035} durationInFrames={255}><Twist2 /></Sequence>
    <Sequence from={1290} durationInFrames={210}><Loop /></Sequence>
    <Captions lines={VO} y={1500} plate accent={TEAL} />
    <ProgressBar color={TEAL} />
  </AbsoluteFill>
);

export default Short38Windows;
