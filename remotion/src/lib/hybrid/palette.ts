export const P = {
  paper: '#FFF6E4',
  cream: '#F6E9CF',
  chalk: '#FDFDF7',
  ink: '#24232B',
  coral: '#F06A5C',
  mustard: '#F2B544',
  teal: '#2EA9A1',
  sky: '#8FC7E8',
  green: '#6BA368',
  plum: '#8A6BBE',
  softInk: 'rgba(36,35,43,0.12)',
} as const;

export const STAGE = {
  narratorLeft: 56,
  narratorTop: 148,
  narratorWidth: 360,
  narratorHeight: 700,
  contentLeft: 454,
  contentTop: 96,
  contentWidth: 1410,
  contentHeight: 790,
  captionBottom: 42,
} as const;

export const EASE = {
  out: [0.33, 1, 0.68, 1] as [number, number, number, number],
  inOut: [0.37, 0, 0.63, 1] as [number, number, number, number],
  snap: [0.34, 1.4, 0.64, 1] as [number, number, number, number],
};
