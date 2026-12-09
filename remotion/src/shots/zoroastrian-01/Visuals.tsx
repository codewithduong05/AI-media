import React from 'react';
import { Img, staticFile } from 'remotion';
import { P } from '../../lib/hybrid/palette';
import { FONT_DISPLAY, FONT_BODY } from '../../fonts';

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (p: number, a: number, b: number) => clamp((p - a) / Math.max(0.001, b - a));
const chip: React.CSSProperties = {
  fontFamily: FONT_BODY, fontSize: 19, color: P.ink, background: P.chalk,
  border: `2px solid ${P.ink}`, borderRadius: 8, padding: '5px 12px',
};
const headingStyle: React.CSSProperties = {
  fontFamily: FONT_DISPLAY, fontSize: 46, fontWeight: 800, color: P.ink,
  background: P.chalk, border: `4px solid ${P.ink}`, borderRadius: 12, padding: '9px 18px',
};
const labelStyle: React.CSSProperties = {
  fontFamily: FONT_BODY, fontSize: 23, color: P.chalk, background: P.ink,
  borderRadius: 8, padding: '6px 14px',
};

export const CosmicOpening: React.FC<{ progress: number; frame: number }> = ({ progress, frame }) => {
  const p = clamp(progress);
  const d = Math.sin(frame * 0.018) * 7;
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: P.paper }}>
      <svg viewBox="0 0 1410 790" style={{ width: '100%', height: '100%' }}>
        <defs>
          <linearGradient id="cos-light" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FFFDF4" /><stop offset="1" stopColor="#F7E3B6" />
          </linearGradient>
          <radialGradient id="cos-dark"><stop offset="0" stopColor="#2B2B3A" /><stop offset="1" stopColor="#08080F" /></radialGradient>
        </defs>
        <rect width="705" height="790" fill="url(#cos-light)" />
        <rect x="705" width="705" height="790" fill="url(#cos-dark)" />
        <path d="M705 0 L705 790" stroke={P.ink} strokeWidth={5} strokeDasharray="14 12" opacity={0.65} />
        <g fill={P.mustard} opacity={0.78}>
          <circle cx={270 + d} cy={260} r={78 + p * 26} />
          <circle cx={500 - d * 0.5} cy={470} r={46 + p * 14} />
          <circle cx={190} cy={630} r={30 + p * 8} />
        </g>
        <g fill={P.plum} opacity={0.62}>
          <circle cx={1120 - d} cy={250} r={88 + p * 22} />
          <circle cx={920 + d * 0.6} cy={500} r={56 + p * 16} />
          <circle cx={1280} cy={650} r={36 + p * 10} />
        </g>
        <text x="40" y="112" fontFamily={FONT_BODY} fontSize="27" fontWeight="bold" fill={P.ink}>ENDLESS LIGHT · OHRMAZD</text>
        <text x="1370" y="112" textAnchor="end" fontFamily={FONT_BODY} fontSize="27" fontWeight="bold" fill={P.chalk}>DARKNESS · AHRIMAN</text>
        <text x="705" y="410" textAnchor="middle" fontFamily={FONT_DISPLAY} fontSize="34" fontWeight="bold" fill={P.mustard} opacity={ramp(p, 0.2, 0.6)}>THE VOID</text>
      </svg>
      <div style={{ ...chip, position: 'absolute', left: 20, top: 16 }}>modern reconstruction · cosmology</div>
      <div style={{ ...headingStyle, position: 'absolute', left: 30, bottom: 28 }}>Before the first sunrise</div>
      <div style={{ ...labelStyle, position: 'absolute', right: 26, bottom: 24 }}>endless light and endless darkness</div>
    </div>
  );
};

export const RealmScene: React.FC<{ focus: 'light' | 'dark'; progress: number; frame: number }> = ({ focus, progress, frame }) => {
  const p = clamp(progress);
  const d = Math.sin(frame * 0.02) * 8;
  const light = focus === 'light';
  const bg = light ? '#FFFCF2' : '#0E0E17';
  const fg = light ? P.ink : P.chalk;
  const accent = light ? P.mustard : P.plum;
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: bg, borderRadius: 18 }}>
      <svg viewBox="0 0 1410 790" style={{ width: '100%', height: '100%' }}>
        <circle cx="705" cy="380" r={230 + p * 90 + d} fill={accent} opacity={light ? 0.22 : 0.16} />
        <circle cx="705" cy="380" r={140 + p * 40 - d} fill={accent} opacity={light ? 0.3 : 0.22} />
        <circle cx="705" cy="380" r={54 + p * 12} fill={light ? '#FFF6D8' : '#24232B'} stroke={fg} strokeWidth={5} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return <path key={i} d={`M ${705 + Math.cos(a) * 180} ${380 + Math.sin(a) * 180} L ${705 + Math.cos(a) * (260 + p * 30)} ${380 + Math.sin(a) * (260 + p * 30)}`} stroke={accent} strokeWidth={7} strokeLinecap="round" />;
        })}
        <text x="705" y="250" textAnchor="middle" fontFamily={FONT_DISPLAY} fontSize={46} fontWeight={800} fill={fg}>
          {light ? 'OHRMAZD · ENDLESS LIGHT' : 'AHRIMAN · DARKNESS'}
        </text>
      </svg>
      <div style={{ ...chip, position: 'absolute', left: 20, top: 16 }}>modern reconstruction · cosmology</div>
      <div style={{ ...headingStyle, position: 'absolute', left: 30, bottom: 26 }}>{light ? 'The realm of light' : 'The realm of darkness'}</div>
      <div style={{ ...labelStyle, position: 'absolute', right: 26, bottom: 22 }}>conceptual, not an ancient photograph</div>
    </div>
  );
};

const CREATIONS = [
  { n: 'Sky', sub: 'āsmān' }, { n: 'Water', sub: 'āb' }, { n: 'Earth', sub: 'zamīg' },
  { n: 'Plants', sub: 'urwar' }, { n: 'Primordial bull', sub: 'gāw' }, { n: 'Gayōmard', sub: 'mardōm' }, { n: 'Fire', sub: 'ātaxš' },
];

const CreationArt: React.FC<{ i: number; p: number }> = ({ i, p }) => {
  const wave = Math.sin(p * Math.PI * 4) * 5;
  switch (i) {
    case 0: return (
      <svg viewBox="0 0 200 120">
        <rect width="200" height="120" fill="#DCECF6" />
        <g fill={P.chalk} opacity={0.9}>
          <ellipse cx={55 + p * 22} cy="60" rx="42" ry="15" />
          <ellipse cx={120 - p * 14} cy="46" rx="34" ry="12" />
          <ellipse cx={160 + p * 8} cy="76" rx="30" ry="11" />
        </g>
        <path d="M0 108 Q100 96 200 108" stroke={P.teal} strokeWidth="4" fill="none" />
      </svg>
    );
    case 1: return (
      <svg viewBox="0 0 200 120">
        <rect width="200" height="120" fill="#E7F3F7" />
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M0 ${46 + k * 24 + wave} Q50 ${32 + k * 24 - wave} 100 ${46 + k * 24 + wave} T200 ${46 + k * 24 + wave}`}
            stroke={P.teal} strokeWidth="5" fill="none" opacity={0.85 - k * 0.18} />
        ))}
      </svg>
    );
    case 2: return (
      <svg viewBox="0 0 200 120">
        <rect width="200" height="120" fill="#F3E4C8" />
        <path d={`M0 120 Q40 ${92 - p * 30} 100 ${70 - p * 34} Q160 ${92 - p * 30} 200 120 Z`} fill={P.green} stroke={P.ink} strokeWidth="3" />
        <path d="M100 70 L100 26" stroke={P.ink} strokeWidth="3" opacity={ramp(p, 0.4, 0.8)} />
      </svg>
    );
    case 3: return (
      <svg viewBox="0 0 200 120">
        <rect width="200" height="120" fill="#F1E7CC" />
        <g transform={`translate(0 ${22 * (1 - p)}) scale(1 ${0.3 + 0.7 * p})`}>
          <path d="M100 116 Q96 70 100 34" stroke={P.green} strokeWidth="7" fill="none" />
          <ellipse cx="74" cy="70" rx="25" ry="11" fill={P.green} transform="rotate(-28 74 70)" />
          <ellipse cx="128" cy="56" rx="25" ry="11" fill={P.green} transform="rotate(28 128 56)" />
        </g>
      </svg>
    );
    case 4: return (
      <svg viewBox="0 0 200 120">
        <rect width="200" height="120" fill="#F2E6CE" />
        <g transform={`translate(0 ${Math.sin(p * Math.PI * 3) * 3})`}>
          <path d="M52 96 Q44 52 74 48 L136 48 Q166 54 156 96 Z" fill="#D8B98F" stroke={P.ink} strokeWidth="3" />
          <path d="M150 86 q24 -12 18 -34" stroke={P.ink} strokeWidth="4" fill="none" />
          <circle cx="132" cy="72" r="4" fill={P.ink} />
        </g>
      </svg>
    );
    case 5: return (
      <svg viewBox="0 0 200 120">
        <rect width="200" height="120" fill="#FBF1DC" />
        <g opacity={ramp(p, 0.1, 0.7)} transform={`translate(0 ${(1 - ramp(p, 0.1, 0.7)) * 18})`}>
          <circle cx="100" cy="48" r="20" fill="#F2C6A0" stroke={P.ink} strokeWidth="3" />
          <path d="M78 108 Q100 70 122 108 Z" fill={P.teal} stroke={P.ink} strokeWidth="3" />
          <path d="M78 80 L60 104 M122 80 L140 104" stroke={P.ink} strokeWidth="5" strokeLinecap="round" />
        </g>
      </svg>
    );
    default: return (
      <svg viewBox="0 0 200 120">
        <rect width="200" height="120" fill="#FBEFD8" />
        <g transform={`translate(100 108) scale(1 ${0.75 + Math.sin(p * Math.PI * 6) * 0.14})`}>
          <path d="M0 -82 Q34 -42 22 -8 Q16 8 0 8 Q-16 8 -22 -8 Q-34 -42 0 -82 Z" fill={P.coral} stroke={P.ink} strokeWidth="3" />
          <path d="M0 -48 Q14 -24 8 -6 Q-8 -6 -8 -24 Z" fill={P.mustard} />
        </g>
      </svg>
    );
  }
};

export const SevenCreations: React.FC<{ progress: number; revealCount?: number }> = ({ progress, revealCount }) => {
  const p = clamp(progress);
  const revealed = revealCount ?? 7;
  return (
    <div style={{ position: 'absolute', inset: 0, background: P.chalk, borderRadius: 18 }}>
      <div style={{ position: 'absolute', left: 28, top: 18, fontFamily: FONT_DISPLAY, fontSize: 32, fontWeight: 800, color: P.ink }}>The seven creations</div>
      <div style={{ ...chip, position: 'absolute', right: 26, top: 20 }}>Bundahišn order · progressive reveal</div>
      <div style={{ position: 'absolute', inset: 66, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, alignContent: 'start' }}>
        {CREATIONS.map((c, i) => {
          const show = i < revealed - 1 ? 1 : i === revealed - 1 ? ramp(p, 0.05, 0.35) : ramp(p, 1 + i, 2 + i);
          const active = i === revealed - 1;
          return (
            <div key={c.n} style={{
              position: 'relative', height: 250, background: P.cream, borderRadius: 12, overflow: 'hidden',
              border: `5px solid ${active ? P.coral : P.ink}`, opacity: show,
              transform: `translateY(${(1 - show) * 24}px) scale(${0.96 + show * 0.04})`,
              boxShadow: active ? '0 8px 0 rgba(240,106,92,0.18)' : 'none',
            }}>
              <CreationArt i={i} p={clamp((p - i * 0.115) / 0.35)} />
              <div style={{ position: 'absolute', left: 8, top: 8, width: 32, height: 32, background: active ? P.coral : P.ink, color: P.chalk, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_DISPLAY, fontSize: 18, fontWeight: 700 }}>{i + 1}</div>
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, background: P.chalk, borderTop: `3px solid ${P.ink}`, padding: '6px 8px', textAlign: 'center' }}>
                <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 800, color: P.ink }}>{c.n}</div>
                <div style={{ fontFamily: FONT_BODY, fontSize: 15, color: P.ink, opacity: 0.65 }}>{c.sub}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const GumezishnDiagram: React.FC<{ progress: number }> = ({ progress }) => {
  const p = clamp(progress);
  const draw = (key: number) => ramp(p, 0.25 + key * 0.12, 0.52 + key * 0.12);
  const appear = (key: number) => ramp(p, 0.04 + key * 0.08, 0.22 + key * 0.08);
  const node = (x: number, y: number, w: number, title: string, sub: string, color: string, show: number) => (
    <g opacity={show} transform={`translate(0 ${(1 - show) * 14})`}>
      <rect x={x} y={y} width={w} height={126} rx={14} fill={P.chalk} stroke={color} strokeWidth={6} />
      <text x={x + w / 2} y={y + 50} textAnchor="middle" fontFamily={FONT_DISPLAY} fontSize={30} fontWeight={800} fill={P.ink}>{title}</text>
      <text x={x + w / 2} y={y + 90} textAnchor="middle" fontFamily={FONT_BODY} fontSize={24} fill={P.ink} opacity={0.75}>{sub}</text>
    </g>
  );
  const arrow = (x1: number, y1: number, x2: number, y2: number, k: number) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    return <path d={`M ${x1} ${y1} L ${x2} ${y2}`} stroke={P.teal} strokeWidth={7} fill="none" strokeLinecap="round"
      strokeDasharray={len} strokeDashoffset={len * (1 - draw(k))} />;
  };
  return (
    <div style={{ position: 'absolute', inset: 0, background: P.chalk, borderRadius: 18 }}>
      <div style={{ position: 'absolute', left: 28, top: 18, fontFamily: FONT_DISPLAY, fontSize: 32, fontWeight: 800, color: P.ink }}>Gumēzišn — the mixture</div>
      <div style={{ position: 'absolute', left: 30, top: 60, width: 220, height: 5, background: P.coral, transform: `scaleX(${ramp(p, 0, 0.25)})`, transformOrigin: 'left' }} />
      <svg viewBox="0 0 1410 790" style={{ position: 'absolute', left: 0, top: 60, width: '100%', height: 'calc(100% - 60px)' }}>
        {arrow(320, 320, 600, 480, 0)}
        {arrow(1090, 320, 810, 480, 1)}
        {node(80, 190, 480, 'Good creation', 'Ohrmazd · light · order', P.teal, appear(0))}
        {node(850, 190, 480, 'Destructive intrusion', 'Ahriman · darkness · disorder', P.plum, appear(1))}
        {node(430, 480, 550, 'Mixed material world', 'gētīg · the present stage', P.coral, ramp(p, 0.55, 0.8))}
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 22, display: 'flex', justifyContent: 'center', gap: 12 }}>
        <div style={{ ...chip, opacity: ramp(p, 0.5, 0.75) }}>gumēzišn = mixture of good and evil</div>
        <div style={{ ...chip, opacity: ramp(p, 0.62, 0.85) }}>good and evil tangled in one world</div>
      </div>
    </div>
  );
};

export const GayomardReconstruction: React.FC<{ progress: number; frame: number }> = ({ progress, frame }) => {
  const p = clamp(progress);
  const shimmer = Math.sin(frame * 0.05) * 8;
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: P.paper, borderRadius: 18 }}>
      <Img src={staticFile('projects/zoroastrian-creation-01/overlays/07-gayomard-reconstruction.svg')}
        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.05 - p * 0.05})` }} />
      <svg viewBox="0 0 1410 790" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.45 }}>
        <path d={`M0 520 Q250 ${500 + shimmer} 500 520 T1000 520 T1410 520`} stroke={P.chalk} strokeWidth={6} fill="none" />
        <path d={`M0 560 Q250 ${540 - shimmer} 500 560 T1000 560 T1410 560`} stroke={P.chalk} strokeWidth={4} fill="none" />
      </svg>
      <div style={{ ...chip, position: 'absolute', left: 20, top: 16 }}>Modern Mythological Reconstruction</div>
      <div style={{ ...headingStyle, position: 'absolute', left: 30, bottom: 28 }}>Gayōmard</div>
      <div style={{ ...labelStyle, position: 'absolute', right: 26, bottom: 24 }}>River Dāitī · the primordial bull</div>
    </div>
  );
};

export const FireTempleScene: React.FC<{ src: string; progress: number }> = ({ src, progress }) => {
  const p = clamp(progress);
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: P.cream, borderRadius: 18 }}>
      <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.06 - p * 0.06}) translateX(${16 - p * 30}px)` }} />
      <div style={{ ...chip, position: 'absolute', left: 20, top: 16 }}>historical photograph · Yazd fire temple</div>
      <div style={{ ...headingStyle, position: 'absolute', left: 30, bottom: 28 }}>A living tradition</div>
      <div style={{ ...labelStyle, position: 'absolute', right: 26, bottom: 22 }}>sacred fire still burns today</div>
    </div>
  );
};

export const HistoricalEvidence: React.FC<{ src: string; progress: number }> = ({ src, progress }) => {
  const p = clamp(progress);
  const scale = 1.08 - p * 0.08;
  const shift = 22 - p * 40;
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: P.cream, borderRadius: 18 }}>
      <div style={{ position: 'absolute', inset: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <Img src={staticFile(src)} style={{ height: '100%', width: 'auto', maxWidth: '100%', objectFit: 'contain', transform: `scale(${scale}) translateX(${shift}px)` }} />
      </div>
      <svg viewBox="0 0 1410 790" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <rect x="430" y="130" width="540" height="520" rx="16" fill="none" stroke={P.coral} strokeWidth={7}
          opacity={ramp(p, 0.2, 0.5)} strokeDasharray="18 10" />
        <path d="M1010 660 L1210 500" stroke={P.coral} strokeWidth={7} strokeLinecap="round" opacity={ramp(p, 0.45, 0.75)} />
      </svg>
      <div style={{ ...chip, position: 'absolute', left: 20, top: 16 }}>historical evidence · Avestan text edition</div>
      <div style={{ ...headingStyle, position: 'absolute', left: 30, bottom: 28 }}>The written source</div>
      <div style={{ position: 'absolute', right: 26, bottom: 24, ...labelStyle, maxWidth: 620, fontSize: 19 }}>
        A source document — not a picture of Ohrmazd
      </div>
    </div>
  );
};
