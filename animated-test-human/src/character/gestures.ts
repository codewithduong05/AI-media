import { clamp01, easeOut, envelope, wave } from '../animation/easing';
import type { GestureName, PosePatch, TimedPose } from './types';

const rise = (t: number, patch: PosePatch, k = 0.26): PosePatch => {
  const s = easeOut(clamp01(t / k));
  const out: Record<string, unknown> = {};
  Object.entries(patch).forEach(([key, value]) => {
    if (key === 'scaleX' || key === 'scaleY') out[key] = 1 + ((value as number) - 1) * s;
    else if (typeof value === 'number') out[key] = value * s;
    else if (s > 0.45) out[key] = value;
  });
  return out as PosePatch;
};

export const GESTURES: Record<GestureName, TimedPose> = {
  none: { duration: 30, sample: () => ({}) },

  idleBreathing: {
    duration: 120,
    sample: (t) => ({
      scaleY: 1 + Math.sin(t * Math.PI * 4) * 0.012,
      scaleX: 1 - Math.sin(t * Math.PI * 4) * 0.006,
      dy: -Math.sin(t * Math.PI * 4) * 1.6,
      torso: Math.sin(t * Math.PI * 4) * 0.7,
      head: Math.sin(t * Math.PI * 4 + 0.8) * 1.1,
    }),
  },

  standing: {
    duration: 90,
    sample: (t) => ({ dx: Math.sin(t * Math.PI * 2) * 1.2, head: Math.sin(t * Math.PI * 2 + 1) * 0.9, torso: Math.sin(t * Math.PI * 2) * 0.5 }),
  },

  walk: {
    duration: 30,
    sample: (t) => {
      const s = Math.sin(t * Math.PI * 2);
      return {
        hipL: s * 19, hipR: -s * 19,
        kneeL: Math.max(0, -s) * 24, kneeR: Math.max(0, s) * 24,
        footL: -s * 7, footR: s * 7,
        uaL: -s * 15, uaR: s * 15,
        dy: -Math.abs(s) * 3, torso: 2,
      };
    },
  },

  run: {
    duration: 22,
    sample: (t) => {
      const s = Math.sin(t * Math.PI * 2);
      return {
        hipL: s * 30, hipR: -s * 30,
        kneeL: Math.max(0, -s) * 38, kneeR: Math.max(0, s) * 38,
        footL: -s * 10, footR: s * 10,
        uaL: -s * 27 - 18, uaR: s * 27 + 18,
        faL: -40, faR: 40,
        dy: -Math.abs(s) * 9, torso: -12, head: -5, scaleY: 1.02,
      };
    },
  },

  jump: {
    duration: 54,
    sample: (t) => {
      if (t < 0.18) { const k = easeOut(t / 0.18); return { scaleY: 1 - 0.1 * k, scaleX: 1 + 0.06 * k, dy: 3 * k, kneeL: 22 * k, kneeR: 22 * k, uaL: 20 * k, uaR: -20 * k }; }
      if (t < 0.72) { const k = Math.sin(((t - 0.18) / 0.54) * Math.PI); return { dy: -78 * k, scaleY: 1 + 0.05 * k, kneeL: 42 * k, kneeR: 42 * k, uaL: -150 * k, uaR: 150 * k, head: -4 * k }; }
      const k = Math.sin(((t - 0.72) / 0.28) * Math.PI * 0.5);
      return { scaleY: 1 - 0.08 * k, scaleX: 1 + 0.04 * k, dy: 2 * k, kneeL: 18 * k, kneeR: 18 * k };
    },
  },

  wave: {
    duration: 48,
    sample: (t) => {
      const k = Math.min(1, t / 0.18);
      return {
        uaR: -156 * easeOut(k),
        faR: wave(t, 3) * 24 * k,
        handR: wave(t, 3) * 12 * k,
        torso: -2 * k, head: -2 * k,
      };
    },
  },

  pointLeft: { duration: 52, sample: (t) => rise(t, { uaL: 104, faL: -2, handModeL: 'point', torso: -3, head: -3, lookX: -0.5 }) },
  pointRight: { duration: 52, sample: (t) => rise(t, { uaR: -104, faR: 2, handModeR: 'point', torso: 3, head: -3, lookX: 0.5 }) },
  pointUp: { duration: 52, sample: (t) => rise(t, { uaR: -176, faR: 0, handModeR: 'point', head: -8, lookY: -0.7, dy: -2 }) },
  pointDown: { duration: 52, sample: (t) => rise(t, { uaR: -16, faR: 0, handModeR: 'point', head: 9, lookY: 0.7, torso: 6 }) },

  handOnChin: {
    duration: 80,
    sample: (t) => rise(t, { uaR: -44, faR: -126, handR: 12, head: 7, headDx: 3, lookX: -0.4, torso: 2 }, 0.35),
  },

  armsCrossed: { duration: 60, sample: (t) => rise(t, { uaL: 35, faL: -170, uaR: -35, faR: 170, handL: -8, handR: 8, torso: 2 }) },

  shrug: {
    duration: 60,
    sample: (t) => rise(t, { uaL: 68, uaR: -68, faL: -52, faR: 52, browL: 6, browR: 6, mouth: 'slight', torso: -3, dy: -2, head: -3 }, 0.3),
  },

  facepalm: {
    duration: 72,
    sample: (t) => rise(t, { uaR: -40, faR: -134, handR: 8, head: 13, headDy: 6, torso: 9, dy: 3, lookY: -0.4 }, 0.32),
  },

  clap: {
    duration: 64,
    sample: (t) => {
      const s = Math.abs(wave(t, 4));
      return { uaL: 58, uaR: -58, faL: 28 + s * 18, faR: -28 - s * 18, handL: -10, handR: 10, torso: -2, head: -2 };
    },
  },

  thumbsUp: {
    duration: 60,
    sample: (t) => rise(t, { uaR: -50, faR: -96, handModeR: 'thumbsUp', head: -4, torso: -2 }, 0.3),
  },

  handsRaised: {
    duration: 66,
    sample: (t) => rise(t, { uaL: 152, uaR: -152, faL: -8, faR: 8, dy: -6, torso: -5, head: -8, mouth: 'open' }, 0.25),
  },

  handsOnHips: { duration: 60, sample: (t) => rise(t, { uaL: 48, uaR: -48, faL: -78, faR: 78, handL: -22, handR: 22, torso: 2 }) },

  leanForward: { duration: 58, sample: (t) => rise(t, { torso: 15, dx: 13, head: -6, headDy: 5, dy: 2, lookY: 0.3 }) },
  leanBackward: { duration: 58, sample: (t) => rise(t, { torso: -15, dx: -13, head: 9, headDy: -3, dy: 1, lookY: -0.3 }) },

  laughBody: {
    duration: 36,
    sample: (t) => {
      const s = Math.abs(wave(t, 2));
      return { torso: -s * 10, dy: -s * 8, scaleY: 1 + Math.sin(t * Math.PI * 8) * 0.035, head: s * 8, uaL: 26 + s * 14, uaR: -26 - s * 14, faL: -20, faR: 20 };
    },
  },

  nervous: {
    duration: 96,
    sample: (t) => ({
      dx: Math.sin(t * Math.PI * 12) * 2.6,
      dy: Math.sin(t * Math.PI * 8) * 1.2,
      scaleX: 1 + Math.sin(t * Math.PI * 10) * 0.012,
      torso: Math.sin(t * Math.PI * 6) * 2.2,
      head: Math.sin(t * Math.PI * 14) * 2.4,
      uaL: 12 + Math.sin(t * Math.PI * 10) * 7,
      uaR: -12 - Math.sin(t * Math.PI * 10) * 7,
      sweat: envelope(t, 0.05, 0.2, 0.8, 0.95),
    }),
  },
};

export const GESTURE_NAMES = Object.keys(GESTURES) as GestureName[];

export const gestureLabel = (name: GestureName): string =>
  name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase());
