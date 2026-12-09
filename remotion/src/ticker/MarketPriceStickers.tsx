import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { MarketPriceCardData } from './MarketPriceTypes';

/**
 * MarketPriceCard — single price sticker component.
 * Renders a compact card showing product name, price, change indicator, and source.
 * No fabricated values; all data must come from pre-fetched snapshot.
 */
export const MarketPriceCard: React.FC<{
  data: MarketPriceCardData;
  theme: { accent: string; muted: string; fg: string; surface: string };
  delay?: number;
}> = ({ data, theme, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 18, stiffness: 110 },
  });
  const slide = interpolate(enter, [0, 1], [40, 0]);

  // Change indicator colors
  const changeColor =
    data.change?.direction === 'up' ? '#10B981' :
    data.change?.direction === 'down' ? '#EF4444' :
    theme.muted;

  const arrow = data.change?.direction === 'up' ? '↑' : data.change?.direction === 'down' ? '↓' : '';

  return (
    <div
      style={{
        opacity: enter,
        transform: `translateY(${slide}px)`,
        border: `3px solid ${theme.accent}`,
        borderRadius: 18,
        padding: 24,
        background: theme.surface,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        minWidth: 220,
        maxWidth: 320,
      }}
    >
      {/* Product name */}
      <div style={{
        fontSize: 22,
        fontWeight: 800,
        color: theme.muted,
        letterSpacing: 1,
      }}>
        {data.product}
      </div>

      {/* Price value */}
      <div style={{
        fontSize: 48,
        fontWeight: 900,
        color: theme.fg,
        lineHeight: 1.05,
      }}>
        {data.value}
      </div>

      {/* Unit */}
      <div style={{
        fontSize: 18,
        color: theme.muted,
        fontWeight: 600,
      }}>
        {data.unit}
      </div>

      {/* Change indicator */}
      {data.change && data.change.amount ? (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 20,
          fontWeight: 800,
          color: changeColor,
        }}>
          <span style={{ fontSize: 24 }}>{arrow}</span>
          <span>{data.change.amount}</span>
        </div>
      ) : null}

      {/* Source */}
      <div style={{
        fontSize: 16,
        color: theme.muted,
        fontWeight: 600,
        marginTop: 4,
        opacity: 0.8,
      }}>
        {data.source}
        {data.effectiveDate ? ` · ${new Date(data.effectiveDate).toLocaleDateString('vi-VN')}` : ''}
      </div>
    </div>
  );
};

/**
 * MarketPriceStickers — container for a row of market price cards.
 * Used in Market Snapshot section of the video.
 */
export const MarketPriceStickers: React.FC<{
  cards: MarketPriceCardData[];
  theme: { accent: string; muted: string; fg: string; surface: string };
  layout?: 'row' | 'grid';
}> = ({ cards, theme, layout = 'row' }) => {
  return (
    <div style={{
      display: layout === 'row' ? 'flex' : 'grid',
      gap: layout === 'row' ? 24 : 20,
      gridTemplateColumns: layout === 'grid' ? 'repeat(2, 1fr)' : undefined,
      flexWrap: layout === 'row' ? 'wrap' : undefined,
      overflow: 'hidden',
    }}>
      {cards.map((card, i) => (
        <MarketPriceCard key={card.id} data={card} theme={theme} delay={i * 8} />
      ))}
    </div>
  );
};
