import type { DiagramSpec } from '../../lib/hybrid/VisualModes';
import type { EffectSelection, ExpressionName, GestureName, HeadMotionName } from '../../../../animated-test-human/src/character/types';

export type Word = { w: string; start: number; end: number };

export type StoryBeat = {
  id: string;
  chapter: string;
  start: number;
  end: number;
  narration: string;
  words: Word[];
  assetPath?: string;
  mode: 'A' | 'B' | 'C' | 'D';
  heading: string;
  label: string;
  action: string;
  expression: ExpressionName;
  gesture: GestureName;
  head: HeadMotionName;
  effect: EffectSelection;
  hideNarrator: boolean;
  scene?: 'cosmic' | 'historical' | 'seven' | 'gumezishn' | 'gayomard' | 'realmLight' | 'realmDark'
    | 'diagram' | 'attack' | 'bull' | 'firstCouple' | 'restoration' | 'fireTemple';
  revealCount?: number;
  keywords?: string[];
  assets?: string[];
  diagram?: DiagramSpec;
  overlay?: string;
};

export type StoryLine = { beatId: string; text: string; start: number; end: number; words: Word[] };
export type StoryChapter = { id: string; number: number; title: string; start: number; end: number };

export type VisualPlan = {
  beats: Record<string, {
    mode: 'A' | 'B' | 'C' | 'D';
    heading: string; label: string; action: string;
    expression: ExpressionName; gesture: GestureName; head: HeadMotionName;
    effect: EffectSelection; hideNarrator: boolean;
  }>;
  diagrams: Record<string, DiagramSpec>;
};
