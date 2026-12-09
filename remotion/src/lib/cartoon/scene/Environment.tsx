import React from 'react';
import { INK, PAPER, CREAM, SKY, LEAF, CHALK, light, shade } from '../palette';
import { ParallaxLayer } from './Camera';

export type EnvironmentKind = 'lab' | 'room' | 'kitchen' | 'forest' | 'office' | 'darkroom' | 'house' | 'city' | 'temple' | 'gate' | 'underworld';

const Window: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={6} fill={SKY} stroke={INK} strokeWidth={5} />
    <path d={`M ${x + w * 0.6} ${y} L ${x + w} ${y + h * 0.42} L ${x + w} ${y}`} fill={CHALK} opacity={0.5} />
    <path d={`M ${x + w / 2} ${y} v ${h} M ${x} ${y + h / 2} h ${w}`} stroke={INK} strokeWidth={4} />
    <rect x={x - 8} y={y + h} width={w + 16} height={12} rx={3} fill={shade(CREAM)} stroke={INK} strokeWidth={3} />
  </g>
);

const Door: React.FC<{ x: number; y: number; w: number; h: number; open: number }> = ({ x, y, w, h, open }) => (
  <g>
    <rect x={x - 8} y={y - 8} width={w + 16} height={h + 8} fill={shade(CREAM)} stroke={INK} strokeWidth={4} />
    <g transform={`translate(${x} ${y}) skewY(${open * 1.5})`}>
      <rect x={0} y={0} width={w * (1 - open * 0.72)} height={h} fill={light('#8A6BBE')} stroke={INK} strokeWidth={5} />
      <circle cx={w * 0.82 - open * w * 0.5} cy={h * 0.55} r={7} fill="#F2B544" stroke={INK} strokeWidth={3} />
    </g>
  </g>
);

const Shelf: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <g>
    <rect x={x} y={y} width={w} height={10} rx={2} fill={shade(CREAM)} stroke={INK} strokeWidth={3} />
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i} transform={`translate(${x + 18 + i * (w - 36) / 5} ${y - 46})`}>
        <rect x={0} y={0} width={26} height={46} rx={3} fill={i % 2 ? '#2EA9A1' : '#F06A5C'} stroke={INK} strokeWidth={3} />
        <rect x={3} y={9} width={20} height={5} fill={CHALK} opacity={0.8} />
      </g>
    ))}
  </g>
);

export const Environment: React.FC<{
  kind: EnvironmentKind;
  frame: number;
  doorOpen?: number;
}> = ({ kind, frame, doorOpen = 0 }) => {
  const sway = Math.sin(frame * 0.035) * 3;
  if (kind === 'city') {
    return (
      <g>
        <rect width={1920} height={1080} fill={light(SKY)} />
        <ParallaxLayer depth={0.35}>
          {[0, 260, 520, 780, 1040, 1300, 1560].map((x, i) => (
            <g key={i} transform={`translate(${x} ${420 + (i % 3) * 70})`}>
              <rect x={0} y={0} width={250} height={420} fill={i % 2 ? '#D9B98F' : '#C9A97F'} stroke={INK} strokeWidth={4} />
              <rect x={-20} y={-24} width={290} height={30} fill={shade('#C9A97F')} stroke={INK} strokeWidth={4} />
              <rect x={80} y={120} width={70} height={100} fill={shade('#5E5470')} stroke={INK} strokeWidth={3} />
            </g>
          ))}
          <g transform="translate(1240 250)">
            <path d="M0 340 L40 120 L260 120 L300 340 Z" fill="#D9B98F" stroke={INK} strokeWidth={5} />
            <path d="M30 120 L150 0 L270 120 Z" fill={shade('#D9B98F')} stroke={INK} strokeWidth={5} />
            <rect x={110} y={230} width={80} height={110} fill="#5E5470" stroke={INK} strokeWidth={4} />
          </g>
        </ParallaxLayer>
        <ParallaxLayer depth={1}>
          <path d="M0 840 H1920 V1080 H0 Z" fill={CREAM} />
          <path d="M0 840 H1920" stroke={INK} strokeWidth={5} />
          {[80, 420, 760, 1100, 1440, 1780].map((x, i) => (
            <g key={i} transform={`translate(${x} ${840})`}>
              <path d={`M-70 0 L-70 -150 Q0 -210 70 -150 L70 0`} fill={i % 2 ? '#C9A97F' : '#D9B98F'} stroke={INK} strokeWidth={4} />
              <rect x={-22} y={-90} width={44} height={90} fill={shade('#5E5470')} stroke={INK} strokeWidth={3} />
            </g>
          ))}
        </ParallaxLayer>
      </g>
    );
  }
  if (kind === 'temple') {
    return (
      <g>
        <rect width={1920} height={1080} fill={CREAM} />
        <ParallaxLayer depth={0.4}>
          <rect x={0} y={0} width={1920} height={800} fill={light(CREAM)} />
          {[120, 460, 800, 1140, 1480].map((x) => (
            <g key={x} transform={`translate(${x} 180)`}>
              <rect x={-36} y={0} width={72} height={560} fill="#D9B98F" stroke={INK} strokeWidth={5} />
              <path d="M-54 0 L54 0 L40 -34 L-40 -34 Z" fill={shade('#D9B98F')} stroke={INK} strokeWidth={4} />
              <path d="M-40 70 h80 M-40 180 h80 M-40 290 h80" stroke={shade('#D9B98F')} strokeWidth={5} />
            </g>
          ))}
          <rect x={740} y={300} width={360} height={450} fill={shade('#8A6BBE')} stroke={INK} strokeWidth={5} />
          <rect x={830} y={410} width={180} height={340} fill="#F2B544" stroke={INK} strokeWidth={4} />
        </ParallaxLayer>
        <ParallaxLayer depth={1}>
          <rect x={0} y={800} width={1920} height={280} fill={shade(CREAM)} />
          <path d="M0 800 H1920" stroke={INK} strokeWidth={5} />
        </ParallaxLayer>
      </g>
    );
  }
  if (kind === 'house') {
    return (
      <g>
        <rect width={1920} height={1080} fill={CREAM} />
        <ParallaxLayer depth={0.4}>
          <rect x={0} y={0} width={1920} height={830} fill={light(CREAM)} />
          <Window x={1360} y={150} w={360} h={280} />
          <Shelf x={150} y={320} w={430} />
          <path d="M660 250 h520 v300 h-520 Z" fill={shade('#D9B98F')} stroke={INK} strokeWidth={5} />
          <circle cx={920} cy={400} r={64} fill="#F2B544" stroke={INK} strokeWidth={4} />
        </ParallaxLayer>
        <ParallaxLayer depth={1}>
          <rect x={0} y={830} width={1920} height={250} fill={shade(CREAM)} />
          <path d="M0 830 H1920" stroke={INK} strokeWidth={5} />
          <g transform="translate(820 862)">
            <rect x={-150} y={0} width={300} height={26} rx={4} fill="#8B6A4F" stroke={INK} strokeWidth={4} />
            <rect x={-128} y={26} width={256} height={130} fill="#3C342E" stroke={INK} strokeWidth={4} />
            <path d="M-128 26 L128 156 M128 26 L-128 156" stroke={shade('#8B6A4F')} strokeWidth={3} opacity={0.6} />
          </g>
        </ParallaxLayer>
      </g>
    );
  }
  if (kind === 'underworld') {
    return (
      <g>
        <rect width={1920} height={1080} fill="#6A5A78" />
        <ParallaxLayer depth={0.35}>
          <rect x={0} y={0} width={1920} height={860} fill="#6A5A78" />
          {[100, 470, 840, 1210, 1580].map((x, i) => (
            <g key={i} transform={`translate(${x} 200)`}>
              <rect x={-34} y={0} width={68} height={520} fill="#9A7CB4" stroke={INK} strokeWidth={5} />
              <path d="M-52 0 L52 0 L38 -36 L-38 -36 Z" fill="#8A6BBE" stroke={INK} strokeWidth={4} />
              <path d="M-34 120 h68 M-34 260 h68 M-34 400 h68" stroke={shade('#8A6BBE')} strokeWidth={4} />
            </g>
          ))}
          <g transform="translate(1520 430)">
            <path d="M-130 340 L-130 40 L0 -60 L130 40 L130 340 Z" fill="#8A6BBE" stroke={INK} strokeWidth={6} />
            <rect x={-74} y={90} width={148} height={250} fill="#F2B544" stroke={INK} strokeWidth={5} opacity={0.75} />
            <circle cx={0} cy={-20} r={28} fill="#F2B544" stroke={INK} strokeWidth={4} />
          </g>
        </ParallaxLayer>
        <ParallaxLayer depth={1}>
          <rect x={0} y={860} width={1920} height={220} fill="#5E5470" />
          <path d="M0 860 H1920" stroke={INK} strokeWidth={5} />
          {Array.from({ length: 18 }).map((_, i) => (
            <circle key={i} cx={90 + i * 105} cy={200 + ((i * 37) % 520)} r={3 + (i % 3)} fill="#FDFDF7" opacity={0.45 + Math.sin(frame * 0.02 + i) * 0.25} />
          ))}
        </ParallaxLayer>
      </g>
    );
  }
  if (kind === 'gate') {
    return (
      <g>
        <rect width={1920} height={1080} fill="#8A6BBE" />
        <ParallaxLayer depth={0.35}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const inset = i * 78;
            const w = 1500 - inset * 2;
            const h = 760 - inset * 1.1;
            const x = 210 + inset;
            const y = 170 + inset * 0.55;
            return (
              <g key={i}>
                <rect x={x} y={y} width={w} height={h} rx={8} fill={i % 2 ? '#A98BC0' : '#9A7CB4'} stroke={INK} strokeWidth={5} opacity={1 - i * 0.07} />
                <path d={`M ${x + w * 0.5} ${y + 26} q 90 100 0 200 q -90 -100 0 -200`} fill="#F2B544" opacity={0.32} />
              </g>
            );
          })}
        </ParallaxLayer>
        <ParallaxLayer depth={1}>
          <rect x={0} y={860} width={1920} height={220} fill="#7A5FA0" />
          <path d="M0 860 H1920" stroke={INK} strokeWidth={5} />
          {Array.from({ length: 12 }).map((_, i) => (
            <circle key={i} cx={110 + i * 160} cy={220 + ((i * 41) % 480)} r={3} fill="#FDFDF7" opacity={0.4 + Math.sin(frame * 0.02 + i) * 0.2} />
          ))}
        </ParallaxLayer>
      </g>
    );
  }
  if (kind === 'forest') {
    return (
      <g>
        <rect width={1920} height={1080} fill={light(SKY)} />
        <ParallaxLayer depth={0.4}>
          <path d="M0 720 Q 300 610 640 730 T 1280 700 T 1920 740 V1080 H0 Z" fill={light(LEAF)} />
          {[140, 420, 760, 1120, 1500, 1790].map((x, i) => (
            <g key={i} transform={`translate(${x} ${560 + (i % 2) * 90})`}>
              <rect x={-14} y={0} width={28} height={260} fill="#8B6A4F" stroke={INK} strokeWidth={4} />
              <circle cx={0} cy={-30} r={90 + (i % 3) * 20} fill={LEAF} stroke={INK} strokeWidth={4} />
            </g>
          ))}
        </ParallaxLayer>
        <ParallaxLayer depth={1}>
          <path d="M0 840 Q 480 790 960 850 T 1920 830 V1080 H0 Z" fill={LEAF} stroke={INK} strokeWidth={4} />
          <rect x={0} y={930} width={1920} height={150} fill={shade(LEAF)} />
        </ParallaxLayer>
        <ParallaxLayer depth={1.5}>
          {[220, 980, 1700].map((x, i) => (
            <g key={i} transform={`translate(${x} ${880}) rotate(${sway * (i + 1)})`}>
              <path d="M0 0 Q 20 80 0 190" fill="none" stroke={INK} strokeWidth={5} />
              <ellipse cx={-26} cy={90} rx={30} ry={16} fill={shade(LEAF)} stroke={INK} strokeWidth={3} />
            </g>
          ))}
        </ParallaxLayer>
      </g>
    );
  }

  const base = kind === 'darkroom' ? '#5E5470' : kind === 'kitchen' ? CREAM : PAPER;
  const wall = kind === 'darkroom' ? shade('#5E5470') : shade(CREAM);
  return (
    <g>
      <rect width={1920} height={1080} fill={base} />
      <ParallaxLayer depth={0.4}>
        <rect x={0} y={0} width={1920} height={820} fill={base} />
        <rect x={0} y={0} width={1920} height={820} fill={wall} opacity={0.35} />
        {kind === 'lab' || kind === 'office' ? (
          <>
            <Window x={1280} y={130} w={420} h={330} />
            <Shelf x={190} y={290} w={420} />
            <Shelf x={190} y={470} w={420} />
          </>
        ) : null}
        {kind === 'kitchen' ? (
          <>
            <Window x={1320} y={170} w={400} h={300} />
            <rect x={180} y={250} width={560} height={24} rx={4} fill={shade(CREAM)} stroke={INK} strokeWidth={4} />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={220 + i * 125} y={190} width={70} height={60} rx={6} fill={i % 2 ? '#2EA9A1' : '#F2B544'} stroke={INK} strokeWidth={3} />
            ))}
          </>
        ) : null}
        {kind === 'darkroom' ? (
          <g>
            <rect x={1320} y={120} width={420} height={300} rx={8} fill="#2A2433" stroke={INK} strokeWidth={5} />
            <circle cx={1530} cy={270} r={92} fill="#F06A5C" opacity={0.25} />
          </g>
        ) : null}
        <Door x={60} y={230} w={300} h={650} open={doorOpen} />
        <path d="M0 820 H1920" stroke={INK} strokeWidth={6} />
      </ParallaxLayer>
      <ParallaxLayer depth={1}>
        <rect x={0} y={820} width={1920} height={260} fill={shade(CREAM)} />
        <path d="M0 820 H1920" stroke={INK} strokeWidth={3} opacity={0.35} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M ${i * 340} 820 L ${i * 340 - 120} 1080`} stroke={INK} strokeWidth={2} opacity={0.12} />
        ))}
      </ParallaxLayer>
      <ParallaxLayer depth={1.45}>
        <g transform={`translate(${sway * 0.4} 0)`}>
          <path d="M1920 0 L1920 1080 L1790 1080 L1860 0 Z" fill={shade(base)} opacity={0.45} />
        </g>
      </ParallaxLayer>
    </g>
  );
};

export const Table: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <g>
    <ellipse cx={x + w / 2} cy={y + h + 14} rx={w * 0.55} ry={18} fill={INK} opacity={0.12} />
    <rect x={x} y={y} width={w} height={h} rx={10} fill={light('#B97C5B')} stroke={INK} strokeWidth={5} />
    <path d={`M ${x + 24} ${y + h} v 190 M ${x + w - 24} ${y + h} v 190`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
  </g>
);
