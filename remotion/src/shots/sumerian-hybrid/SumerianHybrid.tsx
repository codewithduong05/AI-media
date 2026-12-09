import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import data from '../../../../animated-studio/episodes/longform-sumerian-underworld-v3-hybrid/scenes.json';
import sfxPlan from '../../../../animated-studio/episodes/longform-sumerian-underworld-v3-hybrid/sfx-plan.json';
import { P, STAGE } from '../../lib/hybrid/palette';
import { NarratorCharacter, NarratorState } from '../../lib/hybrid/NarratorCharacter';
import { HeroImage, FourImageGrid, WhiteboardCanvas, FullScreenHistoricalScene, DiagramSpec } from '../../lib/hybrid/VisualModes';
import { SfxEvent, SfxEventSpec } from '../../lib/hybrid/SfxEvent';
import { FONT_DISPLAY, FONT_BODY } from '../../fonts';

export const compositionConfig = {
  id: 'SumerianHybrid',
  durationInSeconds: 720,
  fps: 30,
  width: 1920,
  height: 1080,
} as const;

type Word = { w: string; start: number; end: number };
type Line = { id: string; text: string; start: number; end: number; words: Word[] };
type Beat = {
  id: string; lineId: string; chapter: number; start: number; end: number;
  mode: 'A' | 'B' | 'C' | 'D'; asset?: string; assets?: string[]; heading: string;
  narrator: NarratorState; action: string; label: string; diagram?: DiagramSpec;
  hideNarrator?: boolean;
};
type Chapter = { index: number; title: string; start: number; end: number };

const lines = (data as unknown as { lines: Line[] }).lines;
const beats = (data as unknown as { beats: Beat[] }).beats;
const chapters = (data as unknown as { chapters: Chapter[] }).chapters;
const events = (sfxPlan as unknown as { events: SfxEventSpec[] }).events;
const PROJECT = 'projects/longform-sumerian-underworld-v3-hybrid/voice/voice.mp3';

const findAt = <T extends { start: number; end: number }>(items: T[], t: number): T | undefined =>
  items.find((x) => t >= x.start - 0.04 && t < x.end + 0.16);

const currentByStart = <T extends { start: number }>(items: T[], t: number): T | undefined => {
  for (let i = items.length - 1; i >= 0; i--) {
    if (t >= items[i].start) return items[i];
  }
  return items[0];
};

const VisualStage: React.FC<{ beat: Beat; progress: number }> = ({ beat, progress }) => {
  if (beat.mode === 'B') {
    return <FourImageGrid assets={beat.assets || []} heading={beat.heading} progress={progress} activeIndex={Math.floor(progress * 4)} />;
  }
  if (beat.mode === 'C' && beat.diagram) {
    return <WhiteboardCanvas diagram={beat.diagram} progress={progress} />;
  }
  if (beat.mode === 'D' && beat.asset) {
    return <FullScreenHistoricalScene src={beat.asset} heading={beat.heading} progress={progress} caption={beat.label} />;
  }
  if (beat.asset) {
    return <HeroImage src={beat.asset} heading={beat.heading} label={beat.label} action={beat.action} progress={progress} />;
  }
  return <div style={{ position: 'absolute', inset: 0, background: P.cream, borderRadius: 18 }} />;
};

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const active = findAt(lines, t);
  if (!active) return null;
  const words = active.words || [];
  const idx = words.findIndex((w) => t >= w.start && t <= w.end);
  return (
    <div style={{
      position: 'absolute', left: 72, right: 72, bottom: STAGE.captionBottom, minHeight: 92,
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap',
      background: P.chalk, border: `4px solid ${P.ink}`, borderRadius: 12,
      boxShadow: '0 8px 0 rgba(36,35,43,0.12)', padding: '14px 26px',
      fontFamily: FONT_BODY, fontSize: 33, fontWeight: 600, color: P.ink, textAlign: 'center',
    }}>
      {words.map((w, i) => (
        <span key={`${w.w}-${i}`} style={{
          marginRight: 9,
          color: i === idx ? P.coral : P.ink,
          borderBottom: `5px solid ${i === idx ? P.coral : 'transparent'}`,
          paddingBottom: 2,
        }}>{w.w}</span>
      ))}
    </div>
  );
};

const ChapterMark: React.FC<{ t: number }> = ({ t }) => {
  const chapter = currentByStart(chapters, t);
  if (!chapter) return null;
  const local = t - chapter.start;
  if (local > 3.4) return null;
  return (
    <div style={{
      position: 'absolute', top: 28, left: 470, fontFamily: FONT_DISPLAY, fontSize: 24, fontWeight: 700,
      color: P.ink, background: P.cream, border: `3px solid ${P.ink}`, borderRadius: 8,
      padding: '7px 16px', opacity: Math.min(1, (3.4 - local) * 2),
    }}>
      CHAPTER {String(chapter.index).padStart(2, '0')} / 12 · {chapter.title.toUpperCase()}
    </div>
  );
};

const SumerianHybrid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const beat = currentByStart(beats, t) || beats[0];
  const line = findAt(lines, t);
  const progress = Math.max(0, Math.min(1, (t - beat.start) / Math.max(0.2, beat.end - beat.start)));
  const words = line?.words || [];
  const wordIndex = words.findIndex((w) => t >= w.start && t <= w.end);
  const mouthPhase = words.length ? Math.max(0, wordIndex) / words.length : 0;

  return (
    <AbsoluteFill style={{ background: P.paper }}>
      <div style={{
        position: 'absolute', left: STAGE.contentLeft, top: STAGE.contentTop,
        width: STAGE.contentWidth, height: STAGE.contentHeight,
      }}>
        <VisualStage beat={beat} progress={progress} />
      </div>
      {!beat.hideNarrator ? (
        <div style={{
          position: 'absolute', left: STAGE.narratorLeft, top: STAGE.narratorTop,
          width: STAGE.narratorWidth, height: STAGE.narratorHeight,
        }}>
          <NarratorCharacter frame={frame} fps={fps} state={beat.narrator} talking={!!line} mouthPhase={mouthPhase} />
        </div>
      ) : null}
      <ChapterMark t={t} />
      <Captions t={t} />
      <Audio src={staticFile(PROJECT)} name="english-narration" />
      {events.map((event) => <SfxEvent key={event.id} event={event} fps={fps} />)}
    </AbsoluteFill>
  );
};

export default SumerianHybrid;
