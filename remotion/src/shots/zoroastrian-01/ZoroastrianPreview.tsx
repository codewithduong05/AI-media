import React from 'react';
import preview from './preview-scenes.json';
import sfx from './preview-sfx.json';
import { useVideoConfig } from 'remotion';
import { SfxEvent, type SfxEventSpec } from '../../lib/hybrid/SfxEvent';
import { ZoroastrianStage } from './ZoroastrianStage';
import type { StoryBeat, StoryChapter, StoryLine } from './types';

const beats = preview.beats as StoryBeat[];
const lines = preview.lines as StoryLine[];
const chapters = preview.chapters as StoryChapter[];

export const compositionConfig = {
  id: 'ZoroastrianPreview',
  durationInSeconds: 60,
  fps: 30,
  width: 1920,
  height: 1080,
};

const ZoroastrianPreview: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <ZoroastrianStage beats={beats} lines={lines} chapters={chapters} audioFile="projects/zoroastrian-creation-01/preview/preview-voice.wav" />
      {(sfx as SfxEventSpec[]).map((event) => <SfxEvent key={event.id} event={event} fps={fps} />)}
    </>
  );
};

export default ZoroastrianPreview;
