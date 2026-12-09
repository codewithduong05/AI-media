import React from 'react';
import { AbsoluteFill, Easing, useCurrentFrame } from 'remotion';
import { Captions, Kicker, ProgressBar, ShortsBackdrop, StatChip, prog } from '../../lib/shorts';
import {
  FlashArc,
  INSULATOR,
  InsulatorSvg,
  PoleScene,
  RainField,
  SmoothRod,
  UmbrellaIcon,
} from '../../lib/insulator';
import { FONT_DISPLAY_VI } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG — 50s, 1080×1920, Vietnamese (ĐỦ THỨ HAY).
// Story: why high-voltage insulators are moulded into umbrella-like sheds.
// Facts: Wikipedia "Insulator (electricity)" §Design/Materials (via Exa MCP).
// =============================================================================
export const compositionConfig = {
  id: 'Short29Insulator',
  durationInSeconds: 50,
  fps: 30,
  width: 1080,
  height: 1920,
};

const INK = '#080b10';
const GOLD = '#f5d76e';
const TEAL = '#4db8a8';
const BLUE = '#5bb4ef';
const RED = '#ff6b5e';
const EASE_INOUT = Easing.bezier(0.37, 0, 0.63, 1);

const F = (s: number) => Math.round(s * 30);
const END = F(50.0);

const S = {
  hook: [0.0, 4.5],
  setup: [4.5, 10.75],
  problem: [10.75, 17.75],
  shape: [17.75, 22.25],
  trace: [22.25, 27.75],
  umbrella: [27.75, 34.25],
  stat: [34.25, 39.75],
  loop: [39.75, 50.0],
} as const;

type SceneId = keyof typeof S;

// Pre-generated drip paths at module level — deterministic on every render.
const DRIPS = Array.from({ length: 7 }, (_, i) => ({
  side: i % 2 === 0 ? -1 : 1,
  shed: i % 4,
  offset: (i * 17) % 45,
}));

const Short29Insulator: React.FC = () => {
  const f = useCurrentFrame();

  // Reset factor: every intermediate state unwinds before the loop closes.
  const reset = 1 - prog(f, F(S.loop[0]) + 20, F(S.loop[1]) - 45);
  const loopBlend = prog(f, F(S.loop[1]) - 50, F(S.loop[1]) - 4);
  const hookReturn = prog(f, F(S.loop[1]) - 75, F(S.loop[1]) - 18);

  const sceneOp = (id: SceneId) => {
    if (id === 'hook') {
      const leave = 1 - prog(f, F(S.setup[0]) - 14, F(S.setup[0]));
      return Math.max(leave, hookReturn);
    }
    const a = F(S[id][0]);
    const b = F(S[id][1]);
    return prog(f, a, a + 12) * (1 - prog(f, b - 12, b)) * reset;
  };

  const hookOp = sceneOp('hook');
  const setupOp = sceneOp('setup');
  const problemOp = sceneOp('problem');
  const shapeOp = sceneOp('shape');
  const traceOp = sceneOp('trace');
  const umbrellaOp = sceneOp('umbrella');
  const statOp = sceneOp('stat');
  const loopOp = sceneOp('loop');
  const payoffOp = loopOp * (1 - hookReturn);

  // Reverse the hook's punch-in so the last frame matches frame 0 exactly.
  const punch = f < F(S.loop[0])
    ? 1.06 - 0.06 * EASE_INOUT(prog(f, 0, F(4.0)))
    : 1.0 + 0.06 * EASE_INOUT(prog(f, F(S.loop[0]), END - 1));

  // Hero state machine (one persistent insulator, rewinds and evolves in place).
  const shapeRewind = prog(f, F(S.shape[0]), F(S.shape[0]) + 18);
  const shapeGrow = prog(f, F(S.shape[0]) + 45, F(S.shape[1]) - 6);
  const shapeSheds = 1 - 0.95 * shapeRewind + 0.95 * shapeGrow;

  const wetP =
    prog(f, F(S.problem[0]), F(S.problem[0]) + 42) *
    (1 - prog(f, F(S.shape[0]) + 6, F(S.shape[0]) + 22)) *
    (1 - prog(f, F(S.umbrella[0]), F(S.umbrella[0]) + 30)) *
    reset;
  const redLeakP =
    Math.pow(prog(f, F(S.problem[0]) + 8, F(S.problem[1]) - 24), 0.65) *
    (1 - prog(f, F(S.shape[0]), F(S.shape[0]) + 15)) *
    reset;
  const dryP = prog(f, F(S.umbrella[0]) + 8, F(S.umbrella[0]) + 55) * reset;
  const flick = 0.84 + 0.16 * Math.sin((f % INSULATOR.rainPeriodFrames) / INSULATOR.rainPeriodFrames * Math.PI * 4);
  // Bolt stays on through the loop return so the last frame equals frame 0.
  const boltP = hookOp * flick;

  const heroOp = Math.max(hookOp, problemOp, shapeOp, umbrellaOp, statOp * 0.28, payoffOp * 0.3);
  const heroX = 540;
  const heroY = 820;

  const goldPathP = prog(f, F(S.trace[0]) + 12, F(S.trace[0]) + 96);
  const arcP = prog(f, F(S.trace[0]) + 34, F(S.trace[0]) + 62);

  const rainOp =
    Math.max(0.55 * hookOp, 0.22 * setupOp, 0.48 * problemOp, 0.16 * shapeOp,
      0.14 * traceOp, 0.72 * umbrellaOp, 0.12 * statOp, 0.4 * payoffOp) * (1 - loopBlend) +
    0.55 * loopBlend;

  const labelStyle: React.CSSProperties = {
    fontFamily: FONT_DISPLAY_VI,
    fontWeight: 700,
    fontSize: 34,
    letterSpacing: 2,
    color: '#fff',
    textShadow: '0 3px 18px rgba(0,0,0,0.8)',
  };

  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      <ShortsBackdrop base={INK} glow="#13242a" />
      <RainField opacity={rainOp} loopBlend={loopBlend} />

      <AbsoluteFill style={{ transform: `scale(${punch})` }}>
        {/* ============ PERSISTENT HERO: the insulator ============ */}
        <div
          style={{
            position: 'absolute',
            left: heroX,
            top: heroY,
            transform: 'translate(-50%, -50%)',
            opacity: heroOp,
          }}
        >
          <InsulatorSvg
            width={360}
            idPrefix="hero"
            pSheds={shapeSheds}
            wet={wetP}
            leak={redLeakP}
            leakColor={RED}
            dry={dryP}
            bolt={boltP}
          />
        </div>

        {/* ============ HOOK (frame 0 fully composed) ============ */}
        <div style={{ opacity: hookOp }}>
          <Kicker text="CÂU HỎI 3 GIÂY" color={GOLD} y={180} at={-30} until={F(S.hook[1])} />
          <Kicker text="CÂU HỎI 3 GIÂY" color={GOLD} y={180} at={F(S.loop[1]) - 75} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 76, lineHeight: 1.1, letterSpacing: 2, color: '#fff' }}>
              SAO XẾP TẦNG
            </div>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 76, lineHeight: 1.1, letterSpacing: 2, color: GOLD }}>
              NHƯ CHIẾC Ô?
            </div>
          </div>
          <div style={{ position: 'absolute', left: 806, top: 540, opacity: 0.55 }}>
            <UmbrellaIcon size={170} />
          </div>
          <StatChip
            label="TIA ĐIỆN"
            value="Bị chặn ngay tầng đầu"
            color={RED}
            x={78}
            y={1090}
            w={370}
            at={-30}
          />
        </div>

        {/* ============ SETUP: where it lives ============ */}
        <div style={{ opacity: setupOp }}>
          <Kicker text="TRÊN MỌI CỘT ĐIỆN" color={TEAL} y={180} at={F(S.setup[0])} until={F(S.setup[1])} />
          <div style={{ position: 'absolute', left: 540, top: 830, transform: 'translate(-50%,-50%) scale(0.84)' }}>
            <PoleScene />
          </div>
          <div style={{ position: 'absolute', left: 96, top: 500, ...labelStyle, color: BLUE }}>DÂY DẪN</div>
          <div style={{ position: 'absolute', left: 690, top: 1120, ...labelStyle, color: GOLD }}>CỘT THÉP</div>
          <StatChip
            label="SỨ CÁCH ĐIỆN"
            value="Đỡ dây — cách ly với cột"
            color={TEAL}
            x={78}
            y={1120}
            w={400}
            at={F(S.setup[0]) + 12}
          />
        </div>

        {/* ============ PROBLEM: wet film + sagging flashover voltage ============ */}
        <div style={{ opacity: problemOp }}>
          <Kicker text="MƯA · BỤI · MUỐI" color={RED} y={180} at={F(S.problem[0])} until={F(S.problem[1])} />
          <StatChip
            label="KHI SỨ ƯỚT"
            value={`Áp phóng điện giảm hơn ${INSULATOR.wetFlashoverDropPct}%`}
            color={RED}
            x={78}
            y={1090}
            w={450}
            at={F(S.problem[0]) + 22}
          />
        </div>

        {/* ============ SHAPE: rewind to a plain rod, then grow the sheds ============ */}
        <div style={{ opacity: shapeOp }}>
          <Kicker text="THIẾT KẾ XẾP TẦNG" color={GOLD} y={180} at={F(S.shape[0])} until={F(S.shape[1])} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 480, textAlign: 'center' }}>
            <div style={{ ...labelStyle, color: BLUE, opacity: 1 - prog(f, F(S.shape[0]) + 12, F(S.shape[0]) + 28) }}>
              TRỤ TRƠN — ĐƯỜNG TẮT
            </div>
            <div style={{ ...labelStyle, color: GOLD, opacity: prog(f, F(S.shape[0]) + 40, F(S.shape[0]) + 62) }}>
              {INSULATOR.shedCount} TẦNG VÁY
            </div>
          </div>
        </div>

        {/* ============ TRACE: the scientific reveal ============ */}
        <div style={{ opacity: traceOp }}>
          <Kicker text="ĐƯỜNG ĐI CỦA DÒNG RÒ" color={GOLD} y={180} at={F(S.trace[0])} until={F(S.trace[1])} />
          <div style={{ position: 'absolute', left: 540, top: 560, height: 620, borderLeft: '3px dashed rgba(255,255,255,0.2)' }} />

          <div style={{ position: 'absolute', left: 268, top: 810, transform: 'translate(-50%,-50%)' }}>
            <SmoothRod width={150} />
            <div style={{ position: 'absolute', left: 0, top: 0 }}>
              <FlashArc width={150} opacity={arcP} />
            </div>
          </div>
          <div style={{ position: 'absolute', left: 0, right: 1080 / 2 + 40, top: 1030, textAlign: 'center' }}>
            <div style={{ ...labelStyle, color: RED }}>TRƠN</div>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontSize: 28, color: '#cbd5dd', marginTop: 6 }}>tóe sáng — phóng điện</div>
          </div>

          <div style={{ position: 'absolute', left: 812, top: 810, transform: 'translate(-50%,-50%)' }}>
            <InsulatorSvg width={230} idPrefix="trace" pSheds={1} leak={goldPathP} />
          </div>
          <div style={{ position: 'absolute', left: 580, right: 40, top: 1030, textAlign: 'center' }}>
            <div style={{ ...labelStyle, color: GOLD }}>XẾP TẦNG</div>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontSize: 28, color: '#cbd5dd', marginTop: 6 }}>ngoằn ngoèo — dài hơn</div>
          </div>
          <StatChip
            label="ĐƯỜNG RÒ"
            value="Dài hơn = khó rò hơn"
            color={GOLD}
            x={320}
            y={1150}
            w={440}
            at={F(S.trace[0]) + 80}
          />
        </div>

        {/* ============ UMBRELLA: the literal shed effect ============ */}
        <div style={{ opacity: umbrellaOp }}>
          <Kicker text="MỖI TẦNG LÀ MỘT CHIẾC Ô" color={TEAL} y={180} at={F(S.umbrella[0])} until={F(S.umbrella[1])} />
          <div style={{ position: 'absolute', left: 806, top: 530, opacity: 0.95 * dryP }}>
            <UmbrellaIcon size={180} glow={dryP} />
          </div>
          {DRIPS.map((d, i) => {
            const p = (((f - F(S.umbrella[0])) % 45) + d.offset) % 45 / 45;
            const x = heroX + d.side * (52 + 118 * p);
            const y = 692 + d.shed * 70 + 22 * p + 70 * p * p;
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={5 - 1.5 * p}
                fill="#a9e6f7"
                opacity={umbrellaOp * dryP * (1 - prog(p, 0.78, 1)) * 0.9}
              />
            );
          })}
          <StatChip
            label="MẶT DƯỚI"
            value="Vẫn khô dù trời mưa"
            color={TEAL}
            x={78}
            y={1090}
            w={420}
            at={F(S.umbrella[0]) + 18}
          />
        </div>

        {/* ============ STAT: verified minimum creepage ============ */}
        <div style={{ opacity: statOp }}>
          <Kicker text="ĐỊNH MỨC TỐI THIỂU" color={GOLD} y={180} at={F(S.stat[0])} until={F(S.stat[1])} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 600, textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontSize: 38, color: '#cbd5dd', letterSpacing: 2 }}>
              CHIỀU DÀI RÒ
            </div>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 190, color: GOLD, lineHeight: 1.05, textShadow: '0 0 60px rgba(245,215,110,0.28)' }}>
              {INSULATOR.minCreepageMmPerKv}
            </div>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontSize: 62, color: '#fff' }}>mm / kV</div>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontSize: 32, color: '#9fb0bf', marginTop: 26 }}>
              cao hơn khi nhiều bụi hoặc gần biển
            </div>
          </div>
        </div>

        {/* ============ LOOP: payoff, then dissolve back into the hook ============ */}
        <div style={{ opacity: payoffOp }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 66, color: '#fff', lineHeight: 1.18 }}>
              KHÔNG PHẢI ĐỂ XẤU
            </div>
            <div style={{ fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 66, color: GOLD, lineHeight: 1.18 }}>
              ĐỂ CẮT ĐƯỜNG ĐIỆN.
            </div>
          </div>
        </div>
      </AbsoluteFill>

      <Captions lines={VO} y={1360} accent={GOLD} />
      <ProgressBar color={GOLD} />
    </AbsoluteFill>
  );
};

export default Short29Insulator;
