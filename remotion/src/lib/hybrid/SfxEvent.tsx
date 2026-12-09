import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';

export type SfxEventSpec = {
  id: string;
  sceneId: string;
  narrationPhrase: string;
  at: number;
  clip: string;
  source: string;
  license: string;
  gainDb: number;
  duration: number;
  fadeIn: number;
  fadeOut: number;
  reason: string;
};

export const dbToVolume = (db: number) => Math.pow(10, db / 20);

export const SfxEvent: React.FC<{ event: SfxEventSpec; fps: number }> = ({ event, fps }) => {
  const frames = Math.max(1, Math.ceil(event.duration * fps));
  const peak = dbToVolume(event.gainDb);
  const fin = Math.max(1, Math.round(event.fadeIn * fps));
  const fout = Math.max(1, Math.round(event.fadeOut * fps));
  return (
    <Sequence from={Math.round(event.at * fps)} durationInFrames={frames} layout="none">
      <Audio
        src={staticFile(event.clip)}
        name={event.id}
        volume={(f) => {
          const up = Math.min(1, f / fin);
          const down = Math.min(1, (frames - f) / fout);
          return peak * Math.max(0, Math.min(up, down));
        }}
      />
    </Sequence>
  );
};
