import React from 'react';
import {
  AbsoluteFill,
  Easing,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Sequence,
} from 'remotion';
import { Captions, Kicker, ProgressBar, ShortsBackdrop, prog } from '../../lib/shorts';
import { COLORS, EASINGS, RADIUS, SHADOW } from '../../brand';
import { FONT_DISPLAY_VI, FONT_BODY } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG — 65 s, 1080×1920, Vietnamese.
// "Vì Sao Khí Gas Rò Rỉ Có Thể Gây Nổ?"
// One coherent visual world: Đống Đa hook → LPG cylinder → vapor accumulation
// → combustible mixture → two mechanisms → safety conclusion.
// =============================================================================
export const compositionConfig = {
  id: 'ShortGasExplosion',
  durationInSeconds: 65,
  fps: 30,
  width: 1080,
  height: 1920,
};

// ── Palette ─────────────────────────────────────────────────────────────────
const INK      = COLORS.d900;   // '#0d1117' — deep dark bg
const ASPHALT  = '#141a2e';     // night/dark surface
const BLUE     = COLORS.accent; // '#6366F1' — brand indigo
const VIOLET   = COLORS.accent2; // '#9b7cc4' — brand violet
const TEAL     = COLORS.signal; // '#4db8a8' — brand teal
const GOLD     = COLORS.warn;   // '#f5d76e' — brand yellow
const PINK     = COLORS.danger; // '#e8879f' — brand pink
const WHITE    = '#ffffff';
const MUTED    = COLORS.muted;  // '#6b6b7b'
const PAPER    = COLORS.paper;  // '#fffef7'
const END      = 65 * 30;

// ── Beat boundaries (from beats.json actual VO timings) ─────────────────────
const S = {
  hook:      [0.0, 9.0],
  reveal1:   [9.0, 20.0],
  reveal2:   [20.0, 25.0],
  reveal3:   [25.0, 37.0],
  reveal4:   [37.0, 51.0],
  conclusion:[54.0, 65.0],
} as const;

const F = (s: number) => Math.round(s * 30);
const easeOut   = EASINGS.easeOut;
const easeInOut = EASINGS.easeInOut;

// ── Helper: fade in/out ─────────────────────────────────────────────────────
const fade = (f: number, a: number, b: number, fin = 0.35, fout = 0.35) =>
  easeOut(prog(f, a, a + Math.round(fin * 30))) *
  (1 - easeOut(prog(f, Math.max(a, b - Math.round(fout * 30)), b)));

// ── Helper: text block ──────────────────────────────────────────────────────
const textBlock = (text: string, x: number, y: number, size: number, color: string, weight = 700) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      fontFamily: FONT_DISPLAY_VI,
      fontWeight: weight,
      fontSize: size,
      color,
      textShadow: '0 3px 24px rgba(0,0,0,0.7)',
      letterSpacing: 0.5,
    }}
  >
    {text}
  </div>
);

// =============================================================================
// SCENE A — HOOK: Đống Đa incident (0.0–9.0s)
// =============================================================================
const HookScene: React.FC<{ opacity: number }> = ({ opacity }) => {
  if (opacity <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', top: 0, left: 0 }}>
        <defs>
          <linearGradient id="hookGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" stopOpacity={0.9} />
            <stop offset="100%" stopColor={INK} stopOpacity={1} />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#hookGrad)" />
        {/* Faint building silhouette */}
        <rect x={200} y={600} width={680} height={400} fill="#1e293b" opacity={0.6} />
        <rect x={200} y={600} width={680} height={60} fill="#334155" opacity={0.4} />
        {/* Location marker */}
        <circle cx={540} cy={700} r={12} fill={GOLD} />
        <circle cx={540} cy={700} r={6} fill={INK} />
        <rect x={535} y={712} width={10} height={30} fill={GOLD} />
      </svg>
      <div style={{
        position: 'absolute', left: 60, right: 60, top: 300, textAlign: 'center',
      }}>
        <div style={{
          fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 56,
          color: WHITE, letterSpacing: 1, textTransform: 'uppercase',
          lineHeight: 1.2,
        }}>
          VÌ SAO KHÍ GAS
        </div>
        <div style={{
          fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 56,
          color: GOLD, letterSpacing: 1, textTransform: 'uppercase', marginTop: 8,
          lineHeight: 1.2,
        }}>
          RÒ RỈ CÓ THỂ
        </div>
        <div style={{
          fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 56,
          color: PINK, letterSpacing: 1, textTransform: 'uppercase', marginTop: 8,
          lineHeight: 1.2,
        }}>
          GÂY NỔ?
        </div>
      </div>
      <div style={{
        position: 'absolute', left: 60, right: 60, top: 780, textAlign: 'center',
        fontFamily: FONT_BODY, fontWeight: 500, fontSize: 26,
        color: MUTED, letterSpacing: 0.5,
      }}>
        168 Nguyễn Văn Tuyết · Đống Đa, Hà Nội · 24/11/2026 · ~8:05
      </div>
    </div>
  );
};

// =============================================================================
// SCENE B — INSIDE THE GAS CYLINDER (9.0–20.0s)
// =============================================================================
const CylinderScene: React.FC<{ opacity: number }> = ({ opacity }) => {
  if (opacity <= 0.01) return null;
  const f = useCurrentFrame();
  // Slow push-in 1.00 → 1.05 over the scene
  const scale = 1.0 + 0.05 * easeInOut(prog(f, F(S.reveal1[0]), F(S.reveal1[1])));
  return (
    <div style={{
      position: 'absolute', left: 0, top: 0, width: 1080, height: 1920,
      opacity, transform: `scale(${scale})`, transformOrigin: 'center center',
    }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', top: 0, left: 0 }}>
        <defs>
          <linearGradient id="cylGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2a313e" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#161c25" stopOpacity={1} />
          </linearGradient>
          <radialGradient id="liquidGrad" cx="0.5" cy="0.3" r="0.8">
            <stop offset="0%" stopColor="#4db8a8" stopOpacity={0.4} />
            <stop offset="60%" stopColor="#2d6a4f" stopOpacity={0.2} />
            <stop offset="100%" stopColor="#1b4332" stopOpacity={0.1} />
          </radialGradient>
          <radialGradient id="vaporGrad" cx="0.5" cy="0.3" r="0.8">
            <stop offset="0%" stopColor="#e8eef5" stopOpacity={0.2} />
            <stop offset="100%" stopColor="#e8eef5" stopOpacity={0.05} />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#cylGrad)" />
        {/* Cylinder body */}
        <rect x={340} y={400} width={400} height={1100} rx={40}
          fill="#e2e8f0" stroke="#94a3b8" strokeWidth={4} />
        <rect x={340} y={400} width={400} height={300} rx={40}
          fill="url(#liquidGrad)" opacity={0.7} />
        <rect x={340} y={700} width={400} height={800} rx={0}
          fill="url(#vaporGrad)" opacity={0.5} />
        {/* Liquid/vapor boundary line */}
        <line x1={340} y1={700} x2={740} y2={700} stroke="#94a3b8" strokeWidth={2} />
        {/* Valve at top */}
        <rect x={490} y={340} width={100} height={60} rx={10}
          fill="#64748b" stroke="#475569" strokeWidth={2} />
        <circle cx={540} cy={370} r={20} fill="#94a3b8" />
      </svg>
      <div style={{
        position: 'absolute', left: 60, right: 60, top: 1550, textAlign: 'center',
        fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 28,
        color: GOLD, letterSpacing: 1, textTransform: 'uppercase',
        textShadow: '0 3px 20px rgba(0,0,0,0.7)',
      }}>
        CHẤT LỐNG · HƠI GAS · ÁP SUẤT LỚN
      </div>
    </div>
  );
};

// =============================================================================
// SCENE C — VAPOR ACCUMULATION (20.0–25.0s)
// =============================================================================
const VaporScene: React.FC<{ opacity: number }> = ({ opacity }) => {
  if (opacity <= 0.01) return null;
  const f = useCurrentFrame();
  // Vapor spreads from left to right along floor
  const vaporSpread = easeInOut(prog(f, F(S.reveal2[0]), F(S.reveal2[1])));
  const vaporWidth = 200 + vaporSpread * 600;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', top: 0, left: 0 }}>
        <defs>
          <linearGradient id="kitchenGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e293b" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#0f172a" stopOpacity={1} />
          </linearGradient>
          <linearGradient id="vaporGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#e8eef5" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#e8eef5" stopOpacity={0.1} />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#kitchenGrad)" />
        {/* Floor */}
        <rect x={0} y={1500} width={1080} height={420} fill="#334155" opacity={0.8} />
        {/* Countertop */}
        <rect x={60} y={1100} width={960} height={300} rx={20}
          fill="#475569" opacity={0.7} />
        {/* Vapor layer along floor */}
        <rect x={60} y={1500} width={vaporWidth} height={200}
          fill="url(#vaporGrad)" rx={10} />
        {/* Particles */}
        {Array.from({ length: 15 }).map((_, i) => {
          const px = 100 + (i * 60) + (vaporSpread * 500);
          const py = 1550 + Math.sin(i * 2) * 30;
          return px < 660 ? (
            <circle key={i} cx={px} cy={py} r={2} fill="#e8eef5" opacity={0.6} />
          ) : null;
        })}
      </svg>
      <div style={{
        position: 'absolute', left: 60, right: 60, top: 1350, textAlign: 'center',
        fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 28,
        color: PINK, letterSpacing: 1, textTransform: 'uppercase',
        textShadow: '0 3px 20px rgba(0,0,0,0.7)',
      }}>
        HƠI GAS RÒ RỈ · TỨP Ở TẦNG THẤP
      </div>
    </div>
  );
};

// =============================================================================
// SCENE D — COMBUSTIBLE MIXTURE & PRESSURE (25.0–37.0s)
// =============================================================================
const MixtureScene: React.FC<{ opacity: number }> = ({ opacity }) => {
  if (opacity <= 0.01) return null;
  const f = useCurrentFrame();
  const t = (f - F(S.reveal3[0])) / 30; // seconds in scene
  const cycleT = ((t % 3.0) / 3.0); // 3s cycle for pulse
  const pulse = 0.8 + 0.2 * Math.sin(cycleT * 2 * Math.PI);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', top: 0, left: 0 }}>
        <defs>
          <linearGradient id="mixGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#1e1b4b" stopOpacity={1} />
          </linearGradient>
          <filter id="flameGlow"><feGaussianBlur stdDeviation="3" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#mixGrad)" />
        {/* Left panel: gas molecules */}
        <g transform={`translate(120, 600) scale(${0.8 + 0.2 * pulse})`}>
          <rect x={0} y={0} width={380} height={500} rx={16}
            fill="#1e293b" stroke="rgba(255,255,255,0.15)" strokeWidth={2} />
          {/* Gas molecules (propane C3H8) */}
          {Array.from({ length: 12 }).map((_, i) => {
            const mx = 40 + (i % 4) * 90;
            const my = 60 + Math.floor(i / 4) * 110;
            return (
              <g key={i}>
                <circle cx={mx} cy={my} r={14} fill="#f5d76e" opacity={0.7} />
                <circle cx={mx + 8} cy={my + 8} r={6} fill="#6366f1" opacity={0.5} />
                <circle cx={mx - 8} cy={my + 8} r={6} fill="#6366f1" opacity={0.5} />
              </g>
            );
          })}
          <text x={190} y={460} textAnchor="middle"
            fontFamily={FONT_DISPLAY_VI} fontSize={22} fontWeight={700}
            fill={GOLD} letterSpacing={1}>KHOẢNG CHÁY</text>
        </g>
        {/* Right panel: air molecules */}
        <g transform={`translate(580, 600) scale(${0.8 + 0.2 * pulse})`}>
          <rect x={0} y={0} width={380} height={500} rx={16}
            fill="#1e293b" stroke="rgba(77,184,168,0.4)" strokeWidth={2} />
          {/* Air molecules (O2 + N2) */}
          {Array.from({ length: 12 }).map((_, i) => {
            const mx = 40 + (i % 4) * 90;
            const my = 60 + Math.floor(i / 4) * 110;
            return (
              <g key={i}>
                <circle cx={mx} cy={my} r={14} fill="#4db8a8" opacity={0.6} />
                <circle cx={mx + 10} cy={my} r={5} fill="#22c55e" opacity={0.5} />
              </g>
            );
          })}
          <text x={190} y={460} textAnchor="middle"
            fontFamily={FONT_DISPLAY_VI} fontSize={22} fontWeight={700}
            fill={TEAL} letterSpacing={1}>KHÔNG KÍ</text>
        </g>
        {/* Ignition spark in middle */}
        {t > 1.0 && (
          <g transform={`translate(540, 950) scale(${1 + 0.3 * Math.sin(t * 10)})`}>
            <circle cx={0} cy={0} r={20} fill={PINK} opacity={0.8} filter="url(#flameGlow)" />
            <polygon points="0,-25 8,5 -8,5" fill={WHITE} />
          </g>
        )}
        {/* Pressure wave */}
        {t > 2.0 && (
          <circle cx={540} cy={950} r={(t - 2.0) * 120}
            fill="none" stroke={GOLD} strokeWidth={4} opacity={1 - (t - 2.0) / 2.0} />
        )}
      </svg>
      <div style={{
        position: 'absolute', left: 60, right: 60, top: 1180, textAlign: 'center',
        fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 26,
        color: WHITE, letterSpacing: 0.5, textTransform: 'uppercase',
        textShadow: '0 3px 20px rgba(0,0,0,0.7)',
      }}>
        HỢP KÍ-GAS · BỐC CHÁY · ÁP LỰC TĂNG LÊN
      </div>
    </div>
  );
};

// =============================================================================
// SCENE E — TWO MECHANISMS (37.0–51.0s)
// =============================================================================
const MechanismsScene: React.FC<{ opacity: number }> = ({ opacity }) => {
  if (opacity <= 0.01) return null;
  const f = useCurrentFrame();
  const t = (f - F(S.reveal4[0])) / 30;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', top: 0, left: 0 }}>
        <defs>
          <linearGradient id="mechGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e1b4b" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#0f172a" stopOpacity={1} />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#mechGrad)" />
        {/* Center divider */}
        <line x1={540} y1={400} x2={540} y2={1400} stroke="#334155" strokeWidth={2} />
        {/* Left: Gas-air combustion */}
        <g opacity={1}>
          <rect x={60} y={520} width={440} height={400} rx={16}
            fill="#1e293b" stroke="rgba(255,255,255,0.15)" strokeWidth={2} />
          <text x={280} y={580} textAnchor="middle"
            fontFamily={FONT_DISPLAY_VI} fontSize={24} fontWeight={700}
            fill={BLUE} letterSpacing={1}>HỢP KÍ-GAS CHÁY</text>
          {/* Vapor cloud at floor */}
          <ellipse cx={280} cy={850} rx={150} ry={60} fill="#e8eef5" opacity={0.3} />
          {/* Spark */}
          <circle cx={280} cy={850} r={8} fill={GOLD} filter="url(#flameGlow)" />
          {/* Flame */}
          <path d="M 280,820 Q 260,780 300,780 Q 340,780 320,820 Z" fill={PINK} opacity={0.8} />
          <text x={280} y={960} textAnchor="middle"
            fontFamily={FONT_DISPLAY_VI} fontSize={20} fontWeight={600}
            fill={WHITE}>Hơi rò rỉ + không khí → bốc cháy</text>
        </g>
        {/* Right: Pressurized vessel failure */}
        <g opacity={1}>
          <rect x={580} y={520} width={440} height={400} rx={16}
            fill="#1e293b" stroke="rgba(232,135,159,0.4)" strokeWidth={2} />
          <text x={800} y={580} textAnchor="middle"
            fontFamily={FONT_DISPLAY_VI} fontSize={24} fontWeight={700}
            fill={PINK} letterSpacing={1}>BÌNH CHỨA ÁP SUẤT</text>
          {/* Cylinder */}
          <rect x={730} y={650} width={140} height={220} rx={20}
            fill="#e2e8f0" stroke="#94a3b8" strokeWidth={3} />
          {/* Rupture line */}
          {t > 1.0 && (
            <line x1={730} y1={760} x2={870} y2={760} stroke={PINK} strokeWidth={4} />
          )}
          {/* Vapor explosion */}
          {t > 1.0 && (
            <ellipse cx={800} cy={640} rx={80 + t * 20} ry={40 + t * 10}
              fill="none" stroke={PINK} strokeWidth={3} opacity={1 - t / 3.0} />
          )}
          <text x={800} y={960} textAnchor="middle"
            fontFamily={FONT_DISPLAY_VI} fontSize={20} fontWeight={600}
            fill={WHITE}>Bình chứa vỡ — cơ chế riêng</text>
        </g>
        {/* Center label */}
        <text x={540} y={460} textAnchor="middle"
          fontFamily={FONT_DISPLAY_VI} fontSize={28} fontWeight={800}
          fill={GOLD} letterSpacing={2}>KHÁC BIỆT</text>
      </svg>
    </div>
  );
};

// =============================================================================
// SCENE F — SAFETY CONCLUSION (54.0–65.0s)
// =============================================================================
const SafetyScene: React.FC<{ opacity: number }> = ({ opacity }) => {
  if (opacity <= 0.01) return null;
  const f = useCurrentFrame();
  const t = (f - F(S.conclusion[0])) / 30;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', top: 0, left: 0 }}>
        <defs>
          <linearGradient id="safetyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#0d1117" stopOpacity={1} />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#safetyGrad)" />
        {/* Burner flame stylized */}
        <ellipse cx={540} cy={700} rx={200} ry={100} fill="#f59e0b" opacity={0.15} />
        <path d="M 500,700 Q 540,550 580,700 Z" fill="#f59e0b" opacity={0.4} />
        <path d="M 520,680 Q 540,580 560,680 Z" fill="#fbbf24" opacity={0.6} />
      </svg>
      <div style={{
        position: 'absolute', left: 60, right: 60, top: 880, textAlign: 'center',
      }}>
        <div style={{
          fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 34,
          color: WHITE, letterSpacing: 1, textTransform: 'uppercase',
          lineHeight: 1.4,
          opacity: easeOut(prog(f, F(S.conclusion[0]), F(S.conclusion[0]) + 1.0)),
        }}>
          KHI NGHI NGỜ RÒ RỈ GAS:
        </div>
        <div style={{
          fontFamily: FONT_DISPLAY_VI, fontWeight: 600, fontSize: 30,
          color: GOLD, letterSpacing: 0.5, marginTop: 16,
          lineHeight: 1.6,
          opacity: easeOut(prog(f, F(S.conclusion[0]) + 0.5, F(S.conclusion[0]) + 1.5)),
        }}>
          ĐỪNG BẬT TẮT ĐIỆN TỬ
        </div>
        <div style={{
          fontFamily: FONT_DISPLAY_VI, fontWeight: 600, fontSize: 30,
          color: TEAL, letterSpacing: 0.5, marginTop: 8,
          lineHeight: 1.6,
          opacity: easeOut(prog(f, F(S.conclusion[0]) + 1.0, F(S.conclusion[0]) + 2.0)),
        }}>
          DI CHUYỂN THOÁT KHU VỰC NGUY HIỂM
        </div>
        <div style={{
          fontFamily: FONT_DISPLAY_VI, fontWeight: 600, fontSize: 30,
          color: BLUE, letterSpacing: 0.5, marginTop: 8,
          lineHeight: 1.6,
          opacity: easeOut(prog(f, F(S.conclusion[0]) + 1.5, F(S.conclusion[0]) + 2.5)),
        }}>
          GỌI CẤP CỨU
        </div>
      </div>
      <div style={{
        position: 'absolute', left: 60, right: 60, top: 1250, textAlign: 'center',
        fontFamily: FONT_DISPLAY_VI, fontWeight: 800, fontSize: 40,
        color: WHITE, letterSpacing: 2, textTransform: 'uppercase',
        textShadow: '0 4px 32px rgba(0,0,0,0.8)',
        opacity: easeOut(prog(f, F(S.conclusion[0]) + 3.0, F(S.conclusion[0]) + 4.0)),
      }}>
        AN TOÀN LỚN HƠN
      </div>
      <div style={{
        position: 'absolute', left: 60, right: 60, top: 1310, textAlign: 'center',
        fontFamily: FONT_DISPLAY_VI, fontWeight: 800, fontSize: 40,
        color: GOLD, letterSpacing: 2, textTransform: 'uppercase',
        textShadow: '0 4px 32px rgba(0,0,0,0.8)',
        opacity: easeOut(prog(f, F(S.conclusion[0]) + 3.5, F(S.conclusion[0]) + 4.5)),
      }}>
        GIÁ TRỊ TÀI SẢN.
      </div>
    </div>
  );
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================
const ShortGasExplosion: React.FC = () => {
  const f = useCurrentFrame();

  // ── Global punch: settles 1.05→1 over hook; loop reverses 1→1.05 ─────────
  const punch = f < F(S.reveal1[0])
    ? 1.05 - 0.05 * easeInOut(prog(f, 0, F(4.0)))
    : f >= F(S.conclusion[1] - 0.5)
      ? 1.0 + 0.05 * easeInOut(prog(f, F(S.conclusion[1] - 0.5), END))
      : 1.0;

  return (
    <AbsoluteFill style={{ background: INK }}>
      <ShortsBackdrop base={INK} glow="#141a2e" />

      <div style={{ transform: `scale(${punch})`, transformOrigin: 'center center' }}>

        {/* ── SCENE A — HOOK ─────────────────────────────────────────────── */}
        <HookScene opacity={fade(f, F(S.hook[0]), F(S.reveal1[0]), 0.4, 0.4)} />

        {/* ── SCENE B — CYLINDER ─────────────────────────────────────────── */}
        <CylinderScene opacity={fade(f, F(S.reveal1[0]), F(S.reveal2[0]), 0.4, 0.4)} />

        {/* ── SCENE C — VAPOR ────────────────────────────────────────────── */}
        <VaporScene opacity={fade(f, F(S.reveal2[0]), F(S.reveal3[0]), 0.3, 0.3)} />

        {/* ── SCENE D — MIXTURE & PRESSURE ──────────────────────────────── */}
        <MixtureScene opacity={fade(f, F(S.reveal3[0]), F(S.reveal4[0]), 0.4, 0.4)} />

        {/* ── SCENE E — TWO MECHANISMS ─────────────────────────────────── */}
        <MechanismsScene opacity={fade(f, F(S.reveal4[0]), F(S.conclusion[0]), 0.4, 0.4)} />

        {/* ── SCENE F — SAFETY CONCLUSION ──────────────────────────────── */}
        <SafetyScene opacity={fade(f, F(S.conclusion[0]), END, 0.3, 0)} />

        {/* ── Kickers ───────────────────────────────────────────────────── */}
        <Kicker text="SỰ KIỆN THẬT"  color={PINK} y={230} at={F(S.hook[0])}  until={F(S.reveal1[0])} />
        <Kicker text="TRONG BÌNH GAS" color={GOLD} y={230} at={F(S.reveal1[0])} until={F(S.reveal2[0])} />
        <Kicker text="HƠI GAS TỨP TẦNG" color={PINK} y={230} at={F(S.reveal2[0])} until={F(S.reveal3[0])} />
        <Kicker text="ÁP SUẤT TĂNG LÊN" color={TEAL} y={230} at={F(S.reveal3[0])} until={F(S.reveal4[0])} />
        <Kicker text="HAI CƠ CHẾ KHÁC NHAU" color={VIOLET} y={230} at={F(S.reveal4[0])} until={F(S.conclusion[0])} />
        <Kicker text="AN TOÀN ĐẦU TIÊN" color={TEAL} y={230} at={F(S.conclusion[0])} until={END} />

        {/* ── CAPTIONS + PROGRESS BAR (root) ────────────────────────────── */}
        <Captions lines={VO} y={1660} accent={GOLD} size={44} />
        <ProgressBar color={BLUE} />
      </div>
    </AbsoluteFill>
  );
};

export default ShortGasExplosion;