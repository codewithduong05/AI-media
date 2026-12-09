import { approach, easeInOut, easeOut, pulse, wave } from '../animation/easing';
import type { HeadMotionName, PosePatch, TimedPose } from './types';

export const HEAD_MOTIONS: Record<HeadMotionName, TimedPose> = {
  none: { duration: 30, sample: () => ({}) },

  nod: {
    duration: 48,
    sample: (t) => ({ head: Math.sin(t * Math.PI * 2) * 16 * pulse(t, 0.1, 0.9), headDy: Math.abs(Math.sin(t * Math.PI * 2)) * 3 }),
  },

  shake: {
    duration: 54,
    sample: (t) => ({ head: wave(t, 2.5) * 15 * pulse(t, 0.08, 0.92), headDx: wave(t, 2.5) * 3 }),
  },

  tiltLeft: { duration: 60, sample: (t) => ({ head: -22 * approach(t, 0.35), headDx: -5 * approach(t, 0.35), torso: -2 * approach(t) }) },
  tiltRight: { duration: 60, sample: (t) => ({ head: 22 * approach(t, 0.35), headDx: 5 * approach(t, 0.35), torso: 2 * approach(t) }) },

  lookUp: { duration: 56, sample: (t) => ({ lookY: -1 * approach(t), head: -11 * approach(t), headDy: -3 * approach(t) }) },
  lookDown: { duration: 56, sample: (t) => ({ lookY: 1 * approach(t), head: 12 * approach(t), headDy: 4 * approach(t) }) },
  lookLeft: { duration: 56, sample: (t) => ({ lookX: -1 * approach(t), headDx: -7 * approach(t), head: -5 * approach(t) }) },
  lookRight: { duration: 56, sample: (t) => ({ lookX: 1 * approach(t), headDx: 7 * approach(t), head: 5 * approach(t) }) },

  quickReaction: {
    duration: 30,
    sample: (t) => {
      const k = easeOut(Math.min(1, t / 0.12));
      const settle = easeInOut(Math.max(0, (t - 0.45) / 0.55));
      return { head: -20 * k * (1 - settle * 0.55), headDy: -9 * k * (1 - settle), lookY: -0.8 * k * (1 - settle), torso: -8 * k * (1 - settle * 0.6) };
    },
  },

  slowReaction: {
    duration: 96,
    sample: (t) => ({ head: -14 * easeInOut(t), headDy: -6 * easeInOut(t), lookY: -0.7 * easeInOut(t), torso: -5 * easeInOut(t) }),
  },

  headTurn: {
    duration: 72,
    sample: (t) => {
      const turn = easeInOut(Math.min(1, t / 0.5));
      return { headDx: 12 * turn, head: 6 * turn, lookX: 0.9 * turn, torso: 3 * turn };
    },
  },

  naturalIdle: {
    duration: 180,
    sample: (t) => ({
      head: Math.sin(t * Math.PI * 4) * 2.2,
      headDx: Math.sin(t * Math.PI * 2 + 0.6) * 1.8,
      lookX: Math.sin(t * Math.PI * 2 + 1.4) * 0.18,
      lookY: Math.sin(t * Math.PI * 6 + 0.3) * 0.1,
      torso: Math.sin(t * Math.PI * 2) * 0.8,
    }),
  },
};

export const HEAD_NAMES = Object.keys(HEAD_MOTIONS) as HeadMotionName[];

export const headLabel = (name: HeadMotionName): string =>
  name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase());

export const headPatch = (name: HeadMotionName, t: number): PosePatch => HEAD_MOTIONS[name].sample(t);
