import React from 'react';
import {
  AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';
import data from '../../../../animated-studio/episodes/longform-sumerian-underworld-v2-01/scenes.json';
import sfx from '../../../../animated-studio/episodes/longform-sumerian-underworld-v2-01/sfx-plan.json';
import { Scene, SceneSpec } from '../../lib/cartoon';
import { FONT_DISPLAY_VI } from '../../fonts';
import { VO } from './vo.gen';

export const compositionConfig = {
  id: 'SumerianUnderworld',
  durationInSeconds: 720,
  fps: 30,
  width: 1920,
  height: 1080,
} as const;

const scenes = data.scenes as unknown as SceneSpec[];
type Cue = { at: number; clip: string; gainDb: number };
const cues = sfx.events as Cue[];
const dbToVolume = (db: number) => Math.pow(10, db / 20);

const Sound: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Audio src={staticFile('projects/longform-sumerian-underworld-v2-01/voice.wav')} name="voice" />
      {cues.map((cue, i) => (
        <Sequence key={`cue-${i}`} from={Math.round(cue.at * fps)} durationInFrames={Math.ceil(1.6 * fps)} layout="none">
          <Audio src={staticFile(cue.clip)} volume={(f) => dbToVolume(cue.gainDb) * Math.min(1, f / 3, (1.6 * fps - f) / 5)} name={`sfx-${i}`} />
        </Sequence>
      ))}
    </>
  );
};

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const active = VO.find((line) => t >= line.start - 0.06 && t <= line.end + 0.18);
  const words = active?.words ?? [];
  const activeWord = words.findIndex((w) => t >= w.start && t <= w.end);
  if (!active) return null;
  return (
    <div
      style={{
        position: 'absolute', left: 110, right: 110, bottom: 54, minHeight: 104,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap',
        background: '#FFF9EC', border: '4px solid #24232B', borderRadius: 14,
        boxShadow: '0 8px 0 rgba(36,35,43,0.12)', padding: '16px 28px',
        fontFamily: FONT_DISPLAY_VI, fontSize: 38, fontWeight: 600, color: '#24232B',
        textAlign: 'center',
      }}
    >
      {words.map((w, i) => (
        <span
          key={`${w.w}-${i}`}
          style={{
            marginRight: 9,
            color: i === activeWord ? '#F06A5C' : '#24232B',
            borderBottom: i === activeWord ? '6px solid #F06A5C' : '6px solid transparent',
            paddingBottom: 3,
          }}
        >
          {w.w}
        </span>
      ))}
    </div>
  );
};

const ChapterMark: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const index = Math.floor(frame / (60 * fps));
  const local = frame - index * 60 * fps;
  if (local > 2.2 * fps) return null;
  return (
    <div
      style={{
        position: 'absolute', top: 32, left: 42, fontFamily: FONT_DISPLAY_VI,
        fontSize: 26, fontWeight: 700, color: '#24232B', background: '#F6E9CF',
        border: '3px solid #24232B', borderRadius: 8, padding: '6px 16px',
        opacity: Math.min(1, (2.2 * fps - local) / 10),
      }}
    >
      SUMERIAN UNDERWORLD · CHAPTER {String(index + 1).padStart(2, '0')} / 12
    </div>
  );
};

const SumerianUnderworld: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#FFF6E4' }}>
      <svg viewBox="0 0 1920 1080" width="1920" height="1080" style={{ position: 'absolute', inset: 0 }}>
        {scenes.map((scene) => (
          <Sequence key={scene.id} from={scene.startFrame} durationInFrames={scene.durationFrames} layout="none">
            <Scene scene={scene} frame={frame - scene.startFrame} />
          </Sequence>
        ))}
      </svg>
      <ChapterMark />
      <Captions />
      <Sound />
    </AbsoluteFill>
  );
};

export default SumerianUnderworld;
