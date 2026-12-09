import React from 'react';
import { AbsoluteFill } from 'remotion';
import { BrandWatermark } from './BrandWatermark';
import { ContextTicker } from './ticker/ContextTicker';
import { KaraokeSubtitle, SubtitleSegment } from './KaraokeSubtitle';
import {
  renderableTickerItems,
  resolveTickerMode,
  TickerItem,
  TickerMode,
} from './ticker/TickerTypes';
import { mastheadLabel, selectTickerForStory } from './ticker/selectTickerForStory';

/**
 * Isolated visual QA composition for the ticker upgrade. It NEVER appears in
 * production render commands and only accepts snapshots from data/ticker/_demo.
 */
export type TickerDemoProps = {
  edition?: 'vietnam' | 'world' | 'mixed';
  category?: string;
  title: string;
  demoDe_label?: string;
  tickerItems: TickerItem[];
  tickerMode?: TickerMode;
  tickerSnapshotAt: string;
  subtitleSegments?: SubtitleSegment[];
  background?: string;
};

export const TickerDemo: React.FC<TickerDemoProps> = ({
  edition,
  category,
  title,
  tickerItems,
  tickerMode,
  tickerSnapshotAt,
  subtitleSegments = [],
  background = '#0E1013',
}) => {
  const fresh = renderableTickerItems(tickerItems, tickerSnapshotAt);
  const chosen = selectTickerForStory({ edition, category, kicker: category }, fresh);
  const mode = resolveTickerMode(tickerMode, chosen.length);

  return (
    <AbsoluteFill style={{ backgroundColor: background, fontFamily: '"Helvetica Neue", Arial, sans-serif' }}>
      <div style={{ position: 'absolute', left: 54, top: 96, fontSize: 26, fontWeight: 800, letterSpacing: 3, color: '#F3F4F6' }}>
        {mastheadLabel({ edition })}
      </div>
      <div style={{ position: 'absolute', left: 54, top: 320, right: 120, fontSize: 60, fontWeight: 900, lineHeight: 1.15, color: '#F3F4F6' }}>
        {title}
      </div>
      <div style={{ position: 'absolute', left: 54, top: 520, fontSize: 22, color: '#F59E0B', fontWeight: 800 }}>
        DEMO · DỮ LIỆU MINH HỌA — KHÔNG DÙNG CHO BẢN XUẤT BẢN
      </div>
      <BrandWatermark color="#F3F4F6" />
      <ContextTicker items={chosen} mode={mode} />
      {subtitleSegments.length > 0 ? (
        <KaraokeSubtitle segments={subtitleSegments} highlightColor="#F59E0B" textColor="#F3F4F6" />
      ) : null}
    </AbsoluteFill>
  );
};
