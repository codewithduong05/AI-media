import { Easing } from 'remotion';

export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (t: number, a: number, b: number) => clamp01((t - a) / Math.max(0.0001, b - a));

export const EASE = {
  out: Easing.bezier(0.18, 0.89, 0.32, 1.12),
  inOut: Easing.bezier(0.45, 0.05, 0.55, 0.95),
  soft: Easing.bezier(0.33, 1, 0.68, 1),
  snap: Easing.bezier(0.2, 1.4, 0.4, 1),
} as const;

export const ease = (fn: (t: number) => number, t: number, a: number, b: number) =>
  fn(prog(t, a, b));

export const envelope = (t: number, a: number, b: number, c: number, d: number) =>
  prog(t, a, b) * (1 - prog(t, c, d));

export const seeded = (seed: number): number => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const wobble = (seed: number, frame: number, amplitude: number) =>
  (seeded(seed + Math.floor(frame / 6)) - 0.5) * 2 * amplitude;

export const deg = (r: number) => (r * 180) / Math.PI;
export const rad = (d: number) => (d * Math.PI) / 180;
