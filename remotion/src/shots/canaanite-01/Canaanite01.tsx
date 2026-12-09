import React from 'react';
import scenes from './scenes.json';
import { CanaaniteStage } from './CanaaniteStage';
import type { StoryBeat, StoryChapter, StoryLine } from './types';

const beats = scenes.beats as unknown as StoryBeat[];
const lines = scenes.lines as StoryLine[];
const chapters = scenes.chapters as StoryChapter[];

export const compositionConfig = {
  id: 'Canaanite01',
  durationInSeconds: scenes.duration,
  fps: 30,
  width: 1920,
  height: 1080,
};

const Canaanite01: React.FC = () => (
  <CanaaniteStage beats={beats} lines={lines} chapters={chapters}
    audioFile="projects/canaanite-underworld-01/audio/final-mix.wav" showTitle />
);

export default Canaanite01;
