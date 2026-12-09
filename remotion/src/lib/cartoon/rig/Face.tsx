import React from 'react';
import { INK, CHALK, light } from '../palette';
import { MouthShape, Pose, CharacterSpec } from './types';

export const mouthPath = (shape: MouthShape, cx: number, cy: number, w: number): string => {
  const h = w * 0.34;
  switch (shape) {
    case 'closed': return `M ${cx - w / 2} ${cy} Q ${cx} ${cy + h * 0.28} ${cx + w / 2} ${cy}`;
    case 'slight': return `M ${cx - w / 2} ${cy} Q ${cx} ${cy + h * 0.9} ${cx + w / 2} ${cy}`;
    case 'open': return `M ${cx - w / 2} ${cy} Q ${cx} ${cy + h * 1.9} ${cx + w / 2} ${cy} Z`;
    case 'wide': return `M ${cx - w / 2} ${cy} Q ${cx} ${cy + h * 3.1} ${cx + w / 2} ${cy} Z`;
    case 'smile': return `M ${cx - w / 2} ${cy - h * 0.2} Q ${cx} ${cy + h * 1.8} ${cx + w / 2} ${cy - h * 0.2}`;
    case 'frown': return `M ${cx - w / 2} ${cy + h * 0.5} Q ${cx} ${cy - h * 1.2} ${cx + w / 2} ${cy + h * 0.5}`;
    default: return `M ${cx - w / 2} ${cy} L ${cx + w / 2} ${cy}`;
  }
};

export const CartoonFace: React.FC<{
  spec: CharacterSpec;
  pose: Pose;
  headW: number;
  headH: number;
}> = ({ spec, pose, headW, headH }) => {
  const eyeY = -headH * 0.04;
  const eyeX = headW * 0.21;
  const open = Math.max(0.06, pose.eyeOpen);
  const squint = pose.expression === 'laugh' || pose.expression === 'sad';
  const pupilX = pose.lookX * headW * 0.055;
  const pupilY = pose.lookY * headH * 0.05;
  const browLift = pose.brow * headH * 0.055;
  const browTilt = pose.brow * 9;
  const mouthW = headW * 0.3;
  const mouthY = headH * 0.27;
  const glassesColor = INK;

  const eye = (side: -1 | 1) => {
    const x = side * eyeX;
    if (squint) {
      return (
        <path
          key={`eye-${side}`}
          d={`M ${x - headW * 0.09} ${eyeY} Q ${x} ${eyeY + headH * 0.07} ${x + headW * 0.09} ${eyeY}`}
          fill="none" stroke={INK} strokeWidth={Math.max(1.5, headH * 0.014)} strokeLinecap="round"
        />
      );
    }
    return (
      <g key={`eye-${side}`}>
        <ellipse cx={x} cy={eyeY} rx={headW * 0.115} ry={headH * 0.115 * open} fill={CHALK} stroke={INK} strokeWidth={Math.max(1.5, headH * 0.013)} />
        {open > 0.3 && (
          <>
            <circle cx={x + pupilX} cy={eyeY + pupilY} r={headW * (pose.expression === 'scared' ? 0.042 : 0.055)} fill={INK} />
            <circle cx={x + pupilX - headW * 0.015} cy={eyeY + pupilY - headH * 0.02} r={headW * 0.015} fill="#FFFFFF" />
          </>
        )}
      </g>
    );
  };

  const brow = (side: -1 | 1) => {
    const x = side * eyeX;
    const y = eyeY - headH * 0.19 - (pose.brow > 0 ? browLift : -browLift * 0.4);
    const tilt = side * browTilt;
    return (
      <path
        key={`brow-${side}`}
        d={`M ${x - headW * 0.1} ${y - tilt * 0.5} Q ${x} ${y - tilt} ${x + headW * 0.1} ${y + tilt * 0.2}`}
        fill="none" stroke={INK} strokeWidth={Math.max(1.6, headH * 0.02)} strokeLinecap="round"
      />
    );
  };

  const glasses = () => {
    if (spec.glasses === 'none') return null;
    const r = headW * 0.15;
    if (spec.glasses === 'round') {
      return (
        <g key="glasses" fill="none" stroke={glassesColor} strokeWidth={Math.max(1.6, headH * 0.016)}>
          <circle cx={-eyeX} cy={eyeY} r={r} />
          <circle cx={eyeX} cy={eyeY} r={r} />
          <path d={`M ${-eyeX + r} ${eyeY + r * 0.2} Q 0 ${eyeY + r * 0.55} ${eyeX - r} ${eyeY + r * 0.2}`} />
        </g>
      );
    }
    return (
      <g key="glasses" fill="none" stroke={glassesColor} strokeWidth={Math.max(1.6, headH * 0.016)}>
        <rect x={-eyeX - r} y={eyeY - r * 0.8} rx={3} ry={3} width={r * 2} height={r * 1.6} />
        <rect x={eyeX - r} y={eyeY - r * 0.8} rx={3} ry={3} width={r * 2} height={r * 1.6} />
        <path d={`M ${-eyeX + r} ${eyeY} L ${eyeX - r} ${eyeY}`} />
      </g>
    );
  };

  return (
    <g>
      {brow(-1)}
      {brow(1)}
      {eye(-1)}
      {eye(1)}
      {glasses()}
      <path
        d={`M ${headW * 0.02} ${eyeY + headH * 0.1} q ${headW * 0.05} ${headH * 0.06} ${-headW * 0.01} ${headH * 0.1}`}
        fill="none" stroke={INK} strokeWidth={Math.max(1.2, headH * 0.012)} strokeLinecap="round"
      />
      <path d={mouthPath(pose.mouth, 0, mouthY, mouthW)} fill={pose.mouth === 'open' || pose.mouth === 'wide' ? INK : 'none'} stroke={INK} strokeWidth={Math.max(1.5, headH * 0.013)} strokeLinecap="round" strokeLinejoin="round" />
      {pose.expression === 'sad' && (
        <g fill="#8FC7E8" stroke={INK} strokeWidth={1}>
          <ellipse cx={-eyeX - headW * 0.06} cy={eyeY + headH * 0.09} rx={headW * 0.025} ry={headH * 0.05} />
          <ellipse cx={eyeX + headW * 0.04} cy={eyeY + headH * 0.13} rx={headW * 0.02} ry={headH * 0.04} />
        </g>
      )}
      {pose.expression === 'scared' && (
        <path d={`M ${headW * 0.36} ${-headH * 0.3} q ${headW * 0.06} ${headH * 0.12} 0 ${headH * 0.18} q ${-headW * 0.06} ${-headH * 0.06} 0 ${-headH * 0.18}`} fill={light('#8FC7E8')} stroke={INK} strokeWidth={1.2} />
      )}
      {pose.expression === 'laugh' && (
        <g fill={light('#F06A5C')}>
          <circle cx={-headW * 0.31} cy={eyeY - headH * 0.12} r={headW * 0.03} />
          <circle cx={headW * 0.31} cy={eyeY - headH * 0.16} r={headW * 0.025} />
        </g>
      )}
    </g>
  );
};
