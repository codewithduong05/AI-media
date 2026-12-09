import React from 'react';
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import { BigTitle, Captions, Kicker, PauseCard, ProgressBar, ShortsBackdrop, prog } from '../../lib/shorts';
import { FONT_BODY, FONT_DISPLAY } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'Short22Birthday',
  durationInSeconds: 40,
  fps: 30,
  width: 1080,
  height: 1920,
};

const GOLD = '#f5d76e';
const TEAL = '#4db8a8';
const DARK_BG = '#0f1216';
const EASE_INOUT = Easing.bezier(0.37, 0, 0.63, 1);
const F = (s: number) => Math.round(s * 30);
const END = F(40.0);

const Short22Birthday: React.FC = () => {
  const f = useCurrentFrame();

  const punch = f < F(37) ? 1.05 - 0.05 * EASE_INOUT(prog(f, 0, F(35))) : 1.0 + 0.05 * EASE_INOUT(prog(f, F(37), END));

  // Visual progresses
  const gridProgress = prog(f, F(3.5), F(10.5));
  const pairProgress = prog(f, F(16.5), F(26.5));
  const curveProgress = prog(f, F(26.8), F(35.5));

  // Person count ticking up to 23
  const currentPeople = Math.round(1 + gridProgress * 22);
  // Pair count ticking up to 253
  const currentPairs = Math.round(pairProgress * 253);

  return (
    <AbsoluteFill style={{ background: DARK_BG }}>
      <ShortsBackdrop base={DARK_BG} glow="#1a2b3c" />

      <AbsoluteFill style={{ transform: `scale(${punch})` }}>
        {/* HOOK TITLE */}
        <div style={{ opacity: 1 - prog(f, F(3.2), F(4.5)) + prog(f, F(37), F(38.5)) }}>
          <div
            style={{
              position: 'absolute',
              top: 240,
              left: 40,
              right: 40,
              textAlign: 'center',
              fontFamily: FONT_BODY,
              fontWeight: 600,
              fontSize: 28,
              letterSpacing: 9,
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.72)',
            }}
          >
            Probability Paradox
          </div>
          <BigTitle
            lines={[{ text: '50.7% CHANCE' }]}
            subtitle="with just 23 people in a room"
            y={295}
            size={110}
            warm
          />
        </div>

        {/* SETUP / GRID BATCH */}
        <div style={{ opacity: prog(f, F(3.2), F(4.2)) * (1 - prog(f, F(13.5), F(14.5))) }}>
          <Kicker text="Room headcount" color={TEAL} y={180} at={F(3.2)} until={F(13.5)} />
          <div
            style={{
              position: 'absolute',
              top: 560,
              left: 140,
              right: 140,
              textAlign: 'center',
              fontFamily: FONT_DISPLAY,
              fontWeight: 800,
              fontSize: 140,
              color: GOLD,
              textShadow: '0 8px 30px rgba(0,0,0,0.6)',
            }}
          >
            {currentPeople} / 23
          </div>
          <div
            style={{
              position: 'absolute',
              top: 740,
              left: 100,
              right: 100,
              height: 480,
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: 20,
              padding: 20,
              background: 'rgba(255,255,255,0.03)',
              borderRadius: 24,
              border: '2px solid rgba(255,255,255,0.08)',
            }}
          >
            {Array.from({ length: 23 }).map((_, i) => {
              const active = i < currentPeople;
              return (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 12,
                    background: active ? TEAL : 'rgba(255,255,255,0.05)',
                    color: active ? '#07110f' : 'rgba(255,255,255,0.3)',
                    fontFamily: FONT_BODY,
                    fontWeight: 700,
                    fontSize: 24,
                    transform: `scale(${active ? 1.05 : 1})`,
                    transition: 'all 0.2s ease',
                    boxShadow: active ? `0 0 20px ${TEAL}66` : 'none',
                  }}
                >
                  #{i + 1}
                </div>
              );
            })}
          </div>
        </div>

        {/* PAUSE CARD */}
        <Sequence from={F(10.8)} durationInFrames={F(3.5)}>
          <PauseCard title="PAUSE" subtitle="What are the odds of a shared birthday?" durSec={3.5} />
        </Sequence>

        {/* REVEAL / PAIR COMBINATIONS */}
        <div style={{ opacity: prog(f, F(14.5), F(15.5)) * (1 - prog(f, F(26.5), F(27.5))) }}>
          <Kicker text="Unique pairs formula: n(n-1)/2" color={GOLD} y={180} at={F(14.5)} until={F(26.5)} />
          <div
            style={{
              position: 'absolute',
              top: 520,
              left: 80,
              right: 80,
              textAlign: 'center',
            }}
          >
            <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 32, color: 'rgba(255,255,255,0.8)', marginBottom: 20 }}>
              Unique Pair Comparisons
            </div>
            <div
              style={{
                fontFamily: FONT_DISPLAY,
                fontWeight: 900,
                fontSize: 150,
                color: TEAL,
                textShadow: '0 10px 40px rgba(0,0,0,0.8)',
              }}
            >
              {currentPairs}
            </div>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 500, fontSize: 28, color: 'rgba(255,255,255,0.6)', marginTop: 20 }}>
              Every pair is a separate chance for a match!
            </div>
          </div>
        </div>

        {/* TWIST / PROBABILITY CURVE */}
        <div style={{ opacity: prog(f, F(26.5), F(27.5)) }}>
          <Kicker text="Probability curve" color={TEAL} y={180} at={F(26.5)} until={F(37)} />
          <div
            style={{
              position: 'absolute',
              top: 540,
              left: 100,
              right: 100,
              height: 600,
              background: 'rgba(0,0,0,0.4)',
              borderRadius: 24,
              border: '2px solid rgba(255,255,255,0.1)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 40,
            }}
          >
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 90, color: GOLD, marginBottom: 10 }}>
              50.7%
            </div>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 30, color: '#ffffff', textAlign: 'center', marginBottom: 30 }}>
              At 23 people, it's a coin flip!
            </div>
            <div style={{ width: '100%', height: 16, background: 'rgba(255,255,255,0.1)', borderRadius: 8, overflow: 'hidden' }}>
              <div style={{ width: `${curveProgress * 50.7}%`, height: '100%', background: `linear-gradient(90deg, ${TEAL}, ${GOLD})`, borderRadius: 8 }} />
            </div>
          </div>
        </div>

        {/* GLOBAL LAYERS */}
        <ProgressBar />
        <Captions lines={VO} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export default Short22Birthday;
