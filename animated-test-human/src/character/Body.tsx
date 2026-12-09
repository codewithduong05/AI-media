import React from 'react';
import { COLORS, DIM } from './anatomy';
import { Head } from './Head';
import type { CharacterPose, HandMode } from './types';

const limb = (len: number, w: number, fill: string, key: string) => (
  <path
    key={key}
    d={`M ${-w / 2} 0 Q ${-w / 2 - 2} ${len / 2} ${-w / 2 + 0.6} ${len} L ${w / 2 - 0.6} ${len} Q ${w / 2 + 2} ${len / 2} ${w / 2} 0 Z`}
    fill={fill} stroke={COLORS.ink} strokeWidth={4} strokeLinejoin="round"
  />
);

const hand = (r: number, mode: HandMode, key: string) => {
  if (mode === 'fist' || mode === 'thumbsUp' || mode === 'point') {
    return (
      <g key={key}>
        <rect x={-r * 0.85} y={-r * 0.2} width={r * 1.7} height={r * 1.7} rx={r * 0.55} fill={COLORS.skin} stroke={COLORS.ink} strokeWidth={2.8} />
        <path d={`M ${-r * 0.5} ${r * 0.35} l ${r * 0.95} 0 M ${-r * 0.45} ${r * 0.72} l ${r * 0.85} 0`} stroke={COLORS.ink} strokeWidth={1.8} strokeLinecap="round" />
        {mode === 'point' && (
          <path d={`M ${-r * 0.2} ${r * 1.25} L ${-r * 0.2} ${r * 2.35} Q ${r * 0.05} ${r * 2.6} ${r * 0.3} ${r * 2.35} L ${r * 0.3} ${r * 1.25} Z`} fill={COLORS.skin} stroke={COLORS.ink} strokeWidth={2.6} strokeLinejoin="round" />
        )}
        {mode === 'thumbsUp' && (
          <path d={`M ${-r * 0.75} ${r * 0.2} Q ${-r * 1.75} ${-r * 0.45} ${-r * 1.35} ${-r * 1.25} Q ${-r * 0.95} ${-r * 1.6} ${-r * 0.72} ${-r * 0.85} Z`} fill={COLORS.skin} stroke={COLORS.ink} strokeWidth={2.6} strokeLinejoin="round" />
        )}
      </g>
    );
  }
  return (
    <g key={key}>
      <ellipse cx={0} cy={r * 0.38} rx={r} ry={r * 0.92} fill={COLORS.skin} stroke={COLORS.ink} strokeWidth={2.8} />
      <path d={`M ${-r * 0.52} ${r * 1.08} l ${r * 0.2} ${r * 0.52} M ${r * 0.04} ${r * 1.14} l ${r * 0.1} ${r * 0.54} M ${r * 0.57} ${r * 1} l ${r * 0.06} ${r * 0.5}`} fill="none" stroke={COLORS.ink} strokeWidth={1.9} strokeLinecap="round" />
    </g>
  );
};

export const Body: React.FC<{ pose: CharacterPose; frame: number }> = ({ pose: p, frame }) => {
  const d = DIM;
  const tw = d.torsoW;

  const arm = (side: 'L' | 'R') => {
    const s = side === 'L' ? -1 : 1;
    const upper = side === 'L' ? p.uaL : p.uaR;
    const fore = side === 'L' ? p.faL : p.faR;
    const handRot = side === 'L' ? p.handL : p.handR;
    const mode = side === 'L' ? p.handModeL : p.handModeR;
    return (
      <g transform={`translate(${s * d.shoulderX} ${-d.torso * 0.88}) rotate(${upper})`}>
        {limb(d.upperArm, d.armW, COLORS.shirt, `ua${side}`)}
        <g transform={`translate(0 ${d.upperArm}) rotate(${fore})`}>
          {limb(d.foreArm, d.armW * 0.86, COLORS.skin, `fa${side}`)}
          <g transform={`translate(0 ${d.foreArm}) rotate(${handRot})`}>
            {hand(d.handR, mode, `hand${side}`)}
          </g>
        </g>
      </g>
    );
  };

  const leg = (side: 'L' | 'R') => {
    const s = side === 'L' ? -1 : 1;
    const hip = side === 'L' ? p.hipL : p.hipR;
    const knee = side === 'L' ? p.kneeL : p.kneeR;
    const foot = side === 'L' ? p.footL : p.footR;
    return (
      <g transform={`translate(${s * tw * 0.42} 0) rotate(${hip})`}>
        {limb(d.upperLeg, d.legW, COLORS.trousers, `ul${side}`)}
        <g transform={`translate(0 ${d.upperLeg}) rotate(${knee})`}>
          {limb(d.lowerLeg, d.legW * 0.86, COLORS.trousersShade, `ll${side}`)}
          <g transform={`translate(0 ${d.lowerLeg}) rotate(${foot})`}>
            <ellipse cx={d.height * 0.035} cy={d.height * 0.012} rx={d.height * 0.085} ry={d.height * 0.038} fill={COLORS.shoes} stroke={COLORS.ink} strokeWidth={2.5} />
          </g>
        </g>
      </g>
    );
  };

  return (
    <g>
      <g transform={`translate(0 ${-d.leg})`}>
        {leg('L')}
        {leg('R')}

        <g transform={`rotate(${p.torso})`}>
          <path
            d={`M ${-tw} 0 Q ${-tw * 1.14} ${-d.torso * 0.55} ${-tw * 0.86} ${-d.torso} L ${tw * 0.86} ${-d.torso} Q ${tw * 1.14} ${-d.torso * 0.55} ${tw} 0 Z`}
            fill={COLORS.shirt} stroke={COLORS.ink} strokeWidth={4} strokeLinejoin="round"
          />
          <path d={`M ${tw * 0.18} ${-d.torso * 0.92} Q ${tw * 0.78} ${-d.torso * 0.52} ${tw * 0.62} 0`} fill="none" stroke={COLORS.shirtShade} strokeWidth={7} />
          <path d={`M ${-tw * 0.5} ${-d.torso * 0.92} Q 0 ${-d.torso * 0.62} ${tw * 0.5} ${-d.torso * 0.92}`} fill="none" stroke={COLORS.collar} strokeWidth={9} strokeLinecap="round" />
          <path d={`M ${-tw * 0.34} ${-d.torso * 0.66} Q 0 ${-d.torso * 0.4} ${tw * 0.34} ${-d.torso * 0.66}`} fill="none" stroke={COLORS.scarf} strokeWidth={7} strokeLinecap="round" />

          {arm('L')}
          {arm('R')}

          <g transform={`translate(0 ${-d.torso})`}>
            <rect x={-d.height * 0.05} y={-d.height * 0.045} width={d.height * 0.1} height={d.height * 0.055} fill={COLORS.skin} stroke={COLORS.ink} strokeWidth={2.5} />
            <g transform={`translate(${p.headDx} ${p.headDy}) rotate(${p.head})`}>
              <Head pose={p} frame={frame} />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};
