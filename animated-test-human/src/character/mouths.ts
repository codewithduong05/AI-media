import type { MouthState } from './types';

export interface MouthGeometry {
  d: string;
  fill: boolean;
  inner?: string;
  innerFill?: string;
  strokeWidthScale?: number;
}

export const mouthGeometry = (state: MouthState, w: number): MouthGeometry => {
  const h = w * 0.44;
  switch (state) {
    case 'closed':
      return { d: `M ${-w * 0.5} 0 Q 0 ${h * 0.16} ${w * 0.5} 0`, fill: false };
    case 'rest':
      return { d: `M ${-w * 0.42} 0 Q 0 ${h * 0.1} ${w * 0.42} 0`, fill: false, strokeWidthScale: 0.9 };
    case 'slight':
      return { d: `M ${-w * 0.34} 0 Q 0 ${h * 0.62} ${w * 0.34} 0`, fill: false };
    case 'open':
      return { d: `M ${-w * 0.42} 0 Q 0 ${h * 1.85} ${w * 0.42} 0 Z`, fill: true };
    case 'wide':
      return {
        d: `M ${-w * 0.56} 0 Q 0 ${h * 2.55} ${w * 0.56} 0 Z`, fill: true,
        inner: `M ${-w * 0.24} ${h * 1.72} Q 0 ${h * 1.28} ${w * 0.24} ${h * 1.72} Q 0 ${h * 2.18} ${-w * 0.24} ${h * 1.72} Z`,
        innerFill: '#E8848A',
      };
    case 'smile':
      return { d: `M ${-w * 0.56} ${-h * 0.16} Q 0 ${h * 2.05} ${w * 0.56} ${-h * 0.16}`, fill: false };
    case 'frown':
      return { d: `M ${-w * 0.5} ${h * 0.62} Q 0 ${-h * 1.25} ${w * 0.5} ${h * 0.62}`, fill: false };
    case 'talkA':
      return {
        d: `M ${-w * 0.44} 0 Q 0 ${h * 2.35} ${w * 0.44} 0 Z`, fill: true,
        inner: `M ${-w * 0.16} ${h * 1.5} Q 0 ${h * 1.18} ${w * 0.16} ${h * 1.5} Q 0 ${h * 1.9} ${-w * 0.16} ${h * 1.5} Z`,
        innerFill: '#E8848A',
      };
    case 'talkE':
      return {
        d: `M ${-w * 0.54} 0 Q 0 ${h * 1.15} ${w * 0.54} 0 Z`, fill: true,
        inner: `M ${-w * 0.46} ${h * 0.18} Q 0 ${h * 0.62} ${w * 0.46} ${h * 0.18}`,
        innerFill: '#FFFFFF',
      };
    case 'talkO':
      return { d: `M 0 ${-h * 0.12} C ${w * 0.3} ${-h * 0.12} ${w * 0.3} ${h * 1.5} 0 ${h * 1.5} C ${-w * 0.3} ${h * 1.5} ${-w * 0.3} ${-h * 0.12} 0 ${-h * 0.12} Z`, fill: true };
    case 'talkM':
      return {
        d: `M ${-w * 0.38} ${h * 0.16} Q 0 ${-h * 0.34} ${w * 0.38} ${h * 0.16}`, fill: false,
        inner: `M ${-w * 0.2} ${h * 0.34} Q 0 ${h * 0.5} ${w * 0.2} ${h * 0.34}`, innerFill: 'none',
      };
    case 'talkFV':
      return {
        d: `M ${-w * 0.4} 0 Q 0 ${h * 0.8} ${w * 0.4} 0 Z`, fill: true,
        inner: `M ${-w * 0.3} ${h * 0.06} Q 0 ${h * 0.44} ${w * 0.3} ${h * 0.06}`, innerFill: '#FFFFFF',
      };
    case 'talkL':
      return {
        d: `M ${-w * 0.36} 0 Q 0 ${h * 0.9} ${w * 0.36} 0 Z`, fill: true,
        inner: `M ${-w * 0.08} ${h * 0.5} Q ${w * 0.06} ${h * 1.62} ${w * 0.24} ${h * 0.58} Q ${w * 0.08} ${h * 0.86} ${-w * 0.08} ${h * 0.5} Z`,
        innerFill: '#E8848A',
      };
    default:
      return { d: `M ${-w * 0.5} 0 L ${w * 0.5} 0`, fill: false };
  }
};

export const MOUTH_STATES: MouthState[] = [
  'closed', 'slight', 'open', 'wide', 'smile', 'frown',
  'talkA', 'talkE', 'talkO', 'talkM', 'talkFV', 'talkL', 'rest',
];

export const MOUTH_LABELS: Record<MouthState, string> = {
  closed: 'Closed', slight: 'Slightly open', open: 'Open', wide: 'Wide open',
  smile: 'Smile', frown: 'Frown', talkA: 'Talking A', talkE: 'Talking E',
  talkO: 'Talking O', talkM: 'Talking M', talkFV: 'Talking F/V', talkL: 'Talking L',
  rest: 'Talking rest',
};
