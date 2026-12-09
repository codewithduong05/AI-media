import React from 'react';
import { INK, CHALK, CORAL, MUSTARD, TEAL, CREAM, shade, light } from '../palette';

export const PetriDish: React.FC<{ x: number; y: number; scale?: number; glow?: number }> = ({ x, y, scale = 1, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={8} rx={78} ry={16} fill={INK} opacity={0.15} />
    <ellipse cx={0} cy={0} rx={76} ry={24} fill={light('#8FC7E8')} stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={0} rx={64} ry={18} fill={CHALK} stroke={INK} strokeWidth={2.5} />
    {[[-24, -3, 12], [16, 4, 17], [40, -6, 8], [-4, 6, 9]].map(([cx, cy, r], i) => (
      <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? TEAL : '#6BA368'} opacity={0.8 + glow * 0.2} stroke={INK} strokeWidth={2} />
    ))}
    <path d="M -70 -6 Q -30 -22 20 -14" fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={0.6} strokeLinecap="round" />
  </g>
);

export const StrangeBox: React.FC<{ x: number; y: number; open: number; scale?: number }> = ({ x, y, open, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={62} rx={120} ry={18} fill={INK} opacity={0.15} />
    <path d="M -110 0 L 0 40 L 110 0 L 0 -40 Z" fill={shade(MUSTARD)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -110 0 L -110 60 L 0 100 L 0 40 Z" fill={shade('#B97C5B')} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 110 0 L 110 60 L 0 100 L 0 40 Z" fill="#B97C5B" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <g transform={`rotate(${-open * 72} -110 0)`}>
      <path d="M -110 0 L 0 -40 L 110 0 L 0 40 Z" fill={MUSTARD} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={0} cy={0} r={12} fill={CORAL} stroke={INK} strokeWidth={4} />
    </g>
    {open > 0.4 && (
      <g opacity={(open - 0.4) / 0.6}>
        <circle cx={0} cy={-18 - open * 26} r={14} fill={CHALK} stroke={INK} strokeWidth={3} />
        <circle cx={0} cy={-18 - open * 26} r={6} fill={CORAL} />
      </g>
    )}
  </g>
);

export const Notebook: React.FC<{ x: number; y: number; rot?: number; scale?: number }> = ({ x, y, rot = 0, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    <rect x={-46} y={-62} width={92} height={124} rx={5} fill={CORAL} stroke={INK} strokeWidth={4} />
    <rect x={-36} y={-54} width={72} height={108} fill={CHALK} stroke={INK} strokeWidth={2} />
    <path d="M -26 -30 h 52 M -26 -10 h 44 M -26 10 h 52" stroke={shade(TEAL)} strokeWidth={4} strokeLinecap="round" />
  </g>
);

export const RedX: React.FC<{ x: number; y: number; scale?: number; rot?: number }> = ({ x, y, scale = 1, rot = -8 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    <path d="M -70 -70 L 70 70 M 70 -70 L -70 70" stroke={CORAL} strokeWidth={18} strokeLinecap="round" />
    <path d="M -70 -70 L 70 70 M 70 -70 L -70 70" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
  </g>
);

export const Chalkboard: React.FC<{ x: number; y: number; w: number; h: number; text?: string }> = ({ x, y, w, h }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-12} y={-12} width={w + 24} height={h + 24} rx={6} fill="#B97C5B" stroke={INK} strokeWidth={5} />
    <rect x={0} y={0} width={w} height={h} fill="#3C4A43" stroke={INK} strokeWidth={3} />
    <path d={`M 40 ${h * 0.36} h ${w * 0.7} M 40 ${h * 0.56} h ${w * 0.55}`} stroke={CHALK} strokeWidth={6} opacity={0.6} strokeLinecap="round" />
  </g>
);

export const GasCylinder: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={62} rx={58} ry={12} fill={INK} opacity={0.14} />
    <rect x={-44} y={-70} width={88} height={130} rx={16} fill={TEAL} stroke={INK} strokeWidth={5} />
    <rect x={-20} y={-94} width={40} height={26} rx={4} fill={shade(TEAL)} stroke={INK} strokeWidth={4} />
    <path d="M -30 -40 h 60 M -30 30 h 60" stroke={CHALK} strokeWidth={4} opacity={0.7} />
  </g>
);

export const Burr: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <path key={i} d={`M 0 0 L ${Math.cos(a) * 26} ${Math.sin(a) * 26}`} stroke={INK} strokeWidth={3} strokeLinecap="round" />;
    })}
    <circle r={11} fill="#6BA368" stroke={INK} strokeWidth={3} />
  </g>
);

export const ImpactBurst: React.FC<{ x: number; y: number; progress: number; color?: string }> = ({ x, y, progress, color = CORAL }) => (
  <g transform={`translate(${x} ${y}) scale(${0.5 + progress * 0.9})`} opacity={1 - progress}>
    {Array.from({ length: 8 }).map((_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return (
        <path key={i} d={`M ${Math.cos(a) * 30} ${Math.sin(a) * 30} L ${Math.cos(a) * (70 + progress * 70)} ${Math.sin(a) * (70 + progress * 70)}`} stroke={color} strokeWidth={9} strokeLinecap="round" />
      );
    })}
  </g>
);

export const Gate: React.FC<{ x: number; y: number; scale?: number; open?: number; index?: number }> = ({ x, y, scale = 1, open = 0, index = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={190} rx={190} ry={20} fill={INK} opacity={0.16} />
    <path d="M-180 190 L-180 -60 Q0 -210 180 -60 L180 190 Z" fill={shade('#8A6BBE')} stroke={INK} strokeWidth={6} />
    <g transform={`rotate(${open * 62} -170 -40)`}>
      <path d="M-170 -40 L0 -120 L0 190 L-170 190 Z" fill="#A98BC0" stroke={INK} strokeWidth={5} />
      <rect x={-120} y={20} width={72} height={24} rx={4} fill={MUSTARD} stroke={INK} strokeWidth={3} />
    </g>
    <circle cx={-32} cy={-30} r={22} fill="#F2B544" stroke={INK} strokeWidth={4} opacity={0.7} />
    <text x={-46} y={-20} fontSize={30} fill={INK} fontFamily="serif">{index}</text>
  </g>
);

export const WaterCup: React.FC<{ x: number; y: number; scale?: number; fill?: number }> = ({ x, y, scale = 1, fill = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={54} rx={66} ry={12} fill={INK} opacity={0.14} />
    <path d="M-48 -30 L48 -30 L36 50 Q0 62 -36 50 Z" fill="#C9A97F" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={-30} rx={48} ry={13} fill={shade('#8FC7E8')} stroke={INK} strokeWidth={3} />
    <ellipse cx={0} cy={-30} rx={42 * fill} ry={10 * fill} fill="#8FC7E8" opacity={0.9} />
  </g>
);

export const ClayTablet: React.FC<{ x: number; y: number; rot?: number; scale?: number }> = ({ x, y, rot = 0, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    <rect x={-88} y={-120} width={176} height={240} rx={12} fill="#C9A97F" stroke={INK} strokeWidth={4} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <path key={i} d={`M -58 ${-90 + i * 30} q 18 -14 30 0 t 30 0 t 28 0`} fill="none" stroke={INK} strokeWidth={3} opacity={0.65} />
    ))}
  </g>
);

export const CylinderSeal: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <rect x={-44} y={-58} width={88} height={116} rx={8} fill="#B97C5B" stroke={INK} strokeWidth={4} />
    <circle cy={-20} r={26} fill={shade('#B97C5B')} stroke={INK} strokeWidth={3} />
    <path d="M-18 -30 q 18 -22 36 0 M-14 -8 q 14 14 28 0" fill="none" stroke={CHALK} strokeWidth={3} />
  </g>
);

export const Hook: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0 -140 v 110 q 0 40 40 40 q 34 0 34 -34" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <rect x={-14} y={-156} width={28} height={22} fill={shade(MUSTARD)} stroke={INK} strokeWidth={3} />
  </g>
);

export const Tree: React.FC<{ x: number; y: number; scale?: number; sway?: number }> = ({ x, y, scale = 1, sway = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={10} rx={110} ry={16} fill={INK} opacity={0.14} />
    <path d="M-30 0 Q-16 -180 -6 -300 L20 -300 Q24 -170 34 0 Z" fill="#8B6A4F" stroke={INK} strokeWidth={5} />
    <g transform={`translate(8 -330) rotate(${sway})`}>
      <circle cx={-90} cy={0} r={86} fill="#6BA368" stroke={INK} strokeWidth={5} />
      <circle cx={90} cy={-10} r={92} fill="#6BA368" stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={-78} r={96} fill="#6BA368" stroke={INK} strokeWidth={5} />
      {[[-54, -30], [20, -96], [72, -18]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={13} fill={CORAL} stroke={INK} strokeWidth={3} />
      ))}
    </g>
  </g>
);

export const EllagBall: React.FC<{ x: number; y: number; scale?: number; fall?: number }> = ({ x, y, scale = 1, fall = 0 }) => (
  <g transform={`translate(${x} ${y - fall * 420}) scale(${scale})`}>
    <ellipse cx={0} cy={30} rx={36} ry={10} fill={INK} opacity={0.15} />
    <circle r={28} fill="#F2B544" stroke={INK} strokeWidth={4} />
    <path d="M-16 -10 q 16 -14 32 0 M-16 8 q 16 14 32 0" fill="none" stroke={INK} strokeWidth={3} />
  </g>
);

export const DustPuff: React.FC<{ x: number; y: number; progress: number }> = ({ x, y, progress }) => (
  <g transform={`translate(${x} ${y})`} opacity={(1 - progress) * 0.7}>
    {[-28, 0, 26].map((dx, i) => (
      <circle key={i} cx={dx + progress * dx * 0.6} cy={-progress * 40 - (i % 2) * 10} r={12 + progress * 16} fill={light(CREAM)} stroke={INK} strokeWidth={2} />
    ))}
  </g>
);
