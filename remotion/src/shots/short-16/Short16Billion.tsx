import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { Captions, Kicker, ProgressBar, ShortsBackdrop, prog } from '../../lib/shorts';
import { AgeChip, BigCounter, ChannelMark, DigitClock, INK, LifeTimeline, VI_NUM, vnDec } from '../../lib/timescale-vi';
import { FONT_DISPLAY_VI } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG — 60s, 1080x1920, Vietnamese (ĐỦ THỨ HAY).
// =============================================================================
export const compositionConfig = {
  id: 'Short16Billion',
  durationInSeconds: 60,
  fps: 30,
  width: 1080,
  height: 1920,
};

const GOLD = '#f5d76e';
const INDIGO = '#6366f1';
const TEAL = '#4db8a8';
const PINK = '#e8879f';
const EASE_INOUT = Easing.bezier(0.37, 0, 0.63, 1);
const F = (s: number) => Math.round(s * 30);
const END = F(60.0);

// ---- scene boundaries (global seconds) -------------------------------------
const S = {
  hook: [0.0, 6.0],
  scene2: [6.0, 17.0],
  scene3: [17.0, 31.0],
  scene4: [31.0, 46.0],
  scene5: [46.0, 56.0],
  loop: [56.0, 60.0],
};

// =============================================================================
// MAIN — ONE persistent canvas across the whole video. The "counter" is the
// continuity (short-10/14 trick): scene 2 shows 1.000.000, scene 3 grows it to
// 1.000.000.000, scene 5 parks it there; the loop restores the hook frame so the
// last frame == frame 0. No CTA — the ending dissolves back into the intro.
// =============================================================================
const Short16Billion: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;

  // ---- the persistent counter value + its fill ------------------------------
  // value: 1e6 through scene2-3, then 1e9; p ramps so it "counts up" in each beat.
  const isBillion = f >= F(S.scene3[0]);
  const value = isBillion ? VI_NUM.billion : 1_000_000;
  // count-up progress: a fresh 0->1 ramp each scene so the digits visibly move
  const countP =
    f < F(S.hook[1]) ? 1 : // hook already shows the final 1e9 (frame 0 = payoff)
    f < F(S.scene3[0]) ? prog(f, F(S.scene2[0]) + 3, F(S.scene2[0]) + 9) :
    prog(f, F(S.scene3[0]) + 3, F(S.scene3[0]) + 9);

  // ---- scene opacities. A hard "current scene" model (not wide crossfades) keeps
  // ---- exactly ONE scene dominant at a time so nothing overlaps. Each scene owns
  // ---- its [start,end] second window with a 0.4s fade in/out.
  const fade = (a: number, b: number, f0 = 0.4, f1 = 0.4) =>
    prog(t, a, a + f0) * (1 - prog(t, b - f1, b));
  const hookOp = f < F(S.hook[1]) ? 1 : 1 - prog(f, F(S.hook[1]), F(S.hook[1]) + 4);
  const s2Op = fade(S.scene2[0], S.scene2[1]);
  const s3Op = fade(S.scene3[0], S.scene3[1]);
  const s4Op = fade(S.scene4[0], S.scene4[1]);
  const s5Op = fade(S.scene5[0], S.scene5[1]);

  // the loop restores the HOOK frame so the last frame == frame 0:
  const loopBack = prog(f, F(S.loop[0]) + 2, F(S.loop[1]) - 1);
  const endOut = 1 - loopBack; // the ending dissolves out as the loop comes back in

  const punch = f < F(S.loop[0]) ? 1.05 - 0.05 * EASE_INOUT(prog(f, 0, F(58))) : 1.0 + 0.05 * EASE_INOUT(prog(f, F(S.loop[0]), END));

  return (
    <AbsoluteFill style={{ background: INK }}>
      <ShortsBackdrop base={INK} glow="#1a1830" />

      <AbsoluteFill style={{ transform: `scale(${punch})` }}>
        {/* ============ CẢNH 1 — HOOK: 1.000.000.000 + digital clock ============ */}
        <div style={{ opacity: Math.max(hookOp, loopBack) }}>
          <Kicker text="MỘT TỶ GIÂY = 32 TUỔI?" color={GOLD} y={300} at={0} until={F(S.hook[1])} />
          <BigCounter value={VI_NUM.billion} p={1} label="Một tỷ giây" color={GOLD} x={540} y={780} size={96} />
          <DigitClock x={540} y={1120} r={110} p={prog(f, 0, F(S.hook[1]))} opacity={1 - loopBack} />
        </div>

        {/* ============ CẢNH 2 — 1.000.000 = 11,57 NGÀY ============ */}
        <div style={{ opacity: s2Op }}>
          <Kicker text="MỘT TRIỆU GIÂY" color={INDIGO} y={300} at={F(S.scene2[0])} until={F(S.scene2[1])} />
          <BigCounter value={1_000_000} p={countP} label="Một triệu giây" color={INDIGO} x={540} y={680} size={96} />
          {/* the "calendar" bar: 1,000,000 s expressed in days, landing on 11,57 */}
          <div style={{ position: 'absolute', left: 240, top: 1000, width: 600, height: 30, background: 'rgba(255,255,255,0.1)', borderRadius: 15 }}>
            <div style={{ width: `${100 * clamp01(prog(f, F(S.scene2[0]), F(S.scene2[1]) - 2))}%`, height: '100%', background: `linear-gradient(90deg, ${INDIGO}, ${TEAL})`, borderRadius: 15, boxShadow: `0 0 24px ${INDIGO}66` }} />
          </div>
          <div style={{ position: 'absolute', left: 540, top: 1060, transform: 'translate(-50%,0)', fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 64, color: TEAL, whiteSpace: 'nowrap' }}>
            CHỈ {vnDec(VI_NUM.millionDays, 2)} <span style={{ fontSize: 34, color: 'rgba(255,255,255,0.7)' }}>NGÀY</span>
          </div>
        </div>

        {/* ============ CẢNH 3 — 1 TRIỆU → 1 TỶ, mốc 31 NẴM 8 THÁNG ============ */}
        <div style={{ opacity: s3Op }}>
          <Kicker text="≈ 31,7 NĂM" color={TEAL} y={300} at={F(S.scene3[0])} until={F(S.scene3[1])} />
          <BigCounter value={VI_NUM.billion} p={countP} label="Một tỷ giây" color={GOLD} x={540} y={620} size={96} />
          <div style={{ position: 'absolute', left: 540, top: 900, transform: 'translate(-50%,0)', textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 92, color: TEAL, letterSpacing: 2 }}>
              31 NẴM <span style={{ color: GOLD }}>8 THÁNG</span>
            </div>
            <div style={{ fontFamily: 'Inter', fontWeight: 500, fontSize: 30, color: 'rgba(255,255,255,0.7)', marginTop: 6 }}>
              một tỷ giây ≈ {vnDec(VI_NUM.billionYears, 1)} năm
            </div>
          </div>
        </div>

        {/* ============ CẢNH 4 — timeline 3 mốc tuổi + thanh tiến trình ============ */}
        <div style={{ opacity: s4Op }}>
          <Kicker text="BẠN ĐÃ SỐNG BAO NHIÊU GIÂY?" color={PINK} y={300} at={F(S.scene4[0])} until={F(S.scene4[1])} />
          <LifeTimeline x={140} y={1080} w={800} p={prog(f, F(S.scene4[0]), F(S.scene4[1]) - 2)} showMilestones />
          {/* one AgeChip per spoken number, landing in step with the VO */}
          <AgeChip age={10} x={140} y={760} p={prog(f, F(31.0), F(31.6))} out={1 - prog(f, F(35.0), F(36.0))} color={INDIGO} />
          <AgeChip age={18} x={360} y={880} p={prog(f, F(35.5), F(36.1))} out={1 - prog(f, F(39.5), F(40.5))} color={TEAL} />
          <AgeChip age={30} x={580} y={1000} p={prog(f, F(40.0), F(40.6))} out={1 - prog(f, F(44.5), F(45.5))} color={GOLD} />
        </div>

        {/* ============ CẢNH 5 — counter tới 1 tỷ, hiệu ứng sáng ============ */}
        <div style={{ opacity: s5Op }}>
          <Kicker text="CHỈ 31,7 NĂM!" color={GOLD} y={300} at={F(S.scene5[0])} until={F(S.scene5[1])} />
          <BigCounter value={VI_NUM.billion} p={prog(f, F(S.scene5[0]), F(S.scene5[1]) - 3)} label="Cột mốc một tỷ giây" color={GOLD} x={540} y={760} size={96} />
          {/* the "mốc" ring of light that blooms when the counter lands */}
          <div style={{
            position: 'absolute', left: 540, top: 820, transform: 'translate(-50%,-50%)',
            width: 560, height: 200, borderRadius: 40,
            background: `radial-gradient(ellipse at center, ${GOLD}22 0%, transparent 70%)`,
            opacity: prog(f, F(S.scene5[1]) - 6, F(S.scene5[1]) - 2),
          }} />
        </div>

        {/* ============ KẾT — câu hỏi lớn + logo, rồi dissolve về cảnh 1 ============ */}
        {/* Gated to the loop window (56–60s) so it is INVISIBLE at frame 0 — that's what
            makes the last frame == frame 0 (the loop dissolves it out, the hook back in). */}
        <div style={{ opacity: prog(t, S.loop[0], S.loop[0] + 0.6) * endOut }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 620, textAlign: 'center', opacity: 1 - loopBack }}>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 84, color: '#fff', letterSpacing: 2, lineHeight: 1.15 }}>
              BẠN ĐÃ SỐNG<br />BAO NHIÊU GIÂY?
            </div>
          </div>
          <ChannelMark x={540} y={1180} p={prog(f, F(S.loop[0]) + 2, F(S.loop[0]) + 6)} out={endOut} />
        </div>
      </AbsoluteFill>

      <Captions lines={VO} y={1460} accent={GOLD} />
      <ProgressBar color={INDIGO} />
    </AbsoluteFill>
  );
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export default Short16Billion;
