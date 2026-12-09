import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, ShortsBackdrop, Stamp, prog } from '../../lib/shorts';
import { VO } from './vo.gen';

export const compositionConfig = {
  id: 'Short39Bottle', durationInSeconds: 50, fps: 30, width: 1080, height: 1920,
};

// =============================================================================
// PALETTE — deep navy base, amber focal, cyan diagram, coral danger
// =============================================================================
const NAVY = '#0E131F', PANEL = '#151B28';
const AMBER = '#F5A623', PALE = '#FCE8A6';
const CYAN = '#4ECDC4', MINT = '#64DFDF';
const CORAL = '#FF6B6B', WHITE = '#FFFFFF';
const EASE = Easing.bezier(0.33, 1, 0.68, 1);

// Five-petal base seen from below (reusable hook + loop)
const PetalBase: React.FC<{ glow: number; scale: number }> = ({ glow, scale }) => (
  <div style={{ position: 'absolute', left: 200, top: 560, width: 680, height: 680, transform: `scale(${scale})`, transformOrigin: '50% 50%' }}>
    <div style={{ position: 'absolute', inset: 0, borderRadius: 340, background: '#1B2433', border: `10px solid ${CYAN}` }} />
    {/* center disk */}
    <div style={{ position: 'absolute', left: 255, top: 255, width: 170, height: 170, borderRadius: 85, background: '#243247', border: `4px solid ${CYAN}` }} />
    {/* five lobes arranged radially */}
    {Array.from({ length: 5 }, (_, i) => {
      const a = (i * 72 - 90) * Math.PI / 180;
      const cx = 340 + Math.cos(a) * 200, cy = 340 + Math.sin(a) * 200;
      return (
        <div key={i} style={{ position: 'absolute', left: cx - 55, top: cy - 55, width: 110, height: 110, borderRadius: 55, background: `rgba(78,205,196,${0.15 + 0.5 * glow})`, border: `4px solid ${MINT}` }} />
      );
    })}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 40, color: PALE, fontWeight: 700 }}>5 PETALS</div>
  </div>
);

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <PetalBase glow={0.6 + 0.4 * EASE(prog(f, 10, 60))} scale={0.94 + 0.06 * EASE(prog(f, 0, 45))} />
      <BigTitle warm lines={[{ text: 'ĐÁY CÓ 5 CÁNH HOA?', color: PALE }]} subtitle="KHÔNG PHẢI ĐỂ ĐẸP — ĐỂ CHAI KHÔNG NỔ" y={180} size={86} />
      <Kicker text="LẬT NGƯỢC CHAI NƯỚC NGỌT" at={2} until={95} color={AMBER} y={105} />
    </AbsoluteFill>
  );
};

const Setup: React.FC = () => {
  const f = useCurrentFrame();
  const press = 0.3 + 0.7 * EASE(prog(f, 20, 130));
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Kicker text="ÁP SUẤT BÊN TRONG" at={2} until={230} color={CORAL} y={105} />
      <BigTitle warm lines={[{ text: 'CO₂ ĐẨY TỚI 4 BAR', color: CORAL }]} y={180} size={92} />
      {/* bottle silhouette with pressure arrows */}
      <div style={{ position: 'absolute', left: 330, top: 480, width: 420, height: 720, border: `8px solid ${CYAN}`, borderRadius: '120px 120px 40px 40px', background: PANEL, overflow: 'hidden' }}>
        {Array.from({ length: 14 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: 40 + (i * 73) % 340, top: 160 + (i * 91) % 500, width: 16, height: 16, borderRadius: 8, background: MINT, opacity: 0.5 + 0.3 * press }} />
        ))}
      </div>
      {/* pressure arrows pushing down */}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 390 + i * 120, top: 380, width: 0, height: 0, borderLeft: '24px solid transparent', borderRight: '24px solid transparent', borderTop: `50px solid ${CORAL}`, opacity: press }} />
      ))}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1230, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 38, color: WHITE }}>
        Gấp 4 lần khí quyển — đáy chịu lực lớn nhất
      </div>
    </AbsoluteFill>
  );
};

const Reveal: React.FC = () => {
  const f = useCurrentFrame();
  const bulge = EASE(prog(f, 30, 210));
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Kicker text="SO SÁNH ĐÁY" at={2} until={290} color={CYAN} y={105} />
      <BigTitle warm lines={[{ text: 'PHẲNG → PHỒNH', color: CORAL }, { text: '5 VÒM → PHÂN TÁN', color: CYAN }]} y={180} size={80} />
      {/* flat bottom bulging */}
      <div style={{ position: 'absolute', left: 70, top: 540, width: 440, height: 460, border: `8px solid ${CORAL}`, borderRadius: 20, background: PANEL }}>
        <div style={{ position: 'absolute', left: 40, top: 340 + 60 * bulge, width: 360, height: 30, background: CORAL, borderRadius: 15, opacity: 0.8 }} />
        <div style={{ position: 'absolute', left: 60, top: 120, fontFamily: 'sans-serif', fontSize: 36, color: CORAL }}>ĐÁY PHẲNG</div>
      </div>
      {/* petaloid arches deflecting force */}
      <div style={{ position: 'absolute', left: 570, top: 540, width: 440, height: 460, border: `8px solid ${CYAN}`, borderRadius: 20, background: PANEL }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 40 + i * 78, top: 300 + (i % 2) * 30, width: 60, height: 60, borderRadius: 30, border: `4px solid ${MINT}`, background: 'rgba(100,223,223,.18)' }} />
        ))}
        <div style={{ position: 'absolute', left: 60, top: 120, fontFamily: 'sans-serif', fontSize: 36, color: CYAN }}>5 CÁNH HOA</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1050, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 36, color: WHITE }}>
        Vòm cong biến lực ép thành hướng phân tán sang thành chai
      </div>
    </AbsoluteFill>
  );
};

const Twist: React.FC = () => {
  const f = useCurrentFrame();
  const spin = EASE(prog(f, 20, 170));
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Kicker text="5 CHÂN ĐẾ" at={2} until={260} color={PALE} y={105} />
      <BigTitle warm lines={[{ text: 'BỀN — ỔN ĐỊNH — ÍT NHỰA', color: PALE }]} y={180} size={76} />
      <PetalBase glow={0.8} scale={0.72 + 0.06 * spin} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1250, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 36, color: WHITE }}>
        Con số 5: cân bằng giữa độ bền và vật liệu
      </div>
    </AbsoluteFill>
  );
};

const Twist2: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <Kicker text="SO VỚI CHAI NƯỚC THƯỜNG" at={2} until={260} color={MINT} y={105} />
    <BigTitle warm lines={[{ text: 'KHÔNG CÓ ÁP SUẤT,', color: MINT }, { text: 'KHÔNG CẦN CÁNH HOA', color: WHITE }]} y={180} size={78} />
    <div style={{ position: 'absolute', left: 270, top: 560, width: 540, height: 540, borderRadius: 270, background: PANEL, border: `8px solid ${MINT}` }}>
      <div style={{ position: 'absolute', left: 130, top: 180, width: 280, height: 180, borderRadius: 90, border: `4px solid ${CYAN}`, background: '#1B2433' }} />
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1160, textAlign: 'center', fontFamily: 'sans-serif', fontSize: 38, color: WHITE }}>
      Đáy chỉ hơi lõm — úp xuống là thấy ngay
    </div>
  </AbsoluteFill>
);

const Loop: React.FC = () => {
  const f = useCurrentFrame();
  const settle = 1.06 - 0.06 * EASE(prog(f, 0, 120));
  return (
    <AbsoluteFill style={{ background: NAVY, transform: `scale(${settle})` }}>
      <PetalBase glow={0.7} scale={0.94} />
      <BigTitle warm lines={[{ text: 'ĐÁY CÓ 5 CÁNH HOA?', color: PALE }]} subtitle="KHÔNG PHẢI ĐỂ ĐẸP — ĐỂ CHAI KHÔNG NỔ" y={180} size={86} />
    </AbsoluteFill>
  );
};

const Short39Bottle: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <ShortsBackdrop base={NAVY} glow={PANEL} />
    <Sequence from={0} durationInFrames={210}><Hook /></Sequence>
    <Sequence from={210} durationInFrames={225}><Setup /></Sequence>
    <Sequence from={435} durationInFrames={345}><Reveal /></Sequence>
    <Sequence from={780} durationInFrames={285}><Twist /></Sequence>
    <Sequence from={1065} durationInFrames={225}><Twist2 /></Sequence>
    <Sequence from={1290} durationInFrames={210}><Loop /></Sequence>
    <Captions lines={VO} y={1500} plate accent={AMBER} />
    <ProgressBar color={AMBER} />
  </AbsoluteFill>
);

export default Short39Bottle;
