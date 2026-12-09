// short — "Why Do Elevators Have Mirrors?"
// Original 2D explainer. Persistent canvas: elevator car + mirror character.
import React from 'react';
import { useCurrentFrame, AbsoluteFill } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, Stamp, prog } from '../../lib/shorts';
import { LayeredStage, Eyes, InfoCard, RingPulse, EASE } from '../../lib/everyday';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO } from '../../fonts';

export const compositionConfig = {
  id: 'why-do-elevators-have-mirrors',
  durationInSeconds: 28.34,
  fps: 30,
  width: 1080,
  height: 1920,
};

const F = (s: number) => Math.round(s * 30);
const DURATION = F(28.34);

const GOLD = '#f5d76e', TEAL = '#4dd0e1', RED = '#ff5a5a', WHITE = '#f5f2e8', INK = '#141c2a';

const CAPTIONS = [
  { text: 'That mirror in the elevator isn\'t there to check your hair.', start: 0, end: 2.0 },
  { text: 'It\'s there because the car is tiny.', start: 2.0, end: 3.2 },
  { text: 'Mirrors can make small spaces feel bigger.', start: 3.2, end: 4.6 },
  { text: 'They bounce light around and trick your eyes.', start: 4.6, end: 6.2 },
  { text: 'The box feels less like a box.', start: 6.2, end: 7.6 },
  { text: 'But there\'s a second reason.', start: 7.6, end: 8.6 },
  { text: 'Often mounted low, that mirror can help a wheelchair user see behind them.', start: 8.6, end: 11.1 },
  { text: 'Before backing out into the hall.', start: 11.1, end: 12.2 },
  { text: 'So the mirror does two jobs.', start: 12.2, end: 13.4 },
  { text: 'Calm your nerves in a tight space.', start: 13.4, end: 14.9 },
  { text: 'And keep someone safe when they reverse.', start: 14.9, end: 16.5 },
  { text: 'It\'s not vanity. It\'s design.', start: 16.5, end: 18.0 },
];

const Elevator: React.FC<{ frame: number }> = ({ frame }) => {
  const bob = Math.sin(frame * 0.08) * 4;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
      <defs>
        <linearGradient id="bgElev" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1c2735" />
          <stop offset="100%" stopColor="#0d131c" />
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#bgElev)" />
      <g transform={`translate(540, 960 + ${bob})`}>
        <rect x={-260} y={-420} width={520} height={840} rx={24} fill="#2b3040" stroke="rgba(255,255,255,0.12)" strokeWidth={4} />
        {/* mirror */}
        <rect x={-200} y={-360} width={400} height={260} rx={16} fill="#8fc7d6" opacity={0.85} />
        <Eyes x={0} y={-230} gap={60} size={10} color="#0d1117" blinkEvery={120} />
        <text x={0} y={-120} textAnchor="middle" fontFamily={FONT_DISPLAY} fontSize={44} fill={WHITE} fontWeight={700}>MIRROR</text>
      </g>
    </svg>
  );
};

export default function ShortElevatorsMirrors() {
  const frame = useCurrentFrame();
  const caption = CAPTIONS.find((c) => frame >= F(c.start) && frame < F(c.end)) || CAPTIONS[CAPTIONS.length - 1];
  return (
    <AbsoluteFill>
      <Elevator frame={frame} />
      <div style={{ position: 'absolute', top: 120, width: '100%', textAlign: 'center', color: WHITE, fontFamily: FONT_DISPLAY, fontSize: 52, fontWeight: 700 }}>
        WHY DO ELEVATORS HAVE MIRRORS?
      </div>
      <div style={{ position: 'absolute', bottom: 260, width: '100%', textAlign: 'center', color: WHITE, fontFamily: FONT_BODY, fontSize: 40, padding: '0 60px' }}>
        {caption.text}
      </div>
    </AbsoluteFill>
  );
}
