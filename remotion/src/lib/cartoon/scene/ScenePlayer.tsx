import React from 'react';
import { interpolate, spring, useVideoConfig } from 'remotion';
import { CartoonRig, DogRig } from '../rig/CartoonRig';
import { CAST, ActionName, ActionOptions, CharacterKind, Expression, Pose } from '../rig/types';
import { actionPose, expressionPreset, mergePose } from '../rig/poses';
import { CameraStage, CameraKey } from './Camera';
import { Environment, EnvironmentKind, Table } from './Environment';
import {
  Burr, ClayTablet, CylinderSeal, DustPuff, EllagBall, Gate, GasCylinder, Hook,
  ImpactBurst, Notebook, PetriDish, RedX, StrangeBox, Tree, WaterCup,
} from '../props/Props';
import { lerp, prog } from '../rig/motion';

export type SceneCharacterAction = {
  action: ActionName;
  from: number;
  to: number;
  target?: { x: number; y: number };
  lookX?: number;
  lookY?: number;
  expression?: Expression;
  words?: { start: number; end: number }[];
  speed?: number;
  seed?: number;
  duration?: number;
  xFrom?: number;
  xTo?: number;
};

export type SceneCharacter = {
  id: string;
  kind: CharacterKind;
  x: number;
  y: number;
  xTo?: number;
  yTo?: number;
  facing?: 1 | -1;
  expression?: Expression;
  actions?: SceneCharacterAction[];
};

export type SceneProp = {
  id: string;
  type: 'petri' | 'box' | 'notebook' | 'redX' | 'cylinder' | 'burr' | 'gate' | 'cup' | 'tablet' | 'seal' | 'hook' | 'tree' | 'ball';
  x: number;
  y: number;
  scale?: number;
  openFrom?: number;
  openTo?: number;
  openStatic?: number;
  rot?: number;
  index?: number;
};

export type SceneEffect = {
  type: 'impact' | 'dust';
  x: number;
  y: number;
  at: number;
  duration: number;
  color?: string;
};

export type SceneSpec = {
  id: string;
  purpose: string;
  location: EnvironmentKind;
  startFrame: number;
  durationFrames: number;
  camera: CameraKey[];
  doorOpen?: number;
  table?: { x: number; y: number; w: number; h: number };
  characters: SceneCharacter[];
  props: SceneProp[];
  effects?: SceneEffect[];
  transition?: { type: 'cut' | 'fade' | 'wipe'; at: number; duration?: number };
};

export const characterPoseAt = (c: SceneCharacter, frame: number): Pose => {
  const actions = c.actions ?? [];
  const active = [...actions].reverse().find((a) => frame >= a.from && frame < a.to);
  const opts: ActionOptions = {
    seed: active?.seed ?? c.kind.length,
    spec: CAST[c.kind],
    facing: c.facing ?? 1,
  };
  if (active?.target) opts.target = active.target;
  if (active?.lookX !== undefined) opts.lookX = active.lookX;
  if (active?.lookY !== undefined) opts.lookY = active.lookY;
  if (active?.words) opts.words = active.words;
  if (active?.speed) opts.speed = active.speed;
  if (active?.duration) opts.duration = active.duration;
  const local = active ? frame - active.from : frame;
  const time = active?.words && active.words.length > 0
    ? active.words[0].start + (frame - active.from) / 30
    : frame / 30;
  const p = actionPose(active?.action ?? 'idle', local, opts, time);
  const expr = active?.expression ?? c.expression;
  return expr ? mergePose(p, expressionPreset(expr)) : p;
};

const renderProp = (prop: SceneProp, frame: number, fps: number) => {
  const scale = prop.scale ?? 1;
  const openness = prop.type === 'box' || prop.type === 'petri'
    ? spring({
        frame: Math.max(0, frame - (prop.openFrom ?? 0)),
        fps,
        config: { damping: 12, stiffness: 130, mass: 0.7 },
        durationInFrames: Math.max(1, (prop.openTo ?? prop.openFrom ?? 0) - (prop.openFrom ?? 0) + 8),
      })
    : 0;
  const open = prop.openStatic !== undefined
    ? prop.openStatic
    : prop.openFrom === undefined ? 0 : openness * (prop.openTo ?? 1);
  switch (prop.type) {
    case 'petri': return <PetriDish x={prop.x} y={prop.y} scale={scale} glow={open} />;
    case 'box': return <StrangeBox x={prop.x} y={prop.y} scale={scale} open={open} />;
    case 'notebook': return <Notebook x={prop.x} y={prop.y} scale={scale} rot={prop.rot ?? 0} />;
    case 'redX': return <RedX x={prop.x} y={prop.y} scale={scale} rot={prop.rot} />;
    case 'cylinder': return <GasCylinder x={prop.x} y={prop.y} scale={scale} />;
    case 'burr': return <Burr x={prop.x} y={prop.y} scale={scale} />;
    case 'gate': return <Gate x={prop.x} y={prop.y} scale={scale} open={open} index={prop.index} />;
    case 'cup': return <WaterCup x={prop.x} y={prop.y} scale={scale} fill={prop.openStatic ?? 1} />;
    case 'tablet': return <ClayTablet x={prop.x} y={prop.y} scale={scale} rot={prop.rot} />;
    case 'seal': return <CylinderSeal x={prop.x} y={prop.y} scale={scale} />;
    case 'hook': return <Hook x={prop.x} y={prop.y} scale={scale} />;
    case 'tree': return <Tree x={prop.x} y={prop.y} scale={scale} sway={Math.sin(frame * 0.03) * 4} />;
    case 'ball': return <EllagBall x={prop.x} y={prop.y} scale={scale} fall={open} />;
    default: return null;
  }
};

const renderEffects = (scene: SceneSpec, frame: number) => (scene.effects ?? []).map((e, i) => {
  const p = prog(frame, e.at, e.at + e.duration);
  if (p <= 0 || p >= 1) return null;
  return e.type === 'impact'
    ? <ImpactBurst key={`fx-${i}`} x={e.x} y={e.y} progress={p} color={e.color} />
    : <DustPuff key={`fx-${i}`} x={e.x} y={e.y} progress={p} />;
});

export const Scene: React.FC<{ scene: SceneSpec; frame: number }> = ({ scene, frame }) => {
  const { fps } = useVideoConfig();
  const local = Math.max(0, Math.min(frame, scene.durationFrames - 1));
  const door = scene.doorOpen === undefined
    ? 0
    : interpolate(local, [0, scene.durationFrames * 0.35], [0, scene.doorOpen], { extrapolateRight: 'clamp' });
  return (
    <CameraStage keys={scene.camera} frame={local}>
      <Environment kind={scene.location} frame={local} doorOpen={door} />
      {scene.table && <Table {...scene.table} />}
      {scene.props.map((p) => (
        <g key={p.id}>{renderProp(p, local, fps)}</g>
      ))}
      {scene.characters.map((c) => {
        const p = characterPoseAt(c, local);
        const moving = (c.actions ?? []).find((a) => local >= a.from && local < a.to);
        const travel = moving ? prog(local, moving.from, moving.to) : 0;
        const cx = moving?.xFrom !== undefined && moving?.xTo !== undefined
          ? lerp(moving.xFrom, moving.xTo, travel)
          : c.xTo === undefined ? c.x : lerp(c.x, c.xTo, travel);
        const cy = c.yTo === undefined ? c.y : lerp(c.y, c.yTo, travel);
        return c.kind === 'dog'
          ? <DogRig key={c.id} pose={p} x={cx} y={cy} facing={c.facing ?? 1} frame={local} />
          : <CartoonRig key={c.id} spec={CAST[c.kind]} pose={p} x={cx} y={cy} facing={c.facing ?? 1} frame={local} seed={c.kind.length} />;
      })}
      {renderEffects(scene, local)}
    </CameraStage>
  );
};

export const TransitionOverlay: React.FC<{
  transition?: SceneSpec['transition'];
  frame: number;
  duration: number;
}> = ({ transition, frame, duration }) => {
  if (!transition) return null;
  const at = transition.at;
  const d = transition.duration ?? 8;
  if (transition.type === 'cut') return null;
  if (transition.type === 'fade') {
    const opacity = 1 - prog(frame, at, at + d);
    return <rect width={1920} height={1080} fill="#FFF6E4" opacity={frame < at ? 0 : opacity} />;
  }
  const p = prog(frame, at, at + d);
  return <rect x={0} y={0} width={1920 * p} height={1080} fill="#FFF6E4" opacity={0.95} />;
};
