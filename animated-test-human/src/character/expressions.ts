import type { ExpressionName, PosePatch, VisualEffectName } from './types';

export interface ExpressionDef {
  label: string;
  pose: PosePatch;
  effect?: VisualEffectName;
  gestureHint?: string;
}

const face = (pose: PosePatch, effect?: VisualEffectName, gestureHint?: string): ExpressionDef => ({
  label: '', pose, effect, gestureHint,
});

export const labelFor = (name: string): string =>
  name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase());

export const EXPRESSIONS: Record<ExpressionName, ExpressionDef> = {
  neutral: face({ expression: 'neutral', eyeShape: 'normal', eyeOpen: 1, browL: 0, browR: 0, browTiltL: 0, browTiltR: 0, mouth: 'closed', head: 0, torso: 0, dy: 0 }),

  happy: face({ expression: 'happy', eyeShape: 'squint', eyeOpen: 0.7, browL: 4, browR: 4, browTiltL: 2, browTiltR: -2, mouth: 'smile', head: -3, headDy: -2, torso: -1, dy: -2, blush: 0.25 }),

  laughing: face({ expression: 'laughing', eyeShape: 'closed', eyeOpen: 0.2, browL: 7, browR: 7, browTiltL: 6, browTiltR: -6, mouth: 'wide', head: 9, headDy: 3, torso: -7, dy: -6, scaleY: 1.03, blush: 0.5 }, ),

  bigSmile: face({ expression: 'bigSmile', eyeShape: 'normal', eyeOpen: 1, browL: 6, browR: 6, browTiltL: 3, browTiltR: -3, mouth: 'smile', head: -5, headDy: -3, torso: -2, dy: -3, blush: 0.2 }),

  sad: face({ expression: 'sad', eyeShape: 'squint', eyeOpen: 0.55, browL: -5, browR: -5, browTiltL: -8, browTiltR: 8, mouth: 'frown', head: 8, headDy: 6, torso: 7, dy: 4, scaleY: 0.97 }),

  crying: face({ expression: 'crying', eyeShape: 'cry', eyeOpen: 0.6, browL: -7, browR: -7, browTiltL: -9, browTiltR: 9, mouth: 'open', head: 11, headDy: 8, torso: 9, dy: 5, tears: 1, scaleY: 0.96 }, 'tears'),

  angry: face({ expression: 'angry', eyeShape: 'squint', eyeOpen: 0.7, browL: -9, browR: -9, browTiltL: -12, browTiltR: 12, mouth: 'frown', head: -2, headDy: -1, torso: -8, dy: -2, scaleX: 1.02 }, 'angerMarks'),

  annoyed: face({ expression: 'annoyed', eyeShape: 'squint', eyeOpen: 0.45, browL: 2, browR: -6, browTiltL: 4, browTiltR: 6, mouth: 'frown', head: 6, headDy: 1, torso: 2 }),

  surprised: face({ expression: 'surprised', eyeShape: 'wide', eyeOpen: 1, browL: 11, browR: 11, browTiltL: 5, browTiltR: -5, mouth: 'talkO', head: -8, headDy: -4, torso: -4, dy: -4, scaleY: 1.02 }),

  shocked: face({ expression: 'shocked', eyeShape: 'shock', eyeOpen: 1, browL: 15, browR: 15, browTiltL: 7, browTiltR: -7, mouth: 'wide', head: -13, headDy: -6, torso: -12, dy: -8, dx: -8, scaleX: 0.95, scaleY: 1.06 }, 'surpriseMarks'),

  scared: face({ expression: 'scared', eyeShape: 'wide', eyeOpen: 1, browL: 12, browR: 12, browTiltL: -6, browTiltR: 6, mouth: 'open', head: 4, headDy: 2, torso: 9, dy: 3, scaleX: 0.94, scaleY: 0.95, sweat: 1 }, 'sweatDrops'),

  confused: face({ expression: 'confused', eyeShape: 'squint', eyeOpen: 0.8, browL: 8, browR: -6, browTiltL: 8, browTiltR: -9, mouth: 'frown', head: 13, headDx: 4, torso: 3, lookX: 0.4, lookY: 0.2 }, 'questionMarks'),

  thinking: face({ expression: 'thinking', eyeShape: 'normal', eyeOpen: 0.9, browL: 4, browR: -2, browTiltL: 5, browTiltR: -3, mouth: 'slight', head: 10, headDx: 5, headDy: 2, torso: 2, lookX: -0.6, lookY: 0.7 }, 'thoughtBubble', 'handOnChin'),

  suspicious: face({ expression: 'suspicious', eyeShape: 'squint', eyeOpen: 0.55, browL: -4, browR: 3, browTiltL: -7, browTiltR: 5, mouth: 'talkM', head: 9, headDx: -5, torso: 4, lookX: 0.7, lookY: -0.2 }),

  curious: face({ expression: 'curious', eyeShape: 'wide', eyeOpen: 1, browL: 7, browR: 7, browTiltL: 4, browTiltR: -4, mouth: 'slight', head: -7, headDx: 3, headDy: -2, torso: -5, dy: -2, lookX: 0.3, lookY: 0.3 }),

  disgusted: face({ expression: 'disgusted', eyeShape: 'squint', eyeOpen: 0.5, browL: -8, browR: -8, browTiltL: 9, browTiltR: -9, mouth: 'frown', head: -9, headDy: -2, torso: 5, dy: 2, lookY: -0.5 }),

  embarrassed: face({ expression: 'embarrassed', eyeShape: 'squint', eyeOpen: 0.5, browL: 3, browR: 3, browTiltL: -6, browTiltR: 6, mouth: 'smile', head: 14, headDy: 7, torso: 6, dy: 3, blush: 1, lookY: -0.6 }, 'smallHearts'),

  excited: face({ expression: 'excited', eyeShape: 'wide', eyeOpen: 1, browL: 12, browR: 12, browTiltL: 5, browTiltR: -5, mouth: 'wide', head: -9, headDy: -6, torso: -6, dy: -9, scaleY: 1.04, blush: 0.3 }, 'floatingStars', 'handsRaised'),

  tired: face({ expression: 'tired', eyeShape: 'squint', eyeOpen: 0.35, browL: -6, browR: -6, browTiltL: -5, browTiltR: 5, mouth: 'frown', head: 10, headDy: 6, torso: 10, dy: 4, scaleY: 0.96 }),

  sleepy: face({ expression: 'sleepy', eyeShape: 'closed', eyeOpen: 0.12, browL: -4, browR: -4, browTiltL: -3, browTiltR: 3, mouth: 'slight', head: 16, headDy: 9, torso: 12, dy: 5, scaleY: 0.95 }),

  worried: face({ expression: 'worried', eyeShape: 'normal', eyeOpen: 0.9, browL: -7, browR: -7, browTiltL: -10, browTiltR: 10, mouth: 'frown', head: 6, headDy: 4, torso: 8, dy: 3, scaleY: 0.97 }, 'sweatDrops'),

  sarcastic: face({ expression: 'sarcastic', eyeShape: 'squint', eyeOpen: 0.5, browL: 9, browR: -3, browTiltL: 7, browTiltR: -2, mouth: 'smile', head: 11, headDx: 4, torso: 3, lookX: 0.8 }),

  determined: face({ expression: 'determined', eyeShape: 'squint', eyeOpen: 0.75, browL: -10, browR: -10, browTiltL: -11, browTiltR: 11, mouth: 'talkM', head: -3, headDy: -2, torso: -10, dy: -3, scaleX: 1.03 }),

  evilGrin: face({ expression: 'evilGrin', eyeShape: 'squint', eyeOpen: 0.55, browL: -5, browR: 6, browTiltL: -8, browTiltR: 8, mouth: 'smile', head: -12, headDx: -4, torso: -6, dy: -2 }, 'floatingStars'),

  amazed: face({ expression: 'amazed', eyeShape: 'wide', eyeOpen: 1, browL: 14, browR: 14, browTiltL: 6, browTiltR: -6, mouth: 'wide', head: -10, headDy: -5, torso: -5, dy: -5, scaleY: 1.03, blush: 0.2 }, 'floatingStars', 'handsRaised'),
};

export const EXPRESSION_NAMES = Object.keys(EXPRESSIONS) as ExpressionName[];
EXPRESSION_NAMES.forEach((name) => { EXPRESSIONS[name].label = labelFor(name); });

export const expressionPose = (name: ExpressionName): PosePatch => ({ ...EXPRESSIONS[name].pose });
export const expressionEffect = (name: ExpressionName): VisualEffectName | undefined => EXPRESSIONS[name].effect;
