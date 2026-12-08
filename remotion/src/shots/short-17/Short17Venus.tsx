import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { Captions, Kicker, ProgressBar, ShortsBackdrop, prog } from '../../lib/shorts';
import { DayYearBars, PlanetCounter, SpinArrow, VENUS } from '../../lib/venus';
import { FONT_DISPLAY_VI, FONT_BODY } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG — 30s, 1080×1920, Vietnamese (ĐỦ THỨ HAY).
// =============================================================================
export const compositionConfig = {
  id: 'Short17Venus',
  durationInSeconds: 30,
  fps: 30,
  width: 1080,
  height: 1920,
};

const GOLD = '#f5d76e';
const INDIGO = '#6366f1';
const TEAL = '#4db8a8';
const PINK = '#e8879f';
const INK = '#0f1216';
const EASE_INOUT = Easing.bezier(0.37, 0, 0.63, 1);
const F = (s: number) => Math.round(s * 30);
const END = F(30.0);

// ---- scene boundaries (global seconds) -------------------------------------
const S = {
  hook: [0.0, 4.0],
  s2: [4.0, 8.0],
  s3: [8.0, 13.0],
  s4: [13.0, 17.0],
  s5: [17.0, 23.0],
  s6: [23.0, 27.0],
  loop: [27.0, 30.0],
} as const;

// =============================================================================
// MAIN — ONE persistent canvas across the whole video. The canvas is a central
// comparison block that evolves through states: title → numbers → bars → inequality
// → sun-gravity model → conclusion. Last frame dissolves back into frame 0 so the
// video loops seamlessly with no CTA outro.
// =============================================================================
const Short17Venus: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;

  // ---- fade helpers (0.35s crossfade between scenes) --------------------------
  const fade = (a: number, b: number, f0 = 0.35, f1 = 0.35) =>
    prog(t, a, a + f0) * (1 - prog(t, b - f1, b));

  const hookOp = f < F(S.hook[1]) ? 1 : 1 - prog(f, F(S.hook[1]), F(S.hook[1]) + 3);
  const s2Op = fade(S.s2[0], S.s2[1]);
  const s3Op = fade(S.s3[0], S.s3[1]);
  const s4Op = fade(S.s4[0], S.s4[1]);
  const s5Op = fade(S.s5[0], S.s5[1]);
  const s6Op = fade(S.s6[0], S.s6[1]);

  const loopBack = prog(f, F(S.loop[0]) + 2, F(S.loop[1]) - 0.5);
  const endOut = 1 - loopBack;

  const punch = f < F(S.loop[0])
    ? 1.05 - 0.05 * EASE_INOUT(prog(f, 0, F(3.5)))
    : 1.0 + 0.05 * EASE_INOUT(prog(f, F(S.loop[0]), END));

  return (
    <AbsoluteFill style={{ background: INK }}>
      <ShortsBackdrop base={INK} glow="#1a1220" />

      <AbsoluteFill style={{ transform: `scale(${punch})` }}>

        {/* ============ CẢNH 1 — HOOK: tựa đề + khối ngày/năm ở trạng thái cuối ======= */}
        <div style={{ opacity: Math.max(hookOp, loopBack) }}>
          <Kicker text="MỘT NGÀY SAO KIM" color={GOLD} y={280} at={0} until={F(S.hook[1])} />
          <div style={{ position: 'absolute', left: 540, top: 560, transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 80, color: '#fff', lineHeight: 1.1, letterSpacing: 2 }}>
              DÀI HƠN<br /><span style={{ color: PINK }}>MỘT NĂM?</span>
            </div>
          </div>
          <DayYearBars p={1} x={140} y={740} />
        </div>

        {/* ============ CẢNH 2 — so sánh hai con số 243 vs 225 ======================== */}
        <div style={{ opacity: s2Op }}>
          <Kicker text="243 NGÀY" color={PINK} y={280} at={F(S.s2[0])} until={F(S.s2[1])} />
          <PlanetCounter value={VENUS.dayDays} label="tự quay · ngày Trái Đất" color={PINK} x={300} y={820} size={140} />
          <div style={{ position: 'absolute', left: 540, top: 820, transform: 'translate(-50%,-50%)', fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 96, color: 'rgba(255,255,255,0.4)' }}>
            VS
          </div>
          <PlanetCounter value={Math.round(VENUS.yearDays)} label="quỹ đạo · ngày Trái Đất" color={TEAL} x={780} y={820} size={140} />
        </div>

        {/* ============ CẢNH 3 — thanh ngang DAY / YEAR chạy đầy ====================== */}
        <div style={{ opacity: s3Op }}>
          <Kicker text="TỶ LỆ 1,08" color={GOLD} y={280} at={F(S.s3[0])} until={F(S.s3[1])} />
          <DayYearBars p={prog(f, F(S.s3[0]) + 1, F(S.s3[1]))} x={120} y={720} />
          <div style={{ position: 'absolute', left: 540, top: 1060, transform: 'translate(-50%,-50%)', fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 52, color: GOLD, letterSpacing: 4 }}>
            {`${VENUS.dayDays} ≈ ${VENUS.yearDays.toFixed(1)} × `}<span style={{ color: TEAL }}>1,08</span>
          </div>
        </div>

        {/* ============ CẢNH 4 — bất đẳng thức lớn NGÀY > NĂM ========================= */}
        <div style={{ opacity: s4Op }}>
          <Kicker text="Tại sao?" color={INDIGO} y={280} at={F(S.s4[0])} until={F(S.s4[1])} />
          <div style={{ position: 'absolute', left: 540, top: 800, transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 160, color: PINK, letterSpacing: 6 }}>
              243 &gt; 225
            </div>
            <div style={{ marginTop: 16, fontFamily: FONT_BODY, fontWeight: 600, fontSize: 52, color: GOLD, letterSpacing: 8, textTransform: 'uppercase' }}>
              NGÀY &gt; NĂM
            </div>
          </div>
        </div>

        {/* ============ CẢNH 5 — Mặt Trời kéo hãm ==================================== */}
        <div style={{ opacity: s5Op }}>
          <Kicker text="HẤP DẪN KÉO HÃM" color={GOLD} y={280} at={F(S.s5[0])} until={F(S.s5[1])} />
          {/* stylized sun */}
          <div style={{ position: 'absolute', left: 160, top: 340, width: 180, height: 180, borderRadius: '50%', background: `radial-gradient(circle at 40% 35%, #fbbf24, ${GOLD}cc, transparent)`, boxShadow: `0 0 80px ${GOLD}88, 0 0 160px ${GOLD}44` }} />
          {/* gravity rays */}
          {[0, 60, 120, 180, 240, 300].map((deg, i) => (
            <div key={i} style={{ position: 'absolute', left: 230, top: 410, width: 420, height: 4, transformOrigin: 'left center', transform: `rotate(${deg}deg)`, background: `linear-gradient(90deg, ${GOLD}55, transparent)`, opacity: prog(f, F(S.s5[0]) + i * 0.12, F(S.s5[1])) }} />
          ))}
          {/* Venus sphere */}
          <div style={{ position: 'absolute', left: 760, top: 900, width: 160, height: 160, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #fde68a, ${PINK}aa, #7c3aed)`, boxShadow: `0 0 60px ${PINK}66` }} />
          {/* retrograde spin indicator */}
          <SpinArrow x={760} y={900} r={120} p={prog(f, F(S.s5[0]), F(S.s5[1]))} reversed opacity={0.9} />
        </div>

        {/* ============ CẢNH 6 — kết luận: 1 ngày = 22 tháng ========================= */}
        <div style={{ opacity: s6Op }}>
          <Kicker text="KẾT QUẢ" color={TEAL} y={280} at={F(S.s6[0])} until={F(S.s6[1])} />
          <PlanetCounter
            value={`${VENUS.dayInEarthMonths.toFixed(1)}tháng`}
            label="một ngày Sao Kim bằng"
            color={GOLD}
            x={540}
            y={900}
            size={100}
            p={prog(f, F(S.s6[0]) + 1, F(S.s6[1]))}
          />
        </div>

        {/* ============ LOOP — dissolve về cảnh 1 =================================== */}
        <div style={{ opacity: prog(t, S.loop[0], S.loop[0] + 0.5) * endOut }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', opacity: 1 - loopBack }}>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 72, color: '#fff', letterSpacing: 2, lineHeight: 1.15 }}>
              BẠN CÓ BIẾT
              <br />
              ĐIỀU NÀY CHƯA?
            </div>
          </div>
        </div>

      </AbsoluteFill>

      <Captions lines={VO} y={1460} accent={GOLD} />
      <ProgressBar color={INDIGO} />
    </AbsoluteFill>
  );
};

export default Short17Venus;
