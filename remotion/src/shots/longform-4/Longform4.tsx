import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import {
  Atmosphere, ChapterCard, EndFade, FilmGrade, SceneImage, Subtitles, TitleCard,
  activeCue, buildCues, clamp01, smooth,
} from '../../lib/longform';
import type { Cue, LongformBeat, LongformChapter } from '../../lib/longform';
import { EPISODE } from './episode.gen';

// AUTO-UPDATED by longform-studio/src/video-builder.ts for the current episode.
export const compositionConfig = {
  id: 'Longform4',
  durationInSeconds: 576.024,
  fps: 30,
  width: 1920,
  height: 1080,
};

const FPS = EPISODE.fps;
const CUES = new Map<string, Cue[]>(EPISODE.beats.map((b) => [b.id, buildCues(b.words)]));

const BeatScene: React.FC<{ beat: LongformBeat; frames: number; fadeFrames: number; first: boolean }> = ({
  beat, frames, fadeFrames, first,
}) => {
  const local = useCurrentFrame();
  const total = frames + fadeFrames * 2;
  const fadeIn = first ? 1 : smooth(clamp01(local / Math.max(1, fadeFrames)));
  const fadeOut = 1 - smooth(clamp01((local - (total - fadeFrames)) / Math.max(1, fadeFrames)));
  const opacity = Math.max(0, Math.min(fadeIn, fadeOut));
  return (
    <AbsoluteFill style={{ opacity }}>
      <SceneImage beat={beat} localFrame={local} durationFrames={total} />
      <FilmGrade palette={beat.palette} frame={local} />
    </AbsoluteFill>
  );
};

function cueAt(t: number): Cue | null {
  let found: LongformBeat | null = null;
  for (const b of EPISODE.beats) {
    if (t >= b.start - 0.15 && t <= b.end + 0.35) { found = b; break; }
  }
  if (!found) return null;
  return activeCue(CUES.get(found.id) ?? [], t);
}

const TitleLayer: React.FC<{ title: string }> = ({ title }) => {
  const frame = useCurrentFrame();
  return <TitleCard title={title} frame={frame} fps={FPS} />;
};

const ChapterLayer: React.FC<{ chapter: LongformChapter }> = ({ chapter }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(3,4,6,0.82) 0%, rgba(3,4,6,0.42) 46%, transparent 78%)' }} />
      <ChapterCard chapter={chapter} frame={frame} fps={FPS} />
    </>
  );
};

const Longform4: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const fadeFrames = Math.max(4, Math.round(0.42 * FPS));

  return (
    <AbsoluteFill style={{ backgroundColor: '#050607' }}>
      {EPISODE.beats.map((beat, i) => {
        const from = Math.max(0, Math.round((beat.start - 0.42) * FPS));
        const frames = Math.max(2, Math.round((beat.end - beat.start) * FPS));
        return (
          <Sequence key={beat.id} from={from} durationInFrames={frames + fadeFrames * 2} name={`${beat.id} ${beat.chapter}`}>
            <BeatScene beat={beat} frames={frames} fadeFrames={fadeFrames} first={i === 0} />
          </Sequence>
        );
      })}

      <Atmosphere frame={frame} fps={FPS} />

      <Sequence from={0} durationInFrames={Math.round(5.6 * FPS)} name="title">
        <TitleLayer title={EPISODE.title} />
      </Sequence>

      {EPISODE.chapters.filter((c) => c.number > 1).map((c) => (
        <Sequence key={c.id} from={Math.round(c.start * FPS)} durationInFrames={Math.round(3.4 * FPS)} name={`card ${c.id}`}>
          <ChapterLayer chapter={c} />
        </Sequence>
      ))}

      <Subtitles cue={cueAt(t)} t={t} fps={FPS} opacity={1} />
      <EndFade frame={frame} fps={FPS} duration={EPISODE.duration} />
    </AbsoluteFill>
  );
};

export default Longform4;
