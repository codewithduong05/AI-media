// short-31 — "Why Do Jeans Have a Tiny Pocket?"
// One persistent canvas: a denim waistband with the tiny watch pocket. The pocket
// + pocket watch are the RECURRING element — the loop settles back onto the exact
// frame-0 pose at frame 1350 (45s).
//
// No external assets. All SVG / CSS. All motion is frame-driven (useCurrentFrame).
import React from 'react';
import {
  Easing,
  useCurrentFrame,
  useVideoConfig,
  AbsoluteFill,
} from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, ShortsBackdrop, Stamp, prog } from '../../lib/shorts';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'Short31WatchPocket',
  durationInSeconds: 45,
  fps: 30,
  width: 1080,
  height: 1920,
};

// =============================================================================
// PALETTE
// =============================================================================
const DENIM = '#2b4a7a';
const DENIM_DARK = '#1b3359';
const DENIM_LIGHT = '#3f66a2';
const STITCH = '#f5d76e';
const COPPER = '#d98a4a';
const COPPER_HOT = '#f4a462';
const GOLD = '#f5d76e';
const TEAL = '#4dd0e1';
const ORANGE_HOT = '#ff7d2b';
const RED = '#ff5a5a';
const WHITE = '#f5f2e8';
const INK = '#141c2a';

const F = (s: number) => Math.round(s * 30);
const END = F(45.0);

// =============================================================================
// CUES
// =============================================================================
const SETUP_IN = F(4.0);
const MECH_IN = F(10.4);
const REVEAL_IN = F(17.9);
const TWIST_IN = F(26.9);
const LOOP_IN = F(37.4);

// =============================================================================
// BACKGROUND — dark stage + denim texture
// =============================================================================
const Stage: React.FC<{ frame: number }> = ({ frame }) => {
  const shimmer = 0.5 + 0.5 * Math.abs(Math.sin(frame * 0.02));
  // slow light sweep — a depth layer that drifts across the denim (frame-driven, no CSS animation)
  const sweepX = -260 + 260 * (0.5 + 0.5 * Math.sin(frame * 0.014));
  return (
    <AbsoluteFill>
      <ShortsBackdrop base={INK} glow="#1d2a42" />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, background: `radial-gradient(ellipse 70% 40% at 50% 70%, rgba(90,130,200,${0.12 * shimmer + 0.05}) 0%, transparent 70%)` }} />
      <div style={{ position: 'absolute', left: -260, right: -260, top: 420, bottom: 360, transform: `translateX(${sweepX}px)`, background: 'linear-gradient(100deg, transparent 30%, rgba(255,255,255,0.055) 50%, transparent 70%)', pointerEvents: 'none' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 120% 90% at 50% 46%, transparent 58%, rgba(0,0,0,0.6) 100%)' }} />
    </AbsoluteFill>
  );
};

// =============================================================================
// DENIM WAISTBAND — the persistent canvas. The tiny pocket is the hero.
// =============================================================================
const Denim: React.FC<{ frame: number; stitch: number; revealPocket: number }> = ({ frame, stitch, revealPocket }) => {
  // denim fabric with a diagonal twill texture
  const lines = Array.from({ length: 26 }).map((_, i) => i);
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
      {/* main denim panel */}
      <rect x={0} y={500} width={1080} height={950} fill={DENIM} />
      <rect x={0} y={500} width={1080} height={950} fill={`url(#twill)`} opacity={0.5} />
      <defs>
        <pattern id="twill" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="18" stroke={DENIM_LIGHT} strokeWidth="4" opacity="0.4" />
        </pattern>
      </defs>
      {/* waistband seam */}
      <line x1={0} y1={560} x2={1080} y2={560} stroke={STITCH} strokeWidth={4} strokeDasharray="14 10" opacity={0.85} />
      <line x1={0} y1={600} x2={1080} y2={600} stroke={DENIM_DARK} strokeWidth={6} />
      {/* belt loops */}
      {[120, 320, 760, 960].map((x) => (
        <g key={x}>
          <rect x={x} y={510} width={36} height={90} rx={8} fill={DENIM_LIGHT} stroke={DENIM_DARK} strokeWidth={3} />
          <line x1={x + 8} y1={520} x2={x + 8} y2={590} stroke={STITCH} strokeWidth={2} strokeDasharray="6 5" opacity={0.7} />
        </g>
      ))}
      {/* the tiny watch pocket — the recurring hero */}
      <g opacity={0.6 + 0.4 * revealPocket}>
        <path d="M560 660 L840 660 L840 830 Q700 870 560 830 Z" fill={DENIM_DARK} stroke={STITCH} strokeWidth={5} />
        {/* pocket opening highlighted */}
        <line x1={560} y1={660} x2={840} y2={660} stroke={COPPER_HOT} strokeWidth={7} opacity={0.5 + 0.5 * revealPocket} />
        {/* corner rivets */}
        <circle cx={572} cy={672} r={9} fill={COPPER} stroke={INK} strokeWidth={2} />
        <circle cx={828} cy={672} r={9} fill={COPPER} stroke={INK} strokeWidth={2} />
        <circle cx={572} cy={818} r={9} fill={COPPER} stroke={INK} strokeWidth={2} />
        <circle cx={828} cy={818} r={9} fill={COPPER} stroke={INK} strokeWidth={2} />
        {/* stitching */}
        <path d="M580 675 L830 675 L830 812 Q700 848 580 812 Z" fill="none" stroke={STITCH} strokeWidth={3} strokeDasharray="9 7" opacity={0.9} />
      </g>
      {/* the big right front pocket (context) */}
      <path d="M120 660 L540 660 L520 1230 Q330 1310 150 1200 Z" fill={DENIM} stroke={DENIM_DARK} strokeWidth={5} opacity={0.9} />
      <path d="M130 670 L530 670 L512 1210 Q335 1285 165 1185 Z" fill="none" stroke={STITCH} strokeWidth={3} strokeDasharray="9 7" opacity={0.6} />
      {/* twill texture lines */}
      {lines.map((i) => (
        <line key={i} x1={i * 45 - 100} y1={500} x2={i * 45 + 200} y2={1450} stroke={DENIM_LIGHT} strokeWidth={2} opacity={0.12} />
      ))}
    </svg>
  );
};

// =============================================================================
// POCKET WATCH — half out of the tiny pocket, on its chain (the recurring object)
// =============================================================================
const PocketWatch: React.FC<{ frame: number; p: number; slide: number }> = ({ frame, p, slide }) => {
  if (p <= 0.01) return null;
  const cx = 700;
  const cy = 700 - 70 * Math.max(0, Math.min(1, slide)) + Math.sin(frame * 0.04) * 3;
  const R = 62;
  const sec = frame / 30;
  const handA = sec * 0.3;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      {/* chain */}
      <path d={`M${cx + R * 0.7} ${cy - R * 0.7} Q${cx + 150} ${cy - 180} ${cx + 210} ${cy - 120}`} fill="none" stroke={GOLD} strokeWidth={4} strokeDasharray="3 5" />
      <circle cx={cx + 210} cy={cy - 120} r={9} fill="none" stroke={GOLD} strokeWidth={4} />
      {/* watch body */}
      <circle cx={cx} cy={cy} r={R} fill={GOLD} stroke="#b8860b" strokeWidth={5} />
      <circle cx={cx} cy={cy} r={R - 9} fill={WHITE} stroke="#b8860b" strokeWidth={2} />
      {/* crown */}
      <rect x={cx - 9} y={cy - R - 18} width={18} height={20} rx={5} fill={GOLD} stroke="#b8860b" strokeWidth={2} />
      {/* face ticks */}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (Math.PI / 180) * (30 * i - 90);
        return <line key={i} x1={cx + 42 * Math.cos(a)} y1={cy + 42 * Math.sin(a)} x2={cx + 50 * Math.cos(a)} y2={cy + 50 * Math.sin(a)} stroke={INK} strokeWidth={3} />;
      })}
      {/* hands */}
      <line x1={cx} y1={cy} x2={cx + 26 * Math.cos(handA)} y2={cy + 26 * Math.sin(handA)} stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={cx + 38 * Math.cos(-handA * 0.4)} y2={cy + 38 * Math.sin(-handA * 0.4)} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={4} fill={COPPER} />
    </svg>
  );
};

// =============================================================================
// WRONG ITEMS — coin, key, lint bouncing out of the tiny pocket (the setup)
// =============================================================================
const WrongItems: React.FC<{ frame: number; p: number }> = ({ frame, p }) => {
  if (p <= 0.01) return null;
  const t = frame / 30;
  const items = [
    { x: 660, kind: 'coin' },
    { x: 740, kind: 'key' },
    { x: 815, kind: 'lint' },
  ];
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      {items.map((it, i) => {
        const y = 700 - 140 * Math.abs(Math.sin(t * 2 + i * 0.7));
        if (it.kind === 'coin') {
          return <g key={i} transform={`translate(${it.x}, ${y}) rotate(${t * 120})`}><circle r={30} fill={GOLD} stroke="#b8860b" strokeWidth={3} /><text y={7} textAnchor="middle" fontFamily={FONT_MONO} fontWeight="700" fontSize={20} fill="#b8860b">¢</text></g>;
        }
        if (it.kind === 'key') {
          return <g key={i} transform={`translate(${it.x}, ${y}) rotate(${t * 60})`}><circle r={16} fill="none" stroke={COPPER_HOT} strokeWidth={7} /><rect x={-5} y={12} width={10} height={40} rx={3} fill={COPPER_HOT} /><rect x={-5} y={42} width={14} height={8} fill={COPPER_HOT} /></g>;
        }
        return <g key={i} transform={`translate(${it.x}, ${y})`}><circle r={20} fill="rgba(255,255,255,0.55)" stroke="rgba(255,255,255,0.8)" strokeWidth={2} /><circle cx={-6} cy={-4} r={5} fill="rgba(255,255,255,0.7)" /><circle cx={8} cy={6} r={4} fill="rgba(255,255,255,0.6)" /></g>;
      })}
    </svg>
  );
};

// =============================================================================
// HOOK RING — pulses around the tiny pocket at frame 0 and again on the loop
// =============================================================================
const HookRing: React.FC<{ frame: number; p: number }> = ({ frame, p }) => {
  if (p <= 0.01) return null;
  const beat = 0.5 + 0.5 * Math.sin(frame * 0.11);
  const rx = 158 + beat * 9;
  const ry = 100 + beat * 6;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      <ellipse cx={700} cy={745} rx={rx} ry={ry} fill="none" stroke={GOLD} strokeWidth={4} strokeDasharray="12 10" opacity={0.45 + 0.4 * beat} />
    </svg>
  );
};

// =============================================================================
// RIVET POPS — the reveal's satisfying "corners shut" moment (word: Rivets @23.0s)
// =============================================================================
const RivetPops: React.FC<{ frame: number }> = ({ frame }) => {
  const t = (frame - F(23.0)) / 24;
  if (t < 0 || t > 1) return null;
  const e = 1 - Math.pow(1 - t, 2);
  const corners = [[572, 672], [828, 672], [572, 818], [828, 818]];
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
      {corners.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={9 + 26 * e} fill="none" stroke={COPPER_HOT} strokeWidth={6} opacity={0.95 * (1 - e)} />
      ))}
    </svg>
  );
};

// =============================================================================
// MAIN
// =============================================================================
const Short31WatchPocket: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  // hook: watch half-out at f0; loop returns to that exact pose.
  // (No fade-in at f0 — the watch is fully composed from the first frame.)
  const loopP = prog(f, F(43.4), F(44.6));
  const watchOut = Math.max(1 - prog(f, F(3.6), F(4.2)), loopP); // 0 = fully in, 1 = half out
  const watchP = Math.max(1 - prog(f, F(3.6), F(4.2)), loopP);

  // setup: wrong items bounce out, watch hidden
  const setupP = prog(f, SETUP_IN, SETUP_IN + 10) * (1 - prog(f, MECH_IN - 4, MECH_IN));

  // mechanism: the 1873 patent blueprint — copper rivets + tiny pocket
  const mechP = prog(f, MECH_IN, MECH_IN + 12) * (1 - prog(f, REVEAL_IN - 4, REVEAL_IN));

  // reveal: watch slides in deep, rivets highlighted
  const revealP = prog(f, REVEAL_IN, REVEAL_IN + 12) * (1 - prog(f, TWIST_IN - 4, TWIST_IN));
  const watchIn = prog(f, REVEAL_IN + 4, REVEAL_IN + 30);

  // twist: the "fifth pocket" myth bust
  const twistP = prog(f, TWIST_IN, TWIST_IN + 12) * (1 - prog(f, F(36.4), F(37.0)));

  // the pocket itself is always visible; it re-glows on the loop
  const pocketGlow = Math.max(prog(f, F(0.1), F(0.6)), loopP, revealP);
  const hookRingP = Math.max(1 - prog(f, F(2.8), F(3.5)), loopP);

  return (
    <AbsoluteFill style={{ background: INK }}>
      <Stage frame={f} />

      {/* HOOK TITLE (frame 0 fully composed) */}
      <div style={{ opacity: 1 - prog(f, F(3.0), F(3.6)) }}>
        <div style={{ position: 'absolute', top: 140, left: 40, right: 40, textAlign: 'center', fontFamily: FONT_BODY, fontWeight: 600, fontSize: 28, letterSpacing: 8, textTransform: 'uppercase', color: 'rgba(245,215,110,0.75)' }}>
          A mystery in your jeans
        </div>
        <BigTitle lines={[{ text: "WHAT'S THIS" }, { text: 'POCKET FOR?', color: GOLD }]} y={180} size={92} warm />
      </div>

      {/* KICKERS */}
      <Kicker text="The wrong answers" color={TEAL} y={150} at={SETUP_IN} until={F(10.0)} />
      <Kicker text="Eighteen seventy-three" color={COPPER_HOT} y={150} at={MECH_IN} until={F(17.5)} />
      <Kicker text="Made for a watch" color={GOLD} y={150} at={REVEAL_IN} until={F(26.5)} />
      <Kicker text="The fifth-pocket myth" color={RED} y={150} at={TWIST_IN} until={F(37.0)} />

      {/* PERSISTENT DENIM CANVAS */}
      <Denim frame={f} stitch={1} revealPocket={pocketGlow} />
      <HookRing frame={f} p={hookRingP} />

      {/* WRONG ITEMS (setup) */}
      <WrongItems frame={f} p={setupP} />

      {/* THE POCKET WATCH — half out at f0, slides deep during reveal, back on the loop */}
      <PocketWatch frame={f} p={watchP} slide={watchOut} />
      <PocketWatch frame={f} p={revealP} slide={1 - watchIn} />
      <RivetPops frame={f} />

      {/* MECHANISM — the 1873 riveted-pants patent blueprint */}
      <div style={{ opacity: mechP }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
          <rect x={90} y={980} width={900} height={360} rx={16} fill="rgba(20,28,42,0.9)" stroke={COPPER_HOT} strokeWidth={4} />
          <text x={540} y={1040} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="600" fontSize={28} letterSpacing="4" fill={COPPER_HOT}>U.S. PATENT 139,121 · 1873</text>
          <text x={540} y={1090} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={46} fill={WHITE} letterSpacing="2">RIVETED WAIST OVERALLS</text>
          {/* four original pockets diagram */}
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${300 + i * 160}, 1180)`}>
              <rect x={-24} y={-24} width={48} height={48} rx={6} fill="none" stroke={i === 2 ? GOLD : DENIM_LIGHT} strokeWidth={4} />
              <text y={7} textAnchor="middle" fontFamily={FONT_MONO} fontWeight="700" fontSize={20} fill={i === 2 ? GOLD : WHITE}>{i === 2 ? 'W' : '·'}</text>
            </g>
          ))}
          <text x={540} y={1280} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="600" fontSize={26} letterSpacing="3" fill={GOLD}>the tiny pocket was in the original design</text>
        </svg>
      </div>

      {/* REVEAL — deep pocket + rivets + right-side fact */}
      <div style={{ opacity: revealP }}>
        <Stamp text="MADE FOR A WATCH" at={F(19.0)} until={F(26.0)} color={GOLD} y={1080} x={540} size={56} rotate={-6} />
        <div style={{ position: 'absolute', left: 120, right: 120, top: 1240, display: 'flex', gap: 16 }}>
          <div style={{ flex: 1, height: 104, borderRadius: 16, background: 'rgba(20,28,42,0.9)', border: `2px solid ${COPPER_HOT}66`, padding: '14px 20px' }}>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, letterSpacing: 2, color: COPPER_HOT, textTransform: 'uppercase' }}>Right side</div>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 30, color: '#fff', marginTop: 6 }}>right-handed</div>
          </div>
          <div style={{ flex: 1, height: 104, borderRadius: 16, background: 'rgba(20,28,42,0.9)', border: `2px solid ${GOLD}66`, padding: '14px 20px' }}>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, letterSpacing: 2, color: GOLD, textTransform: 'uppercase' }}>Deep + riveted</div>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 30, color: '#fff', marginTop: 6 }}>won't slip out</div>
          </div>
        </div>
      </div>

      {/* TWIST — the "fifth pocket" myth */}
      <div style={{ opacity: twistP }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 980, textAlign: 'center' }}>
          <div style={{ display: 'inline-block', position: 'relative', fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 64, letterSpacing: 3, color: 'rgba(255,255,255,0.55)' }}>
            "FIFTH POCKET"
            <svg width="440" height="8" viewBox="0 0 440 8" style={{ position: 'absolute', left: 0, top: 40 }}><line x1={0} y1={4} x2={440} y2={4} stroke={RED} strokeWidth={7} /></svg>
          </div>
        </div>
        <Stamp text="IT'S NOT!" at={F(28.4)} until={F(36.4)} color={RED} y={1160} x={540} size={82} rotate={-8} />
        <div style={{ position: 'absolute', left: 120, right: 120, top: 1300, opacity: prog(f, F(30.0), F(31.2)) }}>
          <div style={{ height: 110, borderRadius: 16, background: 'rgba(20,28,42,0.9)', border: `2px solid ${GOLD}66`, padding: '16px 24px' }}>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, letterSpacing: 2, color: GOLD, textTransform: 'uppercase' }}>The real fifth pocket</div>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 34, color: '#fff', marginTop: 6 }}>2nd back pocket · 1901</div>
          </div>
        </div>
      </div>

      {/* LOOP — the payoff line; pocket + watch settle back to frame 0 */}
      <div style={{ opacity: prog(f, LOOP_IN, LOOP_IN + 8) * (1 - prog(f, F(44.4), F(45.0))) }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1480, textAlign: 'center' }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,28,42,0.92)', borderRadius: 16, padding: '14px 30px', fontFamily: FONT_BODY, fontWeight: 700, fontSize: 34, letterSpacing: 3, color: '#fff', textTransform: 'uppercase', boxShadow: '0 8px 30px rgba(0,0,0,0.4)' }}>
            a piece of <span style={{ color: GOLD }}>1873</span>
          </div>
        </div>
      </div>

      {/* GLOBAL LAYERS */}
      <ProgressBar color={GOLD} />
      <Captions lines={VO} y={1660} size={50} accent={GOLD} plate />
    </AbsoluteFill>
  );
};

export default Short31WatchPocket;
