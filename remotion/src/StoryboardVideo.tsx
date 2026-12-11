import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BrandWatermark } from './BrandWatermark';
import { KaraokeSubtitle, SubtitleSegment } from './KaraokeSubtitle';
import { ContextTicker } from './ticker/ContextTicker';
import {
  resolveTickerMode,
  renderableTickerItems,
  TickerItem,
  TickerMode,
} from './ticker/TickerTypes';
import {
  legacyLabelToEdition,
  mastheadLabel,
  selectTickerForStory,
} from './ticker/selectTickerForStory';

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
  /** Opt-in intro labels for the 5 number boxes (overrides legacy ticker labels). */
  introLabels?: string[];
  /** Opt-in end-card date label (overrides legacy hardcoded date). */
  endCardDate?: string;
  /** Opt-in end-card status badge (e.g. "4 ĐÃ KIỂM CHỨNG · 1 CÁO BUỘC"). */
  endCardBadge?: { label: string; color: string };
};

/**
 * Evidence block written by /make-storyboard. Some older runtime props store the
 * source as a plain string, so renderers must accept both shapes — interpolating
 * the object directly printed `[object Object]` on screen.
 */
export type StoryboardSourceItem = {
  name?: string;
  title?: string;
  role?: string;
  url?: string;
  publishedAt?: string;
};

export type StoryboardSource = {
  verificationStatus?: string;
  items?: StoryboardSourceItem[];
};

export type StoryboardVideoProps = {
  tone: 'breaking' | 'explainer' | 'data' | 'social';
  title: string;
  kicker?: string;
  subtitle?: string;
  source?: string | StoryboardSource;
  totalDurationSeconds: number;
  scenes: Scene[];
  /** Real timed subtitle segments (from the local aligner), not evenly split text. */
  subtitleSegments?: SubtitleSegment[];
  /** Optional path to a voice-over audio file from the licensed local TTS. */
  audioSrc?: string;
  /** Wordmark colour under the logo; defaults to white. */
  brandColor?: string;
  /** Newsroom desk label in the header (legacy prop, kept for old runtime files). */
  newsroomLabel?: string;
  /** Edition from story metadata — drives the Vietnamese masthead label. */
  edition?: 'vietnam' | 'world' | 'mixed';
  /** Story category used to pick a relevant ticker; not guessed from the title. */
  category?: string;
  /** Ticker snapshot loaded BEFORE render — no network access inside frames. */
  tickerItems?: TickerItem[];
  /** Override how the ticker animates; resolved from item count when omitted. */
  tickerMode?: TickerMode;
  /** Reference instant for validity checks (ISO 8601). Frozen with the snapshot. */
  tickerSnapshotAt?: string;
  /** Review-only preview marker (YELLOW safety). No production render when set. */
  reviewLabel?: string;
  /** Opt-in Dark Newsroom palette override (from storyboard); wins over tone theme. */
  palette?: {
    background?: string;
    surface?: string;
    border?: string;
    textPrimary?: string;
    textSecondary?: string;
    accentRed?: string;
    accentAmber?: string;
    accentGreen?: string;
  };
};

/** Names of the independent outlets stored in the storyboard evidence block. */
export const sourceNames = (source: StoryboardVideoProps['source']): string[] => {
  if (!source || typeof source === 'string') return [];
  return (source.items ?? [])
    .map((item) => (item.name ?? item.title ?? '').trim())
    .filter((name) => name.length > 0);
};

/**
 * One-line source credit safe to interpolate. Accepts the legacy string form and
 * the current evidence object; never returns "[object Object]".
 */
export const sourceText = (source: StoryboardVideoProps['source']): string => {
  if (!source) return '';
  if (typeof source === 'string') return source;
  const names = sourceNames(source);
  if (!names.length) return '';
  const shown = names.slice(0, 3).join(' · ');
  return names.length > 3 ? `${shown} · +${names.length - 3} nguồn` : shown;
};

/** Verification wording written by /make-storyboard, if any. */
export const sourceVerification = (source: StoryboardVideoProps['source']): string =>
  source && typeof source === 'object' ? (source.verificationStatus ?? '').trim() : '';

const themes: Record<string, { bg: string; fg: string; accent: string; muted: string; label: string; surface: string }> = {
  breaking: { bg: '#101114', fg: '#FFFFFF', accent: '#F04444', muted: '#B8BBC4', label: 'TIN NÓNG', surface: '#1A1D24' },
  // Dark Newsroom (AGENTS.md): every tone shares the same dark base.
  explainer: { bg: '#0E1013', fg: '#F3F4F6', accent: '#EF4444', muted: '#9CA3AF', label: 'GIẢI THÍCH', surface: '#1A1D24' },
  data: { bg: '#071B1B', fg: '#E6FFFA', accent: '#39D7B0', muted: '#A3C6BE', label: 'SỐ LIỆU', surface: '#0F2222' },
  social: { bg: '#23133B', fg: '#FFFFFF', accent: '#FFB638', muted: '#D6C8E8', label: 'ĐANG BÀN TÁN', surface: '#2A1545' },
};

const FONT = '"Helvetica Neue", "Arial", "Noto Sans Vietnamese", sans-serif';

/** Template category derived from the storyboard's visualType. */
export const templateFor = (visualType: string): string => {
  const v = visualType.toLowerCase();
  // Custom explainer visuals must NOT fall into legacy hardcoded templates
  // (map/split-layer từng chứa nhãn cứng của một tin cũ).
  // Render them with the generic typography template driven by scene.body.
  if (v.includes('number-boxes')) return 'number-boxes';
  if (
    v.includes('water-level') ||
    v.includes('risk-scale') ||
    v.includes('scope-map') ||
    v.includes('reservoir') ||
    v.includes('policy-timeline')
  ) return 'typography';
  if (v.includes('end-card')) return 'end-card';
  if (v.includes('flow') || v.includes('money-flow') || v.includes('phone-remote')) return 'flow-diagram';
  if (v.includes('map')) return 'map';
  if (v.includes('three-columns')) return 'three-columns';
  if (v.includes('timeline')) return 'timeline';
  // big-number phải kiểm trước statistics, nếu không nhánh big-number là dead code (B-21/T-16b).
  if (v.includes('big-number')) return 'big-number';
  if (v.includes('stat') || v.includes('cost')) return 'statistics';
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
  newsroomLabel,
  edition,
  category,
  tickerItems = [],
  tickerMode,
  tickerSnapshotAt,
  reviewLabel,
  palette,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  let t = themes[tone] ?? themes.explainer;
  // Opt-in Dark Newsroom palette override: a runtime carrying `palette` (storyboard
  // colors) overrides the tone theme so breaking-tone 5-tin keeps #0E1013/#F3F4F6/
  // #EF4444/#9CA3AF instead of the legacy breaking #101114/#F04444.
  if (palette && (palette as any).background) {
    t = {
      ...t,
      bg: (palette as any).background,
      fg: (palette as any).textPrimary,
      accent: (palette as any).accentRed,
      muted: (palette as any).textSecondary,
      surface: (palette as any).surface,
    };
  }
  const ranges = sceneFrames(scenes, fps);
  const foundIndex = ranges.findIndex((r) => frame >= r.from && frame < r.from + r.duration);
  const activeIndex = foundIndex >= 0 ? foundIndex : Math.max(0, ranges.length - 1);
  const active = ranges[activeIndex];
  if (!active) return <AbsoluteFill style={{ backgroundColor: t.bg }} />;
  const localFrame = frame - active.from;
  const localDuration = active.duration;
  const enter = spring({ frame: localFrame, fps, config: { damping: 18, stiffness: 110 } });
  const exitFade = interpolate(
    localFrame,
    [Math.max(0, localDuration - 3), localDuration],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // NOTE: no countdown / elapsed-time / progress bar is rendered. The Remotion
  // internal timeline still drives every scene and the subtitle sync.

  // Masthead: derive the Vietnamese label from metadata only. Legacy runtime
  // files that still carry "QUỐC TẾ"/"VN / NEWSROOM" are mapped safely.
  const effectiveEdition = edition ?? legacyLabelToEdition(newsroomLabel);
  const masthead = mastheadLabel({ edition: effectiveEdition });

  // Ticker: validate + expiry-check first, then pick only topic-relevant items.
  // Every value comes from the frozen snapshot; nothing is fetched here.
  const nowIso = tickerSnapshotAt ?? new Date(0).toISOString();
  const fresh = renderableTickerItems(tickerItems, nowIso);
  const chosen = selectTickerForStory(
    { edition: effectiveEdition, tone, category, kicker },
    fresh,
  );
  const mode = resolveTickerMode(tickerMode, chosen.length);

  return (
    <AbsoluteFill style={{ backgroundColor: t.bg, color: t.fg, fontFamily: FONT, padding: 76 }}>
      {/* subtle texture */}
      <AbsoluteFill
        style={{ opacity: 0.07, backgroundImage: 'linear-gradient(135deg, transparent 0%, currentColor 100%)' }}
      />

      {/* Persistent header. Badge sits on the LEFT so the MẮT KỂ logo owns the top-right. */}
      <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', gap: 18, zIndex: 2 }}>
        <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 3 }}>{masthead}</div>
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

      {/* YELLOW safety: preview-only marker at TOP-LEFT, never covering the
          top-right brand logo. Rendered only when reviewLabel is provided. */}
      {reviewLabel ? (
        <div
          style={{
            position: 'absolute',
            top: 76,
            left: 76,
            zIndex: 20,
            background: 'rgba(14,16,19,0.82)',
            border: '2px solid #F59E0B',
            borderRadius: 8,
            padding: '10px 16px',
            color: '#F59E0B',
            fontFamily: 'Helvetica Neue, Arial, Noto Sans Vietnamese, sans-serif',
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: 1,
          }}
        >
          {reviewLabel}
        </div>
      ) : null}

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
          sceneIndex={activeIndex}
          sceneCount={ranges.length}
        />
      </AbsoluteFill>

      {/* Context ticker — frozen snapshot, ABOVE the subtitle with a fixed gap. */}
      <ContextTicker items={chosen} mode={mode} />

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
        <div style={{ fontSize: 24, color: t.muted, lineHeight: 1.3, fontWeight: 600 }}>
          {active.scene.sourceLabel}
          {sourceText(source) ? ` · ${sourceText(source)}` : ''}
        </div>
      </div>

      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};

export type StoryboardTheme = { bg: string; fg: string; accent: string; muted: string; label: string; surface?: string };

export const SceneCanvas: React.FC<{
  scene: Scene;
  template: string;
  theme: StoryboardTheme;
  tone: StoryboardVideoProps['tone'];
  localFrame: number;
  localDuration: number;
  fps: number;
  enter: number;
  /**
   * Headline width. On the 1080-wide vertical canvas the brand watermark sits at
   * the top-right (100px + 76px margin), so the headline must stop before it.
   */
  headMaxWidth?: number;
  /** Vị trí tương đối trong storyboard (để number-boxes không phụ thuộc số scene cứng). */
  sceneIndex?: number;
  sceneCount?: number;
}> = ({ scene, template, theme, tone, localFrame, localDuration, fps, enter, headMaxWidth = 800, sceneIndex, sceneCount }) => {
  const slide = interpolate(enter, [0, 1], [60, 0]);
  const head = (
    <div style={{ transform: `translateY(${slide}px)`, opacity: enter }}>
      <div style={{ color: theme.accent, fontSize: 24, fontWeight: 900, letterSpacing: 2, marginBottom: 16 }}>
        {scene.kicker ?? `CẢNH ${scene.scene}`}
      </div>
      <div style={{ fontSize: scene.title.length > 42 ? 50 : 64, lineHeight: 1.1, fontWeight: 900, maxWidth: headMaxWidth }}>
        {scene.title}
      </div>
      {(scene.statusBadges ?? []).length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 20 }}>
          {(scene.statusBadges ?? []).map((b, i) => {
            const bp = spring({ frame: Math.max(0, localFrame - i * 6), fps, config: { damping: 18, stiffness: 100 } });
            return (
              <div key={`${b.label}-${i}`} style={{ opacity: bp, border: `3px solid ${b.color}`, borderRadius: 30, padding: '8px 16px', fontSize: 20, fontWeight: 800, color: b.color, background: '#1A1D24' }}>
                {b.label} · {b.status}
              </div>
            );
          })}
        </div>
      )}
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

  /** Dòng onScreen tường minh của scene (không fallback sang body như splitBody). */
  const explicitLines = (): string[] => {
    const out: string[] = [];
    for (const item of scene.onScreen ?? []) {
      for (const piece of String(item).split(/\s+\/\s+/)) {
        const trimmed = piece.replace(/\s*\*\s*/g, ' ').trim();
        if (trimmed && trimmed.length > 1 && trimmed !== scene.title) out.push(trimmed);
      }
    }
    return out.slice(0, 6);
  };

  type LabelCol = { label: string; items: string[] };
  const layerCols: LabelCol[] = (scene.layers ?? [])
    .filter((l) => l.label?.trim())
    .map((l) => ({ label: l.label, items: l.items ?? [] }));
  const nodeCols: LabelCol[] = (scene.nodes ?? []).filter(Boolean).map((n) => ({ label: n, items: [] }));
  const metricCols: LabelCol[] = (scene.metrics ?? []).map((m) => ({ label: `${m.label}: ${m.display}`, items: [] }));
  const explicitCols: LabelCol[] = explicitLines().map((label) => ({ label, items: [] }));
  /** Cột/nhãn do chính scene cung cấp, theo thứ tự: layers → nodes → onScreen → metrics. */
  const sceneCols = (requireExplicit = false): LabelCol[] => {
    if (layerCols.length) return layerCols;
    if (nodeCols.length) return nodeCols;
    if (explicitCols.length) return explicitCols;
    return requireExplicit ? [] : metricCols;
  };

  /** Fallback typography chung khi scene không cung cấp dữ liệu cho template đặc thù. */
  const typographyFallback = () => {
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

  // --- Specialized templates -------------------------------------------------
  if (template === 'number-boxes') {
    // Number-boxes template for 5-news composition:
    // Scene 1: shows all 5 boxes with stickers
    // Scenes 2-6: shows one box (current news item) with sticker + content
    // Scene 7: end card (NO CTA, just source + end)
    // Vị trí tương đối (intro = cảnh đầu, end = cảnh cuối) hoặc layout/visualType
    // tường minh; chỉ fallback số scene cũ (1/7) khi caller không truyền index (T-16b).
    const layoutish = `${scene.layout ?? ''} ${scene.visualType ?? ''}`.toLowerCase();
    const hasRelativeIndex = typeof sceneIndex === 'number' && typeof sceneCount === 'number' && sceneCount > 0;
    const isIntro = layoutish.includes('intro') || (hasRelativeIndex ? sceneIndex === 0 : scene.scene === 1);
    const isEndCard =
      layoutish.includes('end-card') ||
      layoutish.includes('endcard') ||
      (hasRelativeIndex ? sceneCount > 1 && sceneIndex === sceneCount - 1 : scene.scene === 7);

    if (isIntro) {
      // Intro: show all number boxes in a row. Nhãn lấy từ introLabels/onScreen
      // của scene; chỉ dùng nhãn ticker cũ khi scene không cung cấp dữ liệu.
      const stickers = ['⛽', '🛢️', '🌦️', '🥇', '📰'];
      const labels = scene.introLabels?.length
        ? scene.introLabels
        : explicitLines().length
          ? explicitLines()
          : ['GIÁ XĂNG', 'GIÁ DẦU', 'THỜI TIẾT', 'GIÁ VÀNG', '5 TIN NÓNG'];
      return (
        <div style={{ transform: `translateY(${slide}px)`, opacity: enter }}>
          {head}
          <div style={{ display: 'flex', gap: 20, marginTop: 60 }}>
            {labels.map((_label, i) => {
              const st = stickers[i % stickers.length];
              const p = spring({ frame: Math.max(0, localFrame - i * 10), fps, config: { damping: 18, stiffness: 100 } });
              return (
                <div
                  key={st}
                  style={{
                    flex: 1,
                    opacity: p,
                    transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px)`,
                    border: `4px solid ${theme.accent}`,
                    borderRadius: 20,
                    padding: 24,
                    textAlign: 'center',
                    background: theme.surface,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div style={{ fontSize: 72, fontWeight: 900, color: theme.accent }}>{i + 1}</div>
                  <div style={{ fontSize: 56 }}>{st}</div>
                  <div style={{ fontSize: 22, color: theme.muted, fontWeight: 700 }}>{labels[i] ?? ''}</div>
                </div>
              );
            })}
          </div>
        </div>
      );
    } else if (isEndCard) {
      // End card: source + brand + optional status badge. Tiêu đề lấy từ
      // scene.endCardDate, rồi tới sourceLabel/title của chính scene — không
      // còn ngày hardcode của bản tin cũ (T-16b).
      const lines = splitBody();
      const badge = scene.endCardBadge;
      const endHeading = scene.endCardDate ?? (scene.sourceLabel?.trim() ? scene.sourceLabel : scene.title);
      return (
        <div style={{ transform: `translateY(${slide}px)`, opacity: enter, textAlign: 'center' }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: theme.accent, marginBottom: 30 }}>
            {endHeading}
          </div>
          {badge && (
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
              <div style={{ border: `3px solid ${badge.color}`, borderRadius: 30, padding: '8px 20px', fontSize: 24, fontWeight: 800, color: badge.color, background: '#1A1D24' }}>
                {badge.label}
              </div>
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {lines.map((l, i) => caption(l, i * 8, 32))}
          </div>
          <div style={{ marginTop: 40, fontSize: 28, color: theme.muted, fontWeight: 700 }}>
            MẮT KỂ MEDIA • TỔNG HỢP
          </div>
        </div>
      );
    } else {
      // Individual news item: số thứ tự theo vị trí item thực trong storyboard
      // (index 1 -> tin 1), không suy từ số scene cứng; fallback scene-1 khi
      // caller không truyền index (T-16b).
      const num = hasRelativeIndex ? Math.max(1, sceneIndex) : Math.max(1, scene.scene - 1);
      const sceneStickers = ['⛽', '🌦️', '📰', '🛢️', '🥇'];
      const sticker = sceneStickers[(num - 1) % sceneStickers.length] ?? '📰';
      
      const lines = splitBody();
      
      return (
        <div style={{ transform: `translateY(${slide}px)`, opacity: enter }}>
          {head}
          <div style={{ display: 'flex', gap: 40, marginTop: 50, alignItems: 'flex-start' }}>
            {/* Large number box with sticker */}
            <div style={{
              width: 220,
              height: 280,
              border: `6px solid ${theme.accent}`,
              borderRadius: 24,
              display: 'grid',
              placeItems: 'center',
              background: theme.surface,
              position: 'relative',
              flexShrink: 0,
            }}>
              <div style={{ fontSize: 130, fontWeight: 900, color: theme.accent }}>{num}</div>
              {/* Sticker in top-right corner of box */}
              <div style={{
                position: 'absolute',
                top: -20,
                right: -20,
                fontSize: 64,
                filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.4))',
              }}>
                {sticker}
              </div>
            </div>
            {/* Content: headline + explanation lines from onScreen */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
              {scene.title && caption(scene.title, 0, 38)}
              {lines.filter((l) => l !== scene.title && l !== scene.sourceLabel).map((l, i) => caption(l, 12 + i * 10, 28))}
              {scene.sourceLabel && caption(scene.sourceLabel, 42, 24)}
            </div>
          </div>
        </div>
      );
    }
  }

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
    // Số lớn = phần tử đầu tiên trước dấu `/` của chính scene (không còn
    // danh sách số liệu hardcode của tin cũ — T-16b); metrics.display thắng
    // khi scene cung cấp metrics tường minh.
    const parts = raw.split('/').map((s) => s.replace(/^[\s·–-]+|[\s·–-]+$/g, '').trim()).filter(Boolean);
    const big = parts[0] || scene.metrics?.[0]?.display || '';
    const rest = parts.length > 1 ? parts.slice(1) : splitBody().filter((l) => l !== big);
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
    // Nhãn hai ô lấy từ dữ liệu scene (layers/nodes/onScreen/metrics); thiếu
    // dữ liệu thì fallback typography thay vì hiện nhãn của tin cũ (T-16a).
    const boxes = sceneCols().slice(0, 2);
    if (boxes.length < 2) return typographyFallback();
    const lines = splitBody().filter((l) => !boxes.some((b) => b.label === l));
    const boxStyle = (dashed: boolean): React.CSSProperties => ({
      flex: 1,
      border: dashed ? `4px dashed ${theme.accent}` : `4px solid ${theme.accent}`,
      borderRadius: 20,
      padding: 34,
      minHeight: 220,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      textAlign: 'center',
      fontSize: 32,
      fontWeight: 800,
      background: dashed ? undefined : `${theme.accent}12`,
    });
    return (
      <div style={{ transform: `translateY(${slide}px)`, opacity: enter }}>
        {head}
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 70 }}>
          {[0, 1].map((idx) => (
            <React.Fragment key={boxes[idx].label}>
              {idx === 1 && <div style={{ fontSize: 58, color: theme.accent, fontWeight: 900 }}>→</div>}
              <div style={boxStyle(idx === 0)}>
                <div>{boxes[idx].label}</div>
                {boxes[idx].items.map((it) => (
                  <div key={it} style={{ fontSize: 24, fontWeight: 600, color: theme.muted }}>{it}</div>
                ))}
              </div>
            </React.Fragment>
          ))}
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
    // Ghim bản đồ là nhãn do scene cung cấp (layers/nodes/onScreen/metrics);
    // không có dữ liệu thì fallback typography (T-16a) — không hiện tên
    // quốc gia của tin cũ trên storyboard không liên quan.
    const labels = [...new Set(sceneCols().map((c) => c.label).filter(Boolean))].slice(0, 6);
    if (!labels.length) return typographyFallback();
    const pinPositions: Array<[number, number]> = [[120, 150], [560, 170], [330, 400], [180, 330], [620, 360], [430, 110]];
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
            const [left, top] = pinPositions[i % pinPositions.length];
            return (
              <div
                key={l}
                style={{
                  position: 'absolute',
                  left,
                  top,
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
    // Cột lấy từ scene.layers[].label (+ items) / nodes / onScreen / metrics;
    // thiếu dữ liệu thì fallback typography (T-16a).
    const cols = sceneCols().slice(0, 4);
    if (!cols.length) return typographyFallback();
    return (
      <div style={{ transform: `translateY(${slide}px)`, opacity: enter }}>
        {head}
        <div style={{ display: 'flex', gap: 18, marginTop: 40 }}>
          {cols.map((c, i) => {
            const p = spring({ frame: Math.max(0, localFrame - i * 8), fps, config: { damping: 18, stiffness: 110 } });
            return (
              <div
                key={c.label}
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
                <div style={{ fontSize: 32, fontWeight: 900, lineHeight: 1.15 }}>{c.label}</div>
                <div style={{ height: 8, background: theme.accent, marginTop: 26, borderRadius: 4 }} />
                {c.items.map((it) => (
                  <div key={it} style={{ fontSize: 24, fontWeight: 600, color: theme.muted, marginTop: 14, lineHeight: 1.3 }}>{it}</div>
                ))}
              </div>
            );
          })}
        </div>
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
        {/* Status badges are rendered by `head` so they appear on every scene. */}
        {(scene.cta ?? scene.body) && (
          <div style={{ fontSize: 27, fontWeight: 900, color: theme.accent, marginTop: 36 }}>{scene.cta ?? scene.body}</div>
        )}
      </div>
    );
  }

  if (template === 'split-layer') {
    // Hai lớp lấy từ dữ liệu scene (layers/nodes/onScreen/metrics); thiếu dữ
    // liệu thì fallback typography (T-16a).
    const cols = sceneCols().slice(0, 2);
    if (!cols.length) return typographyFallback();
    return (
      <div style={{ transform: `translateY(${slide}px)`, opacity: enter }}>
        {head}
        <div style={{ display: 'flex', gap: 24, marginTop: 50 }}>
          {cols.map((c) => (
            <div key={c.label} style={{ flex: 1, border: `3px solid ${theme.accent}`, borderRadius: 16, padding: 32, textAlign: 'center', fontSize: 30, fontWeight: 800, minHeight: 220, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
              <div>{c.label}</div>
              {c.items.map((it) => (
                <div key={it} style={{ fontSize: 24, fontWeight: 600, color: theme.muted }}>{it}</div>
              ))}
            </div>
          ))}
        </div>
        {scene.body && !cols.some((c) => c.label === scene.body) && (
          <div style={{ color: theme.muted, fontSize: 25, lineHeight: 1.3, marginTop: 28, textAlign: 'center' }}>{scene.body}</div>
        )}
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
