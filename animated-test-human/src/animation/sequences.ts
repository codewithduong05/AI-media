import { FPS } from '../character/anatomy';
import type { DemoSequence } from '../character/types';

const step = (label: string, durationSec: number, expression: DemoSequence['steps'][number]['expression'], extra: Partial<DemoSequence['steps'][number]> = {}) => ({
  label, duration: Math.round(durationSec * FPS), expression, ...extra,
});

export const SEQUENCES: DemoSequence[] = [
  {
    id: 'A', title: 'A — Emotional Expressions',
    steps: [
      step('Neutral', 1.1, 'neutral'), step('Happy', 1.1, 'happy'), step('Laughing', 1.1, 'laughing'),
      step('Big smile', 1.1, 'bigSmile'), step('Sad', 1.1, 'sad'), step('Crying', 1.1, 'crying'),
      step('Angry', 1.1, 'angry'), step('Annoyed', 1.1, 'annoyed'), step('Surprised', 1.1, 'surprised'),
      step('Shocked', 1.1, 'shocked'), step('Scared', 1.1, 'scared'), step('Confused', 1.1, 'confused'),
      step('Thinking', 1.1, 'thinking', { gesture: 'handOnChin' }), step('Suspicious', 1.1, 'suspicious'),
      step('Curious', 1.1, 'curious'), step('Disgusted', 1.1, 'disgusted'), step('Embarrassed', 1.1, 'embarrassed'),
      step('Excited', 1.1, 'excited'), step('Tired', 1.1, 'tired'), step('Sleepy', 1.1, 'sleepy'),
      step('Worried', 1.1, 'worried'), step('Sarcastic', 1.1, 'sarcastic'), step('Determined', 1.1, 'determined'),
      step('Evil grin', 1.1, 'evilGrin'), step('Amazed', 1.1, 'amazed'),
      step('Back to neutral', 1.1, 'neutral'),
    ],
  },
  {
    id: 'B', title: 'B — Talking & Mouth Shapes',
    steps: [
      step('Closed', 1.3, 'neutral', { mouth: 'closed' }),
      step('Slightly open', 1.3, 'neutral', { mouth: 'slight' }),
      step('Open', 1.3, 'neutral', { mouth: 'open' }),
      step('Wide open', 1.3, 'neutral', { mouth: 'wide' }),
      step('Smile', 1.3, 'happy', { mouth: 'smile' }),
      step('Frown', 1.3, 'sad', { mouth: 'frown' }),
      step('Talking A', 1.2, 'neutral', { mouth: 'talkA' }),
      step('Talking E', 1.2, 'neutral', { mouth: 'talkE' }),
      step('Talking O', 1.2, 'neutral', { mouth: 'talkO' }),
      step('Talking M', 1.2, 'neutral', { mouth: 'talkM' }),
      step('Talking F/V', 1.2, 'neutral', { mouth: 'talkFV' }),
      step('Talking L', 1.2, 'neutral', { mouth: 'talkL' }),
      step('Talking rest', 1.2, 'neutral', { mouth: 'rest' }),
      step('Natural talking', 4.5, 'neutral', { mouth: 'talking', gesture: 'wave' }),
    ],
  },
  {
    id: 'C', title: 'C — Reactions',
    steps: [
      step('Surprised + recoil', 2.2, 'surprised', { gesture: 'handsRaised', head: 'quickReaction' }),
      step('Confused + tilt', 2.4, 'confused', { gesture: 'handOnChin', head: 'tiltLeft' }),
      step('Scared + shrink', 2.4, 'scared', { gesture: 'nervous', head: 'lookLeft' }),
      step('Angry + lean in', 2.4, 'angry', { gesture: 'leanForward', head: 'nod' }),
      step('Laughing + body', 3, 'laughing', { gesture: 'laughBody', head: 'shake' }),
      step('Settle', 1.4, 'neutral'),
    ],
  },
  {
    id: 'D', title: 'D — Gestures',
    steps: [
      step('Idle breathing', 2.4, 'neutral', { gesture: 'idleBreathing' }),
      step('Standing', 2, 'neutral', { gesture: 'standing' }),
      step('Walking in place', 2.2, 'neutral', { gesture: 'walk' }),
      step('Running in place', 2.2, 'determined', { gesture: 'run' }),
      step('Jumping', 2.4, 'excited', { gesture: 'jump' }),
      step('Waving', 2.4, 'happy', { gesture: 'wave' }),
      step('Pointing left', 2, 'neutral', { gesture: 'pointLeft' }),
      step('Pointing right', 2, 'neutral', { gesture: 'pointRight' }),
      step('Pointing upward', 2, 'curious', { gesture: 'pointUp' }),
      step('Pointing downward', 2, 'neutral', { gesture: 'pointDown' }),
      step('Hand on chin', 2.2, 'thinking', { gesture: 'handOnChin' }),
      step('Arms crossed', 2.2, 'suspicious', { gesture: 'armsCrossed' }),
      step('Shrugging', 2.2, 'confused', { gesture: 'shrug' }),
      step('Facepalm', 2.2, 'embarrassed', { gesture: 'facepalm' }),
      step('Clapping', 2.2, 'happy', { gesture: 'clap' }),
      step('Thumbs up', 2.2, 'happy', { gesture: 'thumbsUp' }),
      step('Hands raised', 2.2, 'surprised', { gesture: 'handsRaised' }),
      step('Hands on hips', 2.2, 'determined', { gesture: 'handsOnHips' }),
      step('Leaning forward', 2.2, 'curious', { gesture: 'leanForward' }),
      step('Leaning backward', 2.2, 'sarcastic', { gesture: 'leanBackward' }),
      step('Laughing body', 2.4, 'laughing', { gesture: 'laughBody' }),
      step('Nervous', 2.6, 'worried', { gesture: 'nervous' }),
    ],
  },
  {
    id: 'E', title: 'E — Idle & Secondary Motion',
    steps: [
      step('Natural breathing', 4, 'neutral', { gesture: 'idleBreathing', head: 'naturalIdle' }),
      step('Blink cycle', 3, 'neutral', { gesture: 'standing', head: 'naturalIdle' }),
      step('Double blink', 3, 'curious', { gesture: 'standing', head: 'naturalIdle' }),
      step('Subtle secondary', 4, 'happy', { gesture: 'standing', head: 'naturalIdle' }),
      step('Settled idle', 3, 'neutral', { gesture: 'idleBreathing', head: 'naturalIdle' }),
    ],
  },
  {
    id: 'F', title: 'F — Storyteller',
    steps: [
      step('Explaining', 3, 'neutral', { mouth: 'talking', gesture: 'wave', head: 'naturalIdle' }),
      step('Pointing to the right', 2.5, 'neutral', { mouth: 'talking', gesture: 'pointRight', head: 'lookRight' }),
      step('Looking at the audience', 2.2, 'happy', { mouth: 'talking', head: 'headTurn' }),
      step('Thinking', 2.6, 'thinking', { gesture: 'handOnChin', head: 'lookUp', effect: 'thoughtBubble' }),
      step('Surprised', 2, 'surprised', { gesture: 'handsRaised', head: 'quickReaction' }),
      step('Laughing', 2.8, 'laughing', { gesture: 'laughBody' }),
      step('Back to neutral', 2.2, 'neutral', { mouth: 'talking', gesture: 'standing' }),
    ],
  },
];

export const sequenceById = (id: string): DemoSequence | undefined => SEQUENCES.find((s) => s.id === id);

export const sequenceDuration = (seq: DemoSequence): number => seq.steps.reduce((sum, s) => sum + s.duration, 0);

export const sequenceAt = (seq: DemoSequence, frame: number) => {
  let acc = 0;
  for (let i = 0; i < seq.steps.length; i++) {
    const s = seq.steps[i];
    if (frame < acc + s.duration || i === seq.steps.length - 1) {
      return { step: s, index: i, local: Math.max(0, frame - acc) / s.duration, start: acc };
    }
    acc += s.duration;
  }
  return { step: seq.steps[0], index: 0, local: 0, start: 0 };
};
