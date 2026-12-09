import React from 'react';
import { AbsoluteFill, Easing, useCurrentFrame } from 'remotion';
import { Captions, Kicker, ProgressBar, ShortsBackdrop, prog } from '../../lib/shorts';
import { FONT_DISPLAY_VI, FONT_BODY } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG — 30 s, 1080×1920, Vietnamese.
// "Tại Sao Vạch Kẻ Đường Phát Sáng Khi Đèn Pha Chiếu Vào?"
// One coherent visual world: night road POV → macro glass-bead cutaway →
// single-bead ray diagram → wet-road dimming → return to the road.
// =============================================================================
export const compositionConfig = {
  id: 'Short23Road',
  durationInSeconds: 30,
  fps: 30,
  width: 1080,
  height: 1920,
};

// ── Palette ─────────────────────────────────────────────────────────────────
const INK     = '#0a0c10';   // night asphalt
const ASPHALT = '#101318';
const LINE_WT = '#f5f7fa';   // lane line white
const BEAM    = '#fff8e1';   // headlight warm white
const RAY     = '#fff8e1';
const BEAD_GL = '#cfe0ff';   // bead glass tint
const BLUE    = '#6366f1';   // brand indigo
const GOLD    = '#f5d76e';
const CYAN    = '#4db8a8';   // teal (brand success)
const RAIN    = '#8ba3b5';   // cool blue-grey
const WHITE   = '#ffffff';
const END     = 30 * 30;

// ── Beat boundaries (from beats.json actual VO timings) ────────────────────
const S = {
  hook:   [0.0, 4.2],
  intro:  [4.2, 8.4],
  quiz:   [8.4, 13.2],
  reveal: [13.2, 19.2],
  twist:  [19.2, 24.7],
  loop:   [24.7, 30.0],
} as const;

const F = (s: number) => Math.round(s * 30);
const easeOut   = Easing.bezier(0.33, 1, 0.68, 1);
const easeInOut = Easing.bezier(0.37, 0, 0.63, 1);

// a, b in FRAMES; fin/fout in seconds.
const fade = (f: number, a: number, b: number, fin = 0.35, fout = 0.35) =>
  easeOut(prog(f, a, a + Math.round(fin * 30))) *
  (1 - easeOut(prog(f, Math.max(a, b - Math.round(fout * 30)), b)));

// ── Stage layout (1080×1920) ────────────────────────────────────────────────
// The road occupies the bottom 2/3; the "camera" is a forward-travel feel.
const HORIZON_Y = 620;              // vanishing point height
const BEAD_CY   = 1000;             // centre of the macro bead view
const BEAD_R    = 190;             // hero bead radius

// =============================================================================
// ROAD SCENE (first-person night driving)
// =============================================================================
const RoadScene: React.FC<{ opacity: number; lineBright: number; rainP: number; forwardP: number }> = ({
  opacity, lineBright, rainP, forwardP,
}) => {
  if (opacity <= 0.01) return null;
  // Road trapezoid (asphalt) with perspective: wide at bottom, narrow at horizon.
  const botL = 40, botR = 1040, topL = 470, topR = 610;
  // Lane line: centre stripe, bright when lineBright>0.
  const lineW = 46;
  // Forward travel feel: a subtle vertical parallax of the road texture via a
  // moving dash pattern on the line.
  const dashOffset = forwardP * 240;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', top: 0, left: 0 }}>
        <defs>
          <linearGradient id="roadGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1a1d24" />
            <stop offset="100%" stopColor={ASPHALT} />
          </linearGradient>
          <radialGradient id="beamL" cx="0.5" cy="0.5" r="0.7">
            <stop offset="0%" stopColor={BEAM} stopOpacity={0.9} />
            <stop offset="100%" stopColor={BEAM} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={LINE_WT} stopOpacity={0.25} />
            <stop offset="100%" stopColor={LINE_WT} stopOpacity={1} />
          </linearGradient>
        </defs>
        {/* Sky band */}
        <rect x={0} y={0} width={1080} height={HORIZON_Y} fill="url(#roadGrad)" opacity={0.5} />
        {/* Road */}
        <polygon
          points={`${topL},${HORIZON_Y} ${topR},${HORIZON_Y} ${botR},1920 ${botL},1920`}
          fill={ASPHALT}
        />
        {/* Faint horizon glow */}
        <rect x={0} y={HORIZON_Y - 40} width={1080} height={80}
          fill={BLUE} opacity={0.08} />

        {/* Two headlight cones from the bottom centre */}
        <polygon points={`430,1920 470,${HORIZON_Y + 60} 300,${HORIZON_Y + 120}`} fill="url(#beamL)" opacity={0.5} />
        <polygon points={`650,1920 610,${HORIZON_Y + 60} 780,${HORIZON_Y + 120}`} fill="url(#beamL)" opacity={0.5} />

        {/* Centre lane line (bright) */}
        <polygon
          points={`536,${HORIZON_Y + 40} 544,${HORIZON_Y + 40} 562,1920 518,1920`}
          fill="url(#lineGrad)"
          opacity={lineBright}
        />
        {/* Dashes moving toward viewer for forward feel */}
        {Array.from({ length: 7 }).map((_, i) => {
          const t = ((i / 7 + dashOffset * 0.004) % 1 + 1) % 1;
          const y = HORIZON_Y + 60 + t * t * (1920 - HORIZON_Y - 60); // perspective
          const w = 4 + t * 40;
          const x = 540 - w / 2;
          return (
            <rect key={i} x={x} y={y} width={w} height={4 + t * 22}
              fill={LINE_WT} opacity={lineBright * (0.5 + 0.5 * t)} rx={2} />
          );
        })}

        {/* Rain film over the line */}
        {rainP > 0.01 && (
          <polygon
            points={`536,${HORIZON_Y + 40} 544,${HORIZON_Y + 40} 562,1920 518,1920`}
            fill={RAIN} opacity={rainP * 0.45}
          />
        )}
        {/* Rain streaks */}
        {rainP > 0.01 &&
          Array.from({ length: 26 }).map((_, i) => {
            const x = 40 + i * 40;
            const y = (i * 173 + forwardP * 900) % 1920;
            return (
              <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 46}
                stroke={RAIN} strokeWidth={2} opacity={rainP * 0.5} />
            );
          })}
      </svg>
    </div>
  );
};

// =============================================================================
// MACRO CUTAWAY — paint layer with embedded glass beads
// =============================================================================
const MacroCutaway: React.FC<{ opacity: number; beadCount: number; rayFrom: 'top' }> = ({ opacity }) => {
  if (opacity <= 0.01) return null;
  // Paint layer band across the frame.
  const paintTop = 840, paintH = 360;
  const beads: { x: number; y: number; r: number }[] = [];
  const n = 14;
  for (let i = 0; i < n; i++) {
    beads.push({
      x: 90 + (i % 7) * 145 + (i % 2) * 40,
      y: paintTop + 40 + Math.floor(i / 7) * 180 + (i % 3) * 22,
      r: 34 + (i % 3) * 6,
    });
  }
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', top: 0, left: 0 }}>
        <defs>
          <radialGradient id="beadG" cx="0.35" cy="0.3" r="0.9">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={0.95} />
            <stop offset="45%" stopColor={BEAD_GL} stopOpacity={0.5} />
            <stop offset="100%" stopColor={BEAD_GL} stopOpacity={0.12} />
          </radialGradient>
          <linearGradient id="paintG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2a2f3a" />
            <stop offset="100%" stopColor="#1c2028" />
          </linearGradient>
        </defs>
        {/* Paint binder band */}
        <rect x={60} y={paintTop} width={960} height={paintH}
          rx={20} fill="url(#paintG)" stroke="rgba(255,255,255,0.12)" strokeWidth={2} />
        {/* Embedded beads (partially in the paint) */}
        {beads.map((b, i) => (
          <g key={i}>
            <circle cx={b.x} cy={b.y} r={b.r} fill="url(#beadG)"
              stroke="rgba(255,255,255,0.35)" strokeWidth={1.5} />
            <circle cx={b.x - b.r * 0.3} cy={b.y - b.r * 0.35} r={b.r * 0.18}
              fill="#ffffff" opacity={0.8} />
          </g>
        ))}
      </svg>
      <div style={{
        position: 'absolute', left: 0, right: 0, top: paintTop + paintH + 30,
        textAlign: 'center',
        fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 30,
        color: GOLD, letterSpacing: 2, textTransform: 'uppercase',
        textShadow: '0 4px 24px rgba(0,0,0,0.7)',
      }}>
        HẠT THỦY TINH LI TI
      </div>
    </div>
  );
};

// =============================================================================
// COMPARISON — diffuse vs retroreflective
// =============================================================================
const Comparison: React.FC<{ opacity: number; active: boolean }> = ({ opacity, active }) => {
  if (opacity <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', top: 0, left: 0 }}>
        <defs>
          <filter id="rayGlow"><feGaussianBlur stdDeviation="2" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        {/* LEFT panel: diffuse */}
        <g opacity={active ? 1 : 0.55}>
          <rect x={60} y={520} width={440} height={520} rx={18}
            fill="#141821" stroke="rgba(255,255,255,0.15)" strokeWidth={2} />
          {/* rough surface */}
          <line x1={90} y1={900} x2={470} y2={900} stroke="#3a4152" strokeWidth={10} strokeLinecap="round" />
          {/* incoming beam */}
          <line x1={280} y1={560} x2={280} y2={880} stroke={RAY} strokeWidth={4} filter="url(#rayGlow)" />
          {/* scattered spray */}
          {[-60, -35, 0, 35, 60].map((ang, i) => (
            <line key={i} x1={280} y1={900}
              x2={280 + Math.sin((ang * Math.PI) / 180) * 130}
              y2={900 - Math.cos((ang * Math.PI) / 180) * 130}
              stroke={RAY} strokeWidth={2} opacity={0.4} />
          ))}
          <text x={280} y={1060} textAnchor="middle"
            fontFamily="Be Vietnam Pro, sans-serif" fontSize={26} fontWeight={700}
            fill={GOLD} letterSpacing={2}>TỎA LOẠN XẠ</text>
        </g>
        {/* RIGHT panel: retro */}
        <g opacity={active ? 1 : 0.55}>
          <rect x={580} y={520} width={440} height={520} rx={18}
            fill="#141821" stroke="rgba(77,184,168,0.4)" strokeWidth={2} />
          {/* surface with bead */}
          <line x1={610} y1={900} x2={990} y2={900} stroke="#3a4152" strokeWidth={10} strokeLinecap="round" />
          <circle cx={800} cy={878} r={44} fill="url(#beadG)" stroke="rgba(255,255,255,0.5)" strokeWidth={2} />
          {/* incoming beam */}
          <line x1={800} y1={560} x2={800} y2={836} stroke={RAY} strokeWidth={4} filter="url(#rayGlow)" />
          {/* return beam (toward source / car) */}
          <line x1={800} y1={836} x2={800} y2={560} stroke={CYAN} strokeWidth={4}
            strokeDasharray="10 8" filter="url(#rayGlow)" opacity={0.9} />
          <polygon points={`800,560 792,580 808,580`} fill={CYAN} />
          <text x={800} y={1060} textAnchor="middle"
            fontFamily="Be Vietnam Pro, sans-serif" fontSize={26} fontWeight={700}
            fill={CYAN} letterSpacing={2}>TRẢ LẠI PHÍA XE</text>
        </g>
      </svg>
    </div>
  );
};

// =============================================================================
// SINGLE BEAD RAY DIAGRAM (the hero reveal)
// Verified 3-step path: refraction down → paint reflection → refraction back.
// =============================================================================
const BeadReveal: React.FC<{ opacity: number; t: number }> = ({ opacity, t }) => {
  if (opacity <= 0.01) return null;
  // Hero bead centre at BEAD (540, BEAD_CY), radius BEAD_R.
  const cx = 540, cy = BEAD_CY, r = BEAD_R;
  // Paint surface behind the bead (lower arc region).
  const paintY = cy + r * 0.55;
  // Incoming ray from top-left (headlight), hitting the top of the bead.
  const inX = cx - r * 0.55, inY = cy - r * 0.9;
  // Focus point inside/below the bead on the paint.
  const focusX = cx + r * 0.15, focusY = paintY;
  // Exit ray back up-left toward the vehicle.
  const outX = cx - r * 0.85, outY = cy - r * 1.15;

  // Animate the ray path with t (0..1).
  const p1 = prog(t * 3, 0, 1);   // enter
  const p2 = prog(t * 3, 1, 2);   // reflect
  const p3 = prog(t * 3, 2, 3);   // exit
  const showP2 = p2 > 0.05;
  const showP3 = p3 > 0.05;

  // Interpolate a point along a segment.
  const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', top: 0, left: 0 }}>
        <defs>
          <radialGradient id="heroBead" cx="0.35" cy="0.28" r="0.95">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={0.95} />
            <stop offset="40%" stopColor={BEAD_GL} stopOpacity={0.55} />
            <stop offset="100%" stopColor={BEAD_GL} stopOpacity={0.1} />
          </radialGradient>
          <filter id="rayGlow2"><feGaussianBlur stdDeviation="2.5" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>

        {/* Paint surface (arc) behind the bead */}
        <path d={`M ${cx - r * 1.3} ${paintY} Q ${cx} ${paintY + 40} ${cx + r * 1.3} ${paintY}`}
          fill="none" stroke="#3a4152" strokeWidth={16} strokeLinecap="round" />

        {/* Hero bead (lens) */}
        <circle cx={cx} cy={cy} r={r} fill="url(#heroBead)"
          stroke="rgba(255,255,255,0.55)" strokeWidth={3} />
        <circle cx={cx - r * 0.3} cy={cy - r * 0.35} r={r * 0.2} fill="#ffffff" opacity={0.7} />

        {/* Step 1: refraction down (in → focus) */}
        <line x1={inX} y1={inY}
          x2={lerp(inX, focusX, p1)} y2={lerp(inY, focusY, p1)}
          stroke={RAY} strokeWidth={5} filter="url(#rayGlow2)" opacity={0.95} />
        {p1 >= 0.99 && (
          <polygon points={`${inX - 6},${inY + 10} ${inX + 6},${inY + 10} ${inX},${inY + 18}`} fill={RAY} />
        )}

        {/* Step 2: diffuse reflection flash on the paint */}
        {showP2 && (
          <g>
            <circle cx={focusX} cy={focusY} r={18 * p2 + 6}
              fill={RAY} opacity={0.55 * (1 - p2 * 0.4)} />
            <line x1={focusX} y1={focusY}
              x2={lerp(focusX, outX, p2)} y2={lerp(focusY, outY, p2)}
              stroke={RAY} strokeWidth={4} filter="url(#rayGlow2)" opacity={0.8} />
          </g>
        )}

        {/* Step 3: refraction back out toward the car */}
        {showP3 && (
          <g>
            <line x1={lerp(focusX, outX, p3)} y1={lerp(focusY, outY, p3)}
              x2={outX} y2={outY}
              stroke={CYAN} strokeWidth={5} filter="url(#rayGlow2)" opacity={0.95} />
            <polygon points={`${outX},${outY - 2} ${outX - 10},${outY + 14} ${outX + 10},${outY + 14}`}
              fill={CYAN} />
          </g>
        )}

        {/* Step labels (small, appear in sequence) */}
        {p1 > 0.4 && (
          <text x={inX - 40} y={(inY + focusY) / 2}
            fontFamily="Be Vietnam Pro, sans-serif" fontSize={22} fontWeight={600}
            fill={GOLD} textAnchor="middle" letterSpacing={1}>KHÚC XẠ</text>
        )}
        {showP2 && p2 > 0.5 && (
          <text x={focusX + 110} y={(focusY + outY) / 2}
            fontFamily="Be Vietnam Pro, sans-serif" fontSize={22} fontWeight={600}
            fill={RAY} textAnchor="start" letterSpacing={1}>PHẢN XẠ</text>
        )}
        {showP3 && p3 > 0.5 && (
          <text x={outX + 110} y={(outY + cy) / 2}
            fontFamily="Be Vietnam Pro, sans-serif" fontSize={22} fontWeight={600}
            fill={CYAN} textAnchor="start" letterSpacing={1}>TRỞ LẠI XE</text>
        )}
      </svg>
    </div>
  );
};

// =============================================================================
// WET-Road Inset — water film over the beads, beam scattering at the surface
// =============================================================================
const WetInset: React.FC<{ opacity: number }> = ({ opacity }) => {
  if (opacity <= 0.01) return null;
  const cx = 540, cy = 980, r = 150;
  const filmY = cy - r * 0.75;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', top: 0, left: 0 }}>
        <defs>
          <radialGradient id="wetBead" cx="0.35" cy="0.3" r="0.9">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={0.6} />
            <stop offset="50%" stopColor={BEAD_GL} stopOpacity={0.3} />
            <stop offset="100%" stopColor={BEAD_GL} stopOpacity={0.08} />
          </radialGradient>
          <filter id="rayGlow3"><feGaussianBlur stdDeviation="2" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        {/* Bead dimmed */}
        <circle cx={cx} cy={cy} r={r} fill="url(#wetBead)"
          stroke="rgba(255,255,255,0.25)" strokeWidth={2} />
        {/* Water film band over the bead */}
        <rect x={cx - r * 1.4} y={filmY} width={r * 2.8} height={34}
          rx={17} fill={RAIN} opacity={0.55} stroke="rgba(255,255,255,0.2)" strokeWidth={1.5} />
        {/* Incoming beam hits the water surface and scatters (not focusing) */}
        <line x1={cx - 30} y1={filmY - 170} x2={cx - 30} y2={filmY}
          stroke={RAY} strokeWidth={4} filter="url(#rayGlow3)" opacity={0.7} />
        {/* Scattered short rays at the water surface */}
        {[-45, -20, 15, 40].map((ang, i) => (
          <line key={i}
            x1={cx - 30} y1={filmY}
            x2={cx - 30 + Math.sin((ang * Math.PI) / 180) * 110}
            y2={filmY - Math.cos((ang * Math.PI) / 180) * 110}
            stroke={RAY} strokeWidth={2} opacity={0.3} />
        ))}
        <text x={cx} y={filmY - 200} textAnchor="middle"
          fontFamily="Be Vietnam Pro, sans-serif" fontSize={24} fontWeight={700}
          fill={RAIN} letterSpacing={2}>LỚP NƯỚC → ÁNH SÁNG TẮT</text>
      </svg>
    </div>
  );
};

// =============================================================================
// MAIN
// =============================================================================
const Short23Road: React.FC = () => {
  const f = useCurrentFrame();

  // ── Global punch: settles 1.05→1 over the hook; loop reverses 1→1.05 ─────
  const punch = f < F(S.loop[0])
    ? 1.05 - 0.05 * easeInOut(prog(f, 0, F(4.0)))
    : 1.0 + 0.05 * easeInOut(prog(f, F(S.loop[0]), END));

  // ── Forward-travel parallax (continuous, subtle) ─────────────────────────
  const forwardP = Math.min(1, f / END);

  // ── Line brightness: bright at hook+loop, dims during the wet twist ─────
  const lineBright =
    f < F(S.twist[0]) ? 1
    : f < F(S.twist[1]) ? 1 - 0.6 * easeInOut(prog(f, F(S.twist[0]), F(S.twist[0]) + 1.5))
    : 0.4 + 0.6 * easeInOut(prog(f, F(S.loop[0]) - 0.5, F(S.loop[0]))); // re-brighten for loop

  // ── Rain presence ─────────────────────────────────────────────────────────
  const rainP =
    f < F(S.twist[0]) ? 0
    : f < F(S.twist[0]) + 0.8 ? easeOut(prog(f, F(S.twist[0]), F(S.twist[0]) + 0.8))
    : f < F(S.loop[0]) ? 1
    : 1 - easeOut(prog(f, F(S.loop[0]) - 0.5, F(S.loop[0])));

  // ── Scene crossfades ────────────────────────────────────────────────────
  const roadOp   = f < F(S.intro[0]) ? 1
    : f < F(S.intro[0]) + 0.8 ? 1 - easeOut(prog(f, F(S.intro[0]), F(S.intro[0]) + 0.8))
    : f >= F(S.twist[0]) - 0.5 ? easeOut(prog(f, F(S.twist[0]) - 0.5, F(S.twist[0])))
    : 0;
  const macroOp  = (f >= F(S.intro[0]) && f < F(S.quiz[0]))
    ? easeOut(prog(f, F(S.intro[0]), F(S.intro[0]) + 0.6)) *
      (1 - easeOut(prog(f, F(S.quiz[0]) - 0.6, F(S.quiz[0]))))
    : 0;
  const compOp   = (f >= F(S.quiz[0]) && f < F(S.reveal[0]))
    ? easeOut(prog(f, F(S.quiz[0]), F(S.quiz[0]) + 0.5)) *
      (1 - easeOut(prog(f, F(S.reveal[0]) - 0.5, F(S.reveal[0]))))
    : 0;
  const beadOp   = (f >= F(S.reveal[0]) && f < F(S.twist[0] - 1.0))
    ? easeOut(prog(f, F(S.reveal[0]), F(S.reveal[0]) + 0.6)) *
      (1 - easeOut(prog(f, F(S.twist[0]) - 1.0, F(S.twist[0]))))
    : 0;
  const wetOp    = (f >= F(S.twist[0]) && f < F(S.loop[0]))
    ? easeOut(prog(f, F(S.twist[0]), F(S.twist[0]) + 0.6)) *
      (1 - easeOut(prog(f, F(S.loop[0]) - 0.6, F(S.loop[0]))))
    : 0;

  // ── Bead-reveal ray progression (loops a few times within the reveal beat)
  const revealSpan = S.reveal[1] - S.reveal[0];
  const revealT = (f - F(S.reveal[0])) / 30; // seconds since reveal start
  const cycleT = ((revealT % 2.4) / 2.4); // 2.4s per ray cycle

  // ── Loop headline opacity ────────────────────────────────────────────────
  const loopHeadOp = fade(f, F(26.0), F(30.0), 0.5, 0);

  return (
    <AbsoluteFill style={{ background: INK }}>
      <ShortsBackdrop base={INK} glow="#141a2e" />

      <div style={{ transform: `scale(${punch})`, transformOrigin: 'center center' }}>

        {/* ── HOOK TITLE (on at frame 0, clears as macro begins) ─────────── */}
        {(f < F(3.2) || f >= F(S.loop[0] - 0.4)) && null}
        {f < F(3.2) && (
          <div style={{
            position: 'absolute', top: 340, left: 0, right: 0, width: 1080,
            textAlign: 'center',
            opacity: 1 - easeOut(prog(f, F(2.4), F(3.2))),
          }}>
            <div style={{
              fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 64,
              color: WHITE, letterSpacing: 2, textTransform: 'uppercase',
              textShadow: '0 4px 32px rgba(0,0,0,0.85)',
            }}>
              TẠI SAO VẠCH ĐƯỜNG
            </div>
            <div style={{
              fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 52,
              color: GOLD, letterSpacing: 2, textTransform: 'uppercase', marginTop: 10,
              textShadow: '0 4px 24px rgba(0,0,0,0.8)',
            }}>
              TỰ PHÁT SÁNG?
            </div>
          </div>
        )}

        {/* ── ROAD (persistent; shows at hook, twist and loop) ──────────── */}
        <RoadScene
          opacity={roadOp}
          lineBright={lineBright}
          rainP={rainP}
          forwardP={forwardP}
        />

        {/* ── MACRO CUTAWAY (intro) ──────────────────────────────────────── */}
        <MacroCutaway opacity={macroOp} beadCount={14} rayFrom="top" />

        {/* ── COMPARISON (quiz) ──────────────────────────────────────────── */}
        <Comparison opacity={compOp} active />

        {/* ── SINGLE-BEAD RAY DIAGRAM (reveal) ──────────────────────────── */}
        <BeadReveal opacity={beadOp} t={cycleT} />

        {/* ── WET-Road INSET (twist) ────────────────────────────────────── */}
        <WetInset opacity={wetOp} />

        {/* ── LOOP HEADLINE ─────────────────────────────────────────────── */}
        {loopHeadOp > 0.01 && (
          <div style={{
            position: 'absolute', left: 0, right: 0, width: 1080, top: 760,
            textAlign: 'center', opacity: loopHeadOp,
          }}>
            <div style={{
              fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 46,
              color: GOLD, letterSpacing: 2, textTransform: 'uppercase',
              textShadow: '0 4px 32px rgba(0,0,0,0.8)',
            }}>
              NÓ KHÔNG TỰ SÁNG
            </div>
            <div style={{
              fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 34,
              color: WHITE, letterSpacing: 1, textTransform: 'uppercase', marginTop: 10,
              textShadow: '0 4px 24px rgba(0,0,0,0.8)',
            }}>
              NÓ TRẢ LẠI ÁNH SÁNG CỦA BẠN
            </div>
          </div>
        )}
      </div>

      {/* ── Kickers ─────────────────────────────────────────────────────── */}
      <Kicker text="HẠT THỦY TINH"  color={BLUE} y={230} at={F(S.intro[0])}  until={F(S.reveal[1])} />
      <Kicker text="KHI MƯA"        color={RAIN} y={230} at={F(S.twist[0])}  until={F(S.loop[0])} />

      {/* ── CAPTIONS + PROGRESS BAR (root) ──────────────────────────────── */}
      <Captions lines={VO} y={1660} accent={GOLD} size={46} />
      <ProgressBar color={BLUE} />
    </AbsoluteFill>
  );
};

export default Short23Road;
