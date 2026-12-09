import React from 'react';
import { useVideoConfig } from 'remotion';
import preview from './preview-scenes.json';
import sfx from './preview-sfx.json';
import { SfxEvent, type SfxEventSpec } from '../../lib/hybrid/SfxEvent';
import { YorubaStage, type Beat } from './YorubaStage';
import type { Chapter } from './types';
import type { Word } from './types';

type PreviewData = {
  beats: Beat[];
  lines: { beatId: string; text: string; start: number; end: number; words: Word[] }[];
  chapters: Chapter[];
};
const data = preview as PreviewData;

export const compositionConfig = {
  id: 'YorubaPreview',
  durationInSeconds: 60,
  fps: 30,
  width: 1920,
  height: 1080,
};

const YorubaPreview: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <YorubaStage beats={data.beats} lines={data.lines} chapters={data.chapters}
        audioFile="projects/yoruba-spirit-world-01/preview/preview-voice.wav" />
      {(sfx as SfxEventSpec[]).map((event) => <SfxEvent key={event.id} event={event} fps={fps} />)}
    </>
  );
};
export default YorubaPreview;
