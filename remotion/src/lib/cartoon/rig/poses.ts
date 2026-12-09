import {
  ActionName, ActionOptions, CharacterSpec, Expression, MouthShape, Pose,
} from './types';
import { CAST } from './types';
import { clamp01, deg, ease, EASE, envelope, lerp, rad, prog } from './motion';

export const BASE_POSE: Pose = {
  dx: 0, dy: 0, scaleX: 1, scaleY: 1,
  torso: 0, head: 0, headDx: 0, headDy: 0,
  uaL: 18, uaR: -18, faL: 28, faR: -28, handL: 6, handR: -6,
  hipL: 3, hipR: -3, kneeL: 4, kneeR: -4, footL: -4, footR: 4,
  lookX: 0.12, lookY: 0, eyeOpen: 1, brow: 0,
  mouth: 'closed', expression: 'neutral',
};

export const pose = (overrides: Partial<Pose> = {}): Pose => ({ ...BASE_POSE, ...overrides });

export const mergePose = (a: Pose, b: Partial<Pose>): Pose => ({ ...a, ...b });

const geometry = (spec: CharacterSpec) => {
  const h = spec.height;
  return {
    leg: h * 0.42,
    torso: h * 0.33,
    head: h * 0.25,
    shoulderX: h * 0.14,
    upperArm: h * 0.19,
    foreArm: h * 0.18,
  };
};

export type ArmAngles = { upper: number; fore: number };

export const armIK = (
  spec: CharacterSpec,
  side: 'L' | 'R',
  target: { x: number; y: number },
  bend = 1,
): ArmAngles => {
  const g = geometry(spec);
  const sx = (side === 'L' ? -1 : 1) * g.shoulderX;
  const sy = -g.leg - g.torso * 0.88;
  const tx = target.x;
  const ty = target.y;
  const dx = tx - sx;
  const dy = ty - sy;
  const rawDist = Math.hypot(dx, dy);
  const min = Math.abs(g.upperArm - g.foreArm) + 2;
  const max = g.upperArm + g.foreArm - 2;
  const d = Math.max(min, Math.min(max, rawDist));
  const goalAngle = Math.atan2(dy, dx);
  const offset = Math.acos(
    Math.max(-1, Math.min(1, (g.upperArm * g.upperArm + d * d - g.foreArm * g.foreArm) / (2 * g.upperArm * d))),
  );
  const upperAngle = goalAngle + bend * offset;
  const upper = deg(upperAngle) - 90;
  const fore = deg(goalAngle - upperAngle);
  return { upper, fore };
};

export const mouthForSpeech = (
  words: { start: number; end: number }[] | undefined,
  time: number,
  frame: number,
): MouthShape => {
  if (!words || words.length === 0) {
    const cycle: MouthShape[] = ['closed', 'slight', 'open', 'wide', 'slight', 'smile', 'closed'];
    return cycle[Math.floor(frame / 3) % cycle.length];
  }
  const active = words.find((w) => time >= w.start && time <= w.end);
  if (!active) return 'closed';
  const span = Math.max(0.001, active.end - active.start);
  const p = clamp01((time - active.start) / span);
  const wave = Math.sin(p * Math.PI * 3);
  if (p < 0.12 || p > 0.88) return 'slight';
  if (wave > 0.45) return 'wide';
  if (wave > -0.15) return 'open';
  return 'slight';
};

const cycle = (frame: number, length: number, speed = 1) => (((frame * speed) % length) + length) % length;

const idle = (frame: number, o: ActionOptions): Pose => {
  const t = frame * 0.15 + (o.seed ?? 0);
  return pose({
    dy: Math.sin(t / 2.8) * 2.4,
    scaleY: 1 + Math.sin(t / 2.8) * 0.014,
    torso: Math.sin(t / 4) * 3.2,
    head: Math.sin(t / 6 + 1) * 5.5,
    uaL: 18 + Math.sin(t / 5) * 8,
    uaR: -18 - Math.sin(t / 5 + 0.7) * 8,
    faL: 30 + Math.sin(t / 5 + 1.2) * 10,
    faR: -30 - Math.sin(t / 5 + 2) * 10,
    lookX: o.lookX ?? 0.12,
    lookY: o.lookY ?? 0,
    brow: 0,
    eyeOpen: frame % 104 < 4 ? 0.12 : 1,
  });
};

const walk = (frame: number, o: ActionOptions): Pose => {
  const p = (cycle(frame, 16, o.speed ?? 1) / 16) * Math.PI * 2;
  const s = Math.sin(p);
  const c = Math.cos(p);
  return pose({
    dy: -Math.abs(s) * 4,
    torso: -s * 2.5,
    head: s * 1.5,
    uaL: 18 - s * 24,
    uaR: -18 + s * 24,
    faL: 32 + Math.max(0, s) * 16,
    faR: -32 - Math.max(0, -s) * 16,
    hipL: s * 27,
    hipR: -s * 27,
    kneeL: 6 + Math.max(0, -s) * 24,
    kneeR: 6 + Math.max(0, s) * 24,
    footL: -s * 12 - 3,
    footR: s * 12 + 3,
    lookX: o.lookX ?? 0.2,
    eyeOpen: frame % 104 < 4 ? 0.12 : 1,
  });
};

const run = (frame: number, o: ActionOptions): Pose => {
  const p = (cycle(frame, 10, o.speed ?? 1) / 10) * Math.PI * 2;
  const s = Math.sin(p);
  return pose({
    dy: -Math.abs(s) * 11 - 4,
    torso: 13,
    head: -5,
    uaL: -30 + s * 34,
    uaR: 30 - s * 34,
    faL: 62,
    faR: -62,
    handL: -8,
    handR: 8,
    hipL: s * 43,
    hipR: -s * 43,
    kneeL: 14 + Math.max(0, -s) * 42,
    kneeR: 14 + Math.max(0, s) * 42,
    footL: -s * 18 - 6,
    footR: s * 18 + 6,
    lookX: 0.4,
    brow: 0.4,
    mouth: 'open',
    expression: 'curious',
  });
};

const jump = (frame: number, o: ActionOptions): Pose => {
  const f = cycle(frame, o.duration ?? 24, o.speed ?? 1);
  const crouch = ease(EASE.inOut, f, 0, 4);
  const launch = ease(EASE.out, f, 4, 8);
  const land = ease(EASE.inOut, f, 19, 23);
  const arcT = clamp01((f - 7) / 12);
  const arc = Math.sin(arcT * Math.PI) * 94;
  const dy = lerp(0, 16, crouch) - launch * 22 - arc + land * 14;
  const squash = 1 - crouch * 0.1 + launch * 0.1 - land * 0.12;
  return pose({
    dy,
    scaleY: squash,
    scaleX: 2 - squash,
    torso: -6 * launch,
    head: 5 * launch,
    uaL: 20 + launch * 58 + arcT * 20,
    uaR: -20 - launch * 58 - arcT * 20,
    faL: 10,
    faR: -10,
    hipL: crouch * 28 - launch * 12,
    hipR: -crouch * 28 + launch * 12,
    kneeL: crouch * 36 + arcT * 20,
    kneeR: crouch * 36 + arcT * 20,
    footL: -8,
    footR: 8,
    mouth: 'open',
    expression: 'surprised',
    brow: 0.5,
  });
};

const fall = (frame: number, o: ActionOptions): Pose => {
  const f = cycle(frame, o.duration ?? 18, o.speed ?? 1);
  const p = clamp01(f / 18);
  const flail = Math.sin(p * Math.PI * 4);
  return pose({
    dx: -p * 26,
    dy: -50 + p * p * 118,
    torso: -18 * p,
    head: 14 * p,
    uaL: 60 + flail * 28,
    uaR: -70 - flail * 26,
    faL: 35,
    faR: -35,
    hipL: -18 + flail * 14,
    hipR: 22 - flail * 14,
    kneeL: 30 + flail * 16,
    kneeR: 20 - flail * 16,
    eyeOpen: 1.35,
    brow: 0.9,
    mouth: 'wide',
    expression: 'scared',
  });
};

const sit = (): Pose => pose({
  dy: 16,
  torso: 3,
  head: -2,
  uaL: 26, uaR: -26,
  faL: 48, faR: -48,
  hipL: -84, hipR: -78,
  kneeL: 92, kneeR: 96,
  footL: 8, footR: 10,
  lookX: 0.1,
});

const stand = (frame: number, o: ActionOptions): Pose => {
  const p = ease(EASE.inOut, frame, 0, o.duration ?? 14);
  const s = sit();
  const target = idle(frame, o);
  return mergePose(
    target,
    Object.fromEntries(
      (Object.keys(s) as (keyof Pose)[]).map((k) => {
        const a = s[k];
        const b = target[k];
        if (typeof a === 'number' && typeof b === 'number') return [k, lerp(a, b, p)];
        return [k, b];
      }),
    ) as Partial<Pose>,
  );
};

const point = (frame: number, o: ActionOptions): Pose => {
  const d = o.duration ?? 18;
  const wind = ease(EASE.inOut, frame, 0, 4);
  const out = ease(EASE.snap, frame, 4, 11);
  const settle = ease(EASE.soft, frame, 11, d);
  const arm = lerp(-10, -116, out) + wind * 16 + settle * 5;
  return pose({
    torso: 5 * out,
    head: -3 * out,
    uaL: 18,
    uaR: arm,
    faR: lerp(-8, 4, out),
    handR: 12 * out,
    lookX: o.lookX ?? 0.8,
    brow: 0.4,
    mouth: 'slight',
    expression: 'curious',
    eyeOpen: frame % 104 < 4 ? 0.12 : 1,
  });
};

const look = (frame: number, o: ActionOptions): Pose => {
  const d = o.duration ?? 14;
  const p = ease(EASE.inOut, frame, 2, d - 2);
  return pose({
    head: (o.lookX ?? 0.8) * 22 * p,
    lookX: (o.lookX ?? 0.8) * p,
    lookY: (o.lookY ?? 0) * p,
    uaL: 14,
    uaR: -14,
    brow: 0.3 * p,
    mouth: 'slight',
    expression: 'curious',
  });
};

const turn = (frame: number, o: ActionOptions): Pose => {
  const d = o.duration ?? 18;
  const p = ease(EASE.inOut, frame, 1, d - 1);
  const dir = (o.lookX ?? 1) >= 0 ? 1 : -1;
  return pose({
    torso: dir * 7 * p,
    head: dir * 30 * p,
    lookX: dir * 0.9 * p,
    hipL: 3 + dir * 4 * p,
    hipR: -3 + dir * 4 * p,
    uaL: 14 + dir * 10 * p,
    uaR: -14 + dir * 10 * p,
    mouth: 'slight',
    expression: 'curious',
    brow: 0.3,
  });
};

const talk = (frame: number, o: ActionOptions, time: number): Pose => {
  const base = idle(frame, o);
  const gesture = Math.sin(frame * 0.13) + 0.42 * Math.sin(frame * 0.37 + 0.8);
  return pose({
    ...base,
    head: base.head + gesture * 6,
    torso: base.torso + gesture * 4,
    uaR: base.uaR - Math.max(0, gesture) * 62,
    faR: base.faR - Math.max(0, gesture) * 26,
    handR: -12 * Math.max(0, gesture),
    uaL: base.uaL + Math.max(0, -gesture) * 40,
    faL: base.faL + Math.max(0, -gesture) * 14,
    brow: 0.25 + Math.max(0, gesture) * 0.35,
    mouth: mouthForSpeech(o.words, time, frame),
    expression: o.expressionOverride ?? 'neutral',
  });
};

const laugh = (frame: number): Pose => {
  const b = Math.sin(frame * 0.42);
  return pose({
    dy: -Math.abs(b) * 7,
    scaleY: 1 + b * 0.025,
    scaleX: 1 - b * 0.02,
    torso: -11,
    head: -14 + b * 3,
    uaL: 38 + b * 8,
    uaR: -38 - b * 8,
    faL: 72,
    faR: -72,
    eyeOpen: 0.32,
    brow: 0.6,
    mouth: 'smile',
    expression: 'laugh',
  });
};

const cry = (frame: number): Pose => {
  const sob = Math.sin(frame * 0.3);
  return pose({
    dy: 5 + sob * 1.6,
    torso: 11,
    head: 12,
    uaL: 34,
    uaR: -34,
    faL: 96,
    faR: -96,
    eyeOpen: 0.38,
    brow: -0.5,
    mouth: 'frown',
    expression: 'sad',
    lookY: -0.4,
  });
};

const surprise = (frame: number, o: ActionOptions): Pose => {
  const d = o.duration ?? 18;
  const crouch = ease(EASE.inOut, frame, 0, 3);
  const pop = ease(EASE.snap, frame, 3, 8);
  const settle = ease(EASE.soft, frame, 9, d);
  const recoil = pop * (1 - settle * 0.75);
  return pose({
    dx: -recoil * 18,
    dy: crouch * 9 - recoil * 20,
    scaleY: 1 - crouch * 0.08 + recoil * 0.09,
    scaleX: 1 + crouch * 0.06 - recoil * 0.05,
    torso: -recoil * 9,
    head: recoil * 12,
    uaL: 14 + recoil * 56,
    uaR: -14 - recoil * 56,
    faL: 8 + recoil * 20,
    faR: -8 - recoil * 20,
    hipL: 3 + recoil * 12,
    hipR: -3 - recoil * 12,
    eyeOpen: 1.35,
    brow: 1,
    mouth: 'wide',
    expression: 'surprised',
  });
};

const scared = (frame: number): Pose => {
  const shake = Math.sin(frame * 0.55) * 2.2;
  return pose({
    dx: -14 + shake,
    dy: 4,
    torso: 14,
    head: -8,
    uaL: 66 + shake,
    uaR: -66 + shake,
    faL: 48,
    faR: -48,
    hipL: -16, hipR: 18,
    kneeL: 28, kneeR: 24,
    eyeOpen: 1.4,
    brow: 1,
    mouth: 'wide',
    expression: 'scared',
  });
};

const angry = (frame: number): Pose => {
  const stamp = Math.max(0, Math.sin(frame * 0.38));
  return pose({
    dy: -stamp * 3,
    torso: 9,
    head: -4,
    uaL: 32,
    uaR: -32,
    faL: 88,
    faR: -88,
    handL: 10,
    handR: -10,
    hipL: 3 - stamp * 8,
    hipR: -3 + stamp * 8,
    eyeOpen: 0.65,
    brow: -1,
    mouth: 'frown',
    expression: 'angry',
  });
};

const hold = (frame: number, o: ActionOptions): Pose => {
  const spec = o.spec ?? CAST.khoai;
  const target = o.target ?? { x: spec.height * 0.32, y: -spec.height * 0.62 };
  const l = armIK(spec, 'L', { x: target.x - 16, y: target.y }, -1);
  const r = armIK(spec, 'R', { x: target.x + 16, y: target.y }, 1);
  const settle = ease(EASE.soft, frame, 0, 9);
  return pose({
    uaL: lerp(14, l.upper, settle),
    uaR: lerp(-14, r.upper, settle),
    faL: lerp(8, l.fore, settle),
    faR: lerp(-8, r.fore, settle),
    handL: 6 * settle,
    handR: -6 * settle,
    torso: 3 * settle,
    head: -2 * settle,
    lookX: o.lookX ?? 0.45,
    brow: 0.2,
    mouth: 'slight',
  });
};

const pick = (frame: number, o: ActionOptions): Pose => {
  const spec = o.spec ?? CAST.khoai;
  const target = o.target ?? { x: spec.height * 0.3, y: -spec.height * 0.12 };
  const d = o.duration ?? 22;
  const reach = ease(EASE.inOut, frame, 0, 9);
  const lift = ease(EASE.soft, frame, 12, d);
  const low = { x: target.x, y: target.y };
  const high = { x: target.x, y: target.y - spec.height * 0.32 };
  const at = {
    x: lerp(low.x, high.x, lift),
    y: lerp(low.y, high.y, lift),
  };
  const r = armIK(spec, 'R', at, 1);
  return pose({
    torso: reach * 14 * (1 - lift),
    head: reach * 9 * (1 - lift),
    uaR: lerp(-14, r.upper, reach),
    faR: lerp(-8, r.fore, reach),
    handR: -12 * reach * (1 - lift),
    uaL: 18 + reach * 10,
    hipL: 3 + reach * 10,
    hipR: -3 - reach * 10,
    kneeL: 4 + reach * 18 * (1 - lift),
    kneeR: -4 + reach * 18 * (1 - lift),
    dy: reach * 7 * (1 - lift),
    eyeOpen: 1,
    brow: 0.4,
    mouth: 'slight',
    expression: 'curious',
  });
};

const throwing = (frame: number, o: ActionOptions): Pose => {
  const spec = o.spec ?? CAST.khoai;
  const d = o.duration ?? 20;
  const wind = ease(EASE.inOut, frame, 0, 7);
  const release = ease(EASE.snap, frame, 7, 12);
  const follow = ease(EASE.soft, frame, 12, d);
  const back = armIK(spec, 'R', { x: -spec.height * 0.28, y: -spec.height * 0.72 }, -1);
  const front = armIK(spec, 'R', { x: spec.height * 0.55, y: -spec.height * 0.85 }, 1);
  const at = release > 0.5 ? front : back;
  const k = release > 0.5 ? release : wind;
  return pose({
    torso: -wind * 8 + release * 16 - follow * 5,
    head: -release * 6,
    uaR: lerp(-14, at.upper, k),
    faR: lerp(-8, at.fore, k),
    handR: -18 * release,
    uaL: 14 + wind * 22 - release * 14,
    hipL: 3 + wind * 8,
    hipR: -3 - release * 10,
    kneeL: 4 + wind * 12,
    brow: 0.6,
    mouth: 'open',
    expression: 'angry',
  });
};

const interact = (frame: number, o: ActionOptions): Pose => {
  const p = ease(EASE.inOut, frame, 0, 12);
  const nod = Math.sin(frame * 0.22) * 2;
  return pose({
    torso: 4 * p,
    head: 6 * p + nod,
    uaR: -58 * p,
    faR: -34 * p,
    handR: -8 * p,
    uaL: 16 - 8 * p,
    brow: 0.3,
    mouth: 'smile',
    expression: 'neutral',
    lookX: o.lookX ?? 0.6,
  });
};

export const actionPose = (
  action: ActionName,
  frame: number,
  o: ActionOptions = {},
  time = frame / 30,
): Pose => {
  const f = Math.max(0, frame);
  switch (action) {
    case 'walk': return walk(f, o);
    case 'run': return run(f, o);
    case 'jump': return jump(f, o);
    case 'fall': return fall(f, o);
    case 'sit': return sit();
    case 'stand': return stand(f, o);
    case 'point': return point(f, o);
    case 'look': return look(f, o);
    case 'turn': return turn(f, o);
    case 'talk': return talk(f, o, time);
    case 'laugh': return laugh(f);
    case 'cry': return cry(f);
    case 'surprise': return surprise(f, o);
    case 'scared': return scared(f);
    case 'angry': return angry(f);
    case 'hold': return hold(f, o);
    case 'pick': return pick(f, o);
    case 'throw': return throwing(f, o);
    case 'interact': return interact(f, o);
    default: return idle(f, o);
  }
};

export const expressionPreset = (e: Expression): Partial<Pose> => {
  switch (e) {
    case 'surprised': return { expression: e, eyeOpen: 1.3, brow: 1, mouth: 'wide' };
    case 'scared': return { expression: e, eyeOpen: 1.4, brow: 0.9, mouth: 'wide' };
    case 'angry': return { expression: e, eyeOpen: 0.65, brow: -1, mouth: 'frown' };
    case 'laugh': return { expression: e, eyeOpen: 0.35, brow: 0.6, mouth: 'smile' };
    case 'sad': return { expression: e, eyeOpen: 0.5, brow: -0.5, mouth: 'frown' };
    case 'skeptical': return { expression: e, eyeOpen: 0.55, brow: 0.7, mouth: 'closed' };
    case 'smug': return { expression: e, eyeOpen: 0.6, brow: 0.1, mouth: 'smile' };
    case 'curious': return { expression: e, brow: 0.5, mouth: 'slight' };
    default: return { expression: e };
  }
};
