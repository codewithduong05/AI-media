import React from 'react';
import { AbsoluteFill, Easing, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions, Kicker, ProgressBar, prog } from '../../lib/shorts';
import { FONT_DISPLAY_VI, FONT_BODY } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// Short24RoadGlow — 40 s, 1080×1920, Vietnamese hybrid documentary.
// Real Unsplash photographs (media/projects/short-24-road-glow/assets/) +
// original 2D optical diagrams. No AI video, no placeholder assets.
// =============================================================================
export const compositionConfig = {
  id: 'Short24RoadGlow',
  durationInSeconds: 40,
  fps: 30,
  width: 1080,
  height: 1920,
};

const INK    = '#0a0c10';
const GOLD   = '#f5d76e';
const BLUE   = '#6366f1';
const CYAN   = '#4db8a8';
const WHITE  = '#ffffff';
const BEAM   = '#fff8e1';
const RAY    = '#fff8e1';
const BEAD_GL = '#cfe0ff';
const RED    = '#e8879f';
const END    = 40 * 30;

const S = {
  hook:     [0.0, 3.6],
  setup:    [3.6, 7.4],
  curiosity:[7.4, 11.4],
  reveal:   [11.4, 17.2],
  science:  [17.2, 24.6],
  payoff:   [24.6, 32.2],
  loop:     [32.2, 40.0],
} as const;

const F = (s: number) => Math.round(s * 30);
const easeOut   = Easing.bezier(0.33, 1, 0.68, 1);
const easeInOut = Easing.bezier(0.37, 0, 0.63, 1);

// a, b in FRAMES; fin/fout in seconds.
const fade = (f: number, a: number, b: number, fin = 0.35, fout = 0.35) =>
  easeOut(prog(f, a, a + Math.round(fin * 30))) *
  (1 - easeOut(prog(f, Math.max(a, b - Math.round(fout * 30)), b)));

// Photo paths (media/ is Remotion's public root)
const IMG = {
  sc01: staticFile('projects/short-24-road-glow/assets/sc01-night-road-headlights.jpg'),
  sc02: staticFile('projects/short-24-road-glow/assets/sc02-icy-road.jpg'),
  sc04: staticFile('projects/short-24-road-glow/assets/sc04-highway-night-headlights.jpg'),
  sc07: staticFile('projects/short-24-road-glow/assets/sc07-road-night-closing.jpg'),
};

// =============================================================================
// PHOTOTO — cinematic photo layer: cover-fit, Ken-Burns push/pan, dark vignette.
// props: src, zoomFrom, zoomTo, panX/panY (0..1), opacity, dim (0..1 extra dark)
// =============================================================================
const Photo: React.FC<{
  src: string; zoomFrom: number; zoomTo: number;
  panX?: number; panY?: number; opacity: number; dim?: number;
}> = ({ src, zoomFrom, zoomTo, panX = 0, panY = 0, opacity, dim = 0 }) => {
  const f = useCurrentFrame();
  const p = prog(f, 0, END);
  const z = zoomFrom + (zoomTo - zoomFrom) * easeInOut(p);
  const cx = 540 + panX * 300 * p;
  const cy = 960 + panY * 300 * p;
  if (opacity <= 0.01) return null;
  return (
    <div style={{
      position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity,
      overflow: 'hidden',
    }}>
      <img
        src={src}
        alt=""
        style={{
          position: 'absolute',
          left: 540, top: 960,
          width: 1200,
          maxWidth: 'none',
          objectFit: 'cover',
          transform: `translate(-50%, -50%) translate(${(cx - 540) / z}px, ${(cy - 960) / z}px) scale(${z / 1.15})`,
          filter: `brightness(${1 - dim * 0.45}) saturate(1.05)`,
        }}
      />
      {/* Vignette + grade so UI text stays readable */}
      <div style={{
        position: 'absolute', left: 0, top: 0, right: 0, bottom: 0,
        background: 'radial-gradient(ellipse at 50% 42%, transparent 0%, rgba(4,6,10,0.55) 78%)',
      }} />
      <div style={{
        position: 'absolute', left: 0, top: 0, right: 0, height: 420,
        background: 'linear-gradient(180deg, rgba(6,8,12,0.85) 0%, transparent 100%)',
      }} />
      <div style={{
        position: 'absolute', left: 0, bottom: 0, right: 0, height: 560,
        background: 'linear-gradient(0deg, rgba(6,8,12,0.9) 0%, transparent 100%)',
      }} />
    </div>
  );
};

// =============================================================================
// HEADLIGHT CONES overlay (animated on the road photos)
// =============================================================================
const HeadlightCones: React.FC<{ opacity: number; bright: number }> = ({ opacity, bright }) => {
  if (opacity <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', top: 0, left: 0 }}>
        <defs>
          <radialGradient id="coneG" cx="0.5" cy="0.9" r="0.9">
            <stop offset="0%" stopColor={BEAM} stopOpacity={0.55 * bright} />
            <stop offset="55%" stopColor={BEAM} stopOpacity={0.18 * bright} />
            <stop offset="100%" stopColor={BEAM} stopOpacity={0} />
          </radialGradient>
          <filter id="coneGlow"><feGaussianBlur stdDeviation="14" /></filter>
        </defs>
        <ellipse cx={540} cy={1420} rx={430} ry={620} fill="url(#coneG)" filter="url(#coneGlow)" />
        {/* center lane line glow */}
        <rect x={528} y={980} width={24} height={420} rx={12}
          fill={WHITE} opacity={0.5 + 0.5 * bright} filter="url(#coneGlow)" />
      </svg>
    </div>
  );
};

// =============================================================================
// GLASS BEAD FIELD (SC03 curiosity — clearly a 2D diagram, not a photo)
// =============================================================================
const BeadField: React.FC<{ opacity: number; t: number }> = ({ opacity, t }) => {
  if (opacity <= 0.01) return null;
  const beads: { x: number; y: number; r: number }[] = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 7; col++) {
      beads.push({
        x: 130 + col * 135 + (row % 2) * 60,
        y: 760 + row * 210,
        r: 40 + ((row + col) % 3) * 8,
      });
    }
  }
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', top: 0, left: 0 }}>
        <defs>
          <radialGradient id="bfBead" cx="0.35" cy="0.3" r="0.95">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={0.95} />
            <stop offset="45%" stopColor={BEAD_GL} stopOpacity={0.45} />
            <stop offset="100%" stopColor={BEAD_GL} stopOpacity={0.1} />
          </radialGradient>
        </defs>
        {/* paint binder slab */}
        <rect x={60} y={700} width={960} height={560} rx={26}
          fill="#1d2230" stroke="rgba(255,255,255,0.14)" strokeWidth={2} />
        {beads.map((b, i) => {
          const glint = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.2 + i * 0.7));
          return (
            <g key={i}>
              <circle cx={b.x} cy={b.y} r={b.r} fill="url(#bfBead)"
                stroke="rgba(255,255,255,0.4)" strokeWidth={1.5} />
              <circle cx={b.x - b.r * 0.32} cy={b.y - b.r * 0.38} r={b.r * 0.16}
                fill="#ffffff" opacity={glint} />
            </g>
          );
        })}
      </svg>
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 1290, textAlign: 'center',
        fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 34,
        color: GOLD, letterSpacing: 2, textTransform: 'uppercase',
        textShadow: '0 4px 24px rgba(0,0,0,0.8)',
      }}>
        HẠT THỦY TINH LI TI
      </div>
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 1340, textAlign: 'center',
        fontFamily: FONT_BODY, fontWeight: 500, fontSize: 22,
        color: 'rgba(255,255,255,0.6)', letterSpacing: 1,
      }}>
        ẩn trong lớp sơn phản quang
      </div>
    </div>
  );
};

// =============================================================================
// SINGLE BEAD DIAGRAM (SC04 reveal + SC05 science)
// Verified 3-step path: refraction down → paint reflection → refraction back.
// =============================================================================
const BeadDiagram: React.FC<{ opacity: number; t: number; withCar: boolean }> = ({ opacity, t, withCar }) => {
  if (opacity <= 0.01) return null;
  const cx = 540, cy = 900, r = 200;
  const paintY = cy + r * 0.55;
  const inX = cx - r * 0.55, inY = cy - r * 1.05;
  const focusX = cx + r * 0.15, focusY = paintY;
  const outX = cx - r * 0.95, outY = cy - r * 1.25;

  const p1 = prog(t * 3, 0, 1);
  const p2 = prog(t * 3, 1, 2);
  const p3 = prog(t * 3, 2, 3);
  const lerp = (a: number, b: number, u: number) => a + (b - a) * Math.max(0, Math.min(1, u));

  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', top: 0, left: 0 }}>
        <defs>
          <radialGradient id="heroBead" cx="0.35" cy="0.28" r="0.95">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={0.95} />
            <stop offset="40%" stopColor={BEAD_GL} stopOpacity={0.5} />
            <stop offset="100%" stopColor={BEAD_GL} stopOpacity={0.08} />
          </radialGradient>
          <filter id="rayGlow"><feGaussianBlur stdDeviation="2.5" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>

        {/* paint surface */}
        <path d={`M ${cx - r * 1.45} ${paintY} Q ${cx} ${paintY + 44} ${cx + r * 1.45} ${paintY}`}
          fill="none" stroke="#3a4152" strokeWidth={18} strokeLinecap="round" />

        {/* bead (lens) */}
        <circle cx={cx} cy={cy} r={r} fill="url(#heroBead)"
          stroke="rgba(255,255,255,0.55)" strokeWidth={3} />
        <circle cx={cx - r * 0.3} cy={cy - r * 0.35} r={r * 0.18} fill="#ffffff" opacity={0.65} />

        {/* 1: refraction down */}
        <line x1={inX} y1={inY} x2={lerp(inX, focusX, p1)} y2={lerp(inY, focusY, p1)}
          stroke={RAY} strokeWidth={5} filter="url(#rayGlow)" />
        {/* 2: paint flash + return leg */}
        {p2 > 0.05 && (
          <g>
            <circle cx={focusX} cy={focusY} r={16 + 20 * p2} fill={RAY} opacity={0.5} />
            <line x1={focusX} y1={focusY} x2={lerp(focusX, outX, p2)} y2={lerp(focusY, outY, p2)}
              stroke={RAY} strokeWidth={4} filter="url(#rayGlow)" opacity={0.85} />
          </g>
        )}
        {/* 3: refraction back to the car */}
        {p3 > 0.05 && (
          <line x1={lerp(focusX, outX, p3)} y1={lerp(focusY, outY, p3)} x2={outX} y2={outY}
            stroke={CYAN} strokeWidth={5} filter="url(#rayGlow)" />
        )}

        {/* car + eye (SC05) */}
        {withCar && p3 > 0.5 && (
          <g opacity={easeOut(prog(t * 3, 2, 3))}>
            <rect x={outX - 90} y={outY - 46} width={170} height={92} rx={26}
              fill="#232838" stroke="rgba(255,255,255,0.3)" strokeWidth={2} />
            <circle cx={outX - 56} cy={outY + 62} r={20} fill="#11141c" stroke="rgba(255,255,255,0.3)" />
            <circle cx={outX + 44} cy={outY + 62} r={20} fill="#11141c" stroke="rgba(255,255,255,0.3)" />
            {/* headlight */}
            <circle cx={outX - 90} cy={outY} r={10} fill={BEAM} filter="url(#rayGlow)" />
            {/* eye above the headlight */}
            <circle cx={outX - 30} cy={outY - 30} r={9} fill={WHITE} />
            <circle cx={outX - 30} cy={outY - 30} r={4} fill={INK} />
          </g>
        )}
      </svg>

      {/* step labels */}
      {p1 > 0.4 && (
        <div style={{ position: 'absolute', left: inX - 150, top: (inY + focusY) / 2,
          fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 24, color: GOLD, letterSpacing: 2 }}>
          KHÚC XẠ
        </div>
      )}
      {p2 > 0.5 && (
        <div style={{ position: 'absolute', left: focusX + 90, top: (focusY + outY) / 2,
          fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 24, color: RAY, letterSpacing: 2 }}>
          PHẢN XẠ
        </div>
      )}
      {p3 > 0.5 && (
        <div style={{ position: 'absolute', left: outX + 120, top: outY + 40,
          fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 24, color: CYAN, letterSpacing: 2 }}>
          TRỞ LẠI XE
        </div>
      )}
    </div>
  );
};

// =============================================================================
// DIFFUSE vs RETRO panel (SC06 payoff)
// =============================================================================
const ComparePanel: React.FC<{ opacity: number }> = ({ opacity }) => {
  if (opacity <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', top: 0, left: 0 }}>
        <defs>
          <filter id="cmpGlow"><feGaussianBlur stdDeviation="2" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        {/* LEFT: diffuse */}
        <g>
          <rect x={50} y={560} width={470} height={620} rx={20}
            fill="rgba(16,19,26,0.88)" stroke="rgba(255,255,255,0.14)" strokeWidth={2} />
          <line x1={90} y1={1020} x2={480} y2={1020} stroke="#3a4152" strokeWidth={12} strokeLinecap="round" />
          <line x1={285} y1={600} x2={285} y2={990} stroke={RAY} strokeWidth={4} filter="url(#cmpGlow)" />
          {[-55, -30, 0, 30, 55].map((ang, i) => (
            <line key={i} x1={285} y1={1020}
              x2={285 + Math.sin((ang * Math.PI) / 180) * 150}
              y2={1020 - Math.cos((ang * Math.PI) / 180) * 150}
              stroke={RAY} strokeWidth={2} opacity={0.4} />
          ))}
          <text x={285} y={1160} textAnchor="middle"
            fontFamily="Be Vietnam Pro, sans-serif" fontSize={28} fontWeight={700}
            fill={RED} letterSpacing={2}>TỎA LOẠN XẠ</text>
          <text x={285} y={1200} textAnchor="middle"
            fontFamily="Be Vietnam Pro, sans-serif" fontSize={20}
            fill="rgba(255,255,255,0.55)">SƠN THƯỜNG</text>
        </g>
        {/* RIGHT: retro */}
        <g>
          <rect x={560} y={560} width={470} height={620} rx={20}
            fill="rgba(16,19,26,0.88)" stroke="rgba(77,184,168,0.45)" strokeWidth={2} />
          <line x1={600} y1={1020} x2={990} y2={1020} stroke="#3a4152" strokeWidth={12} strokeLinecap="round" />
          <circle cx={795} cy={994} r={46} fill="url(#bfBead)" stroke="rgba(255,255,255,0.5)" strokeWidth={2} />
          <line x1={795} y1={600} x2={795} y2={950} stroke={RAY} strokeWidth={4} filter="url(#cmpGlow)" />
          <line x1={795} y1={950} x2={795} y2={600} stroke={CYAN} strokeWidth={4}
            strokeDasharray="10 8" filter="url(#cmpGlow)" opacity={0.9} />
          <polygon points={`795,600 787,622 803,622`} fill={CYAN} />
          <text x={795} y={1160} textAnchor="middle"
            fontFamily="Be Vietnam Pro, sans-serif" fontSize={28} fontWeight={700}
            fill={CYAN} letterSpacing={2}>TRẢ LẠI PHÍA XE</text>
          <text x={795} y={1200} textAnchor="middle"
            fontFamily="Be Vietnam Pro, sans-serif" fontSize={20}
            fill="rgba(255,255,255,0.55)">VẠCH PHẢN QUANG</text>
        </g>
      </svg>
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 1270, textAlign: 'center',
        fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 36,
        color: GOLD, letterSpacing: 3, textTransform: 'uppercase',
        textShadow: '0 4px 24px rgba(0,0,0,0.8)',
      }}>
        PHẢN XẠ NGƯỢC
      </div>
    </div>
  );
};

// =============================================================================
// MAIN
// =============================================================================
const Short24RoadGlow: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Global punch: settle 1.06→1 over the hook; loop reverses 1→1.06 (seamless).
  const punch = f < F(S.loop[0])
    ? 1.06 - 0.06 * easeInOut(prog(f, 0, F(3.6)))
    : 1.0 + 0.06 * easeInOut(prog(f, F(S.loop[0]), END));

  // Scene opacities (crossfades)
  const hookOp   = f < F(S.setup[0]) ? 1 - easeOut(prog(f, F(S.setup[0]) - 0.6, F(S.setup[0]))) : 0;
  const setupOp  = f >= F(S.setup[0]) && f < F(S.curiosity[0])
    ? easeOut(prog(f, F(S.setup[0]), F(S.setup[0]) + 0.5)) *
      (1 - easeOut(prog(f, F(S.curiosity[0]) - 0.5, F(S.curiosity[0]))))
    : 0;
  const curioOp  = f >= F(S.curiosity[0]) && f < F(S.reveal[0] - 0.4)
    ? easeOut(prog(f, F(S.curiosity[0]), F(S.curiosity[0]) + 0.6)) *
      (1 - easeOut(prog(f, F(S.reveal[0]) - 0.4, F(S.reveal[0]))))
    : 0;
  const revealOp = f >= F(S.reveal[0] - 0.4) && f < F(S.science[0])
    ? easeOut(prog(f, F(S.reveal[0]) - 0.4, F(S.reveal[0]) + 0.2)) *
      (1 - easeOut(prog(f, F(S.science[0]) - 0.4, F(S.science[0]))))
    : 0;
  const sciOp    = f >= F(S.science[0]) && f < F(S.payoff[0])
    ? easeOut(prog(f, F(S.science[0]), F(S.science[0]) + 0.5)) *
      (1 - easeOut(prog(f, F(S.payoff[0]) - 0.5, F(S.payoff[0]))))
    : 0;
  const payOp    = f >= F(S.payoff[0]) && f < F(S.loop[0])
    ? easeOut(prog(f, F(S.payoff[0]), F(S.payoff[0]) + 0.5)) *
      (1 - easeOut(prog(f, F(S.loop[0]) - 0.5, F(S.loop[0]))))
    : 0;
  const loopOp   = f >= F(S.loop[0]) ? easeOut(prog(f, F(S.loop[0]) - 0.5, F(S.loop[0]))) : 0;

  // Bead diagram cycles: 2.6 s per ray pass.
  const revealT = ((f - F(S.reveal[0])) / 30 % 2.6 + 2.6) % 2.6 / 2.6;
  const sciT    = ((f - F(S.science[0])) / 30 % 2.6 + 2.6) % 2.6 / 2.6;
  const curioT  = ((f - F(S.curiosity[0])) / 30) % 1;

  // Headlight brightness pulse
  const headPulse = 0.55 + 0.45 * Math.abs(Math.sin(f * 0.05));

  // Loop headline
  const loopHeadOp = fade(f, F(33.0), F(40.0), 0.5, 0);

  return (
    <AbsoluteFill style={{ background: INK }}>

      <div style={{ transform: `scale(${punch})`, transformOrigin: 'center center' }}>

        {/* ── SC01 HOOK: night road photo + cones + title ───────────────── */}
        <Photo src={IMG.sc01} zoomFrom={1.12} zoomTo={1.0} panY={0.1}
          opacity={hookOp} dim={0.25} />
        <HeadlightCones opacity={hookOp} bright={headPulse} />
        {hookOp > 0.01 && (
          <div style={{ position: 'absolute', top: 300, left: 0, right: 0, width: 1080,
            textAlign: 'center', opacity: hookOp }}>
            <div style={{
              fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 66,
              color: WHITE, letterSpacing: 2, textTransform: 'uppercase',
              textShadow: '0 4px 32px rgba(0,0,0,0.9)',
            }}>
              VẠCH ĐƯỜNG PHÁT SÁNG?
            </div>
            <div style={{
              fontFamily: FONT_BODY, fontWeight: 500, fontSize: 30,
              color: GOLD, marginTop: 14, letterSpacing: 2,
              textShadow: '0 4px 24px rgba(0,0,0,0.9)',
            }}>
              Khi đèn pha chiếu vào
            </div>
          </div>
        )}

        {/* ── SC02 SETUP: headlight close-up ────────────────────────────── */}
        <Photo src={IMG.sc02} zoomFrom={1.08} zoomTo={1.0} panX={-0.05}
          opacity={setupOp} dim={0.3} />
        {setupOp > 0.01 && (
          <div style={{
            position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center',
            opacity: setupOp, width: 1080,
          }}>
            <div style={{
              display: 'inline-block',
              fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 34,
              color: WHITE, letterSpacing: 2, textTransform: 'uppercase',
              border: `2px solid ${GOLD}66`, borderRadius: 14, padding: '14px 34px',
              background: 'rgba(8,10,16,0.78)',
              boxShadow: '0 10px 40px rgba(0,0,0,0.6)',
            }}>
              ÁNH SÁNG TỪ ĐÈN PHA CỦA BẠN
            </div>
          </div>
        )}

        {/* ── SC03 CURIOSITY: bead field over road backdrop ─────────────── */}
        <Photo src={IMG.sc04} zoomFrom={1.06} zoomTo={1.0} opacity={curioOp} dim={0.72} />
        <BeadField opacity={curioOp} t={curioT} />

        {/* ── SC04 REVEAL: single bead diagram over darkened road ───────── */}
        <Photo src={IMG.sc04} zoomFrom={1.04} zoomTo={1.0} opacity={revealOp} dim={0.8} />
        <BeadDiagram opacity={revealOp} t={revealT} withCar={false} />

        {/* ── SC05 SCIENCE: return ray to car + eye ─────────────────────── */}
        <Photo src={IMG.sc04} zoomFrom={1.04} zoomTo={1.02} opacity={sciOp} dim={0.8} />
        <BeadDiagram opacity={sciOp} t={sciT} withCar />

        {/* ── SC06 PAYOFF: diffuse vs retro ──────────────────────────────── */}
        <Photo src={IMG.sc01} zoomFrom={1.06} zoomTo={1.0} opacity={payOp} dim={0.88} />
        <div style={{
          position: 'absolute', left: 0, top: 0, width: 1080, height: 1920,
          background: 'rgba(5,7,11,0.62)', opacity: payOp,
        }} />
        <ComparePanel opacity={payOp} />

        {/* ── SC07 LOOP: closing road, rays toward camera ──────────────── */}
        <Photo src={IMG.sc07} zoomFrom={1.14} zoomTo={1.02} panY={0.08}
          opacity={loopOp} dim={0.35} />
        <HeadlightCones opacity={loopOp} bright={1} />
        {loopHeadOp > 0.01 && (
          <div style={{
            position: 'absolute', left: 0, right: 0, top: 620, width: 1080,
            textAlign: 'center', opacity: loopHeadOp,
          }}>
            <div style={{
              fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 52,
              color: GOLD, letterSpacing: 2, textTransform: 'uppercase',
              textShadow: '0 4px 32px rgba(0,0,0,0.9)',
            }}>
              NÓ KHÔNG TỰ SÁNG
            </div>
            <div style={{
              fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 40,
              color: WHITE, letterSpacing: 1, textTransform: 'uppercase', marginTop: 12,
              textShadow: '0 4px 24px rgba(0,0,0,0.9)',
            }}>
              NÓ TRẢ LẠI ÁNH SÁNG CỦA BẠN
            </div>
          </div>
        )}
      </div>

      {/* ── Kickers (non-overlapping windows) ──────────────────────────── */}
      <Kicker text="BAN ĐÊM"        color={GOLD} y={230} at={-6} until={F(S.setup[0])} />
      <Kicker text="HẠT THỦY TINH"  color={BLUE} y={230} at={F(S.curiosity[0])} until={F(S.payoff[0])} />
      <Kicker text="PHẢN XẠ NGƯỢC"  color={CYAN} y={230} at={F(S.payoff[0])} until={F(S.loop[0])} />

      {/* ── CAPTIONS + PROGRESS ────────────────────────────────────────── */}
      <Captions lines={VO} y={1680} accent={GOLD} size={48} />
      <ProgressBar color={BLUE} />
    </AbsoluteFill>
  );
};

export default Short24RoadGlow;
