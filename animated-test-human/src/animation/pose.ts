import { clamp01, lerp } from '../animation/easing';
import type { CharacterPose, PosePatch } from '../character/types';
import { basePose } from '../character/anatomy';

export const withPatch = (base: CharacterPose, patch: PosePatch): CharacterPose => ({ ...base, ...patch });

export const blendPose = (a: CharacterPose, b: CharacterPose, t: number): CharacterPose => {
  const k = clamp01(t);
  const out: CharacterPose = { ...a };
  (Object.keys(a) as (keyof CharacterPose)[]).forEach((key) => {
    const av = a[key];
    const bv = b[key];
    if (typeof av === 'number' && typeof bv === 'number') {
      (out as unknown as Record<string, number>)[key] = lerp(av, bv, k);
    } else if (k >= 0.5) {
      (out as unknown as Record<string, unknown>)[key] = bv;
    }
  });
  return out;
};

export const poseFrom = (patch: PosePatch): CharacterPose => withPatch(basePose(), patch);

export const breathing = (frame: number, amount = 1): PosePatch => {
  const phase = frame * 0.055;
  return {
    scaleY: 1 + Math.sin(phase) * 0.012 * amount,
    scaleX: 1 - Math.sin(phase) * 0.006 * amount,
    dy: -Math.sin(phase) * 1.6 * amount,
    torso: Math.sin(phase) * 0.7 * amount,
  };
};

export const idleSway = (frame: number): PosePatch => ({
  dx: Math.sin(frame * 0.018) * 1.4,
  head: Math.sin(frame * 0.024 + 1) * 1.2,
  headDy: Math.sin(frame * 0.031) * 0.8,
});

export const applyBlink = (pose: CharacterPose, frame: number, double = false): CharacterPose => {
  const cycle = 168;
  const f = frame % cycle;
  const blink = (offset: number) => f >= offset && f < offset + 4;
  const closed = blink(80) || (double && blink(90));
  if (!closed) return pose;
  if (pose.eyeShape === 'closed' || pose.eyeShape === 'cry') return pose;
  return { ...pose, eyeShape: 'closed' };
};

export const talkingMouth = (frame: number): import('../character/types').MouthState => {
  const cycle = [12, 8, 6, 10, 7, 9, 14];
  const states: import('../character/types').MouthState[] = ['talkA', 'talkE', 'talkM', 'talkO', 'talkL', 'talkFV', 'rest'];
  let f = frame % cycle.reduce((a, b) => a + b, 0);
  for (let i = 0; i < cycle.length; i++) {
    if (f < cycle[i]) return states[i];
    f -= cycle[i];
  }
  return 'rest';
};
