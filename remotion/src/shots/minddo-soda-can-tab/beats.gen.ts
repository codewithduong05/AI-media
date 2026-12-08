// AUTO-GENERATED timing contract for the soda-can-tab episode — do not edit by hand.
// Derived from narration-alignment.json (faster-whisper word alignment of the measured
// 36.504 s edge-tts narration) and the storyboard's eleven-scene beat map.
//
// The storyboard's 40 s estimates were retimed to the measured audio. Scene 3 keeps all of
// L3 (beaches / bare feet / animal) and scene 4 takes L4 (ingestion), which matches the
// detailed storyboard scenes and avoids flipping to the x-ray before the beach line ends.
// Scene 7/8 split L7 at its measured clause boundary ("lid," 25.30 -> "tucks" 25.76).

export const F = (s: number): number => Math.round(s * 30);

// ffprobe: 36.504 s. Remotion maps this to Math.round(36.504 * 30) = 1095 frames.
export const MEASURED_DURATION = 36.504;
export const DURATION_FRAMES = 1095;

export const COLORS = {
  bg: '#0d1117',
  glow: '#161b22',
  panel: '#161b22',
  indigo: '#6366F1',
  teal: '#4db8a8',
  green: '#4ecdc4',
  yellow: '#f5d76e',
  pink: '#e8879f',
  text: '#c9d1d9',
  dim: '#8b949e',
  border: '#30363d',
} as const;

export type Scene = {
  id: string;
  label: string;
  color: string;
  start: number;
  end: number;
  inFrame: number;
  outFrame: number;
  voLine: string;
};

const makeScene = (
  id: string,
  label: string,
  color: string,
  start: number,
  end: number,
  voLine: string,
): Scene => ({
  id,
  label,
  color,
  start,
  end,
  inFrame: F(start),
  outFrame: F(end),
  voLine,
});

export const SCENES: Scene[] = [
  makeScene('s1-hook-tab', '1960s', COLORS.yellow, 0.0, 4.88, 'L1'),
  makeScene('s2-ripped-off', 'RIPPED OFF', COLORS.pink, 4.88, 7.54, 'L2'),
  makeScene('s3-beaches', 'ON BEACHES', COLORS.yellow, 7.54, 12.1, 'L3'),
  makeScene('s4-ingestion', 'IN DRINKS', COLORS.pink, 12.1, 16.68, 'L4'),
  makeScene('s5-1975-redesign', 'STAYS ON', COLORS.green, 16.68, 20.48, 'L5'),
  makeScene('s6-tiny-hinge', 'TINY HINGE', COLORS.yellow, 20.48, 24.24, 'L6'),
  makeScene('s7-scored-lid', 'SCORED LID', COLORS.indigo, 24.24, 25.76, 'L7'),
  makeScene('s8-folds-under', 'STILL ON', COLORS.teal, 25.76, 28.06, 'L7'),
  makeScene('s9-litter-gone', 'LITTER GONE', COLORS.teal, 28.06, 30.0, 'L8'),
  makeScene('s10-trade-off', 'TRADE-OFF', COLORS.yellow, 30.0, 32.72, 'L9'),
  makeScene('s11-twist-can-dip', 'CAN DIP', COLORS.yellow, 32.72, MEASURED_DURATION, 'L10'),
];
