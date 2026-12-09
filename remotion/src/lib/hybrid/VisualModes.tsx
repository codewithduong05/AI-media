import React from 'react';
import { Img, staticFile, interpolate, Easing } from 'remotion';
import { evolvePath } from '@remotion/paths';
import { P } from './palette';
import { FONT_DISPLAY, FONT_BODY } from '../../fonts';

const EASE_OUT = Easing.bezier(0.33, 1, 0.68, 1);
const EASE_INOUT = Easing.bezier(0.37, 0, 0.63, 1);
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (p: number, a: number, b: number) => clamp((p - a) / Math.max(0.001, b - a));

export type DiagramSpec = {
  title: string;
  kind: string;
  nodes: { x: number; y: number; w: number; h: number; t: string }[];
  links: { from: number; to: number; label: string }[];
  notes: string[];
};

export const AnimatedArrow: React.FC<{ from: [number, number]; to: [number, number]; progress: number; color?: string }> = ({ from, to, progress, color = P.ink }) => {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const path = `M ${from[0]} ${from[1]} L ${to[0]} ${to[1]}`;
  const { strokeDasharray, strokeDashoffset } = evolvePath(clamp(progress), path);
  const ang = Math.atan2(dy, dx) * 180 / Math.PI;
  return (
    <g>
      <path d={path} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} />
      {progress > 0.82 ? (
        <path d={`M ${to[0]} ${to[1]} L ${to[0] - 18 * Math.cos((ang - 28) * Math.PI / 180)} ${to[1] - 18 * Math.sin((ang - 28) * Math.PI / 180)} M ${to[0]} ${to[1]} L ${to[0] - 18 * Math.cos((ang + 28) * Math.PI / 180)} ${to[1] - 18 * Math.sin((ang + 28) * Math.PI / 180)}`} stroke={color} strokeWidth={4} fill="none" strokeLinecap="round" />
      ) : null}
    </g>
  );
};

export const AnimatedLabel: React.FC<{ x: number; y: number; text: string; progress: number; accent?: boolean }> = ({ x, y, text, progress, accent }) => {
  const width = Math.max(120, text.length * 11 + 28);
  return (
    <g opacity={clamp(progress * 1.5)} transform={`translate(0 ${(1 - clamp(progress * 1.5)) * 12})`}>
      <rect x={x} y={y - 24} width={width} height={42} rx={9} fill={accent ? P.coral : P.chalk} stroke={P.ink} strokeWidth={3} />
      <text x={x + 14} y={y + 4} fontFamily={FONT_BODY} fontSize={22} fontWeight={600} fill={accent ? P.chalk : P.ink}>{text}</text>
    </g>
  );
};

export const Magnifier: React.FC<{ x: number; y: number; r: number; progress: number }> = ({ x, y, r, progress }) => (
  <g opacity={clamp(progress * 2)}>
    <circle cx={x} cy={y} r={r * clamp(progress * 2)} fill="rgba(253,253,247,0.12)" stroke={P.coral} strokeWidth={5} />
    <path d={`M ${x + r * 0.7} ${y + r * 0.7} L ${x + r * 1.25} ${y + r * 1.25}`} stroke={P.coral} strokeWidth={7} strokeLinecap="round" />
  </g>
);

export const ArtifactPanel: React.FC<{ src: string; progress: number; action: string }> = ({ src, progress, action }) => {
  const p = clamp(progress);
  const scale = action === 'crop' ? interpolate(p, [0, 1], [1.14, 1.0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE_INOUT })
    : action === 'highlight' ? interpolate(p, [0, 1], [1.0, 1.06], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE_OUT })
    : 1.02;
  const shift = action === 'pan' ? interpolate(p, [0, 1], [26, -18], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE_INOUT }) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: P.cream, borderRadius: 18 }}>
      <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'contain', transform: `scale(${scale}) translateX(${shift}px)`, padding: 18 }} />
    </div>
  );
};

export const MapPanel: React.FC<{ src: string; progress: number; markers?: { x: number; y: number; label: string }[] }> = ({ src, progress, markers = [] }) => (
  <div style={{ position: 'absolute', inset: 0, background: P.cream, borderRadius: 18, overflow: 'hidden' }}>
    <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 14 }} />
    <svg viewBox="0 0 1000 760" style={{ position: 'absolute', inset: 0 }}>
      {markers.map((m, i) => (
        <g key={i} opacity={clamp(progress * 2 - i * 0.3)}>
          <circle cx={m.x} cy={m.y} r={12} fill={P.coral} stroke={P.chalk} strokeWidth={4} />
          <AnimatedLabel x={m.x + 18} y={m.y + 6} text={m.label} progress={progress - i * 0.3} accent />
        </g>
      ))}
    </svg>
  </div>
);

export const SplitScreen: React.FC<{ left: string; right: string; progress: number; leftLabel: string; rightLabel: string }> = ({ left, right, progress, leftLabel, rightLabel }) => {
  const wipe = interpolate(clamp(progress), [0, 1], [0, 50], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE_INOUT });
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', borderRadius: 18, overflow: 'hidden', background: P.cream }}>
      <div style={{ width: `${wipe}%`, position: 'relative', borderRight: `5px solid ${P.ink}` }}>
        <Img src={staticFile(left)} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        <span style={{ position: 'absolute', top: 12, left: 16, fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 700, color: P.ink, background: P.paper, padding: '4px 12px', border: `3px solid ${P.ink}`, borderRadius: 8 }}>{leftLabel}</span>
      </div>
      <div style={{ width: `${100 - wipe}%`, position: 'relative' }}>
        <Img src={staticFile(right)} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        <span style={{ position: 'absolute', top: 12, right: 16, fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 700, color: P.ink, background: P.paper, padding: '4px 12px', border: `3px solid ${P.ink}`, borderRadius: 8 }}>{rightLabel}</span>
      </div>
    </div>
  );
};

export const HeroImage: React.FC<{ src: string; heading: string; label: string; action: string; progress: number }> = ({ src, heading, label, action, progress }) => {
  const p = clamp(progress);
  const focus = action === 'magnify' ? { x: 705, y: 390, r: 120 } : null;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <ArtifactPanel src={src} progress={p} action={action} />
      <svg viewBox="0 0 1410 790" style={{ position: 'absolute', inset: 0 }}>
        {action === 'arrow' ? <AnimatedArrow from={[210, 640]} to={[820, 280]} progress={p} /> : null}
        {focus ? <Magnifier x={focus.x} y={focus.y} r={focus.r} progress={p} /> : null}
        {action === 'highlight' ? <rect x={340} y={180} width={720} height={430} rx={22} fill="none" stroke={P.coral} strokeWidth={7} opacity={ramp(p, 0.1, 0.55)} style={{ strokeDasharray: 6 }} /> : null}
      </svg>
      <div style={{ position: 'absolute', left: 28, top: 18, background: P.paper, border: `4px solid ${P.ink}`, borderRadius: 10, padding: '8px 18px', fontFamily: FONT_DISPLAY, fontSize: 30, fontWeight: 700, color: P.ink, opacity: ramp(p, 0, 0.3) }}>{heading}</div>
      {label ? <div style={{ position: 'absolute', right: 26, bottom: 20, background: P.coral, color: P.chalk, border: `3px solid ${P.ink}`, borderRadius: 9, padding: '6px 16px', fontFamily: FONT_BODY, fontSize: 24, fontWeight: 600, opacity: ramp(p, 0.35, 0.7) }}>{label}</div> : null}
    </div>
  );
};

export const FourImageGrid: React.FC<{ assets: string[]; heading: string; progress: number; activeIndex: number }> = ({ assets, heading, progress, activeIndex }) => {
  const p = clamp(progress);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: 28, top: 18, background: P.paper, border: `4px solid ${P.ink}`, borderRadius: 10, padding: '8px 18px', fontFamily: FONT_DISPLAY, fontSize: 30, fontWeight: 700, color: P.ink, zIndex: 4 }}>{heading}</div>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 14, padding: 78 }}>
        {assets.slice(0, 4).map((src, i) => {
          const appear = ramp(p, 0.06 + i * 0.16, 0.24 + i * 0.16);
          const active = i === activeIndex % 4;
          return (
            <div key={i} style={{ position: 'relative', overflow: 'hidden', background: P.cream, border: `5px solid ${active ? P.coral : P.ink}`, borderRadius: 14, opacity: appear, transform: `translateY(${(1 - appear) * 26}px) scale(${0.97 + appear * 0.03})` }}>
              <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 10 }} />
              <span style={{ position: 'absolute', left: 10, top: 10, width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', background: active ? P.coral : P.paper, color: active ? P.chalk : P.ink, border: `3px solid ${P.ink}`, borderRadius: '50%', fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700 }}>{i + 1}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const WhiteboardCanvas: React.FC<{ diagram: DiagramSpec; progress: number }> = ({ diagram, progress }) => {
  const p = clamp(progress);
  const nodes = diagram.nodes || [];
  return (
    <div style={{ position: 'absolute', inset: 0, background: P.chalk, border: `5px solid ${P.ink}`, borderRadius: 16, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 28, top: 20, fontFamily: FONT_DISPLAY, fontSize: 34, fontWeight: 700, color: P.ink }}>{diagram.title}</div>
      <div style={{ position: 'absolute', left: 30, top: 68, width: 180, height: 5, background: P.coral, transform: `scaleX(${ramp(p, 0, 0.18)})`, transformOrigin: 'left' }} />
      <svg viewBox="0 0 1100 760" style={{ position: 'absolute', left: 0, top: 60, width: '100%', height: 'calc(100% - 60px)' }}>
        {(diagram.links || []).map((link, i) => {
          const a = nodes[link.from];
          const b = nodes[link.to];
          if (!a || !b) return null;
          const from: [number, number] = b.x >= a.x ? [a.x + a.w, a.y + a.h / 2] : [a.x, a.y + a.h / 2];
          const to: [number, number] = b.x >= a.x ? [b.x, b.y + b.h / 2] : [b.x + b.w, b.y + b.h / 2];
          return <AnimatedArrow key={i} from={from} to={to} progress={ramp(p, 0.18 + i * 0.08, 0.42 + i * 0.08)} color={P.teal} />;
        })}
        {nodes.map((n, i) => {
          const show = ramp(p, 0.005 + i * 0.03, 0.09 + i * 0.03);
          const isNote = n.w > 500 && n.h < 100;
          return (
            <g key={i} opacity={show} transform={`translate(0 ${(1 - show) * 14})`}>
              <rect x={n.x} y={n.y} width={n.w} height={n.h} rx={isNote ? 8 : 16} fill={isNote ? P.cream : P.paper} stroke={P.ink} strokeWidth={isNote ? 3 : 5} />
              {n.t.split('\n').map((line, li) => (
                <text key={li} x={n.x + n.w / 2} y={n.y + n.h / 2 + li * 30 - (n.t.split('\n').length - 1) * 15 + 9} textAnchor="middle" fontFamily={li === 0 ? FONT_DISPLAY : FONT_BODY} fontSize={n.w > 500 ? 28 : 26} fontWeight={700} fill={P.ink}>{line}</text>
              ))}
            </g>
          );
        })}
        {(diagram.notes || []).map((note, i) => <AnimatedLabel key={i} x={60} y={730 - i * 44} text={note} progress={ramp(p, 0.45 + i * 0.1, 0.7 + i * 0.1)} />)}
      </svg>
    </div>
  );
};

export const FullScreenHistoricalScene: React.FC<{ src: string; heading: string; progress: number; caption: string }> = ({ src, heading, progress, caption }) => {
  const p = clamp(progress);
  const scale = interpolate(p, [0, 1], [1.1, 1.0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE_INOUT });
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 18, background: P.ink }}>
      <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.82, transform: `scale(${scale}) translateX(${(1 - p) * 16}px)` }} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${P.ink}22 0%, ${P.ink}00 40%, ${P.ink}BB 100%)` }} />
      <div style={{ position: 'absolute', left: 36, bottom: 34, maxWidth: '82%' }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 54, fontWeight: 800, color: P.chalk, lineHeight: 1.05 }}>{heading}</div>
        <div style={{ marginTop: 10, fontFamily: FONT_BODY, fontSize: 26, color: P.cream, opacity: ramp(p, 0.4, 0.8) }}>{caption}</div>
      </div>
    </div>
  );
};
