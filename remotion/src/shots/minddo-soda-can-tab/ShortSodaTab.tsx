// minddo-soda-can-tab — "Why Don't Soda Can Tabs Come Off Anymore?"
// One persistent 1080x1920 canvas, eleven storyboard scenes, dark character-led 2D.
// All artwork is original SVG drawn here; all copy stays in editable React text layers.
// Timing is measured from the 36.504 s narration (see beats.gen.ts / vo.gen.ts).
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Captions, Kicker, ProgressBar, prog } from '../../lib/shorts';
import { EASE, Eyes, LayeredStage, RingPulse } from '../../lib/everyday';
import { FONT_BODY, FONT_DISPLAY } from '../../fonts';
import { COLORS, SCENES } from './beats.gen';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG — parsed verbatim by scripts/gen-registry.mjs
// =============================================================================
// durationInSeconds is a literal because scripts/gen-registry.mjs parses numeric literals,
// not constants. It equals MEASURED_DURATION from beats.gen.ts (ffprobe: 36.504 s).
export const compositionConfig = {
  id: 'why-don-t-soda-can-tabs-come-off-anymore',
  durationInSeconds: 36.504,
  fps: 30,
  width: 1080,
  height: 1920,
};

const C = COLORS;

// Small seeded tables are pre-generated at module level so every frame is deterministic.
const seeded = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
const BUBBLES = Array.from({ length: 16 }).map((_, i) => ({
  x: 360 + seeded(i) * 360,
  y: 980 + seeded(i + 31) * 400,
  r: 3 + seeded(i + 61) * 6,
  s: 0.45 + seeded(i + 91) * 1.2,
  o: 0.22 + seeded(i + 121) * 0.5,
}));
const SAND_TABS = Array.from({ length: 11 }).map((_, i) => ({
  x: 70 + seeded(i + 200) * 940,
  y: 760 + seeded(i + 240) * 900,
  r: 0.42 + seeded(i + 280) * 0.4,
  rot: -30 + seeded(i + 320) * 60,
}));
const GRAINS = Array.from({ length: 40 }).map((_, i) => ({
  x: seeded(i + 400) * 1120,
  y: 700 + seeded(i + 440) * 1150,
  r: 1.2 + seeded(i + 480) * 2.6,
}));

// =============================================================================
// SHARED PRIMITIVES — camera, can, tab, labels
// =============================================================================
const Cam: React.FC<{
  children: React.ReactNode;
  lf: number;
  dur: number;
  from: number;
  to: number;
  dx?: number;
  dy?: number;
}> = ({ children, lf, dur, from, to, dx = 0, dy = 0 }) => {
  const p = EASE(prog(lf, 0, dur));
  const s = from + (to - from) * p;
  return (
    <g transform={`translate(${540 + dx * p} ${960 + dy * p}) scale(${s}) translate(-540 -960)`}>
      {children}
    </g>
  );
};

const SceneSvg: React.FC<{ opacity: number; children: React.ReactNode }> = ({ opacity, children }) => (
  <svg
    width="1080"
    height="1920"
    viewBox="0 0 1080 1920"
    style={{ position: 'absolute', left: 0, top: 0, opacity }}
  >
    {children}
  </svg>
);

// Dot-eyed can. The eyes are the same rig in every era; only the label colour changes.
const Can: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  vintage?: boolean;
  alpha?: number;
  eyes?: boolean;
  look?: number;
  worried?: boolean;
}> = ({ x, y, scale = 1, rotate = 0, vintage = false, alpha = 1, eyes = true, look = 0, worried = false }) => {
  const body = vintage ? '#3a2b32' : '#23333b';
  const rim = vintage ? C.pink : C.teal;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`} opacity={alpha}>
      <rect x={-150} y={-240} width={300} height={500} rx={28} fill={body} stroke={rim} strokeWidth={6} />
      <ellipse cx={0} cy={-240} rx={150} ry={42} fill="#1d2a32" stroke={rim} strokeWidth={6} />
      <ellipse cx={0} cy={260} rx={150} ry={42} fill="#152028" stroke={rim} strokeWidth={5} />
      <rect x={-150} y={-70} width={300} height={180} fill={vintage ? '#f0e6d2' : '#dcebe8'} opacity={0.94} />
      <text
        x={0}
        y={6}
        textAnchor="middle"
        fontFamily={FONT_DISPLAY}
        fontWeight="700"
        fontSize={44}
        letterSpacing={2}
        fill={vintage ? '#5b3b46' : '#1b3c40'}
      >
        {vintage ? 'SODA' : 'SPARK'}
      </text>
      <text
        x={0}
        y={54}
        textAnchor="middle"
        fontFamily={FONT_BODY}
        fontWeight="600"
        fontSize={20}
        letterSpacing={4}
        fill={vintage ? '#8a6a72' : '#3d7773'}
      >
        {vintage ? 'COLD & FIZZY' : 'COLD & FIZZY'}
      </text>
      <path d="M-118 -198 Q-140 40 -118 220" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={10} strokeLinecap="round" />
      {eyes ? (
        <Eyes x={0} y={150} gap={80} size={worried ? 11 : 10} color={C.bg} look={look} />
      ) : null}
    </g>
  );
};

// Ring tab with a consistent silhouette: rivet at the left, finger hole at the right.
const RingTab: React.FC<{
  x: number;
  y: number;
  rotate?: number;
  scale?: number;
  squashY?: number;
  color?: string;
  alpha?: number;
  look?: number;
  surprised?: boolean;
  eyes?: boolean;
}> = ({ x, y, rotate = 0, scale = 1, squashY = 1, color = C.pink, alpha = 1, look = 0, surprised = false, eyes = true }) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale} ${scale * squashY})`} opacity={alpha}>
    <rect x={-100} y={-44} width={200} height={88} rx={44} fill={color} stroke={C.bg} strokeWidth={5} />
    <ellipse cx={64} cy={0} rx={40} ry={22} fill={C.bg} stroke="rgba(255,255,255,0.35)" strokeWidth={3} />
    <circle cx={-78} cy={0} r={15} fill="#f5d76e" stroke={C.bg} strokeWidth={4} />
    {eyes ? (
      <Eyes x={-18} y={0} gap={60} size={surprised ? 12 : 9} color={C.bg} look={look} />
    ) : null}
  </g>
);

const BeachBase: React.FC<{ clean: boolean }> = ({ clean }) => (
  <g>
    <defs>
      <linearGradient id={`sand-${clean ? 'clean' : 'litter'}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1b2329" />
        <stop offset="100%" stopColor="#0d1117" />
      </linearGradient>
    </defs>
    <rect x={-180} y={600} width={1440} height={1320} fill={`url(#sand-${clean ? 'clean' : 'litter'})`} />
    <path d="M-180 700 Q270 664 540 702 T1260 692 L1260 1920 L-180 1920 Z" fill="#131b21" opacity={0.7} />
    <path d="M-180 700 Q270 664 540 702 T1260 692" fill="none" stroke="#2b3943" strokeWidth={4} />
    <ellipse cx={540} cy={520} rx={620} ry={140} fill="#0f171d" opacity={0.65} />
  </g>
);

const XrayCan: React.FC<{ x?: number; y?: number; w?: number; h?: number; lf: number }> = ({
  x = 540,
  y = 1080,
  w = 420,
  h = 700,
  lf,
}) => {
  const left = x - w / 2;
  const top = y - h / 2;
  return (
    <g>
      <rect
        x={left}
        y={top}
        width={w}
        height={h}
        rx={48}
        fill="rgba(20,44,52,0.42)"
        stroke={C.teal}
        strokeWidth={6}
        opacity={0.82}
      />
      <path
        d={`M${left + 4} ${top + h * 0.44} Q${x} ${top + h * 0.41} ${left + w - 4} ${top + h * 0.44} L${left + w - 4} ${top + h - 20} Q${x} ${top + h + 16} ${left + 4} ${top + h - 20} Z`}
        fill={C.indigo}
        opacity={0.2}
      />
      <ellipse cx={x} cy={top} rx={w / 2} ry={52} fill="rgba(20,44,52,0.55)" stroke={C.teal} strokeWidth={5} />
      {BUBBLES.map((b, i) => {
        const yy = b.y - ((lf * b.s * 1.15 + i * 37) % 420);
        return (
          <circle
            key={i}
            cx={x - w / 2 + 30 + ((b.x - 360) % (w - 60))}
            cy={Math.max(top + 90, yy)}
            r={b.r}
            fill="none"
            stroke="rgba(220,250,245,0.62)"
            strokeWidth={2}
            opacity={b.o}
          />
        );
      })}
    </g>
  );
};

const SmallCheck: React.FC<{ x: number; y: number; p: number; color?: string; size?: number }> = ({
  x,
  y,
  p,
  color = C.green,
  size = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${size})`} opacity={Math.min(1, p * 2)}>
    <path
      d="M-42 0 L-10 30 L46 -34"
      fill="none"
      stroke={color}
      strokeWidth={12}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={140}
      strokeDashoffset={140 * (1 - EASE(prog(p, 0, 1)))}
    />
  </g>
);

const BadgeText: React.FC<{ text: string; color: string; top: number; opacity: number }> = ({ text, color, top, opacity }) => (
  <div
    style={{
      position: 'absolute',
      top,
      left: 0,
      right: 0,
      textAlign: 'center',
      opacity,
      fontFamily: FONT_DISPLAY,
      fontWeight: 700,
      fontSize: 34,
      letterSpacing: 4,
      color,
      textShadow: '0 3px 20px rgba(0,0,0,0.7)',
    }}
  >
    {text}
  </div>
);

// =============================================================================
// SCENE 1 — hook: the tab strains upward, frame 0 is fully composed
// =============================================================================
const Scene1: React.FC<{ frame: number }> = ({ frame }) => {
  const lf = frame - SCENES[0].inFrame;
  const dur = SCENES[0].outFrame - SCENES[0].inFrame;
  // anticipation: squash up, then release before the rip in scene 2
  const strain = prog(lf, 24, 60) * (1 - prog(lf, 60, 100));
  const squashY = 1 + 0.075 * strain;
  const rivetX = 540 - 78 * 1.12;
  // Hold the composed hook until the handoff frame; scene 2 crossfades in over
  // its last 6 frames so there is never a black gap at the scene boundary.
  return (
    <SceneSvg opacity={lf <= dur ? 1 : 0}>
      <Cam lf={lf} dur={dur} from={1} to={1.05}>
        <Can x={540} y={1150} scale={1.3} rotate={-5} vintage look={2 * strain} />
        <RingTab x={540} y={792} rotate={-8} scale={1.12} squashY={squashY} color={C.pink} look={-4 * strain} />
        <circle cx={rivetX} cy={792} r={30} fill={C.yellow} opacity={0.18 + 0.35 * strain} />
      </Cam>
      <RingPulse cx={rivetX} cy={792} at={SCENES[0].inFrame + 16} dur={44} r0={22} r1={76} color={C.yellow} />
    </SceneSvg>
  );
};

// =============================================================================
// SCENE 2 — the tab tears free, arcs into the bin, empty rivet is circled
// =============================================================================
const Scene2: React.FC<{ frame: number }> = ({ frame }) => {
  const s = SCENES[1];
  const lf = frame - s.inFrame;
  const dur = s.outFrame - s.inFrame;
  const q = EASE(prog(lf, 6, 58));
  const pos = (u: number) => ({ x: 540 + 340 * u, y: 792 + 690 * u * u + 34 * u });
  const p = pos(q);
  const snapped = prog(lf, 3, 12);
  return (
    // Starts 6 frames early so it overlaps scene 1's final frames (no dropout).
    <SceneSvg opacity={prog(lf, -6, 0) * (lf < dur ? 1 : 0)}>
      <Cam lf={lf} dur={dur} from={1} to={1.03} dy={-10}>
        <Can x={540} y={1150} scale={1.2} rotate={-5} vintage look={-6} worried />
        <circle cx={540 - 78 * 1.12} cy={792} r={18} fill="none" stroke={C.bg} strokeWidth={5} opacity={0.9} />
        {Array.from({ length: 6 }).map((_, i) => {
          const u = Math.max(0, q - i * 0.055);
          const t = pos(u);
          return <circle key={i} cx={t.x} cy={t.y} r={13 - i * 1.6} fill={C.pink} opacity={0.3 * (1 - i / 6) * (1 - q * 0.35)} />;
        })}
        <RingTab
          x={p.x}
          y={p.y}
          rotate={-8 + 190 * q}
          scale={1.12 - 0.42 * q}
          squashY={1 - 0.18 * snapped * (1 - prog(lf, 12, 20))}
          color={C.pink}
          look={q < 0.55 ? -8 : 0}
          surprised={q > 0.7}
        />
        {/* trash bin */}
        <g transform="translate(892 1510)">
          <path d="M-84 -70 L84 -70 L62 90 L-62 90 Z" fill="#1b252c" stroke={C.pink} strokeWidth={6} />
          <rect x={-100} y={-88} width={200} height={26} rx={10} fill="#26343c" stroke={C.pink} strokeWidth={5} />
          <path d="M-40 -30 L40 -30" stroke="rgba(255,255,255,0.22)" strokeWidth={6} strokeLinecap="round" />
        </g>
      </Cam>
      <RingPulse cx={540 - 78 * 1.12} cy={792} at={s.inFrame + 38} dur={28} r0={18} r1={96} color={C.pink} />
    </SceneSvg>
  );
};

// =============================================================================
// SCENE 3 — beach litter: foot halts, animal tilts its head
// =============================================================================
const Scene3: React.FC<{ frame: number }> = ({ frame }) => {
  const s = SCENES[2];
  const lf = frame - s.inFrame;
  const dur = s.outFrame - s.inFrame;
  const pan = -0.55 * lf;
  const footX = -140 + 440 * EASE(prog(lf, 40, 92));
  const tilt = -14 * EASE(prog(lf, 96, 128));
  return (
    <SceneSvg opacity={prog(lf, -6, 0) * (lf < dur ? 1 : 0)}>
      <Cam lf={lf} dur={dur} from={1} to={1.04} dx={pan}>
        <BeachBase clean={false} />
        {SAND_TABS.map((t, i) => (
          <g key={i} transform={`translate(${t.x} ${t.y}) rotate(${t.rot}) scale(${t.r})`} opacity={0.78}>
            <rect x={-70} y={-30} width={140} height={60} rx={28} fill="none" stroke={C.pink} strokeWidth={12} />
            <ellipse cx={42} cy={0} rx={26} ry={13} fill={C.bg} />
          </g>
        ))}
        {/* footprints leading nowhere good */}
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx={150 + i * 105} cy={1500 + (i % 2) * 54} rx={38} ry={20} fill="#0b1014" opacity={0.8} transform={`rotate(-18 ${150 + i * 105} ${1500 + (i % 2) * 54})`} />
        ))}
        {/* bare foot stopping short of a sharp tab */}
        <g transform={`translate(${footX} 1330) rotate(12)`} opacity={prog(lf, 18, 40)}>
          <path d="M-120 40 Q-90 -10 -20 -16 Q90 -26 150 10 Q180 30 120 64 L-70 76 Z" fill="#d8c4b4" stroke="#8d7a70" strokeWidth={5} />
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={118 + i * 9} cy={14 + i * 10} r={8} fill="#c7b09f" />)}
        </g>
        {/* bird-like animal silhouette */}
        <g transform={`translate(880 1240) rotate(${tilt})`} opacity={prog(lf, 70, 92)}>
          <path d="M-80 30 Q-30 -16 28 -6 Q70 -2 96 -40 Q92 8 54 32 Q10 62 -80 30 Z" fill="#0b1014" stroke="#3d4c55" strokeWidth={4} />
          <circle cx={52} cy={-16} r={6} fill={C.yellow} />
          <path d="M92 -34 L126 -28 L92 -20 Z" fill="#3d4c55" />
        </g>
        <g transform={`translate(${pan * 0.45} 0)`}>
          {GRAINS.map((g, i) => <circle key={i} cx={g.x} cy={g.y} r={g.r} fill="#6d7a83" opacity={0.25} />)}
        </g>
        <text
          x={footX + 96}
          y={1236}
          textAnchor="middle"
          fontFamily={FONT_DISPLAY}
          fontWeight="700"
          fontSize={64}
          fill={C.yellow}
          opacity={prog(lf, 88, 98)}
        >
          !
        </text>
      </Cam>
    </SceneSvg>
  );
};

// =============================================================================
// SCENE 4 — x-ray: a broken piece drops into the drink
// =============================================================================
const Scene4: React.FC<{ frame: number }> = ({ frame }) => {
  const s = SCENES[3];
  const lf = frame - s.inFrame;
  const dur = s.outFrame - s.inFrame;
  const q = EASE(prog(lf, 16, 104));
  const py = 830 + 430 * q;
  const med = prog(lf, 8, 16) * (1 - prog(lf, 42, 58));
  return (
    <SceneSvg opacity={prog(lf, -6, 0) * (lf < dur ? 1 : 0)}>
      <Cam lf={lf} dur={dur} from={1} to={1.06}>
        <XrayCan x={540} y={1100} lf={lf} />
        <path d="M540 830 Q590 1060 540 1260" fill="none" stroke={C.pink} strokeWidth={5} strokeDasharray="9 15" opacity={0.65} />
        <g transform={`translate(540 ${py}) rotate(${18 + 80 * q})`}>
          <rect x={-58} y={-26} width={116} height={52} rx={24} fill={C.pink} stroke={C.bg} strokeWidth={4} />
          <ellipse cx={30} cy={0} rx={22} ry={11} fill={C.bg} />
        </g>
        <RingTab x={540} y={748} scale={0.9} color={C.pink} look={5} surprised />
        <g transform={`translate(800 928)`} opacity={med}>
          <circle cx={0} cy={0} r={62} fill="#12303a" stroke={C.pink} strokeWidth={7} />
          <path d="M0 -30 L0 30 M-30 0 L30 0" stroke={C.pink} strokeWidth={12} strokeLinecap="round" />
        </g>
      </Cam>
    </SceneSvg>
  );
};

// =============================================================================
// SCENE 5 — 1975 era wipe: the tab locks on
// =============================================================================
const Scene5: React.FC<{ frame: number }> = ({ frame }) => {
  const s = SCENES[4];
  const lf = frame - s.inFrame;
  const dur = s.outFrame - s.inFrame;
  const wipe = EASE(prog(lf, 0, 38));
  const blueprint = prog(lf, 18, 36) * (1 - prog(lf, 64, 82));
  const lock = EASE(prog(lf, 38, 70));
  return (
    <SceneSvg opacity={prog(lf, -6, 0) * (lf < dur ? 1 : 0)}>
      <Cam lf={lf} dur={dur} from={1.06} to={1}>
        <g transform={`translate(${-820 * wipe} 0)`}>
          <Can x={540} y={1120} scale={1.18} rotate={-5} vintage eyes={false} />
          <RingTab x={540} y={760} rotate={-8} scale={1} color={C.pink} eyes={false} />
        </g>
        <g transform={`translate(${820 * (1 - wipe)} 0)`}>
          <Can x={540} y={1120} scale={1.18} rotate={0} eyes look={3} />
          <RingTab x={540} y={760} scale={1 + 0.16 * (1 - lock)} color={C.teal} />
        </g>
        <g opacity={blueprint}>
          <rect x={410} y={660} width={260} height={190} rx={40} fill="none" stroke={C.indigo} strokeWidth={3} strokeDasharray="12 10" />
          <circle cx={450} cy={760} r={22} fill="none" stroke={C.indigo} strokeWidth={3} />
          <path d="M540 610 L540 640 M380 760 L410 760 M670 760 L700 760" stroke={C.indigo} strokeWidth={3} />
        </g>
        <SmallCheck x={790} y={640} p={prog(lf, 66, 84)} size={1.25} />
      </Cam>
      <RingPulse cx={450} cy={760} at={s.inFrame + 40} dur={30} r0={16} r1={68} color={C.green} />
    </SceneSvg>
  );
};

// =============================================================================
// SCENE 6 — the rivet reads as a hinge pivot
// =============================================================================
const Scene6: React.FC<{ frame: number }> = ({ frame }) => {
  const s = SCENES[5];
  const lf = frame - s.inFrame;
  const dur = s.outFrame - s.inFrame;
  const rotate = -12 + 34 * EASE(prog(lf, 26, 100)) - 12 * EASE(prog(lf, 100, 132));
  const ghost = EASE(prog(lf, 54, 112));
  const arc = prog(lf, 12, 30);
  const a0 = (-28 * Math.PI) / 180;
  const a1 = (30 * Math.PI) / 180;
  const ax = (a: number) => 540 + 210 * Math.cos(a);
  const ay = (a: number) => 1000 + 210 * Math.sin(a);
  return (
    <SceneSvg opacity={prog(lf, -6, 0) * (lf < dur ? 1 : 0)}>
      <Cam lf={lf} dur={dur} from={1} to={1.1} dx={-18}>
        <circle cx={540} cy={1000} r={132} fill="#1b2a32" stroke={C.teal} strokeWidth={7} />
        <circle cx={540} cy={1000} r={84} fill="#0f1a20" stroke={C.yellow} strokeWidth={5} />
        <circle cx={540} cy={1000} r={28} fill={C.yellow} opacity={0.8} />
        <path
          d={`M ${ax(a0)} ${ay(a0)} A 210 210 0 0 1 ${ax(a1)} ${ay(a1)}`}
          fill="none"
          stroke={C.yellow}
          strokeWidth={9}
          strokeLinecap="round"
          opacity={0.9 * arc}
        />
        <g transform={`translate(${ax(a1)} ${ay(a1)}) rotate(48)`} opacity={arc}>
          <path d="M0 -22 L34 0 L0 22 Z" fill={C.yellow} />
        </g>
        {/* ghost of the old detachable tab, held back by a tether */}
        <g transform={`translate(700 ${880 - 42 * ghost}) rotate(${-10 - 12 * ghost}) scale(0.82)`} opacity={0.38 * (1 - 0.4 * ghost)}>
          <rect x={-100} y={-44} width={200} height={88} rx={44} fill={C.pink} />
          <ellipse cx={64} cy={0} rx={40} ry={22} fill={C.bg} />
        </g>
        <path d={`M540 1000 L${700 - 78 * 0.82} ${880 - 42 * ghost}`} stroke={C.pink} strokeWidth={4} strokeDasharray="10 10" opacity={0.55} />
        <RingTab x={640} y={1000} rotate={rotate} scale={1.3} color={C.teal} look={2} />
      </Cam>
      <RingPulse cx={540} cy={1000} at={s.inFrame + 52} dur={30} r0={36} r1={132} color={C.yellow} />
    </SceneSvg>
  );
};

// =============================================================================
// SCENE 7 — the glowing score line lifts
// =============================================================================
const Scene7: React.FC<{ frame: number }> = ({ frame }) => {
  const s = SCENES[6];
  const lf = frame - s.inFrame;
  const dur = s.outFrame - s.inFrame;
  const glow = prog(lf, 2, 15);
  const lift = EASE(prog(lf, 14, 40));
  return (
    <SceneSvg opacity={prog(lf, -6, 0) * (lf < dur ? 1 : 0)}>
      <Cam lf={lf} dur={dur} from={1} to={1.12}>
        <ellipse cx={540} cy={980} rx={330} ry={104} fill="#1b2a32" stroke={C.teal} strokeWidth={7} />
        <g transform={`translate(0 ${-42 * lift})`}>
          <path d="M390 944 Q540 1030 690 944 Q672 826 540 812 Q408 826 390 944 Z" fill="#263641" stroke={C.indigo} strokeWidth={4} />
          <path d="M390 944 Q540 1030 690 944" fill="none" stroke={C.indigo} strokeWidth={6 + 12 * glow} opacity={0.35 + 0.65 * glow} />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M${450 + i * 90} ${860 - 12 * i} L${450 + i * 90} ${790 - 12 * i}`}
              stroke={C.indigo}
              strokeWidth={5}
              strokeLinecap="round"
              opacity={0.7 * prog(lf, 8 + i * 4, 14 + i * 4) * (1 - prog(lf, 12 + i * 5, 34 + i * 5))}
            />
          ))}
        </g>
        <RingTab x={540} y={1124} scale={1.2} color={C.teal} look={-3} />
      </Cam>
    </SceneSvg>
  );
};

// =============================================================================
// SCENE 8 — the panel folds under, the tab stays pinned
// =============================================================================
const Scene8: React.FC<{ frame: number }> = ({ frame }) => {
  const s = SCENES[7];
  const lf = frame - s.inFrame;
  const dur = s.outFrame - s.inFrame;
  const lift = EASE(prog(lf, 0, 18));
  const fold = EASE(prog(lf, 18, 46));
  const nod = -5 * EASE(prog(lf, 30, 48)) + 4 * EASE(prog(lf, 48, 64));
  const lock = EASE(prog(lf, 34, 56));
  return (
    <SceneSvg opacity={prog(lf, -6, 0) * (lf < dur ? 1 : 0)}>
      <Cam lf={lf} dur={dur} from={1.12} to={1}>
        <ellipse cx={540} cy={1000} rx={330} ry={104} fill="#1b2a32" stroke={C.teal} strokeWidth={7} />
        <g transform={`translate(0 ${-36 * lift + 30 * fold}) scale(1 ${1 - 0.72 * fold})`}>
          <path d="M390 944 Q540 1030 690 944 Q672 826 540 812 Q408 826 390 944 Z" fill="#263641" stroke={C.indigo} strokeWidth={4} opacity={1 - 0.35 * fold} />
        </g>
        <RingTab x={640} y={1000} rotate={nod} scale={1.28} color={C.teal} look={2} />
        <circle cx={640} cy={1000} r={150 - 78 * lock} fill="none" stroke={C.teal} strokeWidth={9} opacity={0.85 * (1 - 0.25 * lock)} />
        <SmallCheck x={820} y={820} p={prog(lf, 50, 66)} size={1.2} />
      </Cam>
    </SceneSvg>
  );
};

// =============================================================================
// SCENE 9 — match cut back to a clean beach
// =============================================================================
const Scene9: React.FC<{ frame: number }> = ({ frame }) => {
  const s = SCENES[8];
  const lf = frame - s.inFrame;
  const dur = s.outFrame - s.inFrame;
  return (
    <SceneSvg opacity={prog(lf, -6, 0) * (lf < dur ? 1 : 0)}>
      <Cam lf={lf} dur={dur} from={1} to={1.06}>
        <BeachBase clean />
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx={210 + i * 96} cy={1460 + (i % 2) * 50} rx={36} ry={19} fill="#0b1014" opacity={0.72} transform={`rotate(-18 ${210 + i * 96} ${1460 + (i % 2) * 50})`} />
        ))}
        <g transform="translate(880 1500)">
          <path d="M-72 -60 L72 -60 L54 80 L-54 80 Z" fill="#18252b" stroke={C.teal} strokeWidth={6} />
          <rect x={-86} y={-78} width={172} height={22} rx={9} fill="#23343a" stroke={C.teal} strokeWidth={5} />
        </g>
        <g transform={`translate(${540} ${1120}) scale(3.1)`}>
          <SmallCheck x={0} y={0} p={prog(lf, 14, 48)} color={C.teal} />
        </g>
        <g transform={`translate(${-0.4 * lf} 0)`}>
          {GRAINS.filter((_, i) => i % 3 === 0).map((g, i) => <circle key={i} cx={g.x} cy={g.y} r={g.r} fill="#6d7a83" opacity={0.2} />)}
        </g>
      </Cam>
    </SceneSvg>
  );
};

// =============================================================================
// SCENE 10 — balance scale: one problem traded for another
// =============================================================================
const Scene10: React.FC<{ frame: number }> = ({ frame }) => {
  const s = SCENES[9];
  const lf = frame - s.inFrame;
  const dur = s.outFrame - s.inFrame;
  const angle = 14 * EASE(prog(lf, 14, 56));
  const rad = (angle * Math.PI) / 180;
  const leftY = 1000 - 84 * Math.sin(rad);
  const rightY = 1000 + 84 * Math.sin(rad);
  return (
    <SceneSvg opacity={prog(lf, -6, 0) * (lf < dur ? 1 : 0)}>
      <Cam lf={lf} dur={dur} from={1} to={1.02}>
        <path d="M540 980 L540 1400 M400 1410 L680 1410" stroke="#43525c" strokeWidth={14} strokeLinecap="round" />
        <g transform={`rotate(${angle} 540 1000)`}>
          <path d="M288 1000 L792 1000" stroke="#8fa3ad" strokeWidth={12} strokeLinecap="round" />
          <circle cx={540} cy={1000} r={20} fill={C.yellow} stroke={C.bg} strokeWidth={5} />
        </g>
        <path d={`M288 1000 L288 ${leftY} M792 1000 L792 ${rightY}`} stroke="#6f818b" strokeWidth={5} />
        <path d={`M214 ${leftY} Q288 ${leftY + 84} 362 ${leftY}`} fill="none" stroke={C.teal} strokeWidth={7} />
        <path d={`M718 ${rightY} Q792 ${rightY + 84} 866 ${rightY}`} fill="none" stroke={C.yellow} strokeWidth={7} />
        <SmallCheck x={288} y={leftY - 40} p={prog(lf, 20, 42)} color={C.teal} size={0.85} />
        <text
          x={792}
          y={rightY - 18}
          textAnchor="middle"
          fontFamily={FONT_DISPLAY}
          fontWeight="700"
          fontSize={76}
          fill={C.yellow}
        >
          ?
        </text>
      </Cam>
    </SceneSvg>
  );
};

// =============================================================================
// SCENE 11 — the outer panel can dip into the drink; hold the final frame
// =============================================================================
const Scene11: React.FC<{ frame: number }> = ({ frame }) => {
  const s = SCENES[10];
  const lf = frame - s.inFrame;
  const dur = s.outFrame - s.inFrame;
  const dip = EASE(prog(lf, 18, 80));
  return (
    <SceneSvg opacity={prog(lf, -6, 0) * (lf < dur ? 1 : 0)}>
      <Cam lf={lf} dur={dur} from={1} to={1.16}>
        <XrayCan x={540} y={1180} w={520} h={560} lf={lf + 40} />
        <ellipse cx={540} cy={940} rx={230} ry={66} fill="#16252c" stroke={C.teal} strokeWidth={7} />
        <path d="M320 940 Q540 1010 760 940" fill="none" stroke={C.indigo} strokeWidth={5} opacity={0.8} />
        <g transform={`translate(0 ${-104 + 176 * dip}) rotate(${-10 * dip})`}>
          <RingTab x={540} y={940} scale={1.45} color={C.teal} look={-5} surprised />
        </g>
        <RingPulse cx={540} cy={1120} at={s.inFrame + 56} dur={30} r0={28} r1={150} color={C.teal} />
        <RingPulse cx={540} cy={1120} at={s.inFrame + 76} dur={28} r0={24} r1={130} color={C.teal} />
      </Cam>
    </SceneSvg>
  );
};

// =============================================================================
// MAIN COMPOSITION
// =============================================================================
const ShortSodaTab: React.FC = () => {
  const frame = useCurrentFrame();
  const tealMood = Math.max(prog(frame, SCENES[4].inFrame, SCENES[4].inFrame + 16) * (1 - prog(frame, SCENES[9].inFrame, SCENES[9].inFrame + 10)), 0);
  const yellowMood = prog(frame, SCENES[9].inFrame, SCENES[9].inFrame + 12);

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <LayeredStage base={C.bg} glow={C.glow} accent={C.indigo} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 50% at 50% 60%, ${C.teal}18 0%, transparent 72%)`, opacity: tealMood }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 50% at 50% 60%, ${C.yellow}14 0%, transparent 72%)`, opacity: yellowMood }} />

      <Scene1 frame={frame} />
      <Scene2 frame={frame} />
      <Scene3 frame={frame} />
      <Scene4 frame={frame} />
      <Scene5 frame={frame} />
      <Scene6 frame={frame} />
      <Scene7 frame={frame} />
      <Scene8 frame={frame} />
      <Scene9 frame={frame} />
      <Scene10 frame={frame} />
      <Scene11 frame={frame} />

      {/* Frame 0 is the thumbnail: the 1960s kicker is fully composed from the first frame.
          Later labels use the Kicker layer only — no duplicate copy on the same beat. */}
      <BadgeText text="1960s" color={C.yellow} top={186} opacity={1 - prog(frame, SCENES[0].outFrame - 10, SCENES[0].outFrame)} />

      {SCENES.slice(1).map((s) => (
        <Kicker
          key={s.id}
          text={s.label}
          color={s.color}
          y={182}
          at={s.inFrame + 5}
          until={s.outFrame - 3}
        />
      ))}
      <Kicker text="1975" color={C.green} y={272} at={SCENES[4].inFrame + 2} until={SCENES[4].inFrame + 30} />
      <Kicker text="FOLDS UNDER" color={C.indigo} y={272} at={SCENES[7].inFrame + 2} until={SCENES[7].inFrame + 32} />

      <ProgressBar color={C.yellow} />
      {/* SAFE.bottom = 500 in lib/shorts -> keep captions above y1420 (kit rule). */}
      <Captions lines={VO} y={1380} size={42} accent={C.yellow} plate maxWords={4} />
    </AbsoluteFill>
  );
};

export default ShortSodaTab;
