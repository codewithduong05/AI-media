// Longform cinematic documentary kit — 1920x1080, frame-based only.
// Built for longform-studio. Stills are public-domain / CC artworks, graded cold and
// seated under restrained typography. No useState/useEffect/setTimeout; every animation
// is a pure function of useCurrentFrame().
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from 'remotion';
import { FONT_BODY, FONT_EDITORIAL } from '../fonts';

export interface LongformWord { w: string; start: number; end: number }
export interface LongformMotion {
  kind: 'push-in' | 'pull-out' | 'pan-left' | 'pan-right' | 'drift-up' | 'drift-down' | 'parallax' | 'still';
  intensity: number;
  seed: number;
  focusY?: number;
}
export interface LongformBeat {
  id: string;
  chapter: string;
  narration: string;
  assetPath: string | null;
  clipPath: string | null;
  clipStartSec: number;
  start: number;
  end: number;
  words: LongformWord[];
  motion: LongformMotion;
  palette: 'ash' | 'ember' | 'jade' | 'bone' | 'void';
  visual: string;
}
export interface LongformChapter { id: string; number: number; title: string; start: number; end: number }
export interface LongformEpisode {
  id: string;
  title: string;
  topic: string;
  fps: number;
  width: number;
  height: number;
  duration: number;
  totalFrames: number;
  leadIn: number;
  style: { genre: string; mood: string[]; grade: string; captionStyle: string };
  chapters: LongformChapter[];
  beats: LongformBeat[];
}

export const GOLD = '#c9a96b';
export const BONE = '#e9e3d5';
export const ASH = '#8d938f';
export const INK = '#07090b';

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const easy = (p: number) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
export const smooth = (p: number) => p * p * (3 - 2 * p);

export function progress(t: number, start: number, dur: number): number {
  if (dur <= 0) return t >= start ? 1 : 0;
  return clamp01((t - start) / dur);
}

export function roman(n: number): string {
  const table: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let x = Math.max(1, Math.round(n));
  let out = '';
  for (const [v, s] of table) {
    while (x >= v) { out += s; x -= v; }
  }
  return out;
}

const PALETTE: Record<LongformBeat['palette'], { tint: string; glow: string }> = {
  ash: { tint: 'rgba(20,25,27,0.55)', glow: 'rgba(150,162,160,0.10)' },
  ember: { tint: 'rgba(38,18,12,0.45)', glow: 'rgba(214,126,66,0.14)' },
  jade: { tint: 'rgba(10,28,26,0.55)', glow: 'rgba(84,160,146,0.11)' },
  bone: { tint: 'rgba(30,27,22,0.42)', glow: 'rgba(226,205,164,0.12)' },
  void: { tint: 'rgba(5,8,13,0.62)', glow: 'rgba(78,96,128,0.12)' },
};

// ---------------------------------------------------------------------------
// Motion
// ---------------------------------------------------------------------------
const MOTIONS: Record<LongformMotion['kind'], { s: [number, number]; x: [number, number]; y: [number, number] }> = {
  'push-in': { s: [1.055, 1.17], x: [0, 0.6], y: [0, -1.2] },
  'pull-out': { s: [1.17, 1.055], x: [-0.4, 0], y: [1.0, 0] },
  'pan-left': { s: [1.11, 1.16], x: [2.6, -2.8], y: [0.2, -0.3] },
  'pan-right': { s: [1.11, 1.16], x: [-2.6, 2.8], y: [-0.2, 0.3] },
  'drift-up': { s: [1.08, 1.15], x: [0.8, -0.8], y: [2.2, -2.2] },
  'drift-down': { s: [1.08, 1.15], x: [-0.8, 0.8], y: [-2.2, 2.2] },
  parallax: { s: [1.07, 1.14], x: [1.8, -1.8], y: [-0.8, 0.8] },
  still: { s: [1.07, 1.075], x: [0, 0.2], y: [0, -0.2] },
};

export const SceneImage: React.FC<{ beat: LongformBeat; localFrame: number; durationFrames: number }> = ({
  beat, localFrame, durationFrames,
}) => {
  const m = MOTIONS[beat.motion?.kind ?? 'push-in'] ?? MOTIONS['push-in'];
  const intensity = Math.max(0.25, Math.min(1.15, beat.motion?.intensity ?? 0.7));
  const p = smooth(clamp01(localFrame / Math.max(1, durationFrames)));
  const q = lerp(0, 1, p) * intensity;
  const seed = beat.motion?.seed ?? 1;
  const scale = lerp(m.s[0], m.s[1], q);
  const tx = lerp(m.x[0], m.x[1], q) + Math.sin(localFrame * 0.021 + seed) * 0.10;
  const ty = lerp(m.y[0], m.y[1], q) + Math.cos(localFrame * 0.017 + seed * 1.7) * 0.09;
  const originX = 42 + ((seed * 13) % 17);
  const originY = beat.motion?.focusY != null ? beat.motion.focusY : 40 + ((seed * 7) % 15);
  const filter = 'brightness(0.72) contrast(1.09) saturate(0.78) sepia(0.10)';
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: INK }}>
      {beat.clipPath ? (
        <OffthreadVideo
          src={staticFile(beat.clipPath)}
          muted
          startFrom={Math.max(0, Math.round((beat.clipStartSec ?? 0) * 30))}
          style={{
            width: '100%', height: '100%', objectFit: 'cover',
            transform: `scale(${scale}) translate(${tx}%, ${ty}%)`,
            transformOrigin: `${originX}% ${originY}%`, filter,
          }}
        />
      ) : beat.assetPath ? (
        <Img
          src={staticFile(beat.assetPath)}
          style={{
            width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${originX}% ${originY}%`,
            transform: `scale(${scale}) translate(${tx}%, ${ty}%)`,
            transformOrigin: `${originX}% ${originY}%`, filter,
          }}
        />
      ) : (
        <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 45% 40%, #1a2224 0%, #080a0c 70%)' }} />
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Grade / atmosphere
// ---------------------------------------------------------------------------
export const FilmGrade: React.FC<{ palette: LongformBeat['palette']; frame: number }> = ({ palette, frame }) => {
  const p = PALETTE[palette] ?? PALETTE.ash;
  const drift = Math.sin(frame * 0.006) * 2.5;
  return (
    <>
      <AbsoluteFill style={{ background: p.tint, mixBlendMode: 'multiply' }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 60% at ${50 + drift}% 18%, ${p.glow}, transparent 70%)`, mixBlendMode: 'screen' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(5,7,9,0.55) 0%, transparent 22%, transparent 62%, rgba(4,5,7,0.82) 100%)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 92% 78% at 50% 46%, transparent 38%, rgba(3,4,6,0.62) 100%)' }} />
    </>
  );
};

export const Atmosphere: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const t = frame / fps;
  const h1 = Math.sin(t * 0.11) * 6;
  const h2 = Math.cos(t * 0.07 + 1.3) * 8;
  const ray = Math.sin(t * 0.045) * 4;
  return (
    <>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 50% 34% at ${28 + h1}% 68%, rgba(178,190,188,0.09), transparent 68%)`,
          mixBlendMode: 'screen', opacity: 0.8,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 42% 30% at ${72 + h2}% 58%, rgba(120,146,148,0.08), transparent 70%)`,
          mixBlendMode: 'screen', opacity: 0.7,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(${104 + ray}deg, transparent 34%, rgba(255,224,186,0.055) 44%, rgba(255,224,186,0.025) 50%, transparent 61%)`,
          mixBlendMode: 'screen',
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: 'repeating-linear-gradient(115deg, rgba(255,255,255,0.012) 0px, rgba(255,255,255,0.012) 1px, transparent 1px, transparent 7px)',
          opacity: 0.35, mixBlendMode: 'overlay',
        }}
      />
    </>
  );
};

// ---------------------------------------------------------------------------
// Typography
// ---------------------------------------------------------------------------
export const TitleCard: React.FC<{ title: string; frame: number; fps: number; hold?: number }> = ({
  title, frame, fps, hold = 5.4,
}) => {
  const t = frame / fps;
  const inP = smooth(progress(t, 0.25, 1.0));
  const outP = progress(t, hold - 0.9, 0.9);
  const op = inP * (1 - outP);
  if (op <= 0.001) return null;
  const rise = lerp(16, 0, inP);
  return (
    <AbsoluteFill style={{ opacity: op, justifyContent: 'center', padding: '0 150px' }}>
      <div style={{ transform: `translateY(${rise}px)`, maxWidth: 1320 }}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 20, letterSpacing: 6, color: GOLD, textTransform: 'uppercase', marginBottom: 26 }}>
          A cinematic documentary
        </div>
        <div style={{ width: 92, height: 1, background: GOLD, opacity: 0.85, marginBottom: 30 }} />
        <div style={{ fontFamily: FONT_EDITORIAL, fontWeight: 700, fontSize: 92, lineHeight: 1.03, color: BONE, textShadow: '0 8px 40px rgba(0,0,0,0.55)' }}>
          {title}
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 23, color: 'rgba(233,227,213,0.72)', marginTop: 30, letterSpacing: 0.4 }}>
          Myth, memory, and the place beneath the mountain
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const ChapterCard: React.FC<{ chapter: LongformChapter; frame: number; fps: number; duration?: number }> = ({
  chapter, frame, fps, duration = 3.4,
}) => {
  const t = frame / fps;
  const inP = smooth(progress(t, 0, 0.55));
  const outP = progress(t, duration - 0.55, 0.55);
  const op = inP * (1 - outP);
  if (op <= 0.001) return null;
  return (
    <AbsoluteFill style={{ opacity: op, justifyContent: 'center', padding: '0 150px' }}>
      <div style={{ transform: `translateY(${lerp(14, 0, inP)}px)` }}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 19, letterSpacing: 5, color: GOLD, textTransform: 'uppercase', marginBottom: 16 }}>
          Chapter {roman(chapter.number)}
        </div>
        <div style={{ fontFamily: FONT_EDITORIAL, fontWeight: 700, fontSize: 66, lineHeight: 1.08, color: BONE, maxWidth: 1180, textShadow: '0 6px 30px rgba(0,0,0,0.6)' }}>
          {chapter.title}
        </div>
        <div style={{ width: lerp(0, 128, inP), height: 1, background: GOLD, marginTop: 24, opacity: 0.9 }} />
      </div>
    </AbsoluteFill>
  );
};

export interface Cue { words: LongformWord[]; start: number; end: number }

export function buildCues(words: LongformWord[], maxWords = 9, maxChars = 74, maxDur = 7.2): Cue[] {
  const cues: Cue[] = [];
  let cur: LongformWord[] = [];
  for (const w of words) {
    if (!cur.length) { cur = [w]; continue; }
    const dur = w.end - cur[0].start;
    const text = [...cur, w].map((x) => x.w).join(' ');
    const gap = w.start - cur[cur.length - 1].end;
    const ends = /[.!?]["')\]]?$/.test(cur[cur.length - 1].w);
    if (cur.length >= maxWords || text.length > maxChars || dur > maxDur || gap > 0.62 || ends) {
      cues.push({ words: cur, start: cur[0].start, end: Math.max(cur[cur.length - 1].end, cur[0].start + 0.4) });
      cur = [w];
    } else {
      cur.push(w);
    }
  }
  if (cur.length) cues.push({ words: cur, start: cur[0].start, end: Math.max(cur[cur.length - 1].end, cur[0].start + 0.4) });
  return cues;
}

export const Subtitles: React.FC<{ cue: Cue | null; t: number; fps: number; opacity?: number }> = ({ cue, t, fps, opacity = 1 }) => {
  if (!cue) return null;
  const near = Math.min(1, Math.max(0, (t - cue.start + 0.12) / 0.18)) * Math.min(1, Math.max(0, (cue.end + 0.22 - t) / 0.18));
  const op = Math.min(opacity, near);
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 74, opacity: op }}>
      <div style={{
        maxWidth: 1500, padding: '18px 34px 20px', textAlign: 'center',
        background: 'linear-gradient(180deg, rgba(4,5,7,0) 0%, rgba(4,5,7,0.55) 38%, rgba(4,5,7,0.68) 100%)',
        borderRadius: 8,
      }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 500, fontSize: 43, lineHeight: 1.28, color: BONE, textShadow: '0 2px 12px rgba(0,0,0,0.9)', letterSpacing: 0.1 }}>
          {cue.words.map((w, i) => {
            const active = t >= w.start - 0.02 && t <= w.end + 0.10;
            return (
              <span key={i} style={{ color: active ? GOLD : BONE, opacity: active ? 1 : 0.94 }}>
                {w.w}{i < cue.words.length - 1 ? ' ' : ''}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export function activeCue(cues: Cue[], t: number): Cue | null {
  if (!cues.length) return null;
  let lo = 0;
  let hi = cues.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (t < cues[mid].start) hi = mid - 1;
    else if (t > cues[mid].end + 0.18) lo = mid + 1;
    else return cues[mid];
  }
  const prev = cues[Math.max(0, lo - 1)];
  if (prev && t >= prev.start && t <= prev.end + 0.35) return prev;
  return null;
}

export const EndFade: React.FC<{ frame: number; fps: number; duration: number }> = ({ frame, fps, duration }) => {
  const t = frame / fps;
  const op = smooth(progress(t, duration - 2.4, 2.4));
  return <AbsoluteFill style={{ backgroundColor: '#000', opacity: op, pointerEvents: 'none' }} />;
};
