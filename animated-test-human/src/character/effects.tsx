import React from 'react';
import { COLORS, STAGE } from './anatomy';
import type { VisualEffectName } from './types';

const HX = STAGE.centerX;
const HY = 150;

const Star: React.FC<{ x: number; y: number; r: number; fill: string }> = ({ x, y, r, fill }) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.44;
    return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
  }).join(' ');
  return <polygon points={pts} fill={fill} stroke={COLORS.ink} strokeWidth={1.5} />;
};

const Heart: React.FC<{ x: number; y: number; s: number; fill: string }> = ({ x, y, s, fill }) => (
  <path
    d={`M ${x} ${y + s * 0.35} C ${x - s} ${y - s * 0.3} ${x - s * 0.55} ${y - s * 0.95} ${x} ${y - s * 0.45} C ${x + s * 0.55} ${y - s * 0.95} ${x + s} ${y - s * 0.3} ${x} ${y + s * 0.35} Z`}
    fill={fill} stroke={COLORS.ink} strokeWidth={1.6}
  />
);

export const VisualEffect: React.FC<{ name: VisualEffectName; frame: number }> = ({ name, frame }) => {
  const t = frame / 30;
  const float = Math.sin(t * 3) * 5;

  switch (name) {
    case 'motionLines':
      return (
        <g stroke={COLORS.ink} strokeWidth={3} strokeLinecap="round" opacity={0.8}>
          {[0, 1, 2].map((i) => {
            const off = (t * 90 + i * 18) % 54;
            return <path key={i} d={`M ${HX + 62 + off} ${HY - 14 + i * 16} h ${22 + i * 6}`} opacity={1 - off / 70} />;
          })}
        </g>
      );
    case 'questionMarks':
      return (
        <g fill={COLORS.gold} stroke={COLORS.ink} strokeWidth={1.6}>
          <text x={HX + 54} y={HY - 32 + float} fontSize={44} fontWeight={800} fontFamily="Arial, sans-serif">?</text>
          <text x={HX + 90} y={HY - 58 + float * 1.3} fontSize={26} fontWeight={800} fontFamily="Arial, sans-serif" opacity={0.75}>?</text>
        </g>
      );
    case 'exclamationMarks':
      return (
        <g fill={COLORS.scarf} stroke={COLORS.ink} strokeWidth={1.6}>
          <text x={HX + 58} y={HY - 30 + float} fontSize={46} fontWeight={800} fontFamily="Arial, sans-serif">!</text>
          <text x={HX + 90} y={HY - 54 + float * 1.2} fontSize={26} fontWeight={800} fontFamily="Arial, sans-serif" opacity={0.75}>!</text>
        </g>
      );
    case 'sweatDrops':
      return (
        <g>
          <path d={`M ${HX + 58} ${HY - 26 + float} q 10 14 0 20 q -10 -6 0 -20 Z`} fill={COLORS.sweat} stroke={COLORS.ink} strokeWidth={1.8} />
          <path d={`M ${HX - 60} ${HY - 12 - float} q 8 12 0 17 q -8 -5 0 -17 Z`} fill={COLORS.sweat} stroke={COLORS.ink} strokeWidth={1.6} />
        </g>
      );
    case 'tears':
      return (
        <g stroke={COLORS.ink} strokeWidth={1.6}>
          <path d={`M ${HX - 22} ${HY + 4} Q ${HX - 25} ${HY + 34} ${HX - 23} ${HY + 58}`} fill="none" stroke={COLORS.tear} strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={HX - 23} cy={HY + 62} rx={5.5} ry={8} fill={COLORS.tear} />
          <path d={`M ${HX + 22} ${HY + 4} Q ${HX + 26} ${HY + 28} ${HX + 24} ${HY + 44}`} fill="none" stroke={COLORS.tear} strokeWidth={5} strokeLinecap="round" />
        </g>
      );
    case 'surpriseMarks':
      return (
        <g stroke={COLORS.gold} strokeWidth={4} strokeLinecap="round">
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            const r0 = 74 + Math.sin(t * 5 + i) * 4;
            const r1 = r0 + 16;
            return <path key={i} d={`M ${HX + Math.cos(a) * r0} ${HY + Math.sin(a) * r0} L ${HX + Math.cos(a) * r1} ${HY + Math.sin(a) * r1}`} />;
          })}
        </g>
      );
    case 'angerMarks':
      return (
        <g stroke={COLORS.scarf} strokeWidth={4} strokeLinecap="round" transform={`translate(${HX + 66} ${HY - 30}) rotate(${Math.sin(t * 6) * 6})`}>
          <path d="M -18 -14 L 18 14 M 18 -14 L -18 14 M 0 -22 L 0 22 M -22 0 L 22 0" />
        </g>
      );
    case 'floatingStars':
      return (
        <g>
          <Star x={HX - 78} y={HY - 46 + float} r={11} fill={COLORS.gold} />
          <Star x={HX + 82} y={HY - 18 - float} r={8} fill={COLORS.gold} />
          <Star x={HX + 30} y={HY - 78 + float * 0.6} r={6} fill={COLORS.gold} />
        </g>
      );
    case 'smallHearts':
      return (
        <g>
          <Heart x={HX - 76} y={HY - 20 + float} s={11} fill={COLORS.scarf} />
          <Heart x={HX + 78} y={HY - 40 - float} s={9} fill={COLORS.scarf} />
          <Heart x={HX + 20} y={HY - 74 + float * 0.5} s={7} fill={COLORS.scarf} />
        </g>
      );
    case 'thoughtBubble':
      return (
        <g stroke={COLORS.ink} strokeWidth={2.2} fill={COLORS.paper}>
          <ellipse cx={HX + 76} cy={HY - 58 + float * 0.4} rx={36} ry={26} />
          <circle cx={HX + 50} cy={HY - 28 + float * 0.4} r={8} />
          <circle cx={HX + 38} cy={HY - 12 + float * 0.4} r={4} />
          <path d={`M ${HX + 64} ${HY - 66} h 24 M ${HX + 62} ${HY - 57} h 28 M ${HX + 68} ${HY - 48} h 16`} stroke={COLORS.shirtShade} strokeWidth={2} />
        </g>
      );
    case 'speechBubble':
      return (
        <g stroke={COLORS.ink} strokeWidth={2.4} fill={COLORS.paper}>
          <rect x={HX + 50} y={HY - 74 + float * 0.3} width={92} height={48} rx={14} />
          <path d={`M ${HX + 64} ${HY - 28 + float * 0.3} l -12 18 l 26 -12 Z`} />
          <circle cx={HX + 74} cy={HY - 50 + float * 0.3} r={4} fill={COLORS.ink} stroke="none" />
          <circle cx={HX + 96} cy={HY - 50 + float * 0.3} r={4} fill={COLORS.ink} stroke="none" />
          <circle cx={HX + 118} cy={HY - 50 + float * 0.3} r={4} fill={COLORS.ink} stroke="none" />
        </g>
      );
    default:
      return null;
  }
};

export const EFFECT_NAMES: VisualEffectName[] = [
  'motionLines', 'questionMarks', 'exclamationMarks', 'sweatDrops', 'tears',
  'surpriseMarks', 'angerMarks', 'floatingStars', 'smallHearts', 'thoughtBubble', 'speechBubble',
];

export const effectLabel = (name: string): string =>
  name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase());
