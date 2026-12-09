export type MouthShape = 'closed' | 'slight' | 'open' | 'wide' | 'smile' | 'frown';

export type Expression =
  | 'neutral'
  | 'curious'
  | 'surprised'
  | 'scared'
  | 'angry'
  | 'laugh'
  | 'sad'
  | 'skeptical'
  | 'smug';

export type ActionName =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'fall'
  | 'sit'
  | 'stand'
  | 'point'
  | 'look'
  | 'turn'
  | 'talk'
  | 'laugh'
  | 'cry'
  | 'surprise'
  | 'scared'
  | 'angry'
  | 'hold'
  | 'pick'
  | 'throw'
  | 'interact';

export type Pose = {
  dx: number;
  dy: number;
  scaleX: number;
  scaleY: number;
  torso: number;
  head: number;
  headDx: number;
  headDy: number;
  uaL: number;
  uaR: number;
  faL: number;
  faR: number;
  handL: number;
  handR: number;
  hipL: number;
  hipR: number;
  kneeL: number;
  kneeR: number;
  footL: number;
  footR: number;
  lookX: number;
  lookY: number;
  eyeOpen: number;
  brow: number;
  mouth: MouthShape;
  expression: Expression;
};

export type CharacterKind = 'khoai' | 'xi' | 'but' | 'villager' | 'scientist' | 'barber' | 'child' | 'guard' | 'dog';

export type CharacterSpec = {
  kind: CharacterKind;
  name: string;
  height: number;
  headShape: 'rect' | 'round' | 'square' | 'wide';
  skin: string;
  cloth: string;
  accent: string;
  hair: string;
  glasses: 'round' | 'square' | 'none';
  accessory: 'apron' | 'raincoat' | 'clipboard' | 'notebook' | 'none';
};

export type ActionOptions = {
  seed?: number;
  speed?: number;
  facing?: 1 | -1;
  lookX?: number;
  lookY?: number;
  target?: { x: number; y: number };
  duration?: number;
  words?: { start: number; end: number }[];
  time?: number;
  spec?: CharacterSpec;
  expressionOverride?: Expression;
};

export const CAST: Record<CharacterKind, CharacterSpec> = {
  khoai: {
    kind: 'khoai', name: 'Khoai', height: 420, headShape: 'rect',
    skin: '#F2C6A0', cloth: '#FDFDF7', accent: '#F06A5C', hair: '#24232B',
    glasses: 'round', accessory: 'apron',
  },
  xi: {
    kind: 'xi', name: 'Bé Xì', height: 240, headShape: 'round',
    skin: '#F2C6A0', cloth: '#F2B544', accent: '#2EA9A1', hair: '#24232B',
    glasses: 'none', accessory: 'raincoat',
  },
  but: {
    kind: 'but', name: 'Cô Bút', height: 360, headShape: 'square',
    skin: '#B97C5B', cloth: '#2EA9A1', accent: '#8A6BBE', hair: '#24232B',
    glasses: 'square', accessory: 'clipboard',
  },
  villager: {
    kind: 'villager', name: 'Dân làng', height: 360, headShape: 'round',
    skin: '#F2C6A0', cloth: '#6BA368', accent: '#F2B544', hair: '#24232B',
    glasses: 'none', accessory: 'none',
  },
  scientist: {
    kind: 'scientist', name: 'Nhà khoa học', height: 390, headShape: 'wide',
    skin: '#B97C5B', cloth: '#FDFDF7', accent: '#8FC7E8', hair: '#8A6BBE',
    glasses: 'round', accessory: 'clipboard',
  },
  barber: {
    kind: 'barber', name: 'Thợ cắt tóc', height: 360, headShape: 'rect',
    skin: '#F2C6A0', cloth: '#8FC7E8', accent: '#F06A5C', hair: '#24232B',
    glasses: 'none', accessory: 'apron',
  },
  child: {
    kind: 'child', name: 'Trẻ nhỏ', height: 250, headShape: 'round',
    skin: '#B97C5B', cloth: '#F06A5C', accent: '#F2B544', hair: '#24232B',
    glasses: 'none', accessory: 'none',
  },
  guard: {
    kind: 'guard', name: 'Lính gác', height: 390, headShape: 'square',
    skin: '#F2C6A0', cloth: '#8A6BBE', accent: '#F2B544', hair: '#24232B',
    glasses: 'none', accessory: 'none',
  },
  dog: {
    kind: 'dog', name: 'Chó', height: 150, headShape: 'wide',
    skin: '#F6E9CF', cloth: '#B97C5B', accent: '#24232B', hair: '#B97C5B',
    glasses: 'none', accessory: 'none',
  },
};
