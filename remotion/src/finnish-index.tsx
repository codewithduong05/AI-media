import React from 'react';
import { Composition, registerRoot } from 'remotion';
import Finnish01, { compositionConfig } from './shots/finnish-01/Finnish01';

const FinnishRoot: React.FC = () => (
  <Composition
    id={compositionConfig.id}
    component={Finnish01 as React.FC}
    durationInFrames={Math.round(compositionConfig.durationInSeconds * compositionConfig.fps)}
    fps={compositionConfig.fps}
    width={compositionConfig.width}
    height={compositionConfig.height}
  />
);

registerRoot(FinnishRoot);
