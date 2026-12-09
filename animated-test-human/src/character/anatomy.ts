import { INK, CHALK, SKIN_WARM, CORAL, MUSTARD, TEAL, SKY, shade, light } from '../../../remotion/src/lib/cartoon/palette';
import type { CharacterPose } from './types';

export const COLORS = {
  ink: INK,
  paper: CHALK,
  skin: SKIN_WARM,
  skinShade: shade(SKIN_WARM),
  hair: INK,
  hairLight: light(INK),
  shirt: TEAL,
  shirtShade: shade(TEAL),
  collar: CHALK,
  scarf: CORAL,
  trousers: '#4A4A58',
  trousersShade: '#34343F',
  shoes: INK,
  cheek: '#F3A09A',
  tear: SKY,
  sweat: light(SKY),
  gold: MUSTARD,
  white: '#FFFFFF',
};

export const DIM = {
  height: 420,
  leg: 176,
  torso: 139,
  headH: 108,
  headW: 102,
  shoulderX: 59,
  upperArm: 80,
  foreArm: 76,
  upperLeg: 92,
  lowerLeg: 84,
  torsoW: 71,
  legW: 31,
  armW: 25,
  handR: 18,
  eyeX: 22,
  eyeY: -4,
  mouthY: 29,
  mouthW: 32,
};

export const STAGE = { width: 420, height: 560, groundY: 520, centerX: 210 };
export const FPS = 30;

export const basePose = (): CharacterPose => ({
  dx: 0, dy: 0, scaleX: 1, scaleY: 1,
  torso: 0,
  head: 0, headDx: 0, headDy: 0,
  uaL: 7, uaR: -7, faL: 0, faR: 0,
  handL: 0, handR: 0,
  handModeL: 'open', handModeR: 'open',
  hipL: 0, hipR: 0, kneeL: 0, kneeR: 0, footL: 0, footR: 0,
  lookX: 0, lookY: 0,
  eyeShape: 'normal', eyeOpen: 1,
  browL: 0, browR: 0, browTiltL: 0, browTiltR: 0,
  mouth: 'closed',
  blush: 0, sweat: 0, tears: 0,
  expression: 'neutral',
});
