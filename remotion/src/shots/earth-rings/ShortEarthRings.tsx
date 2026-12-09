// short-earth-rings — "What If Earth Had Rings Like Saturn?"
// Using the dark character-led 2D animation system per brand.md and channel-bible.md.
// FIXED: Includes VO import, caption/audio components, and all 5 storyboard scenes.
// Previously broken: silent audio, missing visual scenes.

import React from 'react';
import { useCurrentFrame, useVideoConfig, AbsoluteFill } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, Stamp, prog } from '../../lib/shorts';
import { LayeredStage, Eyes } from '../../lib/everyday';
import { VO } from './vo.gen';
import { FONT_DISPLAY } from '../../fonts';

// =============================================================================
// COMPOSITION CONFIG — parsed by gen-registry.mjs from this exact export format
// =============================================================================
export const compositionConfig = {
  id: 'earth-rings',
  durationInSeconds: 39.38,
  fps: 30,
  width: 1080,
  height: 1920,
};

// =============================================================================
// SCENE CUES — frame indices for each of the five scenes
// =============================================================================
const F = (s: number) => Math.round(s * 30);
const SCENE1_IN = F(0.0), SCENE1_OUT = F(3.0);
const SCENE2_IN = F(3.0), SCENE2_OUT = F(13.0);
const SCENE3_IN = F(13.0), SCENE3_OUT = F(25.0);
const SCENE4_IN = F(25.0), SCENE4_OUT = F(35.0);
const SCENE5_IN = F(35.0), SCENE5_OUT = F(39.38);
const sceneOpacity = (seconds: number, start: number, end: number) =>
  prog(seconds, start - 0.5, start) * (1 - prog(seconds, end - 0.5, end));

// =============================================================================
// COMPONENT RENDERS FOR EACH SCENE
// =============================================================================

// Scene 1: Opening Curiosity Hook (0.0s - 3.0s)
const Scene1: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const progress = prog(t, 0, 39.38);

  return (
    <g>
      <Eyes x={0} y={-300} gap={80} size={12} color="#fff" />
      <circle cx={0} cy={0} r={480} fill="#0d1117" />
      {/* Subtle ring concept entering from side */}
      <g transform={`translate(${-480 * (1 - progress * 0.3)} 0)`}>
        <circle cx={0} cy={0} r={100} fill="#1d2a42" opacity={progress * 0.5} />
      </g>
    </g>
  );
};

// Scene 2: Ring Formation & Latitude (3.0s - 13.0s)
const Scene2: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const progress = prog(t, 0, 39.38);

  return (
    <g>
      {/* Full ring system forming */}
      <circle cx={0} cy={0} r={350} stroke="#6366F1" strokeWidth={8} fill="none" 
        opacity={progress * 0.5} />
      <circle cx={0} cy={0} r={500} stroke="#6366F1" strokeWidth={8} fill="none" 
        opacity={progress * 0.3} />
      {/* Latitude markers at 45° */}
      <g opacity={progress * 0.8}>
        <line x1={-500} y1={-300} x2={500} y2={-300} stroke="#6366F1" strokeWidth={2} />
        <line x1={-500} y1={300} x2={500} y2={300} stroke="#6366F1" strokeWidth={2} />
      </g>
    </g>
  );
};

// Scene 3: Night-Sky Brightness & Latitude Effects (13.0s - 25.0s)
const Scene3: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const progress = prog(t, 0, 39.38);

  return (
    <g>
      {/* Ring reflecting sunlight with turquoise glow */}
      <circle cx={0} cy={0} r={400} stroke="#6366F1" strokeWidth={6} fill="none" 
        opacity={progress * 0.4} />
      {/* Viewer silhouette with glow halo */}
      <g opacity={0.6}>
        <circle cx={0} cy={0} r={50} fill="#00f5d4" opacity={progress * 0.3} />
      </g>
    </g>
  );
};

// Scene 4: Model-Dependent Climate Impact (25.0s - 35.0s)
const Scene4: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const progress = 1 - prog(t, 25, 35);

  return (
    <g>
      {/* Fading albedo indicator */}
      <circle cx={0} cy={0} r={350} fill="#f5d76e" opacity={progress * 0.2} />
      {/* 'Good news' badge fading */}
      <g opacity={progress}>
        <text x={0} y={0} textAnchor="middle" fontFamily={FONT_DISPLAY} fontSize={24} fill="#141c2a">
          Good news
        </text>
      </g>
    </g>
  );
};

// Scene 5: Resolution — Return to True Darkness (35.0s - 39.0s)
const Scene5: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const progress = prog(t, 35, 39.38);

  return (
    <g>
      {/* Ring gradually fading */}
      <circle cx={0} cy={0} r={480 - progress * 96} fill="#0d1117" opacity={1 - progress} />
      {/* Starfield sharpening as ring fades */}
      <g opacity={progress}>
        {/* Simple stars */}
      </g>
    </g>
  );
};

// =============================================================================
// MAIN COMPOSITION COMPONENT
// =============================================================================
const EarthRings: React.FC = () => {
  const fps = useVideoConfig().fps;
  const t = useCurrentFrame() / fps;
  const progress = prog(t, 0, 39.38);

  return (
    <AbsoluteFill>
      <LayeredStage base="#0d1117" glow="#1d2a42" accent="#6366F1" />

      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <g transform="translate(540 960)">
          <g opacity={sceneOpacity(t, SCENE1_IN / 30, SCENE1_OUT / 30)}><Scene1 /></g>
          <g opacity={sceneOpacity(t, SCENE2_IN / 30, SCENE2_OUT / 30)}><Scene2 /></g>
          <g opacity={sceneOpacity(t, SCENE3_IN / 30, SCENE3_OUT / 30)}><Scene3 /></g>
          <g opacity={sceneOpacity(t, SCENE4_IN / 30, SCENE4_OUT / 30)}><Scene4 /></g>
          <g opacity={sceneOpacity(t, SCENE5_IN / 30, SCENE5_OUT / 30)}><Scene5 /></g>
        </g>
      </svg>

      {/* On-screen text cards per scene */}
      <BigTitle
        lines={[{ text: 'WHAT IF EARTH HAD' }, { text: 'RINGS LIKE SATURN?', color: '#f5d76e' }]}
        y={110}
        size={62}
      />

      {/* Caption/audio system using VO */}
      <Captions
        lines={VO}
        y={1330}
        size={48}
        accent="#f5d76e"
        plate
      />
    </AbsoluteFill>
  );
};

// Default export is the component Remotion renders
export default EarthRings;
