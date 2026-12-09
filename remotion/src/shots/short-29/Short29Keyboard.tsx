// short-29 — "Why Do F and J Keys Have Little Bumps?"
// One persistent canvas: a QWERTY keyboard with the home row A S D F | J K L ; and two
// hands' index fingers resting on F and J. The two tactile "homing bars" on F and J are
// the recurring element — the whole short loops back onto them for free.
//
// No external assets. All SVG / CSS. All motion is frame-driven (useCurrentFrame).
import React from 'react';
import {
  useCurrentFrame,
  useVideoConfig,
  AbsoluteFill,
} from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, ShortsBackdrop, Stamp, StatChip, EASE_OUT, prog } from '../../lib/shorts';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'Short29Keyboard',
  durationInSeconds: 34,
  fps: 30,
  width: 1080,
  height: 1920,
};

// =============================================================================
// PALETTE
// =============================================================================
const BG = '#0c1018';
const BG_GLOW = '#1a2436';
const KEY = '#232a38';
const KEY_TOP = '#313a4c';
const KEY_EDGE = '#10141d';
const KEY_LETTER = '#e7ecf5';
const BUMP = '#ff7d2b';
const BUMP_HOT = '#ffa85a';
const SKIN = '#f0c9a0';
const SKIN_SHADE = '#cf9d72';
const SKIN_OUTLINE = '#5a3a22';
const GOLD = '#f5d76e';
const TEAL = '#4dd0e1';
const GREEN = '#5ad08a';
const RED = '#ff5a5a';

const F = (s: number) => Math.round(s * 30);
const END = F(34.0);

// =============================================================================
// CUES
// =============================================================================
const SETUP_IN = F(3.6);
const MECH_IN = F(8.6);
const MECH_OUT = F(14.5);
const REVEAL_IN = F(14.7);
const REVEAL_OUT = F(21.5);
const TWIST_IN = F(21.7);
const TWIST_OUT = F(28.0);
const LOOP_IN = F(28.3);

// keyboard geometry: the home row is the hero, centered at y=760
const KEY_W = 132;
const KEY_H = 132;
const GAP = 12;
const ROW0Y = 560; // home row top
const HOME_KEYS = ['A', 'S', 'D', 'F', '', 'J', 'K', 'L']; // gap at index 4 = the space between hands
const TOP_KEYS = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I'];
const BOT_KEYS = ['Z', 'X', 'C', 'V', 'B', 'N', 'M', ''];

// =============================================================================
// BACKGROUND — dark desk stage
// =============================================================================
const Stage: React.FC<{ frame: number }> = ({ frame }) => {
  const shimmer = 0.5 + 0.5 * Math.abs(Math.sin(frame * 0.02));
  return (
    <AbsoluteFill>
      <ShortsBackdrop base={BG} glow={BG_GLOW} />
      {/* subtle desk-surface sheen */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 30% at 50% 78%, rgba(90,110,150,${0.1 * shimmer + 0.05}) 0%, transparent 70%)` }} />
      {/* vignette */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 120% 90% at 50% 46%, transparent 60%, rgba(0,0,0,0.5) 100%)' }} />
    </AbsoluteFill>
  );
};

// =============================================================================
// KEYBOARD — three visible rows + space bar. F and J carry the glowing homing bars.
// =============================================================================
const Keyboard: React.FC<{ frame: number; bumpP: number; focus: number; dK: boolean }> = ({ frame, bumpP, focus, dK }) => {
  // dK = true renders the vintage Apple D/K variant (the twist beat)
  const cols = 8;
  const startX = 540 - (cols * KEY_W + (cols - 1) * GAP) / 2;
  const xOf = (c: number) => startX + c * (KEY_W + GAP);
  const homeRowY = ROW0Y;
  const topRowY = ROW0Y - (KEY_H + GAP);
  const botRowY = ROW0Y + (KEY_H + GAP);

  const keyX = (k: string) => {
    const c = HOME_KEYS.indexOf(k);
    return c >= 0 ? xOf(c) : 0;
  };

  const barKeys = dK ? ['D', 'K'] : ['F', 'J'];
  const fX = keyX('F');
  const jX = keyX('J');

  const drawKey = (k: string, x: number, y: number, letter?: string, hasBar = false) => {
    const press = hasBar ? 0 : 0; // keys don't press here; fingers do
    return (
      <g key={k + x + y} transform={`translate(${x},${y})`}>
        {/* key body */}
        <rect x={0} y={0} width={KEY_W} height={KEY_H} rx={16} fill={KEY} stroke={KEY_EDGE} strokeWidth={3} />
        <rect x={4} y={4} width={KEY_W - 8} height={KEY_H - 8} rx={12} fill={KEY_TOP} />
        {/* letter */}
        <text x={KEY_W / 2} y={hasBar ? KEY_H / 2 - 6 : KEY_H / 2 + 10} textAnchor="middle" fontFamily={FONT_MONO} fontWeight={700} fontSize={44} fill={KEY_LETTER} letterSpacing={2}>{letter ?? k}</text>
        {/* homing bar */}
        {hasBar && (
          <>
            <rect x={KEY_W / 2 - 26} y={KEY_H - 26} width={52} height={9} rx={5} fill={BUMP} style={{ filter: `drop-shadow(0 0 ${8 + 10 * bumpP}px ${BUMP_HOT})` }} opacity={0.4 + 0.6 * bumpP} />
            <rect x={KEY_W / 2 - 26} y={KEY_H - 26} width={52} height={9} rx={5} fill="none" stroke={BUMP_HOT} strokeWidth={2} opacity={bumpP} />
          </>
        )}
      </g>
    );
  };

  return (
    <svg width="1080" height="900" viewBox="0 0 1080 900" style={{ position: 'absolute', left: 0, top: 480, opacity: 1 }}>
      {/* top row */}
      {TOP_KEYS.map((k, i) => drawKey(k, xOf(i), topRowY, k, false))}
      {/* home row */}
      {HOME_KEYS.map((k, i) => {
        if (!k) return null; // the hand gap
        const hasBar = barKeys.includes(k);
        return drawKey(k, xOf(i), homeRowY, k, hasBar);
      })}
      {/* bottom row */}
      {BOT_KEYS.map((k, i) => {
        if (!k) return null;
        return drawKey(k, xOf(i), botRowY, k, false);
      })}
      {/* space bar */}
      <g transform={`translate(${xOf(1) + (KEY_W + GAP) * 2},${botRowY + (KEY_H + GAP)})`}>
        <rect x={0} y={0} width={KEY_W * 4 + GAP * 3} height={KEY_H * 0.55} rx={14} fill={KEY} stroke={KEY_EDGE} strokeWidth={3} />
        <rect x={4} y={4} width={KEY_W * 4 + GAP * 3 - 8} height={KEY_H * 0.55 - 8} rx={10} fill={KEY_TOP} />
      </g>
    </svg>
  );
};

// =============================================================================
// FINGERS — two index fingers resting on F and J (the recurring element).
// They lift to "type" then come home; the loop settles them back on F and J.
// Both the keyboard and this svg are offset top:480 and share the 1080x900
// viewBox, so cy (home-row center in svg space) lines the fingertip up on the key.
// =============================================================================
const Fingers: React.FC<{ fX: number; jX: number; cy: number; lift: number; frame: number; glow: number }> = ({ fX, jX, cy, lift, frame, glow }) => {
  // In the Fingers svg (viewBox 0 0 1080 900, top:480) the home-row keys sit at svg-y≈150,
  // so the fingertip rests there at lift=0.
  const bob = Math.sin(frame * 0.05) * 4;
  const TIP_Y = cy + 34; // home-row key center in this svg's space, nudged down to rest ON the key
  const tipY = TIP_Y - 130 * EASE_OUT(lift) + bob;
  const drawFinger = (x: number, letter: string, onKey: boolean) => (
    <g style={{ filter: onKey ? `drop-shadow(0 0 ${6 + 14 * glow}px ${BUMP_HOT})` : 'drop-shadow(0 6px 8px rgba(0,0,0,0.4))' }}>
      {/* finger (capsule) reaching down from above */}
      <rect x={x - 26} y={tipY - 110} width={52} height={116} rx={26} fill={SKIN} stroke={SKIN_OUTLINE} strokeWidth={4} />
      {/* fingertip resting on the key */}
      <ellipse cx={x} cy={tipY} rx={28} ry={26} fill={SKIN} stroke={SKIN_OUTLINE} strokeWidth={4} />
      {/* nail */}
      <ellipse cx={x} cy={tipY - 8} rx={15} ry={12} fill="#fff" opacity={0.7} />
    </g>
  );
  return (
    <svg width="1080" height="900" viewBox="0 0 1080 900" style={{ position: 'absolute', left: 0, top: 480 }}>
      {drawFinger(fX + KEY_W / 2, 'F', lift < 0.3)}
      {drawFinger(jX + KEY_W / 2, 'J', lift < 0.3)}
    </svg>
  );
};

// =============================================================================
// MAIN
// =============================================================================
const Short29Keyboard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  // keyboard geometry constants (must match Keyboard)
  const cols = 8;
  const startX = 540 - (cols * KEY_W + (cols - 1) * GAP) / 2;
  const xOf = (c: number) => startX + c * (KEY_W + GAP);
  const fX = xOf(HOME_KEYS.indexOf('F'));
  const jX = xOf(HOME_KEYS.indexOf('J'));
  const cy = ROW0Y + KEY_H / 2; // home row center y (in the keyboard svg space)

  // the two homing bars glow at f0 (loop anchor) and re-glow on the loop
  const bumpIn = prog(f, F(0.2), F(0.8));
  const loopGlow = prog(f, F(30.5), F(33.0));
  const bumpP = Math.max(bumpIn, loopGlow);

  // fingers lift to "type" during setup + mechanism, then come home; loop settles them on F/J
  const typeLift =
    (f >= F(4.2) && f < F(8.4)) ? prog(f, F(4.2), F(4.8)) * (1 - prog(f, F(7.6), F(8.4))) :
    (f >= F(9.0) && f < F(14.5)) ? 0.4 + 0.5 * Math.abs(Math.sin(f * 0.1)) : // gentle typing bob during mechanism
    (f >= F(28.3) && f < F(31.5)) ? 1 - prog(f, F(28.3), F(31.5)) : 0; // settling back home on the loop
  const lift = typeLift;

  // twist: show the vintage D/K variant briefly
  const twistP = prog(f, TWIST_IN, TWIST_IN + 12) * (1 - prog(f, TWIST_OUT - 8, TWIST_OUT));
  const showDK = twistP > 0.5;

  return (
    <AbsoluteFill style={{ background: BG }}>
      <Stage frame={f} />

      {/* HOOK TITLE (frame 0 fully composed — the bars already glow, fingers already home) */}
      <div style={{ opacity: 1 - prog(f, F(2.4), F(3.2)) }}>
        <div style={{ position: 'absolute', top: 140, left: 40, right: 40, textAlign: 'center', fontFamily: FONT_BODY, fontWeight: 600, fontSize: 28, letterSpacing: 8, textTransform: 'uppercase', color: 'rgba(231,236,245,0.7)' }}>
          A tiny trick on your fingertips
        </div>
        <BigTitle lines={[{ text: 'WHY THOSE' }, { text: 'LITTLE BARS?', color: BUMP_HOT }]} y={180} size={96} warm />
      </div>

      {/* KICKERS */}
      <Kicker text="The home-row habit" color={TEAL} y={150} at={SETUP_IN} until={F(8.4)} />
      <Kicker text="Find home by feel" color={BUMP_HOT} y={150} at={MECH_IN} until={F(14.5)} />
      <Kicker text="Convention, not brand" color={GOLD} y={150} at={TWIST_IN} until={F(28.0)} />

      {/* PERSISTENT KEYBOARD (the recurring element that loops back on f0) */}
      <Keyboard frame={f} bumpP={bumpP} focus={0} dK={showDK} />

      {/* FINGERS resting on F and J (the loop anchor) */}
      <Fingers fX={fX} jX={jX} cy={cy} lift={lift} frame={f} glow={bumpP} />

      {/* SETUP — 1888 + HOME ROW chips */}
      <div style={{ opacity: prog(f, SETUP_IN, SETUP_IN + 12) * (1 - prog(f, MECH_IN - 4, MECH_IN)) }}>
        <StatChip x={120} y={1080} w={340} at={F(4.4)} label="THE WINNER" value="1888 · eyes up" color={TEAL} />
        <StatChip x={620} y={1080} w={340} at={F(5.6)} label="THE TRICK" value="always go home" color={GOLD} />
      </div>

      {/* MECHANISM — highlight the bars + "no-look" arrow */}
      <div style={{ opacity: prog(f, MECH_IN, MECH_IN + 12) * (1 - prog(f, REVEAL_IN - 4, REVEAL_IN)) }}>
        <svg width="1080" height="900" viewBox="0 0 1080 900" style={{ position: 'absolute', left: 0, top: 480 }}>
          <HighlightBar x={fX} y={ROW0Y} w={KEY_W} p={prog(f, MECH_IN + 4, MECH_IN + 14)} />
          <HighlightBar x={jX} y={ROW0Y} w={KEY_W} p={prog(f, MECH_IN + 6, MECH_IN + 16)} />
          {/* eyes-up arrow */}
          <path d={`M${fX + KEY_W / 2} ${ROW0Y - 60} L${fX + KEY_W / 2} ${ROW0Y - 150}`} stroke={GREEN} strokeWidth={5} strokeLinecap="round" opacity={prog(f, MECH_IN + 8, MECH_IN + 18)} />
          <polygon points={`${fX + KEY_W / 2 - 12},${ROW0Y - 140} ${fX + KEY_W / 2 + 12},${ROW0Y - 140} ${fX + KEY_W / 2},${ROW0Y - 164}`} fill={GREEN} opacity={prog(f, MECH_IN + 8, MECH_IN + 18)} />
          <text x={fX + KEY_W / 2 + 24} y={ROW0Y - 120} fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={30} fill={GREEN} letterSpacing={2} opacity={prog(f, MECH_IN + 8, MECH_IN + 18)}>EYES UP</text>
        </svg>
      </div>

      {/* REVEAL — homing bars stamp + the 5-key fact + every-keyboard chip */}
      <div style={{ opacity: prog(f, REVEAL_IN, REVEAL_IN + 12) * (1 - prog(f, TWIST_IN - 4, TWIST_IN)) }}>
        <Stamp text="HOMING BARS" at={F(15.4)} until={F(21.0)} color={BUMP_HOT} y={1120} x={540} size={60} rotate={-6} />
        <StatChip x={300} y={1250} w={480} at={F(17.5)} label="ALSO ON NUMPAD" value="the 5 key has one too" color={TEAL} />
      </div>

      {/* TWIST — convention-not-brand: D/K variant + 1942 patent chip */}
      <div style={{ opacity: twistP }}>
        <Stamp text="CONVENTION, NOT BRAND" at={TWIST_IN + 10} until={F(27.8)} color={GOLD} y={1080} x={540} size={46} rotate={-5} />
        <div style={{ position: 'absolute', left: 120, right: 120, top: 1230, display: 'flex', gap: 16 }}>
          <div style={{ flex: 1, height: 96, borderRadius: 16, background: 'rgba(13,17,23,0.85)', border: `2px solid ${RED}66`, padding: '14px 18px' }}>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, letterSpacing: 2, color: RED, textTransform: 'uppercase' }}>Old Macs</div>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 30, color: '#fff', marginTop: 6 }}>D and K</div>
          </div>
          <div style={{ flex: 1, height: 96, borderRadius: 16, background: 'rgba(13,17,23,0.85)', border: `2px solid ${GOLD}66`, padding: '14px 18px' }}>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, letterSpacing: 2, color: GOLD, textTransform: 'uppercase' }}>Made standard</div>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 30, color: '#fff', marginTop: 6 }}>1942 patent</div>
          </div>
        </div>
      </div>

      {/* LOOP — fingers settle back on F and J; bars re-glow; payoff line */}
      <div style={{ opacity: prog(f, LOOP_IN, LOOP_IN + 8) * (1 - prog(f, F(33.2), F(34.0))) }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1400, textAlign: 'center' }}>
          <div style={{ display: 'inline-block', background: 'rgba(13,17,23,0.9)', borderRadius: 16, padding: '14px 30px', fontFamily: FONT_BODY, fontWeight: 700, fontSize: 34, letterSpacing: 3, color: '#fff', textTransform: 'uppercase', boxShadow: '0 8px 30px rgba(0,0,0,0.4)' }}>
            you're already <span style={{ color: BUMP_HOT }}>home</span>
          </div>
        </div>
      </div>

      {/* GLOBAL LAYERS */}
      <ProgressBar color={BUMP_HOT} />
      <Captions lines={VO} y={1640} size={52} accent={BUMP_HOT} plate />
    </AbsoluteFill>
  );
};

// =============================================================================
// HIGHLIGHT BAR — a pulsing outline around one key
// =============================================================================
const HighlightBar: React.FC<{ x: number; y: number; w: number; p: number }> = ({ x, y, w, p }) => {
  if (p <= 0.01) return null;
  const frame = useCurrentFrame();
  const pk = 0.6 + 0.4 * Math.abs(Math.sin(frame * 0.08));
  return (
    <g opacity={p * pk}>
      <rect x={x - 8} y={y - 8} width={w + 16} height={KEY_H + 16} rx={20} fill="none" stroke={BUMP_HOT} strokeWidth={4} strokeDasharray="10 8" style={{ filter: `drop-shadow(0 0 12px ${BUMP_HOT})` }} />
    </g>
  );
};

export default Short29Keyboard;
