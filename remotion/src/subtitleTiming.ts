import { interpolate } from 'remotion';

/**
 * Subtitle fade timing that can never produce an invalid Remotion inputRange.
 *
 * B-19: `fade` used a hard-coded 6-frame ramp. For a cue shorter than ~12
 * frames the range `[from, from + 6, to - 6, to]` stopped increasing and
 * `interpolate` threw, taking the whole render down. The fade is now clamped
 * to a third of the cue, and cues too short to fade simply stay fully opaque.
 */

/** Number of frames used for each edge of the fade. 0 means "no fade". */
export const subtitleFadeLength = (from: number, to: number, maxFade = 6): number => {
  const span = Math.floor(to - from);
  if (span <= 0) return 0;
  // `floor(span / 3)` keeps [from, from+len, to-len, to] strictly increasing:
  // len <= span/3 < span/2.
  return Math.max(0, Math.min(maxFade, Math.floor(span / 3)));
};

/** Opacity for one frame of a subtitle cue. Always safe to call. */
export const subtitleFadeOpacity = (frame: number, from: number, to: number, maxFade = 6): number => {
  const len = subtitleFadeLength(from, to, maxFade);
  if (len <= 0) return 1;
  return interpolate(frame, [from, from + len, to - len, to], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};
