import React from 'react';
import { P } from './palette';

export type NarratorState =
  | 'idle' | 'blink' | 'talk' | 'point' | 'look' | 'think' | 'surprise'
  | 'laugh' | 'shrug' | 'concerned' | 'sad' | 'excited';

export type NarratorProps = {
  state: NarratorState;
  frame: number;
  fps: number;
  talking: boolean;
  mouthPhase: number;
};

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

const armsFor = (state: NarratorState, wave: number) => {
  switch (state) {
    case 'point':
      return { left: 'M142 232 Q160 300 176 330', right: `M218 232 Q282 250 ${lerp(310, 326, wave)} 268` };
    case 'look':
      return { left: 'M142 232 Q126 304 138 352', right: 'M218 232 Q238 300 228 344' };
    case 'think':
      return { left: 'M142 232 Q124 300 150 352', right: 'M218 232 Q244 286 190 196' };
    case 'surprise':
      return { left: 'M142 232 Q92 250 78 196', right: 'M218 232 Q272 250 288 194' };
    case 'laugh':
      return { left: 'M142 232 Q100 282 116 320', right: `M218 232 Q272 282 ${lerp(254, 268, wave)} 316` };
    case 'shrug':
      return { left: 'M142 232 Q96 216 72 244', right: 'M218 232 Q266 216 292 244' };
    case 'sad':
      return { left: 'M142 232 Q132 330 148 382', right: 'M218 232 Q226 330 212 382' };
    case 'excited':
      return { left: 'M142 232 Q96 176 112 130', right: 'M218 232 Q272 176 254 128' };
    case 'concerned':
      return { left: 'M142 232 Q118 296 134 344', right: 'M218 232 Q246 294 232 340' };
    default:
      return { left: 'M142 232 Q128 300 140 354', right: 'M218 232 Q232 300 222 352' };
  }
};

const mouthPath = (shape: string) => {
  switch (shape) {
    case 'wide': return 'M158 168 Q180 200 202 168 Q180 184 158 168 Z';
    case 'open': return 'M162 168 Q180 190 198 168 Q180 180 162 168 Z';
    case 'slight': return 'M164 170 Q180 182 196 170';
    case 'smile': return 'M156 166 Q180 196 204 166';
    case 'frown': return 'M158 182 Q180 160 202 182';
    default: return 'M166 172 Q180 178 194 172';
  }
};

export const NarratorCharacter: React.FC<NarratorProps> = ({ state, frame, fps, talking, mouthPhase }) => {
  const t = frame / fps;
  const wave = (Math.sin(t * Math.PI * 1.6) + 1) / 2;
  const breath = Math.sin(t * Math.PI * 2 / 3.4);
  const blinkOn = state === 'blink' || frame % 156 < 5;
  const blink = blinkOn ? 1 : 0;
  const tilt = state === 'think' ? -9 : state === 'look' ? 7 : state === 'surprise' ? -4 : state === 'sad' ? 6 : 0;
  const bob = state === 'excited' || state === 'laugh' ? Math.abs(Math.sin(t * Math.PI * 3)) * 10 : breath * 2;
  const arms = armsFor(state, wave);
  const shapes = ['slight', 'open', 'wide', 'slight', 'closed', 'open'];
  const shape = talking
    ? shapes[Math.floor(mouthPhase * shapes.length + frame / 4) % shapes.length]
    : state === 'surprise' ? 'wide'
    : state === 'laugh' ? 'smile'
    : state === 'sad' ? 'frown'
    : state === 'concerned' ? 'slight'
    : 'closed';
  const browLeft = state === 'concerned' || state === 'sad'
    ? 'M138 96 Q152 86 166 98'
    : state === 'surprise' ? 'M138 90 Q152 78 166 88'
    : 'M138 98 Q152 92 166 96';
  const browRight = state === 'concerned' || state === 'sad'
    ? 'M196 98 Q210 86 224 96'
    : state === 'surprise' ? 'M196 88 Q210 78 224 90'
    : 'M196 88 Q210 82 224 90';

  return (
    <svg viewBox="0 0 360 700" width="100%" height="100%" style={{ overflow: 'visible' }}>
      <ellipse cx="182" cy="654" rx="92" ry="13" fill={P.softInk} />
      <g transform={`translate(180 640) scale(1.16) translate(-180 -640) translate(0 ${-bob}) scale(1 ${1 + breath * 0.008})`}>
        <path d="M158 424 Q150 530 142 620" stroke={P.ink} strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M204 424 Q214 530 222 620" stroke={P.ink} strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M118 632 Q144 622 166 634" stroke={P.ink} strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M198 634 Q222 622 248 632" stroke={P.ink} strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M180 210 Q222 200 230 410 Q180 432 130 410 Q138 200 180 210 Z" fill={P.chalk} stroke={P.ink} strokeWidth="6" strokeLinejoin="round" />
        <path d="M150 300 Q180 290 212 300 L218 412 Q180 426 142 412 Z" fill={P.coral} stroke={P.ink} strokeWidth="4" strokeLinejoin="round" />
        <path d={arms.left} stroke={P.ink} strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d={arms.right} stroke={P.ink} strokeWidth="9" fill="none" strokeLinecap="round" />
        <circle cx="140" cy="356" r="10" fill={P.chalk} stroke={P.ink} strokeWidth="4" />
        <circle cx="222" cy="352" r="10" fill={P.chalk} stroke={P.ink} strokeWidth="4" />
        <g transform={`rotate(${tilt} 180 128)`}>
          <circle cx="180" cy="128" r="78" fill={P.chalk} stroke={P.ink} strokeWidth="6" />
          <path d="M166 52 Q172 26 196 46" stroke={P.ink} strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d={browLeft} stroke={P.ink} strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d={browRight} stroke={P.ink} strokeWidth="5" fill="none" strokeLinecap="round" />
          {blink ? (
            <>
              <path d="M142 124 Q152 118 164 124" stroke={P.ink} strokeWidth="5" fill="none" strokeLinecap="round" />
              <path d="M198 124 Q210 118 220 124" stroke={P.ink} strokeWidth="5" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <ellipse cx="153" cy="126" rx={state === 'surprise' ? 12 : 9} ry={state === 'surprise' ? 14 : 10} fill={P.chalk} stroke={P.ink} strokeWidth="4" />
              <ellipse cx="209" cy="126" rx={state === 'surprise' ? 12 : 9} ry={state === 'surprise' ? 14 : 10} fill={P.chalk} stroke={P.ink} strokeWidth="4" />
              <circle cx="156" cy="128" r="4" fill={P.ink} />
              <circle cx="212" cy="128" r="4" fill={P.ink} />
            </>
          )}
          <path d="M180 134 L176 152 L184 152" stroke={P.ink} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={mouthPath(shape)} stroke={P.ink} strokeWidth="4" fill={shape === 'wide' || shape === 'open' ? P.ink : 'none'} strokeLinejoin="round" />
          {state === 'sad' ? <path d="M218 142 Q222 164 214 174" stroke={P.sky} strokeWidth="4" fill="none" strokeLinecap="round" /> : null}
        </g>
      </g>
    </svg>
  );
};

export const narratorLabel = (state: NarratorState) => state;

export const clamp01 = (v: number) => clamp(v, 0, 1);
