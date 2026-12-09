import React from 'react';
import {
  AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';
import data from '../../../../animated-studio/scenes.json';
import { Scene, SceneSpec } from '../../lib/cartoon';
import { FONT_DISPLAY_VI } from '../../fonts';
import { VO } from './vo.gen';

export const compositionConfig = {
  id: 'AnimationProof',
  durationInSeconds: 14,
  fps: 30,
  width: 1920,
  height: 1080,
} as const;

const scenes = data.scenes as unknown as SceneSpec[];

type Cue = { at: number; clip: string; gainDb: number; durationSec?: number };

const CUES: Cue[] = [
  { at: 0.0, clip: 'projects/animation-proof/sfx/door-open.wav', gainDb: -12 },
  { at: 0.2, clip: 'projects/animation-proof/sfx/footstep.wav', gainDb: -16 },
  { at: 0.47, clip: 'projects/animation-proof/sfx/footstep.wav', gainDb: -16 },
  { at: 0.73, clip: 'projects/animation-proof/sfx/footstep.wav', gainDb: -16 },
  { at: 1.0, clip: 'projects/animation-proof/sfx/footstep.wav', gainDb: -16 },
  { at: 1.27, clip: 'projects/animation-proof/sfx/footstep.wav', gainDb: -16 },
  { at: 1.53, clip: 'projects/animation-proof/sfx/footstep.wav', gainDb: -16 },
  { at: 2.8, clip: 'projects/animation-proof/sfx/footstep.wav', gainDb: -18 },
  { at: 4.13, clip: 'projects/animation-proof/sfx/cloth-rustle.wav', gainDb: -19 },
  { at: 5.67, clip: 'projects/animation-proof/sfx/latch-click.wav', gainDb: -10 },
  { at: 6.33, clip: 'projects/animation-proof/sfx/box-pop.wav', gainDb: -6 },
  { at: 6.33, clip: 'projects/animation-proof/sfx/gas-hiss-soft.wav', gainDb: -17 },
  { at: 6.33, clip: 'library/sfx/clips/impact-deep-soft.mp3', gainDb: -14, durationSec: 0.9 },
  { at: 8.0, clip: 'projects/animation-proof/sfx/door-open.wav', gainDb: -13 },
  { at: 8.4, clip: 'projects/animation-proof/sfx/footstep.wav', gainDb: -16 },
  { at: 8.93, clip: 'projects/animation-proof/sfx/footstep.wav', gainDb: -16 },
  { at: 9.46, clip: 'projects/animation-proof/sfx/footstep.wav', gainDb: -16 },
  { at: 9.93, clip: 'projects/animation-proof/sfx/footstep-stop.wav', gainDb: -13 },
  { at: 11.5, clip: 'projects/animation-proof/sfx/paper-tap.wav', gainDb: -12 },
];

const dbToVolume = (db: number) => Math.pow(10, db / 20);

const Sound: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Audio src={staticFile('projects/animation-proof/voice.wav')} name="voice" />
      {CUES.map((cue, i) => (
        <Sequence key={`cue-${i}`} from={Math.round(cue.at * fps)} durationInFrames={Math.ceil((cue.durationSec ?? 1.2) * fps)}>
          <Audio src={staticFile(cue.clip)} volume={(f) => {
            const fade = Math.min(1, f / 3, ((cue.durationSec ?? 1.2) * fps - f) / 4);
            return dbToVolume(cue.gainDb) * Math.max(0, fade);
          }} name={`sfx-${i}`} />
        </Sequence>
      ))}
    </>
  );
};

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const active = VO.find((line) => t >= line.start - 0.05 && t <= line.end + 0.12);
  const words = active?.words ?? [];
  const activeWord = words.findIndex((w) => t >= w.start && t <= w.end);
  return (
    <div
      style={{
        position: 'absolute', left: 96, right: 96, bottom: 62, minHeight: 104,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: '#FFF9EC', border: '4px solid #24232B', borderRadius: 14,
        boxShadow: '0 8px 0 rgba(36,35,43,0.12)', padding: '18px 30px',
        fontFamily: FONT_DISPLAY_VI, fontSize: 40, fontWeight: 600, color: '#24232B',
        opacity: active ? 1 : 0,
      }}
    >
      {words.map((w, i) => (
        <span
          key={`${w.w}-${i}`}
          style={{
            marginRight: 10,
            color: i === activeWord ? '#F06A5C' : '#24232B',
            borderBottom: i === activeWord ? '7px solid #F06A5C' : '7px solid transparent',
            paddingBottom: 4,
          }}
        >
          {w.w}
        </span>
      ))}
    </div>
  );
};

const AnimationProof: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#FFF6E4' }}>
      <svg viewBox="0 0 1920 1080" width="1920" height="1080" style={{ position: 'absolute', inset: 0 }}>
        {scenes.map((scene, i) => (
          <Sequence key={scene.id} from={scene.startFrame} durationInFrames={scene.durationFrames} layout="none">
            <Scene scene={scene} frame={frame - scene.startFrame} />
            {i < scenes.length - 1 && (
              <rect width={1920} height={1080} fill="#FFF6E4" opacity={frame >= scene.startFrame + scene.durationFrames && frame < scene.startFrame + scene.durationFrames + 2 ? 1 : 0} />
            )}
          </Sequence>
        ))}
      </svg>
      <div
        style={{
          position: 'absolute', top: 34, left: 42, fontFamily: FONT_DISPLAY_VI,
          fontSize: 24, fontWeight: 700, color: '#24232B', background: '#F6E9CF',
          border: '3px solid #24232B', borderRadius: 8, padding: '6px 14px',
        }}
      >
        ORIGINAL CARTOON STORYTELLING · PROOF
      </div>
      <Captions />
      <Sound />
    </AbsoluteFill>
  );
};

export default AnimationProof;
