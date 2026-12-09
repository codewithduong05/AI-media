import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

/**
 * Karaoke-style Vietnamese subtitle.
 *
 * Timings MUST come from real audio (word timestamps from the local aligner),
 * never from evenly splitting a sentence by character count.
 *
 * `subtitleSegments` is the shared data contract for all compositions:
 *
 *   type SubtitleWord = { w: string; start: number; end: number };
 *   type SubtitleSegment = {
 *     start: number;   // seconds, relative to the video timeline
 *     end: number;     // seconds
 *     text: string;    // display text (script's own wording)
 *     words?: SubtitleWord[]; // optional real per-word timings
 *   };
 */

export type SubtitleWord = { w: string; start: number; end: number };
export type SubtitleSegment = {
  start: number;
  end: number;
  text: string;
  words?: SubtitleWord[];
};

export type KaraokeSubtitleProps = {
  segments: SubtitleSegment[];
  highlightColor?: string;
  textColor?: string;
  background?: string;
  /** Distance from the bottom edge, px on a 1080x1920 design. */
  bottom?: number;
  /** Max font size; auto-shrinks long lines. */
  fontSize?: number;
  /** Optional canvas-specific horizontal inset (defaults to the 9:16 design). */
  left?: number;
  right?: number;
  /** Optional maximum caption width (defaults to the 9:16 design). */
  maxWidth?: number;
};

const fade = (frame: number, from: number, to: number, len = 6) =>
  interpolate(frame, [from, from + len, to - len, to], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

export const KaraokeSubtitle: React.FC<KaraokeSubtitleProps> = ({
  segments,
  highlightColor = '#FFD166', // warm gold from the MẮT KỂ logo
  textColor = '#FFFFFF',
  background = 'rgba(8, 12, 20, 0.78)',
  bottom = 250,
  fontSize = 54,
  left = 76,
  right = 76,
  maxWidth = 980,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Find the active segment by real time (works when audio length changes).
  let active: SubtitleSegment | undefined;
  for (const seg of segments) {
    if (frame / fps >= seg.start && frame / fps < seg.end) {
      active = seg;
      break;
    }
  }
  if (!active) return null;

  const startFrame = Math.round(active.start * fps);
  const endFrame = Math.round(active.end * fps);
  const opacity = fade(frame, startFrame, endFrame);

  // Use real per-word timing when available; otherwise show the whole phrase.
  const words = active.words?.length ? active.words : null;
  // Keep every cue to 1–2 lines on a phone: shrink long phrases instead of
  // letting them wrap into a paragraph.
  const size = fontSize <= 40
    ? (active.text.length > 90 ? Math.max(26, fontSize - 8)
      : active.text.length > 60 ? Math.max(28, fontSize - 5)
        : active.text.length > 45 ? Math.max(30, fontSize - 2)
          : fontSize)
    : (active.text.length > 90 ? 34
      : active.text.length > 60 ? 40
        : active.text.length > 45 ? 46
          : fontSize);

  return (
    <div
      style={{
        position: 'absolute',
        left,
        right,
        bottom,
        zIndex: 30,
        display: 'flex',
        justifyContent: 'center',
        opacity,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          maxWidth,
          background,
          borderRadius: 18,
          padding: '20px 30px',
          display: 'block',
          textAlign: 'center',
          border: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        {words ? (
          words.map((word, i) => {
            const activeWord = frame / fps >= word.start && frame / fps < word.end;
            return (
              <span
                key={`${word.w}-${i}`}
                style={{
                  color: activeWord ? highlightColor : textColor,
                  fontWeight: activeWord ? 900 : 700,
                  fontSize: size,
                  lineHeight: 1.3,
                  textShadow: activeWord ? `0 0 18px ${highlightColor}80` : '0 2px 8px rgba(0,0,0,0.6)',
                  transition: 'color 90ms linear',
                }}
              >
                {word.w}{' '}
              </span>
            );
          })
        ) : (
          <span style={{ color: textColor, fontWeight: 800, fontSize: size, lineHeight: 1.3, maxWidth: Math.max(320, maxWidth - 40) }}>
            {active.text}
          </span>
        )}
      </div>
    </div>
  );
};
