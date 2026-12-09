import React from 'react';
import { EPISODE } from './episode.gen';
import plan from './visual-plan.json';
import { buildBeats, ZoroastrianStage } from './ZoroastrianStage';
import type { VisualPlan, StoryChapter } from './types';

const chapters: StoryChapter[] = EPISODE.chapters.map((c) => ({
  id: c.id, number: c.number, title: c.title, start: c.start, end: c.end,
}));
const beats = buildBeats(EPISODE.beats as never, chapters, plan as VisualPlan);
const lines = beats.map((b) => ({ beatId: b.id, text: b.narration, start: b.start, end: b.end, words: b.words }));

export const compositionConfig = {
  id: 'Zoroastrian01',
  durationInSeconds: 700.824,
  fps: 30,
  width: 1920,
  height: 1080,
};

const Zoroastrian01: React.FC = () => (
  <ZoroastrianStage beats={beats} lines={lines} chapters={chapters} showTitle />
);

export default Zoroastrian01;
