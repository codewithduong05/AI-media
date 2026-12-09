import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BrandWatermark } from './BrandWatermark';
import { KaraokeSubtitle } from './KaraokeSubtitle';
import {
  SceneCanvas,
  sceneFrames,
  sourceNames,
  sourceText,
  sourceVerification,
  StoryboardTheme,
  StoryboardVideoProps,
  templateFor,
} from './StoryboardVideo';
import { legacyLabelToEdition, mastheadLabel } from './ticker/selectTickerForStory';

const FONT = '"Helvetica Neue", "Arial", "Noto Sans Vietnamese", sans-serif';

const landscapeThemes: Record<string, StoryboardTheme> = {
  breaking: { bg: '#0E1013', fg: '#F3F4F6', accent: '#EF4444', muted: '#9CA3AF', label: 'TIN NÓNG', surface: '#1A1D24' },
  explainer: { bg: '#0E1013', fg: '#F3F4F6', accent: '#EF4444', muted: '#9CA3AF', label: 'GIẢI THÍCH', surface: '#1A1D24' },
  data: { bg: '#0E1013', fg: '#F3F4F6', accent: '#39D7B0', muted: '#9CA3AF', label: 'SỐ LIỆU', surface: '#172523' },
  social: { bg: '#0E1013', fg: '#F3F4F6', accent: '#FFB638', muted: '#9CA3AF', label: 'ĐỜI SỐNG', surface: '#24201A' },
};

function detailLines(body: string, onScreen?: string[]): string[] {
  const values = (onScreen?.length ? onScreen : body.split(/\n|\s+\/\s+|\s+·\s+/))
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
  return [...new Set(values)].slice(0, 5);
}

/**
 * Experimental 16:9 Watch Page renderer.
 * It reuses the approved storyboard scene templates but gives them a landscape
 * stage and a separate evidence/summary rail. Run a preview and inspect frames
 * before any production render; this composition has not been visually QA'd on
 * the user's Mac in this source bundle.
 */
export const LandscapeStoryboardVideo: React.FC<StoryboardVideoProps> = (props) => {
  const {
    tone,
    title,
    source,
    scenes,
    subtitleSegments = [],
    audioSrc,
    brandColor = '#FFFFFF',
    newsroomLabel,
    edition,
    reviewLabel,
    palette,
  } = props;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const baseTheme = landscapeThemes[tone] ?? landscapeThemes.explainer;
  const theme: StoryboardTheme = palette?.background
    ? {
        ...baseTheme,
        bg: palette.background,
        fg: palette.textPrimary ?? baseTheme.fg,
        accent: palette.accentRed ?? baseTheme.accent,
        muted: palette.textSecondary ?? baseTheme.muted,
        surface: palette.surface ?? baseTheme.surface,
      }
    : baseTheme;

  const ranges = sceneFrames(scenes, fps);
  const foundIndex = ranges.findIndex((item) => frame >= item.from && frame < item.from + item.duration);
  const activeIndex = foundIndex >= 0 ? foundIndex : Math.max(0, ranges.length - 1);
  const active = ranges[activeIndex];
  if (!active) return <AbsoluteFill style={{ backgroundColor: theme.bg }} />;
  const localFrame = frame - active.from;
  const enter = spring({ frame: localFrame, fps, config: { damping: 18, stiffness: 110 } });
  const exitFade = interpolate(localFrame, [Math.max(0, active.duration - 4), active.duration], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const masthead = mastheadLabel({ edition: edition ?? legacyLabelToEdition(newsroomLabel) });
  const lines = detailLines(active.scene.body, active.scene.onScreen);
  const metrics = active.scene.metrics?.slice(0, 3) ?? [];

  // The stage already renders the scene title, so the rail must not repeat it.
  const sceneTitle = active.scene.title.trim();
  const keyPoint = (() => {
    const kicker = (active.scene.kicker ?? '').trim();
    if (kicker && kicker !== sceneTitle) return kicker;
    const candidate = lines.find((line) => line !== sceneTitle);
    return candidate && candidate !== sceneTitle ? candidate : '';
  })();
  const detail = lines.filter((line) => line !== keyPoint && line !== sceneTitle).slice(0, 4);
  const sourceList = sourceNames(source);
  const sourceCredit = sourceText(source);
  const verification = sourceVerification(source);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg, color: theme.fg, fontFamily: FONT, padding: 72 }}>
      <AbsoluteFill
        style={{ opacity: 0.06, backgroundImage: 'linear-gradient(135deg, transparent 0%, currentColor 100%)' }}
      />

      <div style={{ position: 'absolute', top: 54, left: 84, right: 240, display: 'flex', alignItems: 'center', gap: 18, zIndex: 5 }}>
        <div style={{ fontSize: 24, fontWeight: 900, letterSpacing: 3 }}>{masthead}</div>
        <div style={{ background: theme.accent, color: '#FFFFFF', borderRadius: 7, padding: '8px 13px', fontSize: 17, fontWeight: 900 }}>
          {theme.label}
        </div>
        <div style={{ flex: 1, minWidth: 0, color: theme.muted, fontSize: 20, fontWeight: 600, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
          {title}
        </div>
      </div>

      <BrandWatermark color={brandColor} width={94} edgeMargin={74} topOffset={8} />

      {reviewLabel ? (
        <div style={{ position: 'absolute', top: 112, left: 84, zIndex: 30, background: 'rgba(14,16,19,0.9)', border: '2px solid #F59E0B', borderRadius: 8, padding: '8px 14px', color: '#F59E0B', fontSize: 20, fontWeight: 900 }}>
          {reviewLabel}
        </div>
      ) : null}

      <div
        key={active.scene.scene}
        style={{ position: 'absolute', left: 84, top: 204, bottom: 176, width: 1050, padding: 0, opacity: exitFade, overflow: 'hidden' }}
      >
        <SceneCanvas
          scene={active.scene}
          template={templateFor(active.scene.visualType)}
          theme={theme}
          tone={tone}
          localFrame={localFrame}
          localDuration={active.duration}
          fps={fps}
          enter={enter}
          headMaxWidth={1000}
        />
      </div>

      <div
        style={{ position: 'absolute', top: 216, right: 92, bottom: 176, width: 636, display: 'flex', flexDirection: 'column', gap: 14, opacity: exitFade }}
      >
        {keyPoint ? (
          <div style={{ flexShrink: 0, border: `1px solid ${theme.accent}75`, background: theme.surface ?? '#1A1D24', borderRadius: 16, padding: '20px 24px' }}>
            <div style={{ color: theme.accent, fontSize: 17, fontWeight: 900, letterSpacing: 2, marginBottom: 8 }}>ĐIỂM CHÍNH</div>
            <div style={{ fontSize: 28, fontWeight: 900, lineHeight: 1.18 }}>{keyPoint}</div>
          </div>
        ) : null}

        {metrics.length > 0 ? (
          <div style={{ flexShrink: 0, display: 'grid', gridTemplateColumns: metrics.length > 1 ? '1fr 1fr' : '1fr', gap: 10 }}>
            {metrics.map((metric, index) => (
              <div key={`${metric.label}-${index}`} style={{ background: '#171A20', border: '1px solid #2A2E37', borderRadius: 14, padding: '16px 18px' }}>
                <div style={{ color: theme.muted, fontSize: 17, fontWeight: 700 }}>{metric.label}</div>
                <div style={{ color: theme.accent, fontSize: 36, fontWeight: 900, marginTop: 4 }}>{metric.display}</div>
              </div>
            ))}
          </div>
        ) : null}

        {detail.length > 0 ? (
          <div style={{ flexShrink: 0, borderLeft: `4px solid ${theme.accent}`, background: 'rgba(26,29,36,0.82)', padding: '16px 20px', borderRadius: '0 12px 12px 0', overflow: 'hidden' }}>
            <div style={{ fontSize: 16, color: theme.muted, fontWeight: 900, letterSpacing: 1.5, marginBottom: 12 }}>
              {metrics.length > 0 ? 'DIỄN GIẢI' : 'THÔNG TIN CẦN NHỚ'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
              {detail.map((line, index) => (
                <div key={`${index}-${line}`} style={{ display: 'flex', alignItems: 'flex-start', gap: 11, maxHeight: 74, overflow: 'hidden' }}>
                  <div style={{ width: 8, height: 8, borderRadius: 99, background: theme.accent, marginTop: 9, flexShrink: 0 }} />
                  <div style={{ color: theme.fg, fontSize: line.length > 95 ? 17 : line.length > 64 ? 20 : 23, lineHeight: 1.26, fontWeight: 650 }}>{line}</div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div
          style={{
            flex: 1,
            minHeight: 96,
            display: 'flex',
            flexDirection: 'column',
            border: '1px solid #2A2E37',
            background: 'rgba(23,26,32,0.75)',
            borderRadius: 14,
            padding: '16px 20px',
            overflow: 'hidden',
          }}
        >
          <div style={{ fontSize: 16, color: theme.muted, fontWeight: 900, letterSpacing: 1.5, marginBottom: 10 }}>
            NGUỒN ĐỐI CHIẾU
          </div>
          {sourceList.slice(0, 4).map((name) => (
            <div key={name} style={{ color: theme.fg, fontSize: 19, fontWeight: 650, lineHeight: 1.34, display: 'flex', gap: 9 }}>
              <span style={{ color: theme.accent }}>·</span>
              <span>{name}</span>
            </div>
          ))}
          {sourceList.length > 4 ? (
            <div style={{ color: theme.muted, fontSize: 17, fontWeight: 600, marginTop: 2 }}>+{sourceList.length - 4} nguồn khác</div>
          ) : null}
          {sourceList.length === 0 ? (
            <div style={{ color: theme.muted, fontSize: 18, fontWeight: 600, lineHeight: 1.32 }}>
              {sourceCredit || 'Storyboard chưa gắn danh sách nguồn đối chiếu.'}
            </div>
          ) : null}
          {verification ? (
            <div style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid #2A2E37' }}>
              <div style={{ fontSize: 13, letterSpacing: 1.4, fontWeight: 900, color: theme.muted, marginBottom: 4 }}>MỨC XÁC MINH</div>
              <div style={{ color: theme.muted, fontSize: 15, lineHeight: 1.34, fontWeight: 600 }}>{verification}</div>
            </div>
          ) : null}
        </div>
      </div>

      {subtitleSegments.length > 0 ? (
        <KaraokeSubtitle
          segments={subtitleSegments}
          highlightColor="#FFD166"
          textColor="#FFFFFF"
          bottom={74}
          fontSize={36}
          left={190}
          right={190}
          maxWidth={1540}
        />
      ) : null}

      <div
        style={{
          position: 'absolute',
          left: 84,
          right: 84,
          bottom: 27,
          zIndex: 4,
          borderTop: `1px solid ${theme.fg}35`,
          paddingTop: 10,
          display: 'flex',
          alignItems: 'baseline',
          gap: 18,
          color: theme.muted,
          fontSize: 18,
          fontWeight: 600,
        }}
      >
        <div style={{ flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {active.scene.sourceLabel}
          {sourceCredit ? ` · ${sourceCredit}` : ''}
        </div>
        <div style={{ flexShrink: 0, fontSize: 16, letterSpacing: 1.2, fontWeight: 700 }}>
          CẢNH {activeIndex + 1}/{ranges.length} · 16:9 PREVIEW
        </div>
      </div>

      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};
