import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { evolvePath } from '@remotion/paths';
import { EASE_INOUT, prog } from './shorts';

export type PhotoGrade = 'documentary' | 'clinical' | 'warm' | 'cool' | 'none';

const GRADES: Record<PhotoGrade, string> = {
  documentary: 'contrast(1.08) saturate(0.94) brightness(0.99)',
  clinical: 'contrast(1.12) saturate(0.86) brightness(1.02)',
  warm: 'contrast(1.06) saturate(1.06) sepia(0.10)',
  cool: 'contrast(1.08) saturate(0.90) hue-rotate(-8deg)',
  none: 'none',
};

export const EditedPhoto: React.FC<{
  src: string;
  dur: number;
  at?: number;
  zoom?: readonly [number, number];
  pan?: readonly [number, number];
  panY?: readonly [number, number];
  grade?: PhotoGrade;
  focus?: readonly [number, number];
  spotlight?: { x: number; y: number; radius: number; strength?: number; at?: number; dur?: number };
  dim?: number;
  fadeIn?: number;
  children?: React.ReactNode;
}> = ({
  src, dur, at = 0, zoom = [1, 1.06], pan = [0, 0], panY = [0, 0],
  grade = 'documentary', focus, spotlight, dim = 0, fadeIn = 0, children,
}) => {
  const f = useCurrentFrame();
  const end = at + Math.max(1, dur);
  const p = EASE_INOUT(prog(f, at, end));
  const scale = zoom[0] + (zoom[1] - zoom[0]) * p;
  const tx = pan[0] + (pan[1] - pan[0]) * p;
  const ty = panY[0] + (panY[1] - panY[0]) * p;
  const opacity = fadeIn > 0 ? prog(f, at, at + fadeIn) : 1;
  const spAt = spotlight?.at ?? at;
  const sp = spotlight ? EASE_INOUT(prog(f, spAt, spAt + Math.max(1, spotlight.dur ?? 20))) : 0;
  const spRadius = spotlight ? spotlight.radius * (0.62 + 0.38 * sp) : 0;
  const spStrength = spotlight ? (spotlight.strength ?? 0.58) * sp : 0;

  return (
    <AbsoluteFill style={{ opacity, overflow: 'hidden' }}>
      <Img
        src={staticFile(src)}
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: focus ? `${focus[0]}% ${focus[1]}%` : 'center center',
          transform: `scale(${scale}) translate(${tx}%, ${ty}%)`,
          transformOrigin: 'center center',
          filter: GRADES[grade],
        }}
      />
      {spotlight ? (
        <AbsoluteFill style={{
          pointerEvents: 'none',
          background: `radial-gradient(circle at ${spotlight.x}% ${spotlight.y}%, transparent 0%, transparent ${spRadius}%, rgba(4,6,10,${spStrength}) ${Math.min(100, spRadius + 26)}%)`,
        }}
        />
      ) : null}
      {dim > 0 ? (
        <AbsoluteFill style={{ pointerEvents: 'none', background: `rgba(4,6,10,${dim})` }} />
      ) : null}
      {children}
    </AbsoluteFill>
  );
};

export const HighlightRing: React.FC<{
  x: number;
  y: number;
  rx: number;
  ry: number;
  at?: number;
  dur?: number;
  color?: string;
  width?: number;
  glow?: number;
}> = ({ x, y, rx, ry, at = 0, dur = 18, color = '#f5d76e', width = 6, glow = 14 }) => {
  const f = useCurrentFrame();
  const p = EASE_INOUT(prog(f, at, at + Math.max(1, dur)));
  if (p <= 0.001) return null;
  const d = `M ${x - rx} ${y} A ${rx} ${ry} 0 1 0 ${x + rx} ${y} A ${rx} ${ry} 0 1 0 ${x - rx} ${y} Z`;
  const { strokeDasharray, strokeDashoffset } = evolvePath(p, d);
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }}>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={strokeDasharray}
        strokeDashoffset={strokeDashoffset}
        style={{ filter: `drop-shadow(0 0 ${glow}px ${color})` }}
      />
    </svg>
  );
};

export const CalloutLine: React.FC<{
  from: readonly [number, number];
  to: readonly [number, number];
  at?: number;
  dur?: number;
  color?: string;
  width?: number;
  dot?: boolean;
}> = ({ from, to, at = 0, dur = 16, color = '#ffffff', width = 4, dot = true }) => {
  const f = useCurrentFrame();
  const p = EASE_INOUT(prog(f, at, at + Math.max(1, dur)));
  if (p <= 0.001) return null;
  const d = `M ${from[0]} ${from[1]} L ${to[0]} ${to[1]}`;
  const { strokeDasharray, strokeDashoffset } = evolvePath(p, d);
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }}>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} />
      {dot ? <circle cx={from[0]} cy={from[1]} r={width * 1.8} fill={color} opacity={p} /> : null}
    </svg>
  );
};
