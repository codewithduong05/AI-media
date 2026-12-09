import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BrandWatermark } from './BrandWatermark';
import { ContextTicker } from './ticker/ContextTicker';
import {
  resolveTickerMode,
  renderableTickerItems,
  TickerItem,
  TickerMode,
} from './ticker/TickerTypes';
import { mastheadLabel } from './ticker/selectTickerForStory';

export type Tone = 'breaking' | 'explainer' | 'data' | 'social';
export type NewsVideoProps = {
  tone: Tone;
  kicker: string;
  title: string;
  subtitle: string;
  points: string[];
  metrics?: { label: string; value: number; display: string }[];
  source: string;
  edition?: 'vietnam' | 'world' | 'mixed';
  tickerItems?: TickerItem[];
  tickerMode?: TickerMode;
  tickerSnapshotAt?: string;
};

const themes: Record<Tone, { bg: string; fg: string; accent: string; muted: string; label: string }> = {
  breaking: { bg: '#101114', fg: '#FFFFFF', accent: '#F04444', muted: '#B8BBC4', label: 'TIN NÓNG' },
  explainer: { bg: '#F4F0E8', fg: '#182A42', accent: '#2875C7', muted: '#526174', label: 'GIẢI THÍCH' },
  data: { bg: '#071B1B', fg: '#E6FFFA', accent: '#39D7B0', muted: '#A3C6BE', label: 'SỐ LIỆU' },
  social: { bg: '#23133B', fg: '#FFFFFF', accent: '#FFB638', muted: '#D6C8E8', label: 'ĐANG BÀN TÁN' }
};

export const NewsVideo: React.FC<NewsVideoProps> = ({ tone, kicker, title, subtitle, points, metrics = [], source, edition, tickerItems = [], tickerMode, tickerSnapshotAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = themes[tone] ?? themes.explainer;
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const titleY = interpolate(enter, [0, 1], [70, 0]);
  const pulse = interpolate(frame % 90, [0, 45, 90], [0.94, 1.03, 0.94], { easing: Easing.inOut(Easing.ease) });
  const active = Math.min(points.length - 1, Math.floor(frame / 210));
  // No elapsed-time or progress indicator is drawn anywhere in this template.
  const masthead = mastheadLabel({ edition });
  const fresh = renderableTickerItems(tickerItems, tickerSnapshotAt ?? new Date(0).toISOString());
  const mode = resolveTickerMode(tickerMode, fresh.length);

  return (
    <AbsoluteFill style={{ backgroundColor: t.bg, color: t.fg, fontFamily: 'Arial, Helvetica, sans-serif', padding: 76 }}>
      <AbsoluteFill style={{ opacity: 0.10, backgroundImage: 'linear-gradient(135deg, transparent 0%, currentColor 100%)' }} />
      <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', gap: 18, zIndex: 1 }}>
        <div style={{ fontSize: 29, fontWeight: 800, letterSpacing: 3 }}>{masthead}</div>
        <div style={{ background: t.accent, color: tone === 'explainer' ? '#FFFFFF' : '#101114', borderRadius: 8, padding: '10px 14px', fontWeight: 900, fontSize: 18 }}>{t.label}</div>
      </div>

      {/* A10: MẮT KỂ watermark on Breaking / Explainer / Data / Social alike. */}
      <BrandWatermark color={tone === 'explainer' ? '#182A42' : '#FFFFFF'} />

      <div style={{ marginTop: 190, zIndex: 1, transform: `translateY(${titleY}px)`, opacity: enter }}>
        <div style={{ color: t.accent, fontSize: 28, fontWeight: 900, letterSpacing: 2, marginBottom: 32 }}>{kicker}</div>
        {tone === 'breaking' && <div style={{ height: 12, width: 160, background: t.accent, marginBottom: 32 }} />}
        <div style={{ fontSize: tone === 'breaking' ? 88 : 78, lineHeight: 1.08, fontWeight: 900, letterSpacing: -2, maxWidth: 900 }}>{title}</div>
        <div style={{ fontSize: 34, lineHeight: 1.35, color: t.muted, marginTop: 35, maxWidth: 850 }}>{subtitle}</div>
      </div>

      <div style={{ marginTop: 115, zIndex: 1, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 25 }}>
        {points.map((point, i) => {
          const show = spring({ frame: Math.max(0, frame - 150 - i * 105), fps, config: { damping: 20, stiffness: 100 } });
          const opacity = interpolate(show, [0, 1], [0.18, 1]);
          const isActive = i === active;
          return (
            <div key={i} style={{ opacity, transform: `translateX(${interpolate(show, [0, 1], [55, 0])}px)`, border: `2px solid ${isActive ? t.accent : `${t.fg}25`}`, borderRadius: tone === 'social' ? 35 : 18, padding: '29px 32px', background: isActive ? `${t.accent}20` : `${t.fg}08`, display: 'flex', gap: 24, alignItems: 'flex-start' }}>
              <div style={{ width: 56, height: 56, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: tone === 'social' ? 22 : 12, background: t.accent, color: tone === 'explainer' ? '#FFFFFF' : '#101114', fontSize: 27, fontWeight: 900, transform: isActive ? `scale(${pulse})` : 'scale(1)' }}>{i + 1}</div>
              <div style={{ fontSize: 34, lineHeight: 1.28, fontWeight: 700 }}>{point}</div>
            </div>
          );
        })}
      </div>

      {tone === 'data' && metrics.length > 0 && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 18, marginBottom: 28, zIndex: 1 }}>{metrics.slice(0, 4).map((metric, i) => <div key={i} style={{ border: `2px solid ${t.accent}`, borderRadius: 18, padding: 24, background: `${t.accent}12` }}><div style={{ fontSize: 24, color: t.muted, fontWeight: 700 }}>{metric.label}</div><div style={{ fontSize: 54, color: t.accent, fontWeight: 900, marginTop: 8 }}>{metric.display}</div></div>)}</div>}
      {tone === 'social' && <div style={{ zIndex: 1, fontSize: 25, fontWeight: 800, color: t.accent, marginBottom: 28 }}>BÌNH TĨNH • KIỂM CHỨNG • RỒI HẴNG KẾT LUẬN</div>}
      {tone === 'breaking' && <div style={{ zIndex: 1, background: t.accent, padding: '18px 24px', fontSize: 25, fontWeight: 900, marginBottom: 24 }}>CẬP NHẬT • THEO DÕI DIỄN BIẾN • KHÔNG SUY ĐOÁN</div>}

      <ContextTicker items={fresh} mode={mode} />

      <div style={{ zIndex: 1, borderTop: `2px solid ${t.fg}35`, paddingTop: 22 }}>
        <div style={{ fontSize: 20, color: t.muted, lineHeight: 1.3 }}>{source}</div>
      </div>
    </AbsoluteFill>
  );
};
