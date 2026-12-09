import React from 'react';
import { Composition, registerRoot } from 'remotion';
import EpisodeRoot, { compositionConfig } from './shots/sheol-01/Episode';

const SheolRoot: React.FC = () => (
  <Composition
    id={compositionConfig.id}
    component={EpisodeRoot as React.FC}
    durationInFrames={Math.round(compositionConfig.durationInSeconds * compositionConfig.fps)}
    fps={compositionConfig.fps}
    width={compositionConfig.width}
    height={compositionConfig.height}
  />
);

registerRoot(SheolRoot);
