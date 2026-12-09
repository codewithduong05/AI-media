import React, { createContext, useContext } from 'react';
import { interpolate } from 'remotion';
import { EASE, ease } from '../rig/motion';

export type CameraKey = {
  frame: number;
  x: number;
  y: number;
  zoom: number;
  cut?: boolean;
};

export type Cam = { x: number; y: number; zoom: number };

const CamCtx = createContext<Cam>({ x: 960, y: 540, zoom: 1 });

export const cameraAt = (keys: CameraKey[], frame: number): Cam => {
  if (keys.length === 0) return { x: 960, y: 540, zoom: 1 };
  const sorted = [...keys].sort((a, b) => a.frame - b.frame);
  if (frame <= sorted[0].frame) return { x: sorted[0].x, y: sorted[0].y, zoom: sorted[0].zoom };
  for (let i = 0; i < sorted.length - 1; i += 1) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const t = b.cut ? 1 : ease(EASE.inOut, frame, a.frame, b.frame);
      return {
        x: interpolate(t, [0, 1], [a.x, b.x]),
        y: interpolate(t, [0, 1], [a.y, b.y]),
        zoom: interpolate(t, [0, 1], [a.zoom, b.zoom]),
      };
    }
  }
  const last = sorted[sorted.length - 1];
  return { x: last.x, y: last.y, zoom: last.zoom };
};

export const CameraStage: React.FC<{
  keys: CameraKey[];
  frame: number;
  children: React.ReactNode;
}> = ({ keys, frame, children }) => {
  const cam = cameraAt(keys, frame);
  return (
    <CamCtx.Provider value={cam}>
      <g transform={`translate(960 540) scale(${cam.zoom}) translate(${-cam.x} ${-cam.y})`}>
        {children}
      </g>
    </CamCtx.Provider>
  );
};

export const ParallaxLayer: React.FC<{
  depth: number;
  children: React.ReactNode;
}> = ({ depth, children }) => {
  const cam = useContext(CamCtx);
  const dx = cam.x * (1 - depth);
  const dy = cam.y * (1 - depth);
  return <g transform={`translate(${dx} ${dy})`}>{children}</g>;
};

export const useCam = (): Cam => useContext(CamCtx);
