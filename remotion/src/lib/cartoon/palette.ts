export const INK = '#24232B';
export const PAPER = '#FFF6E4';
export const CREAM = '#F6E9CF';
export const CHALK = '#FDFDF7';
export const SKIN_WARM = '#F2C6A0';
export const SKIN_DEEP = '#B97C5B';
export const CORAL = '#F06A5C';
export const MUSTARD = '#F2B544';
export const TEAL = '#2EA9A1';
export const SKY = '#8FC7E8';
export const LEAF = '#6BA368';
export const PLUM = '#8A6BBE';

export const shade = (hex: string): string => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * 0.88);
  const g = Math.round(((n >> 8) & 255) * 0.88);
  const b = Math.round((n & 255) * 0.88);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
};

export const light = (hex: string): string => {
  const n = parseInt(hex.slice(1), 16);
  const mix = (v: number) => Math.round(v + (255 - v) * 0.34);
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
};
