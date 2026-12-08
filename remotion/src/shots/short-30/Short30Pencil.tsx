// short-30 — "Why Are Most Pencils Hexagonal?"
// One persistent canvas: a yellow pencil standing on a desk with its glowing
// hexagonal cross-section panel. The cross-section is the RECURRING element —
// the whole short loops back onto it for free at frame 1440 (48s).
//
// No external assets. All SVG / CSS. All motion is frame-driven (useCurrentFrame).
import React from 'react';
import {
  Easing,
  useCurrentFrame,
  useVideoConfig,
  AbsoluteFill,
} from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, ShortsBackdrop, Stamp, StatChip, prog } from '../../lib/shorts';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'Short30Pencil',
  durationInSeconds: 48,
  fps: 30,
  width: 1080,
  height: 1920,
};

// =============================================================================
// PALETTE
// =============================================================================
const BG = '#14100c';
const BG_GLOW = '#2a2116';
const DESK = '#6b4a2f';
const DESK_DARK = '#3d2a1a';
const PENCIL_YELLOW = '#f5c518';
const PENCIL_LIGHT = '#ffdf5c';
const PENCIL_DARK = '#b8860b';
const WOOD = '#e8c9a0';
const GRAPHITE = '#2b2b30';
const ERASER = '#f08a8a';
const FERRULE = '#c0c6cf';
const GOLD = '#f5d76e';
const TEAL = '#4dd0e1';
const ORANGE_HOT = '#ff7d2b';
const RED = '#ff5a5a';
const INK = '#20160d';

const F = (s: number) => Math.round(s * 30);
const END = F(48.0);

// =============================================================================
// CUES
// =============================================================================
const SETUP_IN = F(4.0);
const MECH_IN = F(9.4);
const REVEAL_IN = F(17.9);
const TWIST_IN = F(27.4);
const LOOP_IN = F(38.4);

// =============================================================================
// BACKGROUND — dark desk / workshop stage
// =============================================================================
const Stage: React.FC<{ frame: number }> = ({ frame }) => {
  const shimmer = 0.5 + 0.5 * Math.abs(Math.sin(frame * 0.018));
  return (
    <AbsoluteFill>
      <ShortsBackdrop base={BG} glow={BG_GLOW} />
      {/* desk surface */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1180, height: 740, background: `linear-gradient(180deg, ${DESK} 0%, ${DESK_DARK} 100%)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1180, height: 8, background: 'rgba(255,220,160,0.25)' }} />
      {/* wood grain stripes */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: 1250 + i * 100, height: 10, background: 'rgba(0,0,0,0.08)', borderRadius: 6 }} />
      ))}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, background: `radial-gradient(ellipse 80% 40% at 50% 80%, rgba(255,200,120,${0.10 * shimmer + 0.04}) 0%, transparent 70%)` }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 120% 90% at 50% 46%, transparent 60%, rgba(0,0,0,0.5) 100%)' }} />
    </AbsoluteFill>
  );
};

// =============================================================================
// HEX CROSS-SECTION PANEL — the recurring anchor. Six glowing sides + core.
// =============================================================================
const HexPanel: React.FC<{ frame: number; p: number; cx?: number; cy?: number; scale?: number }> = ({ frame, p, cx = 540, cy = 700, scale = 1 }) => {
  if (p <= 0.01) return null;
  const R = 200 * scale;
  const pts = Array.from({ length: 6 }).map((_, i) => {
    const a = (Math.PI / 180) * (60 * i - 30);
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  });
  const path = pts.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt[0]} ${pt[1]}`).join(' ') + ' Z';
  const pulse = 0.6 + 0.4 * Math.abs(Math.sin(frame * 0.035));
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      {/* six faces */}
      <path d={path} fill="rgba(245,197,24,0.14)" stroke={PENCIL_YELLOW} strokeWidth={6 * scale} />
      {/* inner hex (wood) */}
      <path d={pts.map((pt, i) => {
        const a = (Math.PI / 180) * (60 * i - 30);
        return `${i === 0 ? 'M' : 'L'} ${cx + R * 0.82 * Math.cos(a)} ${cy + R * 0.82 * Math.sin(a)}`;
      }).join(' ') + ' Z'} fill="rgba(232,201,160,0.2)" stroke={WOOD} strokeWidth={3 * scale} />
      {/* graphite core */}
      <circle cx={cx} cy={cy} r={44 * scale} fill={GRAPHITE} stroke="#555" strokeWidth={3 * scale} />
      <circle cx={cx - 12 * scale} cy={cy - 12 * scale} r={14 * scale} fill="#666" opacity={0.5} />
      {/* six side-highlight ticks, glowing */}
      {pts.map((pt, i) => {
        const mx = (cx + pt[0]) / 2;
        const my = (cy + pt[1]) / 2;
        return (
          <g key={i}>
            <circle cx={mx} cy={my} r={10 * scale} fill={ORANGE_HOT} opacity={pulse} style={{ filter: `drop-shadow(0 0 ${10 * scale}px ${ORANGE_HOT})` }} />
            <text x={mx} y={my - 18 * scale} textAnchor="middle" fontFamily={FONT_MONO} fontWeight="700" fontSize={22 * scale} fill={GOLD}>{i + 1}</text>
          </g>
        );
      })}
    </svg>
  );
};

// =============================================================================
// PENCIL — a long hexagonal barrel standing on the desk (the visual hero).
// =============================================================================
const Pencil: React.FC<{ frame: number; p: number; tilt: number }> = ({ frame, p, tilt }) => {
  if (p <= 0.01) return null;
  const bob = Math.sin(frame * 0.04) * 3;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      <g transform={`translate(540, 1000) rotate(${tilt}) translate(-540, -1000) translate(0, ${bob})`}>
        {/* sharpened tip */}
        <polygon points="540,520 505,610 575,610" fill={WOOD} stroke={PENCIL_DARK} strokeWidth={3} />
        <polygon points="540,555 528,610 552,610" fill={GRAPHITE} />
        {/* barrel (yellow body) */}
        <rect x={505} y={610} width={70} height={520} fill={PENCIL_YELLOW} stroke={PENCIL_DARK} strokeWidth={3} />
        {/* three visible faces (light, base, dark) */}
        <rect x={505} y={610} width={22} height={520} fill={PENCIL_LIGHT} opacity={0.8} />
        <rect x={554} y={610} width={21} height={520} fill={PENCIL_DARK} opacity={0.45} />
        {/* face creases (the six sides) */}
        {[511, 528, 546, 562].map((x, i) => (
          <line key={i} x1={x} y1={610} x2={x} y2={1130} stroke={PENCIL_DARK} strokeWidth={2} opacity={0.5} />
        ))}
        {/* printed brand name on a flat face */}
        <text x={540} y={880} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={15} fill={INK} letterSpacing={2} transform="rotate(90 540 880)">SIX·BRAND</text>
        {/* ferrule + eraser */}
        <rect x={503} y={1130} width={74} height={54} fill={FERRULE} stroke="#8b929c" strokeWidth={3} />
        {[1140, 1152, 1164].map((y) => <line key={y} x1={503} y1={y} x2={577} y2={y} stroke="#8b929c" strokeWidth={2} />)}
        <rect x={508} y={1184} width={64} height={44} rx={14} fill={ERASER} stroke="#c26a6a" strokeWidth={3} />
      </g>
    </svg>
  );
};

// =============================================================================
// SLAT PACKING — the reveal: 8 round vs 9 hexagons across one slat
// =============================================================================
const SlatPacking: React.FC<{ frame: number; p: number; round: boolean }> = ({ frame, p, round }) => {
  if (p <= 0.01) return null;
  const y = 560;
  const n = round ? 8 : 9;
  const pitch = round ? 122 : 108;
  const x0 = 540 - ((n - 1) * pitch) / 2;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 1920, opacity: p }}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        {/* the wooden slat */}
        <rect x={80} y={y - 90} width={920} height={180} rx={12} fill="rgba(232,201,160,0.14)" stroke={WOOD} strokeWidth={4} />
        <text x={540} y={y - 108} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="600" fontSize={26} letterSpacing="4" fill={WOOD}>ONE CEDAR SLAT</text>
        {/* packed shapes */}
        {Array.from({ length: n }).map((_, i) => {
          const x = x0 + i * pitch;
          if (round) {
            return (
              <g key={i}>
                <circle cx={x} cy={y} r={48} fill="rgba(245,197,24,0.2)" stroke={PENCIL_YELLOW} strokeWidth={4} />
                <circle cx={x} cy={y} r={16} fill={GRAPHITE} />
                {/* the gaps between circles */}
                {i < n - 1 && <path d={`M${x + 48} ${y - 12} Q${x + pitch / 2} ${y} ${x + 48} ${y + 12}`} fill="none" stroke={RED} strokeWidth={3} strokeDasharray="4 4" />}
              </g>
            );
          }
          const R = 50;
          const pts = Array.from({ length: 6 }).map((_, k) => {
            const a = (Math.PI / 180) * (60 * k - 30);
            return `${k === 0 ? 'M' : 'L'} ${x + R * Math.cos(a)} ${y + R * Math.sin(a)}`;
          }).join(' ') + ' Z';
          return (
            <g key={i}>
              <path d={pts} fill="rgba(245,197,24,0.2)" stroke={TEAL} strokeWidth={4} />
              <circle cx={x} cy={y} r={16} fill={GRAPHITE} />
            </g>
          );
        })}
        {/* count */}
        <text x={540} y={y + 150} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={64} fill={round ? RED : TEAL} letterSpacing="4">{round ? '8 ROUND' : '9 HEXAGONS'}</text>
      </svg>
    </div>
  );
};

// =============================================================================
// MAIN
// =============================================================================
const Short30Pencil: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  // hook: pencil + cross-section already composed at f0; hidden while the slat
  // packing owns the frame; back for the twist and the loop (so last frame == f0).
  const hookAnchor = 1 - prog(f, F(3.0), F(4.0));
  const twistAnchor = prog(f, F(27.4), F(28.4)) * (1 - prog(f, F(37.5), F(38.5)));
  const loopAnchor = prog(f, F(45.0), F(46.0));
  const anchorP = Math.max(hookAnchor, twistAnchor, loopAnchor);

  // setup: round pencil rolls away when the desk tilts; the hex one holds
  const setupP = prog(f, SETUP_IN, SETUP_IN + 12) * (1 - prog(f, MECH_IN - 6, MECH_IN));
  const rollTilt = setupP * 14; // degrees the desk tips
  const roundOffset = 260 * Easing.out(prog(f, F(5.2), F(7.8)));

  // mechanism: the sandwich assembly
  const mechP = prog(f, MECH_IN, MECH_IN + 14) * (1 - prog(f, REVEAL_IN - 6, REVEAL_IN));

  // reveal: 8 round → 9 hex
  const roundP = prog(f, REVEAL_IN, REVEAL_IN + 10) * (1 - prog(f, F(21.4), F(22.4)));
  const hexP = prog(f, F(22.2), F(23.2)) * (1 - prog(f, TWIST_IN - 6, TWIST_IN));

  // twist
  const twistP = prog(f, TWIST_IN, TWIST_IN + 12) * (1 - prog(f, F(37.2), F(38.0)));

  // the pencil fades out for the packing/twist, then returns for the loop
  const pencilP = 1 - prog(f, REVEAL_IN - 4, REVEAL_IN + 4) + prog(f, F(46.0), F(47.0));

  return (
    <AbsoluteFill style={{ background: BG }}>
      <Stage frame={f} />

      {/* HOOK TITLE (frame 0 fully composed) */}
      <div style={{ opacity: 1 - prog(f, F(3.0), F(3.6)) }}>
        <div style={{ position: 'absolute', top: 140, left: 40, right: 40, textAlign: 'center', fontFamily: FONT_BODY, fontWeight: 600, fontSize: 28, letterSpacing: 8, textTransform: 'uppercase', color: 'rgba(255,223,92,0.7)' }}>
          An everyday mystery
        </div>
        <BigTitle lines={[{ text: 'WHY SIX' }, { text: 'SIDES?', color: PENCIL_YELLOW }]} y={180} size={110} warm />
      </div>

      {/* KICKERS */}
      <Kicker text="The obvious answer" color={TEAL} y={150} at={SETUP_IN} until={F(9.0)} />
      <Kicker text="Inside the factory" color={GOLD} y={150} at={MECH_IN} until={F(17.5)} />
      <Kicker text="The real reason" color={ORANGE_HOT} y={150} at={REVEAL_IN} until={F(27.0)} />
      <Kicker text="One extra pencil" color={TEAL} y={150} at={TWIST_IN} until={F(38.0)} />

      {/* RECURRING ANCHOR: the glowing hexagonal cross-section (f0 + twist + loop) */}
      <HexPanel frame={f} p={anchorP} cx={540} cy={470} scale={0.62} />

      {/* PERSISTENT PENCIL — the visual hero, settles back on the loop */}
      <Pencil frame={f} p={pencilP} tilt={0} />

      {/* SETUP — round pencil rolls off the tilted desk, hex pencil stays */}
      <div style={{ opacity: setupP }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
          <g transform={`rotate(${rollTilt} 540 1180)`}>
            {/* a round pencil in cross-section, rolling away */}
            <g transform={`translate(${540 + roundOffset}, 1180)`}>
              <circle r={54} fill={PENCIL_YELLOW} stroke={PENCIL_DARK} strokeWidth={4} />
              <circle r={16} fill={GRAPHITE} />
            </g>
            {/* hex pencil that stays put */}
            <g transform="translate(540, 1240)">
              <path d="M0,-54 L47,-27 L47,27 L0,54 L-47,27 L-47,-27 Z" fill={PENCIL_YELLOW} stroke={PENCIL_DARK} strokeWidth={4} />
              <circle r={16} fill={GRAPHITE} />
            </g>
          </g>
          <text x={540} y={1350} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={38} fill={GOLD} letterSpacing="2">ROUND ROLLS · HEX HOLDS</text>
        </svg>
      </div>

      {/* MECHANISM — the pencil sandwich: two grooved slats + cores, pressed, cut apart */}
      <div style={{ opacity: mechP }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
          {/* top slat with grooves */}
          <rect x={180} y={520} width={720} height={90} rx={10} fill={WOOD} stroke={PENCIL_DARK} strokeWidth={4} />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <path key={i} d={`M${230 + i * 78} 520 Q${230 + i * 78 + 22} 565 ${230 + i * 78 + 44} 520`} fill="none" stroke={DESK_DARK} strokeWidth={4} />
          ))}
          {/* graphite cores */}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <rect key={i} x={248 + i * 78} y={570} width={14} height={60} rx={7} fill={GRAPHITE} />
          ))}
          {/* bottom slat */}
          <rect x={180} y={630} width={720} height={90} rx={10} fill={WOOD} stroke={PENCIL_DARK} strokeWidth={4} opacity={0.9} />
          {/* press arrows */}
          <path d="M540 630 L540 700" stroke={ORANGE_HOT} strokeWidth={6} />
          <polygon points="528,692 552,692 540,710" fill={ORANGE_HOT} />
          <text x={540} y={770} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="600" fontSize={28} letterSpacing="3" fill={ORANGE_HOT}>PRESS · GLUE · CUT APART</text>
        </svg>
      </div>

      {/* REVEAL — slat packing: 8 round with gaps vs 9 hex flat-to-flat */}
      <SlatPacking frame={f} p={roundP} round />
      <SlatPacking frame={f} p={hexP} round={false} />

      {/* TWIST — the real reason: one extra per slat, 10:1, grip + brand name */}
      <div style={{ opacity: twistP }}>
        <Stamp text="ONE EXTRA PER SLAT" at={F(28.0)} until={F(37.2)} color={ORANGE_HOT} y={1100} x={540} size={56} rotate={-6} />
        <div style={{ position: 'absolute', left: 120, right: 120, top: 1260, display: 'flex', gap: 16 }}>
          <div style={{ flex: 1, height: 110, borderRadius: 16, background: 'rgba(20,16,12,0.9)', border: `2px solid ${TEAL}66`, padding: '16px 20px' }}>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, letterSpacing: 2, color: TEAL, textTransform: 'uppercase' }}>Sales</div>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 36, color: '#fff', marginTop: 4 }}>10 to 1</div>
          </div>
          <div style={{ flex: 1, height: 110, borderRadius: 16, background: 'rgba(20,16,12,0.9)', border: `2px solid ${GOLD}66`, padding: '16px 20px' }}>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, letterSpacing: 2, color: GOLD, textTransform: 'uppercase' }}>Grip + name</div>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 30, color: '#fff', marginTop: 6 }}>corners · flats</div>
          </div>
        </div>
      </div>

      {/* LOOP — the payoff line; pencil + cross-section settle back to frame 0 */}
      <div style={{ opacity: prog(f, LOOP_IN, LOOP_IN + 8) * (1 - prog(f, F(47.0), F(48.0))) }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1480, textAlign: 'center' }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,0.9)', borderRadius: 16, padding: '14px 30px', fontFamily: FONT_BODY, fontWeight: 700, fontSize: 34, letterSpacing: 3, color: '#fff', textTransform: 'uppercase', boxShadow: '0 8px 30px rgba(0,0,0,0.4)' }}>
            six sides. <span style={{ color: GOLD }}>one extra.</span>
          </div>
        </div>
      </div>

      {/* GLOBAL LAYERS */}
      <ProgressBar color={PENCIL_YELLOW} />
      <Captions lines={VO} y={1660} size={50} accent={PENCIL_YELLOW} plate />
    </AbsoluteFill>
  );
};

export default Short30Pencil;
