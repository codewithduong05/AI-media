import React from 'react';
import { COLORS, DIM } from './anatomy';
import { mouthGeometry } from './mouths';
import type { CharacterPose, EyeShape } from './types';

const eyeMarkup = (pose: CharacterPose, side: -1 | 1, eyeX: number, eyeY: number, shape: EyeShape) => {
  const x = side * eyeX;
  const open = Math.max(0.08, pose.eyeOpen);
  const pupilX = pose.lookX * 5.2;
  const pupilY = pose.lookY * 4;
  const sw = 3;

  if (shape === 'closed') {
    return <path key={`eye${side}`} d={`M ${x - 12} ${eyeY + 2} Q ${x} ${eyeY + 10} ${x + 12} ${eyeY + 2}`} fill="none" stroke={COLORS.ink} strokeWidth={sw} strokeLinecap="round" />;
  }
  if (shape === 'squint' || shape === 'cry') {
    return (
      <g key={`eye${side}`}>
        <path d={`M ${x - 12} ${eyeY - 1} Q ${x} ${eyeY + 9} ${x + 12} ${eyeY - 1}`} fill="none" stroke={COLORS.ink} strokeWidth={sw} strokeLinecap="round" />
        <ellipse cx={x} cy={eyeY + 3} rx={9} ry={4.6 * open} fill={COLORS.white} stroke={COLORS.ink} strokeWidth={2} />
        <circle cx={x + pupilX * 0.7} cy={eyeY + 3 + pupilY * 0.5} r={3.4} fill={COLORS.ink} />
      </g>
    );
  }
  const wide = shape === 'wide' || shape === 'shock';
  const rx = wide ? 14 : 11.5;
  const ry = (wide ? 14 : 11.5) * open;
  const pr = shape === 'shock' ? 3.6 : 5.4;
  return (
    <g key={`eye${side}`}>
      <ellipse cx={x} cy={eyeY} rx={rx} ry={ry} fill={COLORS.white} stroke={COLORS.ink} strokeWidth={sw} />
      {open > 0.25 && (
        <>
          <circle cx={x + pupilX} cy={eyeY + pupilY} r={pr} fill={COLORS.ink} />
          <circle cx={x + pupilX - pr * 0.36} cy={eyeY + pupilY - pr * 0.42} r={pr * 0.34} fill={COLORS.white} />
        </>
      )}
    </g>
  );
};

export const Head: React.FC<{ pose: CharacterPose; frame: number }> = ({ pose, frame }) => {
  const { headH: hh, headW: hw, eyeX, mouthW } = DIM;
  const eyeY = -hh * 0.02;
  const sway = Math.sin(frame * 0.06) * 1.3;

  const eyeShapeFor = (side: -1 | 1): EyeShape => {
    if (pose.eyeShape === 'winkL' && side === -1) return 'closed';
    if (pose.eyeShape === 'winkR' && side === 1) return 'closed';
    return pose.eyeShape;
  };

  const brow = (side: -1 | 1) => {
    const lift = side === -1 ? pose.browL : pose.browR;
    const tilt = side === -1 ? pose.browTiltL : pose.browTiltR;
    const y = eyeY - hh * 0.26 - lift;
    const innerY = y - tilt * 0.5;
    const outerY = y + tilt * 0.5;
    const x = side * eyeX;
    const d = side === -1
      ? `M ${x - 14} ${outerY} Q ${x} ${y - tilt * 0.85 - 2} ${x + 14} ${innerY}`
      : `M ${x - 14} ${innerY} Q ${x} ${y - tilt * 0.85 - 2} ${x + 14} ${outerY}`;
    return <path key={`brow${side}`} d={d} fill="none" stroke={COLORS.ink} strokeWidth={4.6} strokeLinecap="round" />;
  };

  const mg = mouthGeometry(pose.mouth, mouthW);

  return (
    <g>
      <ellipse cx={-hw * 0.5 - 2} cy={-hh * 0.48} rx={6} ry={10} fill={COLORS.skin} stroke={COLORS.ink} strokeWidth={3} />
      <ellipse cx={hw * 0.5 + 2} cy={-hh * 0.48} rx={6} ry={10} fill={COLORS.skin} stroke={COLORS.ink} strokeWidth={3} />

      <rect x={-hw / 2} y={-hh} width={hw} height={hh} rx={hh * 0.42} fill={COLORS.skin} stroke={COLORS.ink} strokeWidth={4} />
      <path d={`M ${-hw * 0.46} ${-hh * 0.72} Q ${-hw * 0.3} ${-hh * 1.02} ${-hw * 0.02} ${-hh * 0.84} Q ${hw * 0.22} ${-hh * 1.08} ${hw * 0.44} ${-hh * 0.74}`} fill="none" stroke={COLORS.hair} strokeWidth={hh * 0.13} strokeLinecap="round" />
      <path d={`M ${hw * 0.02} ${-hh * 0.94} q ${hw * 0.14} ${-hh * 0.23 + sway} ${hw * 0.27} ${-hh * 0.03}`} fill="none" stroke={COLORS.hair} strokeWidth={hh * 0.1} strokeLinecap="round" />

      <g transform={`translate(0 ${-hh / 2})`}>
        {brow(-1)}
        {brow(1)}
        {eyeMarkup(pose, -1, eyeX, eyeY, eyeShapeFor(-1))}
        {eyeMarkup(pose, 1, eyeX, eyeY, eyeShapeFor(1))}

        <path d={`M 1 ${eyeY + 7} q 6 ${hh * 0.07} -2 ${hh * 0.1}`} fill="none" stroke={COLORS.ink} strokeWidth={2.6} strokeLinecap="round" />

        {pose.blush > 0 && (
          <g opacity={Math.min(0.65, pose.blush * 0.55)} fill={COLORS.cheek}>
            <ellipse cx={-eyeX * 1.65} cy={eyeY + hh * 0.16} rx={11} ry={6} />
            <ellipse cx={eyeX * 1.65} cy={eyeY + hh * 0.16} rx={11} ry={6} />
          </g>
        )}

        {pose.tears > 0 && (
          <g opacity={Math.min(1, pose.tears)}>
            <path d={`M ${-eyeX} ${eyeY + 8} Q ${-eyeX - 2} ${eyeY + 24} ${-eyeX - 1} ${eyeY + 40}`} fill="none" stroke={COLORS.tear} strokeWidth={5} strokeLinecap="round" />
            <ellipse cx={-eyeX - 1} cy={eyeY + 44} rx={5} ry={8} fill={COLORS.tear} stroke={COLORS.ink} strokeWidth={1.5} />
            <path d={`M ${eyeX} ${eyeY + 8} Q ${eyeX + 3} ${eyeY + 20} ${eyeX + 2} ${eyeY + 32}`} fill="none" stroke={COLORS.tear} strokeWidth={4} strokeLinecap="round" />
          </g>
        )}

        {pose.sweat > 0 && (
          <g opacity={Math.min(1, pose.sweat)}>
            <path d={`M ${hw * 0.43} ${-hh * 0.2} q 9 12 0 18 q -9 -6 0 -18 Z`} fill={COLORS.sweat} stroke={COLORS.ink} strokeWidth={1.6} />
          </g>
        )}

        <g transform={`translate(0 ${DIM.mouthY})`}>
          <path d={mg.d} fill={mg.fill ? COLORS.ink : 'none'} stroke={COLORS.ink} strokeWidth={3.2 * (mg.strokeWidthScale ?? 1)} strokeLinecap="round" strokeLinejoin="round" />
          {mg.inner && <path d={mg.inner} fill={mg.innerFill ?? 'none'} stroke={mg.innerFill === '#FFFFFF' ? 'none' : COLORS.ink} strokeWidth={1.6} />}
        </g>
      </g>
    </g>
  );
};
