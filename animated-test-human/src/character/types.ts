export type ExpressionName =
  | 'neutral' | 'happy' | 'laughing' | 'bigSmile' | 'sad' | 'crying'
  | 'angry' | 'annoyed' | 'surprised' | 'shocked' | 'scared' | 'confused'
  | 'thinking' | 'suspicious' | 'curious' | 'disgusted' | 'embarrassed'
  | 'excited' | 'tired' | 'sleepy' | 'worried' | 'sarcastic'
  | 'determined' | 'evilGrin' | 'amazed';

export type MouthState =
  | 'closed' | 'slight' | 'open' | 'wide' | 'smile' | 'frown'
  | 'talkA' | 'talkE' | 'talkO' | 'talkM' | 'talkFV' | 'talkL' | 'rest';

export type EyeShape = 'normal' | 'wide' | 'squint' | 'closed' | 'winkL' | 'winkR' | 'cry' | 'shock';
export type HandMode = 'open' | 'fist' | 'point' | 'thumbsUp';

export type GestureName =
  | 'none' | 'idleBreathing' | 'standing' | 'walk' | 'run' | 'jump'
  | 'wave' | 'pointLeft' | 'pointRight' | 'pointUp' | 'pointDown'
  | 'handOnChin' | 'armsCrossed' | 'shrug' | 'facepalm' | 'clap'
  | 'thumbsUp' | 'handsRaised' | 'handsOnHips' | 'leanForward'
  | 'leanBackward' | 'laughBody' | 'nervous';

export type HeadMotionName =
  | 'none' | 'nod' | 'shake' | 'tiltLeft' | 'tiltRight' | 'lookUp'
  | 'lookDown' | 'lookLeft' | 'lookRight' | 'quickReaction'
  | 'slowReaction' | 'headTurn' | 'naturalIdle';

export type VisualEffectName =
  | 'motionLines' | 'questionMarks' | 'exclamationMarks' | 'sweatDrops'
  | 'tears' | 'surpriseMarks' | 'angerMarks' | 'floatingStars'
  | 'smallHearts' | 'thoughtBubble' | 'speechBubble';

export type EffectSelection = 'auto' | 'none' | VisualEffectName;

export interface CharacterPose {
  dx: number; dy: number; scaleX: number; scaleY: number;
  torso: number;
  head: number; headDx: number; headDy: number;
  uaL: number; uaR: number; faL: number; faR: number;
  handL: number; handR: number;
  handModeL: HandMode; handModeR: HandMode;
  hipL: number; hipR: number; kneeL: number; kneeR: number; footL: number; footR: number;
  lookX: number; lookY: number;
  eyeShape: EyeShape; eyeOpen: number;
  browL: number; browR: number; browTiltL: number; browTiltR: number;
  mouth: MouthState;
  blush: number; sweat: number; tears: number;
  expression: ExpressionName;
}

export type PosePatch = Partial<CharacterPose>;

export interface TimedPose {
  duration: number;
  sample: (t: number) => PosePatch;
}

export interface SequenceStep {
  label: string;
  duration: number;
  expression: ExpressionName;
  gesture?: GestureName;
  head?: HeadMotionName;
  mouth?: MouthState | 'talking';
  effect?: EffectSelection;
}

export interface DemoSequence {
  id: string;
  title: string;
  steps: SequenceStep[];
}
