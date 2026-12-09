import React from 'react';
import { EPISODE } from './episode.gen';
import plan from './visual-plan.json';
import manifests from './asset-meta.json';
import { buildBeats, YorubaStage, type Beat } from './YorubaStage';
import type { Chapter } from './types';

const chapters: Chapter[] = EPISODE.chapters.map((c) => ({ id: c.id, number: c.number, title: c.title, start: c.start, end: c.end }));
const assets: Record<string, { title: string; artist: string }> = manifests;
const planBeats = (plan as unknown as { beats: Record<string, never> }).beats;
const beats: Beat[] = buildBeats(EPISODE.beats as never, chapters, planBeats, assets);
const lines = beats.map((b) => ({ beatId: b.id, text: b.narration, start: b.start, end: b.end, words: b.words }));

export const compositionConfig = {
  id: 'Yoruba01',
  durationInSeconds: 705.792,
  fps: 30,
  width: 1920,
  height: 1080,
};

const Yoruba01: React.FC = () => <YorubaStage beats={beats} lines={lines} chapters={chapters} />;
export default Yoruba01;
