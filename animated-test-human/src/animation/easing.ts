export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
export const prog = (t: number, a: number, b: number) => clamp01((t - a) / Math.max(0.0001, b - a));

export const linear = (t: number) => clamp01(t);
export const easeIn = (t: number) => Math.pow(clamp01(t), 3);
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutBack = (t: number) => {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export const easeOutElastic = (t: number) => {
  const x = clamp01(t);
  if (x === 0 || x === 1) return x;
  const c4 = (2 * Math.PI) / 3;
  return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * c4) + 1;
};

export const envelope = (t: number, a: number, b: number, c: number, d: number) => prog(t, a, b) * (1 - prog(t, c, d));
export const pulse = (t: number, a = 0.15, b = 0.85) => envelope(t, 0, a, b, 1);
export const wave = (t: number, cycles = 1) => Math.sin(clamp01(t) * Math.PI * 2 * cycles);
export const approach = (t: number, peak = 0.35) => {
  const x = clamp01(t);
  return x < peak ? easeOut(x / peak) : 1 - easeInOut((x - peak) / (1 - peak));
};
