import React from 'react';
import preview from './preview-scenes.json';
import sfx from './preview-sfx.json';
import { useVideoConfig } from 'remotion';
import { SfxEvent, type SfxEventSpec } from '../../lib/hybrid/SfxEvent';
import { CanaaniteStage } from './CanaaniteStage';
import type { StoryBeat, StoryChapter, StoryLine } from './types';

const beats = preview.beats as unknown as StoryBeat[];
const lines = preview.lines as StoryLine[];
const chapters = preview.chapters as StoryChapter[];

export const compositionConfig = {
  id: 'CanaanitePreview',
  durationInSeconds: 60,
  fps: 30,
  width: 1920,
  height: 1080,
};

const CanaanitePreview: React.FC = () => {
  const { fps } = useVideoConfig();
  return <>
    <CanaaniteStage beats={beats} lines={lines} chapters={chapters}
      audioFile="projects/canaanite-underworld-01/preview/preview-voice.wav" />
    {(sfx as SfxEventSpec[]).map((e) => <SfxEvent key={e.id} event={e} fps={fps} />)}
  </>;
};

export default CanaanitePreview;
