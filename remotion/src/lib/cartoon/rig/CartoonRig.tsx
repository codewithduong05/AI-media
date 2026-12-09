import React from 'react';
import { INK, CHALK, shade, light } from '../palette';
import { CartoonFace } from './Face';
import { CharacterSpec, Pose } from './types';
import { wobble } from './motion';

const line = 4;

const limb = (len: number, w: number, fill: string, key: string) => (
  <path
    key={key}
    d={`M ${-w / 2} 0 Q ${-w / 2 - 1.5} ${len / 2} ${-w / 2 + 0.5} ${len} L ${w / 2 - 0.5} ${len} Q ${w / 2 + 1.5} ${len / 2} ${w / 2} 0 Z`}
    fill={fill} stroke={INK} strokeWidth={line} strokeLinejoin="round"
  />
);

const hand = (r: number, skin: string, key: string) => (
  <g key={key}>
    <ellipse cx={0} cy={r * 0.35} rx={r} ry={r * 0.85} fill={skin} stroke={INK} strokeWidth={line * 0.62} />
    <path d={`M ${-r * 0.5} ${r * 1.05} l ${r * 0.2} ${r * 0.5} M ${r * 0.05} ${r * 1.1} l ${r * 0.1} ${r * 0.5} M ${r * 0.55} ${r * 0.95} l ${r * 0.05} ${r * 0.5}`} fill="none" stroke={INK} strokeWidth={line * 0.42} strokeLinecap="round" />
  </g>
);

const hairFor = (spec: CharacterSpec, hw: number, hh: number, seed: number, frame: number) => {
  const wob = wobble(seed, frame, 1.1);
  const y = -hh + wob;
  switch (spec.kind) {
    case 'khoai':
      return (
        <g key="hair">
          <path d={`M ${-hw * 0.42} ${y + hh * 0.12} Q ${-hw * 0.3} ${y - hh * 0.1} ${-hw * 0.02} ${y + hh * 0.02} Q ${hw * 0.2} ${y - hh * 0.05} ${hw * 0.42} ${y + hh * 0.14}`} fill="none" stroke={spec.hair} strokeWidth={hh * 0.1} strokeLinecap="round" />
          <path d={`M ${hw * 0.02} ${y + hh * 0.02} q ${hw * 0.12} ${-hh * 0.22} ${hw * 0.3} ${-hh * 0.04}`} fill="none" stroke={spec.hair} strokeWidth={hh * 0.09} strokeLinecap="round" />
        </g>
      );
    case 'xi':
      return (
        <g key="hair">
          <path d={`M ${-hw * 0.53} ${y + hh * 0.3} Q ${-hw * 0.5} ${y - hh * 0.12} 0 ${y - hh * 0.1} Q ${hw * 0.52} ${y - hh * 0.12} ${hw * 0.53} ${y + hh * 0.3} Z`} fill={spec.hair} stroke={INK} strokeWidth={line * 0.6} />
          <path d={`M ${-hw * 0.2} ${y + hh * 0.05} q ${hw * 0.2} ${hh * 0.06} ${hw * 0.4} ${-hh * 0.01}`} fill="none" stroke={light(spec.hair)} strokeWidth={hh * 0.03} />
        </g>
      );
    case 'but':
      return (
        <g key="hair">
          <path d={`M ${-hw * 0.5} ${y + hh * 0.28} Q ${-hw * 0.44} ${y - hh * 0.08} ${hw * 0.36} ${y - hh * 0.03} L ${hw * 0.5} ${y + hh * 0.3} Z`} fill={spec.hair} stroke={INK} strokeWidth={line * 0.55} />
          <circle cx={hw * 0.5} cy={y - hh * 0.05} r={hh * 0.18} fill={spec.hair} stroke={INK} strokeWidth={line * 0.55} />
          <path d={`M ${hw * 0.5} ${y - hh * 0.18} l ${hw * 0.12} ${-hh * 0.22}`} stroke={INK} strokeWidth={2.4} />
        </g>
      );
    default:
      return (
        <g key="hair">
          <path d={`M ${-hw * 0.48} ${y + hh * 0.24} Q 0 ${y - hh * 0.16} ${hw * 0.48} ${y + hh * 0.2}`} fill="none" stroke={spec.hair} strokeWidth={hh * 0.11} strokeLinecap="round" />
        </g>
      );
  }
};

const headShape = (spec: CharacterSpec, hw: number, hh: number) => {
  const common = { fill: spec.skin, stroke: INK, strokeWidth: line };
  switch (spec.headShape) {
    case 'round': return <ellipse cx={0} cy={-hh / 2} rx={hw / 2} ry={hh / 2} {...common} />;
    case 'wide': return <ellipse cx={0} cy={-hh / 2} rx={hw * 0.56} ry={hh * 0.46} {...common} />;
    case 'square': return <rect x={-hw / 2} y={-hh} width={hw} height={hh} rx={hh * 0.08} {...common} />;
    default: return <rect x={-hw / 2} y={-hh} width={hw} height={hh} rx={hh * 0.2} {...common} />;
  }
};

const torsoShape = (spec: CharacterSpec, tw: number, tl: number) => (
  <g>
    <path
      d={`M ${-tw} 0 Q ${-tw * 1.12} ${-tl * 0.55} ${-tw * 0.86} ${-tl} L ${tw * 0.86} ${-tl} Q ${tw * 1.12} ${-tl * 0.55} ${tw} 0 Z`}
      fill={spec.cloth} stroke={INK} strokeWidth={line} strokeLinejoin="round"
    />
    <path d={`M ${tw * 0.2} ${-tl * 0.9} Q ${tw * 0.75} ${-tl * 0.5} ${tw * 0.62} 0`} fill="none" stroke={shade(spec.cloth)} strokeWidth={tl * 0.07} />
    {spec.accessory === 'apron' && (
      <path d={`M ${-tw * 0.68} ${-tl * 0.78} Q 0 ${-tl * 0.5} ${tw * 0.68} ${-tl * 0.78} L ${tw * 0.78} ${-tl * 0.05} Q 0 ${tl * 0.06} ${-tw * 0.78} ${-tl * 0.05} Z`} fill={spec.accent} stroke={INK} strokeWidth={3} />
    )}
    {spec.accessory === 'raincoat' && (
      <g>
        <path d={`M ${-tw * 0.7} ${-tl * 0.85} L 0 ${-tl * 0.45} L ${tw * 0.7} ${-tl * 0.85}`} fill="none" stroke={shade(spec.cloth)} strokeWidth={4} />
        <circle cx={-tw * 0.32} cy={-tl * 0.45} r={4} fill={INK} />
        <circle cx={tw * 0.32} cy={-tl * 0.45} r={4} fill={INK} />
      </g>
    )}
    {spec.accessory === 'clipboard' && (
      <g transform={`translate(${tw * 0.45} ${-tl * 0.55}) rotate(-8)`}>
        <rect x={-tw * 0.34} y={-tl * 0.34} width={tw * 0.68} height={tl * 0.68} rx={4} fill={CHALK} stroke={INK} strokeWidth={3} />
        <rect x={-tw * 0.14} y={-tl * 0.4} width={tw * 0.28} height={tl * 0.1} rx={2} fill={spec.accent} stroke={INK} strokeWidth={2} />
        <path d={`M ${-tw * 0.2} ${-tl * 0.12} h ${tw * 0.4} M ${-tw * 0.2} ${tl * 0.02} h ${tw * 0.32} M ${-tw * 0.2} ${tl * 0.16} h ${tw * 0.36}`} stroke={shade(spec.cloth)} strokeWidth={2} />
      </g>
    )}
  </g>
);

export const CartoonRig: React.FC<{
  spec: CharacterSpec;
  pose: Pose;
  x: number;
  y: number;
  facing?: 1 | -1;
  opacity?: number;
  frame?: number;
  seed?: number;
}> = ({ spec, pose: p, x, y, facing = 1, opacity = 1, frame = 0, seed = 0 }) => {
  const h = spec.height;
  const leg = h * 0.42;
  const torso = h * 0.33;
  const headH = h * 0.25;
  const headW = headH * (spec.headShape === 'wide' ? 1.25 : spec.kind === 'khoai' ? 0.88 : 0.96);
  const shoulderX = h * 0.14;
  const upperArm = h * 0.19;
  const foreArm = h * 0.18;
  const upperLeg = leg * 0.52;
  const lowerLeg = leg * 0.48;
  const tw = h * 0.17;
  const legW = h * 0.075;
  const armW = h * 0.06;
  const handR = h * 0.045;

  const arms = (side: 'L' | 'R') => {
    const s = side === 'L' ? -1 : 1;
    const upper = side === 'L' ? p.uaL : p.uaR;
    const fore = side === 'L' ? p.faL : p.faR;
    const handRot = side === 'L' ? p.handL : p.handR;
    return (
      <g key={`arm-${side}`} transform={`translate(${s * shoulderX} ${-torso * 0.88}) rotate(${upper})`}>
        {limb(upperArm, armW, spec.cloth, `ua-${side}`)}
        <g transform={`translate(0 ${upperArm}) rotate(${fore})`}>
          {limb(foreArm, armW * 0.86, spec.skin, `fa-${side}`)}
          <g transform={`translate(0 ${foreArm}) rotate(${handRot})`}>
            {hand(handR, spec.skin, `hand-${side}`)}
            {side === 'R' && spec.accessory === 'notebook' && (
              <g transform={`translate(${handR * 0.4} ${handR * 1.3}) rotate(8)`}>
                <rect x={-h * 0.06} y={0} width={h * 0.12} height={h * 0.16} rx={3} fill="#F06A5C" stroke={INK} strokeWidth={2.5} />
              </g>
            )}
          </g>
        </g>
      </g>
    );
  };

  const legs = (side: 'L' | 'R') => {
    const s = side === 'L' ? -1 : 1;
    const hip = side === 'L' ? p.hipL : p.hipR;
    const knee = side === 'L' ? p.kneeL : p.kneeR;
    const foot = side === 'L' ? p.footL : p.footR;
    return (
      <g key={`leg-${side}`} transform={`translate(${s * tw * 0.42} 0) rotate(${hip})`}>
        {limb(upperLeg, legW, shade(spec.cloth), `ul-${side}`)}
        <g transform={`translate(0 ${upperLeg}) rotate(${knee})`}>
          {limb(lowerLeg, legW * 0.86, shade(spec.accent), `ll-${side}`)}
          <g transform={`translate(0 ${lowerLeg}) rotate(${foot})`}>
            <ellipse cx={h * 0.035} cy={h * 0.012} rx={h * 0.085} ry={h * 0.038} fill={INK} stroke={INK} strokeWidth={2} />
          </g>
        </g>
      </g>
    );
  };

  return (
    <g transform={`translate(${x} ${y}) scale(${facing} 1)`} opacity={opacity}>
      <ellipse cx={0} cy={4} rx={h * 0.2} ry={h * 0.035} fill={INK} opacity={0.13} />
      <g transform={`translate(${p.dx} ${p.dy}) scale(${p.scaleX} ${p.scaleY})`}>
        <g transform={`translate(0 ${-leg})`}>
          {legs('L')}
          {legs('R')}
          <g transform={`rotate(${p.torso})`}>
            {torsoShape(spec, tw, torso)}
            {arms('L')}
            {arms('R')}
            <g transform={`translate(0 ${-torso})`}>
              <rect x={-h * 0.05} y={-h * 0.045} width={h * 0.1} height={h * 0.055} fill={spec.skin} stroke={INK} strokeWidth={2.5} />
              <g transform={`translate(${p.headDx} ${p.headDy}) rotate(${p.head})`}>
                {headShape(spec, headW, headH)}
                {hairFor(spec, headW, headH, seed, frame)}
                <g transform={`translate(0 ${-headH / 2})`}>
                  <CartoonFace spec={spec} pose={p} headW={headW} headH={headH} />
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};

export const DogRig: React.FC<{
  pose: Pose;
  x: number;
  y: number;
  facing?: 1 | -1;
  frame?: number;
}> = ({ pose: p, x, y, facing = 1, frame = 0 }) => {
  const h = 150;
  const bodyW = h * 1.1;
  const legH = h * 0.42;
  return (
    <g transform={`translate(${x} ${y}) scale(${facing} 1)`}>
      <ellipse cx={0} cy={2} rx={h * 0.7} ry={h * 0.07} fill={INK} opacity={0.12} />
      <g transform={`translate(${p.dx} ${p.dy})`}>
        <path d={`M ${-bodyW / 2} ${-legH} Q 0 ${-legH * 1.35} ${bodyW / 2} ${-legH} L ${bodyW / 2} ${-legH * 0.5} Q 0 ${-legH * 0.2} ${-bodyW / 2} ${-legH * 0.5} Z`} fill="#B97C5B" stroke={INK} strokeWidth={3} />
        {[-0.38, -0.16, 0.2, 0.42].map((k, i) => (
          <g key={i} transform={`translate(${bodyW * k} ${-legH * 0.55}) rotate(${Math.sin(frame * 0.3 + i) * 8})`}>
            {limb(legH * 0.85, h * 0.06, '#B97C5B', `dog-leg-${i}`)}
          </g>
        ))}
        <g transform={`translate(${bodyW / 2} ${-legH * 1.1}) rotate(${p.head})`}>
          <ellipse cx={0} cy={-h * 0.14} rx={h * 0.22} ry={h * 0.18} fill="#B97C5B" stroke={INK} strokeWidth={3} />
          <path d={`M ${h * 0.1} ${-h * 0.3} l ${h * 0.07} ${-h * 0.16} l ${h * 0.04} ${h * 0.18} Z`} fill="#B97C5B" stroke={INK} strokeWidth={2} />
          <circle cx={h * 0.08} cy={-h * 0.18} r={2.6} fill={INK} />
          <path d={`M ${h * 0.16} ${-h * 0.08} q ${h * 0.06} ${h * 0.04} ${h * 0.12} 0`} stroke={INK} strokeWidth={2} fill="none" />
          <ellipse cx={h * 0.22} cy={-h * 0.12} rx={h * 0.045} ry={h * 0.033} fill={INK} />
        </g>
        <path d={`M ${-bodyW / 2} ${-legH} q ${-h * 0.3} ${-h * 0.3} ${-h * 0.15} ${-h * 0.6}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      </g>
    </g>
  );
};
