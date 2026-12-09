import React from 'react';
import { COLORS, STAGE } from './anatomy';
import { Body } from './Body';
import { VisualEffect } from './effects';
import type { CharacterPose, EffectSelection, VisualEffectName } from './types';
import { expressionEffect } from './expressions';

export const HumanRig: React.FC<{
  pose: CharacterPose;
  frame: number;
  effect?: EffectSelection;
}> = ({ pose, frame, effect = 'auto' }) => {
  const visual: VisualEffectName | undefined =
    effect === 'auto' ? expressionEffect(pose.expression) : effect === 'none' ? undefined : effect;

  return (
    <svg
      viewBox={`0 0 ${STAGE.width} ${STAGE.height}`}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      data-testid="character-stage"
      role="img"
      aria-label={`Animated narrator: ${pose.expression}`}
    >
      <g transform={`translate(${STAGE.centerX} ${STAGE.groundY}) scale(1 1)`}>
        <ellipse cx={0} cy={6} rx={80} ry={11} fill={COLORS.ink} opacity={0.14} />
        <g transform={`translate(${pose.dx} ${pose.dy}) scale(${pose.scaleX} ${pose.scaleY})`}>
          <Body pose={pose} frame={frame} />
        </g>
      </g>
      {visual && <VisualEffect name={visual} frame={frame} />}
    </svg>
  );
};
