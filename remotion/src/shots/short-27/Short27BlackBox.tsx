// short-27 — "Why Are Airplane Black Boxes Orange?"
// One persistent airplane-tail cross-section canvas. Frame 0 is already composed:
// the two crash-survivable recorders glow bright orange and are labeled FDR / CVR,
// so the loop at frame 1020 closes back on itself for free.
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
  id: 'Short27BlackBox',
  durationInSeconds: 34,
  fps: 30,
  width: 1080,
  height: 1920,
};

// =============================================================================
// PALETTE
// =============================================================================
const BG = '#0a0e1a';
const BG_DEEP = '#05070f';
const METAL = '#cfd6e6';
const METAL_DARK = '#767f98';
const METAL_EDGE = '#3a4152';
const ORANGE = '#ff7d2b';
const ORANGE_HOT = '#ffa85a';
const ORANGE_DIM = '#a85414';
const GREY_DEBRIS = '#4a5570';
const WATER = '#0a2233';
const GREEN = '#3f4a3a';
const GOLD = '#f5d76e';
const TEAL = '#4dd0e1';
const RED_X = '#ff5a5a';
const CHIP = '#161c2a';

const F = (s: number) => Math.round(s * 30);
const END = F(34.0);

// =============================================================================
// CUES
// =============================================================================
const SET_IN = F(3.4);
const WRECK_IN = F(8.9);
const WRECK_OUT = F(14.0);
const REVEAL_IN = F(14.4);
const REVEAL_OUT = F(21.5);
const TWIST_IN = F(21.9);
const TWIST_OUT = F(28.0);
const LOOP_IN = F(28.2);
const X_AT = F(5.9);
const STAMP_FIND_AT = F(15.6);

// =============================================================================
// LAYERED BACKGROUND — night sky + stars + faint altitude lines + cloud drift
// =============================================================================
const Sky: React.FC<{ frame: number; wreckP: number }> = ({ frame, wreckP }) => {
  // stars (deterministic, slow twinkle)
  const stars = Array.from({ length: 46 }).map((_, i) => {
    const x = ((i * 131 + 53) % 1080);
    const y = ((i * 211 + 17) % 640);
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame * 0.03 + i));
    return { x, y, tw, s: 2 + (i % 3) };
  });
  return (
    <AbsoluteFill>
      <ShortsBackdrop base={BG} glow="#16203a" />
      {/* altitude / horizon lines */}
      {[300, 420, 540].map((y, i) => (
        <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: y, height: 1, background: 'rgba(255,255,255,0.05)' }} />
      ))}
      {/* drifting cloud band (frame-driven, loops by wrapping) */}
      {[0, 1, 2].map((i) => {
        const cx = ((frame * 0.6 + i * 420) % 1500) - 200;
        return (
          <div key={i} style={{ position: 'absolute', left: cx, top: 120 + i * 70, width: 360, height: 90, borderRadius: 999, background: 'rgba(120,150,200,0.05)', filter: 'blur(24px)' }} />
        );
      })}
      {stars.map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: s.x, top: s.y, width: s.s, height: s.s, borderRadius: 999, background: 'rgba(255,255,255,' + s.tw + ')', opacity: 1 - wreckP * 0.6 }} />
      ))}
      {/* vignette */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 120% 90% at 50% 46%, transparent 52%, rgba(0,0,0,0.6) 100%)' }} />
    </AbsoluteFill>
  );
};

// =============================================================================
// AIRPLANE-TAIL CROSS-SECTION — the persistent canvas + the two orange boxes.
// The boxes are the RECURRING element that the whole short loops back on.
// =============================================================================
const TailSection: React.FC<{ frame: number; p: number; zoom: number; focus: number }> = ({ frame, p, zoom, focus }) => {
  // focus: 0 = whole tail view, 1 = zoomed on the two boxes
  const cx = 540;
  const cy = 720;
  const boxW = 230;
  const boxH = 230;
  const gap = 70;
  const left = cx - gap / 2 - boxW;
  const top = cy - boxH / 2;
  const glow = 0.55 + 0.45 * Math.abs(Math.sin(frame * 0.05));

  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1240, opacity: p }}>
      <svg width="1080" height="1100" viewBox="0 0 1080 1100" style={{ position: 'absolute', left: 0, top: 130 }}>
        {/* fuselage wall cross-section (cut-open) */}
        <path d="M120 250 L960 250 L960 860 L120 860 Z" fill="none" stroke={METAL_EDGE} strokeWidth="10" strokeDasharray="2 26" opacity={0.6} />
        <path d="M140 270 L940 270" stroke={METAL_DARK} strokeWidth="22" strokeLinecap="round" />
        <path d="M140 840 L940 840" stroke={METAL_DARK} strokeWidth="22" strokeLinecap="round" />
        {/* panel ribs */}
        {[360, 540, 720].map((x) => (
          <path key={x} d={`M${x} 290 L${x} 820`} stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
        ))}
        {/* floor line hint */}
        <path d="M220 860 L860 860" stroke="rgba(255,255,255,0.12)" strokeWidth="4" strokeDasharray="4 14" />
        <text x="540" y="886" textAnchor="middle" fontFamily={FONT_BODY} fontWeight="500" fontSize="22" letterSpacing="4" fill="rgba(255,255,255,0.35)">TUNNEL FLOOR</text>

        {/* ---- FDR box (left) ---- */}
        <Box cx={left + boxW / 2} cy={cy} w={boxW} h={boxH} label="FDR" sub="FLIGHT DATA" glow={glow} pulse={frame} />
        <text x={left + boxW / 2} y={top - 26} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize="34" fill={METAL} letterSpacing="4">DATA</text>
        {/* ---- CVR box (right) ---- */}
        <Box cx={left + gap + boxW + gap} cy={cy} w={boxW} h={boxH} label="CVR" sub="COCKPIT VOICE" glow={glow} pulse={frame} delay={0.5} />
        <text x={left + gap + boxW + gap + boxW / 2} y={top - 26} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize="34" fill={METAL} letterSpacing="4">VOICE</text>

        {/* mounting struts */}
        <path d={`M${left + boxW / 2} ${top} L${left + boxW / 2} 270`} stroke={METAL_EDGE} strokeWidth="6" strokeDasharray="6 10" opacity="0.5" />
        <path d={`M${left + gap + boxW + gap + boxW / 2} ${top} L${left + gap + boxW + gap + boxW / 2} 270`} stroke={METAL_EDGE} strokeWidth="6" strokeDasharray="6 10" opacity="0.5" />
      </svg>
    </div>
  );
};

// A single crash-survivable recorder: orange armored shell + glowing core + pinger.
const Box: React.FC<{ cx: number; cy: number; w: number; h: number; label: string; sub: string; glow: number; pulse: number; delay?: number }> = ({ cx, cy, w, h, label, sub, glow, pulse, delay = 0 }) => {
  const x = cx - w / 2;
  const y = cy - h / 2;
  const ping = 0.5 + 0.5 * Math.abs(Math.sin(pulse * 0.05 + delay));
  return (
    <g>
      {/* outer armor shell */}
      <rect x={x} y={y} width={w} height={h} rx={22} fill={ORANGE} stroke={ORANGE_DIM} strokeWidth={6} />
      {/* heat-insulation band */}
      <rect x={x + 14} y={y + 14} width={w - 28} height={h - 28} rx={14} fill="none" stroke={ORANGE_HOT} strokeWidth={3} opacity={0.7} />
      {/* rivets */}
      {[0, 1, 2, 3].map((i) => {
        const rx = x + 24 + (i % 2) * (w - 48);
        const ry = y + 24 + Math.floor(i / 2) * 26;
        return <circle key={i} cx={rx} cy={ry} r={5} fill={ORANGE_DIM} />;
      })}
      {/* label plate */}
      <rect x={x + 34} y={y + h / 2 - 22} width={w - 68} height={44} rx={10} fill="#1a1208" opacity={0.92} />
      <text x={cx} y={cy - 4} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize="34" fill={ORANGE_HOT} letterSpacing="3">{label}</text>
      <text x={cx} y={cy + 18} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="500" fontSize="13" letterSpacing="2" fill="rgba(255,255,255,0.6)">{sub}</text>
      {/* glowing core (the "data heart") */}
      <circle cx={cx} cy={y + 40} r={12 + 6 * ping} fill={ORANGE_HOT} opacity={0.5 + 0.5 * ping} style={{ filter: `drop-shadow(0 0 ${14 + 10 * glow}px ${ORANGE})` }} />
      {/* reflective tape strips (the reveal detail) */}
      <rect x={x + 6} y={y + h - 30} width={w - 12} height={10} rx={5} fill="rgba(255,255,255,0.85)" opacity={0.4 + 0.5 * glow} />
      {/* drop shadow under the box */}
      <ellipse cx={cx} cy={y + h + 16} rx={w * 0.4} ry={10} fill="rgba(0,0,0,0.35)" />
    </g>
  );
};

// =============================================================================
// WRECKAGE LAYER — the color-contrast mechanism reveal. A full-frame "crash site":
// grey/white debris + blue water + green land, and ONE big glowing orange box that
// instantly pops out. The box sits in the mid-screen safe area (above the captions).
// =============================================================================
const Wreckage: React.FC<{ frame: number; p: number }> = ({ frame, p }) => {
  if (p <= 0.01) return null;
  // debris positioned to FRAME the hero box (corners + edges), never cover it
  const debris = [
    { x: 70, y: 330, s: 90 }, { x: 860, y: 320, s: 104 },
    { x: 60, y: 760, s: 78 }, { x: 880, y: 780, s: 96 },
    { x: 300, y: 300, s: 70 }, { x: 700, y: 380, s: 84 },
    { x: 110, y: 1180, s: 110 }, { x: 820, y: 1240, s: 100 },
    { x: 470, y: 1300, s: 88 }, { x: 90, y: 520, s: 64 },
    { x: 930, y: 540, s: 70 }, { x: 300, y: 1420, s: 96 },
    { x: 720, y: 1460, s: 84 }, { x: 540, y: 360, s: 56 },
  ].map((d, i) => ({ ...d, rot: (i * 37 + 20) % 360 }));
  const boxLeft = 540 - 150;
  const boxTop = 880 - 150;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: p }}>
      {/* sea + land split (mid band) */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1180, height: 460, background: `linear-gradient(180deg, ${WATER} 0%, ${BG_DEEP} 100%)` }} />
      <div style={{ position: 'absolute', left: 0, right: 540, top: 1100, height: 520, background: `linear-gradient(180deg, ${GREEN} 0%, ${BG_DEEP} 100%)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1150, height: 60, background: 'rgba(255,255,255,0.05)', filter: 'blur(10px)' }} />
      {/* grey debris field (scattered around the frame, framing the hero box) */}
      {debris.map((d, i) => (
        <svg key={i} width={d.s} height={d.s} viewBox="0 0 100 100" style={{ position: 'absolute', left: d.x, top: d.y, transform: `rotate(${d.rot}deg)`, opacity: 0.6 }}>
          <path d="M10 50 L40 20 L80 30 L70 75 L25 78 Z" fill={GREY_DEBRIS} stroke={METAL_EDGE} strokeWidth="3" />
        </svg>
      ))}
      {/* ONE survivor: a big orange box, glowing — the contrast point */}
      <svg width="300" height="300" viewBox="0 0 300 300" style={{ position: 'absolute', left: boxLeft, top: boxTop, filter: `drop-shadow(0 0 40px ${ORANGE})` }}>
        <rect x="30" y="30" width="240" height="240" rx="26" fill={ORANGE} stroke={ORANGE_DIM} strokeWidth="7" />
        <rect x="48" y="48" width="204" height="204" rx="18" fill="none" stroke={ORANGE_HOT} strokeWidth="4" opacity="0.7" />
        <rect x="70" y="120" width="160" height="48" rx="10" fill="#1a1208" opacity="0.9" />
        <text x="150" y="152" textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize="34" fill={ORANGE_HOT} letterSpacing="3">FDR</text>
        <rect x="44" y="232" width="212" height="12" rx="6" fill="rgba(255,255,255,0.85)" opacity="0.6" />
        <circle cx="150" cy="64" r={14 + 6 * Math.abs(Math.sin(frame * 0.05))} fill={ORANGE_HOT} opacity={0.6 + 0.4 * Math.abs(Math.sin(frame * 0.05))} />
      </svg>
      {/* color-coding chips */}
      <ColorChip x={130} y={560} color={ORANGE} label="ORANGE" mark />
      <ColorChip x={130} y={1480} color={GREY_DEBRIS} label="DEBRIS" />
      <ColorChip x={720} y={1480} color={WATER} label="SEA" />
      <ColorChip x={720} y={1540} color={GREEN} label="LAND" />
    </div>
  );
};

const ColorChip: React.FC<{ x: number; y: number; color: string; label: string; mark?: boolean }> = ({ x, y, color, label, mark }) => {
  const frame = useCurrentFrame();
  const pop = Easing.out(prog(frame, WRECK_IN + 18, WRECK_IN + 30));
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 10, opacity: pop, transform: `translateY(${(1 - pop) * 14}px)`, ...(mark ? { outline: `3px solid ${ORANGE_HOT}`, borderRadius: 18, padding: 8 } : {}) }}>
      <div style={{ width: 26, height: 26, borderRadius: 8, background: color, border: mark ? `3px solid ${ORANGE_HOT}` : '2px solid rgba(255,255,255,0.3)' }} />
      <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, letterSpacing: 3, color: mark ? ORANGE_HOT : 'rgba(255,255,255,0.7)', textTransform: 'uppercase' }}>{label}</div>
    </div>
  );
};

// =============================================================================
// CROSS-SECTION TWIST — armor / insulation / memory chips of ONE box
// =============================================================================
const CrossSection: React.FC<{ frame: number; p: number }> = ({ frame, p }) => {
  if (p <= 0.01) return null;
  const flow = ((frame * 3) % 400);
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 520, opacity: p, transform: `scale(${0.96 + 0.04 * p})` }}>
      <svg width="960" height="720" viewBox="0 0 960 720">
        {/* outer steel shell */}
        <rect x="0" y="60" width="960" height="480" rx="34" fill="#3a4152" stroke="#1a1f2b" strokeWidth="6" />
        {/* high-temp insulation layer */}
        <rect x="28" y="88" width="904" height="424" rx="22" fill={CHIP} stroke={ORANGE_DIM} strokeWidth="4" />
        {/* core memory stack */}
        <rect x="70" y="130" width="500" height="300" rx="18" fill="#0d1119" stroke={TEAL} strokeWidth="3" />
        {/* data pulses flowing into the chip */}
        {Array.from({ length: 6 }).map((_, i) => {
          const x = 70 + ((flow + i * 83) % 500);
          return <circle key={i} cx={x} cy={280} r={5} fill={TEAL} style={{ filter: 'drop-shadow(0 0 6px ' + TEAL + ')' }} />;
        })}
        <text x="320" y="292" textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize="36" fill={TEAL} letterSpacing="2">MEMORY</text>
        {/* labels */}
        <text x="480" y="44" textAnchor="middle" fontFamily={FONT_BODY} fontWeight="600" fontSize="24" letterSpacing="3" fill="rgba(255,255,255,0.7)">STEEL SHELL</text>
        <text x="480" y="572" textAnchor="middle" fontFamily={FONT_BODY} fontWeight="600" fontSize="24" letterSpacing="3" fill={ORANGE_HOT}>INSULATION</text>
        {/* spec chips */}
        <Chip x={680} y={150} v="3,400 g" l="IMPACT" at={frame} />
        <Chip x={680} y={250} v="1,100 °C" l="FIRE" at={frame} />
        <Chip x={680} y={350} v="20,000 ft" l="DEPTH" at={frame} />
        {/* retention-time detail (fills the lower region) */}
        <g opacity={p}>
          <rect x="70" y="600" width="820" height="90" rx="16" fill="rgba(13,17,23,0.7)" stroke="rgba(255,255,255,0.12)" />
          <text x="120" y="648" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize="42" fill={GOLD} letterSpacing="2">25 h</text>
          <text x="250" y="648" fontFamily={FONT_BODY} fontWeight="500" fontSize="26" fill="rgba(255,255,255,0.6)">of flight data</text>
          <line x1="560" y1="610" x2="560" y2="680" stroke="rgba(255,255,255,0.15)" strokeWidth="2" />
          <text x="610" y="648" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize="42" fill={ORANGE_HOT} letterSpacing="2">2 h</text>
          <text x="700" y="648" fontFamily={FONT_BODY} fontWeight="500" fontSize="26" fill="rgba(255,255,255,0.6)">of cockpit voice</text>
        </g>
      </svg>
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; v: string; l: string; at: number }> = ({ x, y, v, l, at }) => {
  const p = Easing.out(prog(at, TWIST_IN + 8, TWIST_IN + 20));
  if (p <= 0.01) return null;
  return (
    <g opacity={p}>
      <rect x={x} y={y - 22} width="240" height="56" rx="12" fill={CHIP} stroke="rgba(255,255,255,0.15)" />
      <text x={x + 14} y={y + 6} fontFamily={FONT_BODY} fontWeight="600" fontSize="16" letterSpacing="3" fill="rgba(255,255,255,0.5)">{l}</text>
      <text x={x + 226} y={y + 8} textAnchor="end" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize="26" fill={GOLD}>{v}</text>
    </g>
  );
};

// =============================================================================
// MAIN
// =============================================================================
const Short27BlackBox: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  // camera: the tail cross-section (with the two orange boxes) is the persistent base.
  // It holds the full "boxes" view through the hook + setup, fades out while the
  // wreckage / twist layers ride over it, and returns for the loop.
  const wreckP = prog(f, WRECK_IN, WRECK_IN + 14) * (1 - prog(f, REVEAL_OUT - 4, REVEAL_OUT));
  const revealP = prog(f, REVEAL_IN, REVEAL_IN + 12) * (1 - prog(f, TWIST_IN - 4, TWIST_IN));
  const twistP = prog(f, TWIST_IN, TWIST_IN + 12) * (1 - prog(f, TWIST_OUT - 8, TWIST_OUT));
  // persistent tail+boxes: fade out while the wreckage mechanism/reveal layer is up
  // (so only the big hero box + debris show), then return for the loop.
  const tailOutWreck = prog(f, WRECK_IN, WRECK_IN + 6) * (1 - prog(f, TWIST_OUT - 4, TWIST_OUT + 4));
  const showTail = 1 - tailOutWreck - twistP;

  return (
    <AbsoluteFill style={{ background: BG }}>
      <Sky frame={f} wreckP={twistP} />

      {/* HOOK TITLE (frame 0 fully composed — big question already on screen) */}
      <div style={{ opacity: 1 - prog(f, F(2.3), F(3.0)) }}>
        <div style={{ position: 'absolute', top: 150, left: 40, right: 40, textAlign: 'center', fontFamily: FONT_BODY, fontWeight: 600, fontSize: 28, letterSpacing: 8, textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)' }}>
          The "black box" paradox
        </div>
        <BigTitle lines={[{ text: 'WHY IS IT' }, { text: 'ORANGE?', color: ORANGE_HOT }]} y={190} size={104} warm />
      </div>

      {/* KICKERS */}
      <Kicker text="Two boxes, not black" color={TEAL} y={150} at={SET_IN} until={F(8.5)} />
      <Kicker text="The color is the point" color={ORANGE_HOT} y={150} at={WRECK_IN} until={F(14.0)} />
      <Kicker text="Tough as it looks" color={GOLD} y={150} at={TWIST_IN} until={F(28.0)} />

      {/* PERSISTENT TAIL + ORANGE BOXES (base layer, loops back on frame 0) */}
      <div style={{ opacity: showTail }}>
        <TailSection frame={f} p={showTail} zoom={1} focus={0} />
      </div>

      {/* WRECKAGE — color-contrast reveal */}
      <Wreckage frame={f} p={wreckP} />

      {/* REVEAL — highlight ring + "easiest to find" stamp over the hero orange box */}
      <div style={{ opacity: revealP }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
          <HighlightRing cx={540} cy={880} rx={185} ry={185} p={Easing.out(prog(f, REVEAL_IN + 4, REVEAL_IN + 16))} />
        </svg>
        <Stamp text="EASIEST TO FIND" at={STAMP_FIND_AT} until={F(21.2)} color={ORANGE_HOT} y={1210} x={540} size={60} rotate={-6} />
      </div>

      {/* TWIST — interior cross-section of one box */}
      <CrossSection frame={f} p={twistP} />

      {/* LOOP — the payoff line; tail+boxes settle back to frame-0 state, no CTA */}
      <div style={{ opacity: prog(f, LOOP_IN, LOOP_IN + 8) * (1 - prog(f, F(33.0), F(34.0))) }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1300, textAlign: 'center' }}>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 30, letterSpacing: 4, color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase' }}>
            look for the <span style={{ color: ORANGE_HOT, fontWeight: 700 }}>orange</span>
          </div>
        </div>
      </div>

      {/* GLOBAL LAYERS */}
      <ProgressBar color={ORANGE_HOT} />
      <Captions lines={VO} y={1640} size={52} accent={ORANGE_HOT} plate />
    </AbsoluteFill>
  );
};

// =============================================================================
// HIGHLIGHT RING — animated outline around the surviving orange box in the debris
// =============================================================================
const HighlightRing: React.FC<{ cx: number; cy: number; rx: number; ry: number; p: number }> = ({ cx, cy, rx, ry, p }) => {
  if (p <= 0.01) return null;
  const frame = useCurrentFrame();
  const pulse = 0.6 + 0.4 * Math.abs(Math.sin(frame * 0.06));
  return (
    <g opacity={p} style={{ filter: `drop-shadow(0 0 ${16 * pulse}px ${ORANGE_HOT})` }}>
      <rect
        x={cx - rx}
        y={cy - ry}
        width={rx * 2}
        height={ry * 2}
        rx={26}
        fill="none"
        stroke={ORANGE_HOT}
        strokeWidth={5}
        strokeDasharray="10 14"
        strokeDashoffset={-frame * 1.2}
      />
    </g>
  );
};

export default Short27BlackBox;
