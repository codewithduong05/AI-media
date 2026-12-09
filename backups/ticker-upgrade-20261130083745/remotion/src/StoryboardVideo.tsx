import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BrandWatermark } from './BrandWatermark';
import { KaraokeSubtitle, SubtitleSegment } from './KaraokeSubtitle';

/**
 * Storyboard-driven video component.
 *
 * Reads a `scenes[]` array produced by /make-storyboard and renders each scene with a
 * template chosen automatically from `visualType`. All artwork is self-drawn (SVG/CSS):
 * no event photos, no AI-generated "realistic" imagery, no copyrighted screenshots.
 */

export type Scene = {
  scene: number;
  durationSeconds: number;
  title: string;
  body: string;
  visualType: string;
  sourceLabel: string;
  voiceover: string;
  timeline?: string;
  timeRange?: string;
  kicker?: string;
  subtitle?: string;
  motion?: string;
  nodes?: string[];
  layers?: { color: string; label: string; items: string[] }[];
  metrics?: { label: string; value: number; display: string }[];
  onScreen?: string[];
  statusBadges?: { label: string; status: string; color: string }[];
  cta?: string;
  layout?: string;
};

export type StoryboardVideoProps = {
  tone: 'breaking' | 'explainer' | 'data' | 'social';
  title: string;
  kicker?: string;
  subtitle?: string;
  source?: string;
  totalDurationSeconds: number;
  scenes: Scene[];
  /** Real timed subtitle segments (from the local aligner), not evenly split text. */
  subtitleSegments?: SubtitleSegment[];
  /** Optional path to a voice-over audio file from the licensed local TTS. */
  audioSrc?: string;
  /** Wordmark colour under the logo; defaults to white. */
  brandColor?: string;
  /** Newsroom desk label in the header; defaults to VN / NEWSROOM. */
  newsroomLabel?: string;
};

const themes: Record<string, { bg: string; fg: string; accent: string; muted: string; label: string }> = {
  breaking: { bg: '#101114', fg: '#FFFFFF', accent: '#F04444', muted: '#B8BBC4', label: 'TIN NÓNG' },
  // Dark Newsroom (AGENTS.md): every tone shares the same dark base.
  explainer: { bg: '#0E1013', fg: '#F3F4F6', accent: '#EF4444', muted: '#9CA3AF', label: 'GIẢI THÍCH' },
  data: { bg: '#071B1B', fg: '#E6FFFA', accent: '#39D7B0', muted: '#A3C6BE', label: 'SỐ LIỆU' },
  social: { bg: '#23133B', fg: '#FFFFFF', accent: '#FFB638', muted: '#D6C8E8', label: 'ĐANG BÀN TÁN' },
};

const FONT = '"Helvetica Neue", "Arial", "Noto Sans Vietnamese", sans-serif';

/** Template category derived from the storyboard's visualType. */
const templateFor = (visualType: string): string => {
  const v = visualType.toLowerCase();
  if (v.includes('end-card')) return 'end-card';
  if (v.includes('flow') || v.includes('money-flow') || v.includes('phone-remote')) return 'flow-diagram';
  if (v.includes('map')) return 'map';
  if (v.includes('three-columns')) return 'three-columns';
  if (v.includes('timeline')) return 'timeline';
  if (v.includes('stat') || v.includes('big-number') || v.includes('cost')) return 'statistics';
  if (v.includes('image')) return 'image-explainer';
  if (v.includes('split')) return 'split-layer';
  if (v.includes('two-box')) return 'two-box';
  if (v.includes('countdown')) return 'countdown';
  if (v.includes('alert')) return 'alert';
  if (v.includes('building')) return 'building-charger';
  if (v.includes('hook') || v.includes('scan')) return 'hook-scan';
  return 'typography';
};

/** Frame ranges for each scene, accumulated from durationSeconds. */
export const sceneFrames = (scenes: Scene[], fps: number) => {
  let cursor = 0;
  return scenes.map((s) => {
    const duration = Math.max(1, Math.round(s.durationSeconds * fps));
    const range = { scene: s, from: cursor, duration };
    cursor += duration;
    return range;
  });
};

export const StoryboardVideo: React.FC<StoryboardVideoProps> = ({
  tone,
  title,
  kicker,
  subtitle,
  source,
  totalDurationSeconds,
  scenes,
  subtitleSegments = [],
  audioSrc,
  brandColor = '#FFFFFF',
  newsroomLabel = 'VN / NEWSROOM',
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = themes[tone] ?? themes.explainer;
  const ranges = sceneFrames(scenes, fps);
  const activeIndex = Math.max(
    0,
    ranges.findIndex((r) => frame >= r.from && frame < r.from + r.duration),
  );
  const active = ranges[activeIndex];
  const localFrame = frame - active.from;
  const localDuration = active.duration;
  const enter = spring({ frame: localFrame, fps, config: { damping: 18, stiffness: 110 } });
  const exitFade = interpolate(
    localFrame,
    [Math.max(0, localDuration - 6), localDuration],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // NOTE: no countdown / elapsed-time / progress bar is rendered. The Remotion
  // internal timeline still drives every scene and the subtitle sync.

  return (
    <AbsoluteFill style={{ backgroundColor: t.bg, color: t.fg, fontFamily: FONT, padding: 76 }}>
      {/* subtle texture */}
      <AbsoluteFill
        style={{ opacity: 0.07, backgroundImage: 'linear-gradient(135deg, transparent 0%, currentColor 100%)' }}
      />

      {/* Persistent header. Badge sits on the LEFT so the MẮT KỂ logo owns the top-right. */}
      <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', gap: 18, zIndex: 2 }}>
        <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 3 }}>{newsroomLabel}</div>
        <div
          style={{
            background: t.accent,
            color: tone === 'explainer' ? '#FFFFFF' : '#101114',
            borderRadius: 8,
            padding: '10px 14px',
            fontWeight: 900,
            fontSize: 18,
          }}
        >
          {t.label}
        </div>
      </div>

      {/* A10: fixed brand watermark in every composition/tone. */}
      <BrandWatermark color={brandColor} />

      {/* Scene body, remounted per scene so transitions stay clean */}
      <AbsoluteFill key={active.scene.scene} style={{ padding: 76, paddingTop: 150, zIndex: 1, opacity: exitFade }}>
        <SceneCanvas
          scene={active.scene}
          template={templateFor(active.scene.visualType)}
          theme={t}
          tone={tone}
          localFrame={localFrame}
          localDuration={localDuration}
          fps={fps}
          enter={enter}
        />
      </AbsoluteFill>

      {/* Karaoke subtitle — driven by real audio timings, never even-split text. */}
      {subtitleSegments.length > 0 && (
        <KaraokeSubtitle
          segments={subtitleSegments}
          highlightColor="#FFD166" // warm gold — MẮT KỂ brand accent, readable on dark plate
          textColor="#FFFFFF"
        />
      )}

      {/* Quiet footer: source only. No timer, no progress bar, no 00:10/00:20 text. */}
      <div
        style={{
          position: 'absolute',
          left: 76,
          right: 76,
          bottom: 60,
          zIndex: 3,
          borderTop: `2px solid ${t.fg}35`,
          paddingTop: 18,
        }}
      >
        <div style={{ fontSize: 18, color: t.muted, lineHeight: 1.25 }}>
          {active.scene.sourceLabel}
          {source ? ` · ${source}` : ''}
        </div>
      </div>

      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};

type Theme = { bg: string; fg: string; accent: string; muted: string; label: string };

const SceneCanvas: React.FC<{
  scene: Scene;
  template: string;
  theme: Theme;
  tone: StoryboardVideoProps['tone'];
  localFrame: number;
  localDuration: number;
  fps: number;
  enter: number;
}> = ({ scene, template, theme, tone, localFrame, localDuration, fps, enter }) => {
  const slide = interpolate(enter, [0, 1], [60, 0]);
  const head = (
    <div style={{ transform: `translateY(${slide}px)`, opacity: enter }}>
      <div style={{ color: theme.accent, fontSize: 24, fontWeight: 900, letterSpacing: 2, marginBottom: 16 }}>
        {scene.kicker ?? `CẢNH ${scene.scene}`}
      </div>
      <div style={{ fontSize: scene.title.length > 42 ? 50 : 64, lineHeight: 1.1, fontWeight: 900, maxWidth: 920 }}>
        {scene.title}
      </div>
    </div>
  );

  const caption = (text: string, delay = 0, size = 30) => {
    const s = spring({ frame: Math.max(0, localFrame - delay), fps, config: { damping: 20, stiffness: 100 } });
    return (
      <div
        key={text}
        style={{
          opacity: s,
          transform: `translateX(${interpolate(s, [0, 1], [35, 0])}px)`,
          fontSize: size,
          lineHeight: 1.3,
          fontWeight: 600,
          color: theme.fg,
        }}
      >
        {text}
      </div>
    );
  };

  /** Split a storyboard `body` into short on-screen lines (no long paragraphs). */
  const splitBody = (): string[] => {
    const raw = scene.onScreen?.length ? scene.onScreen : [scene.body];
    const out: string[] = [];
    for (const item of raw) {
      for (const piece of String(item).split(/\s+\/\s+/)) {
        const trimmed = piece.replace(/\s*\*\s*/g, ' ').trim();
        if (trimmed && trimmed.length > 1 && trimmed !== scene.title) out.push(trimmed);
      }
    }
    return out.slice(0, 6);
  };

  // --- Specialized templates -------------------------------------------------
  if (template === 'hook-scan') {
    const lines = splitBody();
    return (
      <div style={{ transform: `translateY(${slide}px)`, opacity: enter }}>
        {head}
        <div style={{ display: 'flex', alignItems: 'center', gap: 44, marginTop: 56 }}>
          {/* Self-drawn phone with a scan line — no photo, no AI imagery */}
          <div style={{ width: 250, height: 470, border: `8px solid ${theme.accent}`, borderRadius: 36, position: 'relative', overflow: 'hidden', flexShrink: 0 }}>
            <div style={{ position: 'absolute', inset: 18, border: `3px dashed ${theme.accent}`, borderRadius: 22, opacity: 0.5 }} />
            <div style={{ position: 'absolute', left: 40, right: 40, top: 30, bottom: 30, borderRadius: 110, border: `4px solid ${theme.accent}`, opacity: 0.8 }} />
            <div style={{
              position: 'absolute',
              left: 24,
              right: 24,
              height: 8,
              background: theme.accent,
              top: interpolate(localFrame % 60, [0, 60], [40, 420]),
              opacity: 0.9,
            }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
            {lines.map((l, i) => caption(l, i * 12, 34))}
          </div>
        </div>
      </div>
    );
  }

  if (template === 'big-number') {
    const raw = String(scene.body ?? '');
    // Prefer the headline figure from the storyboard; keep the date intact.
    const match = raw.match(/(373\.115\.468\.666|26 bị can|103 tài khoản|14 người|24 tạm giam|373[.,]1 tỉ)/i);
    const big = match ? match[0] : (raw.split(/\s+\/\s+/)[0] ?? '');
    const rest = raw
      .replace(big, '')
      .split(/\s+\/\s+/)
      .map((s) => s.replace(/^[\s·–-]+|[\s·–-]+$/g, '').trim())
      .filter(Boolean);
    return (
      <div style={{ transform: `translateY(${slide}px)`, opacity: enter }}>
        {head}
        <div style={{ fontSize: big.length > 12 ? 90 : 150, fontWeight: 900, color: theme.accent, lineHeight: 1.05, marginTop: 40 }}>
          {big}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 32 }}>
          {rest.map((l, i) => caption(l, i * 10, 34))}
        </div>
      </div>
    );
  }

  if (template === 'two-box') {
    const lines = splitBody();
    return (
      <div style={{ transform: `translateY(${slide}px)`, opacity: enter }}>
        {head}
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 70 }}>
          <div style={{ flex: 1, border: `4px dashed ${theme.accent}`, borderRadius: 20, padding: 34, minHeight: 220, display: 'grid', placeItems: 'center', textAlign: 'center', fontSize: 32, fontWeight: 800 }}>
            TIỀN ĐÁNH BẠC
          </div>
          <div style={{ fontSize: 58, color: theme.accent, fontWeight: 900 }}>→</div>
          <div style={{ flex: 1, border: `4px solid ${theme.accent}`, borderRadius: 20, padding: 34, minHeight: 220, display: 'grid', placeItems: 'center', textAlign: 'center', fontSize: 32, fontWeight: 800, background: `${theme.accent}12` }}>
            TÀI KHOẢN NGÂN HÀNG
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 40 }}>
          {lines.map((l, i) => caption(l, i * 9, 30))}
        </div>
      </div>
    );
  }

  if (template === 'flow-diagram') {
    const nodes = scene.nodes?.length
      ? scene.nodes
      : scene.metrics?.length
        ? scene.metrics.map((m) => `${m.label}: ${m.display}`)
        : splitBody();
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 34, transform: `translateY(${slide}px)`, opacity: enter }}>
        {head}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 40 }}>
          {nodes.map((n, i) => {
            const p = spring({ frame: Math.max(0, localFrame - i * 10), fps, config: { damping: 18, stiffness: 100 } });
            return (
              <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: p, transform: `translateX(${interpolate(p, [0, 1], [50, 0])}px)` }}>
                <div
                  style={{
                    minWidth: 62,
                    height: 62,
                    display: 'grid',
                    placeItems: 'center',
                    borderRadius: 16,
                    background: theme.accent,
                    color: theme.bg,
                    fontWeight: 900,
                    fontSize: 28,
                  }}
                >
                  {i + 1}
                </div>
                <div style={{ fontSize: 31, fontWeight: 700, lineHeight: 1.25 }}>{n}</div>
                {i < nodes.length - 1 && (
                  <div style={{ marginLeft: 'auto', fontSize: 30, color: theme.accent }}>↓</div>
                )}
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 12, color: theme.muted, fontSize: 24, lineHeight: 1.3 }}>{scene.body}</div>
      </div>
    );
  }

  if (template === 'map') {
    const labels = ['Myanmar', 'Thái Lan', 'Campuchia'];
    return (
      <div style={{ transform: `translateY(${slide}px)`, opacity: enter }}>
        {head}
        <div style={{ position: 'relative', height: 560, marginTop: 50 }}>
          {/* self-drawn abstract regional map: simple shapes, no flags */}
          <svg width="100%" height="100%" viewBox="0 0 900 520" preserveAspectRatio="xMidYMid meet">
            <path d="M120 120 Q260 60 430 110 T780 130 Q840 260 760 380 T420 440 Q200 420 130 300 Z" fill="none" stroke={theme.accent} strokeWidth="4" strokeDasharray="12 10" opacity="0.7" />
            <circle cx="450" cy="270" r="110" fill="none" stroke={theme.accent} strokeWidth="3" opacity="0.35" />
            <circle cx="450" cy="270" r="190" fill="none" stroke={theme.accent} strokeWidth="2" opacity="0.2" />
            <circle cx="450" cy="270" r="14" fill={theme.accent} />
          </svg>
          {labels.map((l, i) => {
            const p = spring({ frame: Math.max(0, localFrame - 12 - i * 9), fps, config: { damping: 18, stiffness: 100 } });
            return (
              <div
                key={l}
                style={{
                  position: 'absolute',
                  left: [120, 560, 330][i],
                  top: [150, 170, 400][i],
                  opacity: p,
                  transform: `scale(${interpolate(p, [0, 1], [0.8, 1])})`,
                  background: `${theme.fg}12`,
                  border: `2px solid ${theme.accent}`,
                  borderRadius: 12,
                  padding: '10px 16px',
                  fontSize: 26,
                  fontWeight: 700,
                }}
              >
                {l}
              </div>
            );
          })}
          <div style={{ position: 'absolute', left: 430, top: 320, fontSize: 34, color: theme.accent, fontWeight: 900 }}>?</div>
        </div>
        <div style={{ color: theme.muted, fontSize: 25, lineHeight: 1.3, marginTop: 20 }}>{scene.body}</div>
      </div>
    );
  }

  if (template === 'three-columns') {
    const cols = ['LOẠI TRỪ', 'TẠM HOÃN', 'MIỄN'];
    return (
      <div style={{ transform: `translateY(${slide}px)`, opacity: enter }}>
        {head}
        <div style={{ display: 'flex', gap: 18, marginTop: 40 }}>
          {cols.map((c, i) => {
            const p = spring({ frame: Math.max(0, localFrame - i * 8), fps, config: { damping: 18, stiffness: 110 } });
            return (
              <div
                key={c}
                style={{
                  flex: 1,
                  opacity: p,
                  transform: `translateY(${interpolate(p, [0, 1], [35, 0])}px)`,
                  border: `3px solid ${theme.accent}`,
                  borderRadius: 16,
                  padding: '28px 20px',
                  minHeight: 300,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  textAlign: 'center',
                  background: `${theme.accent}0F`,
                }}
              >
                <div style={{ fontSize: 32, fontWeight: 900, lineHeight: 1.15 }}>{c}</div>
                <div style={{ height: 8, background: theme.accent, marginTop: 26, borderRadius: 4 }} />
              </div>
            );
          })}
        </div>
        <div style={{ fontSize: 30, color: theme.accent, fontWeight: 900, marginTop: 30, textAlign: 'center' }}>≠</div>
        <div style={{ color: theme.muted, fontSize: 25, lineHeight: 1.3, marginTop: 18 }}>{scene.body}</div>
      </div>
    );
  }

  if (template === 'timeline') {
    const pts = scene.nodes ?? scene.onScreen ?? ['Bắt đầu', 'Diễn biến', 'Hiện tại'];
    return (
      <div style={{ transform: `translateY(${slide}px)`, opacity: enter }}>
        {head}
        <div style={{ marginTop: 60, borderLeft: `5px solid ${theme.accent}`, paddingLeft: 40 }}>
          {pts.map((p, i) => (
            <div key={p} style={{ marginBottom: 40, position: 'relative' }}>
              <div style={{ position: 'absolute', left: -55, top: 8, width: 26, height: 26, borderRadius: 13, background: theme.accent }} />
              {caption(p, i * 8, 32)}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (template === 'statistics') {
    const metrics = scene.metrics ?? [];
    return (
      <div style={{ transform: `translateY(${slide}px)`, opacity: enter }}>
        {head}
        <div style={{ display: 'grid', gridTemplateColumns: metrics.length > 2 ? 'repeat(2, 1fr)' : '1fr', gap: 22, marginTop: 44 }}>
          {metrics.map((m, i) => {
            const p = spring({ frame: Math.max(0, localFrame - i * 7), fps, config: { damping: 18, stiffness: 100 } });
            return (
              <div key={m.label} style={{ border: `3px solid ${theme.accent}`, borderRadius: 16, padding: 28, opacity: p, background: `${theme.accent}10` }}>
                <div style={{ fontSize: 23, color: theme.muted, fontWeight: 700 }}>{m.label}</div>
                <div style={{ fontSize: 56, color: theme.accent, fontWeight: 900, marginTop: 10 }}>{m.display}</div>
              </div>
            );
          })}
        </div>
        {metrics.length === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 12 }}>
            {splitBody().map((l, i) => caption(l, i * 9, 34))}
          </div>
        )}
      </div>
    );
  }

  if (template === 'image-explainer') {
    // Intentionally self-drawn placeholder frame: no event photo is used.
    return (
      <div style={{ transform: `translateY(${slide}px)`, opacity: enter }}>
        {head}
        <div style={{ marginTop: 50, border: `3px dashed ${theme.accent}`, borderRadius: 18, height: 420, display: 'grid', placeItems: 'center', color: theme.muted, fontSize: 28 }}>
          {scene.body}
        </div>
      </div>
    );
  }

  if (template === 'end-card') {
    const layers = scene.layers ?? [];
    const badges = scene.statusBadges ?? [];
    return (
      <div style={{ transform: `translateY(${slide}px)`, opacity: enter }}>
        {head}
        {layers.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 36 }}>
            {layers.map((l, i) => {
              const p = spring({ frame: Math.max(0, localFrame - i * 10), fps, config: { damping: 18, stiffness: 100 } });
              const bg = l.color === 'blue' ? '#2875C7' : l.color === 'yellow' ? '#F0B638' : '#6B6E76';
              return (
                <div key={l.label} style={{ opacity: p, borderLeft: `8px solid ${bg}`, padding: '16px 22px', background: `${tone === 'explainer' ? '#FFFFFF' : '#FFFFFF10'}` }}>
                  <div style={{ color: bg, fontSize: 25, fontWeight: 900, marginBottom: 8 }}>{l.label}</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {l.items.map((it) => (
                      <span key={it} style={{ fontSize: 22, color: tone === 'explainer' ? '#182A42' : theme.fg, fontWeight: 600 }}>
                        {it}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {badges.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 30 }}>
            {badges.map((b, i) => {
              const p = spring({ frame: Math.max(0, localFrame - i * 6), fps, config: { damping: 18, stiffness: 100 } });
              return (
                <div key={b.label} style={{ opacity: p, border: `3px solid ${b.color}`, borderRadius: 30, padding: '10px 18px', fontSize: 21, fontWeight: 800, color: b.color }}>
                  {b.label} · {b.status}
                </div>
              );
            })}
          </div>
        )}
        {(scene.cta ?? scene.body) && (
          <div style={{ fontSize: 27, fontWeight: 900, color: theme.accent, marginTop: 36 }}>{scene.cta ?? scene.body}</div>
        )}
      </div>
    );
  }

  if (template === 'split-layer') {
    return (
      <div style={{ transform: `translateY(${slide}px)`, opacity: enter }}>
        {head}
        <div style={{ display: 'flex', gap: 24, marginTop: 50 }}>
          {['NGƯỜI ĐỨNG TÊN', 'NGƯỜI THAO TÁC'].map((c, i) => (
            <div key={c} style={{ flex: 1, border: `3px solid ${theme.accent}`, borderRadius: 16, padding: 32, textAlign: 'center', fontSize: 30, fontWeight: 800, minHeight: 220 }}>
              {c}
            </div>
          ))}
        </div>
        <div style={{ fontSize: 30, color: theme.accent, textAlign: 'center', marginTop: 28, fontWeight: 900 }}>bị tách</div>
      </div>
    );
  }

  if (template === 'countdown') {
    const items = splitBody();
    return (
      <div style={{ transform: `translateY(${slide}px)`, opacity: enter }}>
        {head}
        <div style={{ display: 'flex', gap: 18, marginTop: 70, flexWrap: 'wrap' }}>
          {[1, 2, 3, 4, 5].map((n) => {
            const p = spring({ frame: Math.max(0, localFrame - n * 7), fps, config: { damping: 18, stiffness: 100 } });
            return (
              <div key={n} style={{ width: 110, height: 110, borderRadius: 20, border: `4px solid ${theme.accent}`, display: 'grid', placeItems: 'center', fontSize: 62, fontWeight: 900, color: theme.accent, opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.5, 1])})` }}>
                {n}
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 50 }}>
          {items.map((it, i) => caption(`${i + 1}. ${it}`, i * 8, 32))}
        </div>
      </div>
    );
  }

  // Default typography fallback (alert / generic): still short lines, never a long paragraph.
  const lines = splitBody();
  return (
    <div style={{ transform: `translateY(${slide}px)`, opacity: enter }}>
      {head}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26, marginTop: 46 }}>
        {lines.map((l, i) => caption(l, i * 8, 32))}
      </div>
    </div>
  );
};
