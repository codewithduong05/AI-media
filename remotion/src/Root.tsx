import React from 'react';
import { Composition } from 'remotion';
import { NewsVideo, NewsVideoProps } from './NewsVideo';
import { StoryboardVideo, StoryboardVideoProps } from './StoryboardVideo';
import { LandscapeStoryboardVideo } from './LandscapeStoryboardVideo';
import { TickerDemo, TickerDemoProps } from './TickerDemo';
import {
  TickerSnapshotFile,
  indexTickerSnapshotKeys,
} from './ticker/tickerSnapshots';
import tickerDemoProps from '../../data/ticker/_demo/demo-props.json';
import explainerStoryboard from '../../data/storyboards/rua-tien-373-ty-explainer.json';
import breakingStoryboard from '../../data/storyboards/ban-tin-nhanh-2911.json';
import nganHangStoryboard from '../../data/storyboards/ngan-hang-my-dong-cua-fdic-explainer.json';

// Runtime voiced props are regenerated per production day and are absent after
// cleanup. Load them lazily so the existing compositions still compile/render.
const loadVoiced = (name: string): StoryboardVideoProps | null => {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require(`../../data/runtime/${name}.json`) as StoryboardVideoProps;
  } catch {
    return null;
  }
};
const explainerVoiced = loadVoiced('explainer-voiced');
const breakingVoiced = loadVoiced('breaking-voiced');

/**
 * Ticker snapshots are produced BEFORE render (see scripts/ticker_builder.py).
 * Remotion frames never call a network or MCP tool.
 *
 * B-20: the snapshot list is discovered from the bundle (`require.context`), so
 * a snapshot written for today is picked up without touching this file. Newest
 * day wins when one story has snapshots on several days.
 */
type TickerEntry = { day: string; storyId: string; load: () => TickerSnapshotFile };

const discoverTickerSnapshots = (): TickerEntry[] => {
  // Webpack only rewrites `require.context(...)` in this exact direct call form;
  // aliasing it first produces a runtime call to a non-existent module.
  let context: ((key: string) => unknown) & { keys: () => string[] };
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    context = require.context('../../data/ticker', true, /\.json$/);
  } catch {
    return [];
  }
  if (typeof context !== 'function') return [];
  const load = (key: string) => context(key) as TickerSnapshotFile;
  return indexTickerSnapshotKeys(context.keys()).map(({ day, storyId }) => ({
    day,
    storyId,
    load: () => load(`./${day}/${storyId}.json`),
  }));
};

const TICKER_SNAPSHOTS = discoverTickerSnapshots();

const loadTickerSnapshot = (storyId: string): Partial<StoryboardVideoProps> => {
  const entry = TICKER_SNAPSHOTS.find((item) => item.storyId === storyId);
  if (!entry) return {};
  let snap: TickerSnapshotFile;
  try {
    snap = entry.load();
  } catch {
    return {};
  }
  // Copy only defined fields: spreading `undefined` over the storyboard would
  // wipe a valid `edition`/`tickerMode` (B-20).
  const snapshot: Partial<StoryboardVideoProps> = {};
  if (Array.isArray(snap.items)) {
    snapshot.tickerItems = snap.items as StoryboardVideoProps['tickerItems'];
  }
  if (snap.tickerMode !== undefined) {
    snapshot.tickerMode = snap.tickerMode as StoryboardVideoProps['tickerMode'];
  }
  if (typeof snap.generatedAt === 'string' && snap.generatedAt.length > 0) {
    snapshot.tickerSnapshotAt = snap.generatedAt;
  }
  if (snap.edition !== undefined) {
    snapshot.edition = snap.edition as StoryboardVideoProps['edition'];
  }
  return snapshot;
};

const withTicker = (
  storyId: string,
  props: StoryboardVideoProps,
): StoryboardVideoProps => ({ ...props, ...loadTickerSnapshot(storyId) });

const demo: NewsVideoProps = {
  edition: 'vietnam',
  tone: 'explainer',
  kicker: 'VIỆT NAM • GIẢI THÍCH DỄ HIỂU',
  title: 'Một câu chuyện, ba điều cần hiểu',
  subtitle: 'Bản demo đồ họa — thay bằng tin đã kiểm chứng',
  points: [
    'Điều gì đã xảy ra? Bắt đầu bằng dữ kiện đã xác nhận.',
    'Vì sao chuyện này quan trọng? Giải thích bối cảnh bằng ngôn ngữ đơn giản.',
    'Ai bị ảnh hưởng và cần theo dõi điều gì tiếp theo?'
  ],
  source: 'DEMO • Hãy thay bằng URL nguồn thật trước khi xuất bản'
};

const explainer = explainerStoryboard as unknown as StoryboardVideoProps;
const breaking = breakingStoryboard as unknown as StoryboardVideoProps;
const explainerV = explainerVoiced;
const breakingV = breakingVoiced;
const nganHang = nganHangStoryboard as unknown as StoryboardVideoProps;
const nganHangV = loadVoiced('ngan-hang-my-voiced');
const apecV = loadVoiced('apec-2027-3-uu-tien-safe-v2b-voiced');
const muaLuPreviewV = loadVoiced('mua-lu-mien-trung-3011-preview-review-only');
const muaLuProductionV = loadVoiced('mua-lu-mien-trung-3011-production');
const vneidV = loadVoiced('vneid-suc-khoe-dien-tu-voiced');
const starlinkPreviewV = loadVoiced('starlink-iran-tranh-cai-review-only');
const starlinkProductionV = loadVoiced('starlink-iran-tranh-cai-production');
const tbnV = loadVoiced('tay-ban-nha-2026-bau-cu-voiced');
const shopV = loadVoiced('56000-shop-online-voiced');
const banTin5TinPreviewV = loadVoiced('ban-tin-nhanh-5-tin-2026-12-01-preview-review-only');
const banTin5TinCleanV = loadVoiced('ban-tin-nhanh-5-tin-2026-12-01-review-only-removed');
const tinNong5PreviewV = loadVoiced('5-tin-nong-2026-12-02-preview-review-only-v6');
const tinNong5ProductionV = loadVoiced('5-tin-nong-2026-12-02-production-voiced');
const banTin3TinV = loadVoiced('ban-tin-nhanh-3-tin-2026-12-03');
const banTin3TinPreviewV = loadVoiced('ban-tin-nhanh-3-tin-2026-12-03-preview');
const banTin3TinVoicedV = loadVoiced('ban-tin-nhanh-3-tin-2026-12-03-voiced');
const banTin5Tin0412PreviewV = loadVoiced('ban-tin-5-tin-2026-12-04-preview-review-only');
const banTin5Tin0712PreviewV = loadVoiced('ban-tin-5-tin-2026-12-07-preview-review-only');
const banTin5Tin0712VoicedV = loadVoiced('ban-tin-5-tin-2026-12-07-voiced');
const banTin5Tin0812PreviewV = loadVoiced('ban-tin-5-tin-2026-12-08-preview-review-only');
const banTin5Tin0812VoicedV = loadVoiced('ban-tin-5-tin-2026-12-08-voiced');
const eisenkotPreviewV = loadVoiced('eisenkot-israel-2026-12-07-preview-review-only');
const eisenkotProductionV = loadVoiced('eisenkot-israel-2026-12-07-production');
const vn5PreviewV = loadVoiced('ban-tin-5-tin-vn-2026-12-07-preview-review-only');
const vn5VoicedV = loadVoiced('ban-tin-5-tin-vn-2026-12-07-voiced');
const vn5ProductionV = loadVoiced('ban-tin-5-tin-vn-2026-12-07-production');

/** Duration follows the REAL voice track, never the written estimate. */
const framesFor = (seconds: number) => Math.ceil(seconds * 30);

export const Root: React.FC = () => (
  <>
    <Composition id="VietnamNews" component={NewsVideo} durationInFrames={900} fps={30} width={1080} height={1920} defaultProps={demo} />
    <Composition id="TickerDemo" component={TickerDemo} durationInFrames={180} fps={30} width={1080} height={1920} defaultProps={tickerDemoProps as TickerDemoProps} />
    <Composition
      id="YouTubeLongformLandscapeDemo"
      component={LandscapeStoryboardVideo}
      durationInFrames={framesFor(explainer.totalDurationSeconds)}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={explainer}
      calculateMetadata={({ props }) => ({
        durationInFrames: framesFor(Math.max(1, props.totalDurationSeconds)),
      })}
    />
    <Composition id="RuaTienExplainer" component={StoryboardVideo} durationInFrames={2340} fps={30} width={1080} height={1920} defaultProps={withTicker('rua-tien-373-ty-explainer', explainer)} />
    <Composition id="BanTinNhanh2911" component={StoryboardVideo} durationInFrames={2520} fps={30} width={1080} height={1920} defaultProps={withTicker('ban-tin-nhanh-2911', breaking)} />
    <Composition id="NganHangMyFdIC" component={StoryboardVideo} durationInFrames={framesFor(nganHang.totalDurationSeconds)} fps={30} width={1080} height={1920} defaultProps={withTicker('ngan-hang-my-dong-cua-fdic-explainer', nganHang)} />

    {/* Voiced masters: only when runtime props exist (regenerated after TTS). */}
    {explainerV ? (
      <Composition
        id="RuaTienExplainerVoiced"
        component={StoryboardVideo}
        durationInFrames={framesFor(explainerV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={withTicker('rua-tien-373-ty-explainer', explainerV!)}
      />
    ) : null}
    {breakingV ? (
      <Composition
        id="BanTinNhanh2911Voiced"
        component={StoryboardVideo}
        durationInFrames={framesFor(breakingV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={withTicker('ban-tin-nhanh-2911', breakingV!)}
      />
    ) : null}
    {nganHangV ? (
      <Composition
        id="NganHangMyFdICVoiced"
        component={StoryboardVideo}
        durationInFrames={framesFor(nganHangV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={withTicker('ngan-hang-my-dong-cua-fdic-explainer', nganHangV)}
      />
    ) : null}
    {/* APEC 2027 — safety GREEN 2026-11-30; no REVIEW ONLY watermark. */}
    {apecV ? (
      <Composition
        id="Apec2027Voiced"
        component={StoryboardVideo}
        durationInFrames={framesFor(apecV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={apecV}
      />
    ) : null}
    {/* C-10 mưa lũ — safety YELLOW (false-positive lexicon 'lũ').
        PREVIEW ONLY: reviewLabel renders a REVIEW ONLY overlay at top-left. */}
    {muaLuPreviewV ? (
      <Composition
        id="MuaLuMienTrung3011Preview"
        component={StoryboardVideo}
        durationInFrames={framesFor(muaLuPreviewV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={muaLuPreviewV}
      />
    ) : null}
    {/* C-10 mưa lũ — editor accepted YELLOW false positive; reviewLabel cleared. */}
    {muaLuProductionV ? (
      <Composition
        id="MuaLuMienTrung3011Production"
        component={StoryboardVideo}
        durationInFrames={framesFor(muaLuProductionV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={muaLuProductionV}
      />
    ) : null}
    {/* C-13 VNeID — safety GREEN, production. */}
    {vneidV ? (
      <Composition
        id="VneidSucKhoeDienTuVoiced"
        component={StoryboardVideo}
        durationInFrames={framesFor(vneidV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={vneidV}
      />
    ) : null}
    {/* C-14 Starlink — safety YELLOW (false-positive 'Iran'); PREVIEW ONLY. */}
    {starlinkPreviewV ? (
      <Composition
        id="StarlinkIranTranhCaiPreview"
        component={StoryboardVideo}
        durationInFrames={framesFor(starlinkPreviewV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={starlinkPreviewV}
      />
    ) : null}
    {/* C-14 Starlink — editor accepted YELLOW; production with ticker, no watermark. */}
    {starlinkProductionV ? (
      <Composition
        id="StarlinkIranTranhCaiProduction"
        component={StoryboardVideo}
        durationInFrames={framesFor(starlinkProductionV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={starlinkProductionV}
      />
    ) : null}
    {/* C-02 Spain election — safety GREEN, production. */}
    {tbnV ? (
      <Composition
        id="TayBanNhaBauCu2026Voiced"
        component={StoryboardVideo}
        durationInFrames={framesFor(tbnV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={tbnV}
      />
    ) : null}
    {/* C-15 56k shops — safety GREEN, production. */}
    {shopV ? (
      <Composition
        id="ShopOnline56000Voiced"
        component={StoryboardVideo}
        durationInFrames={framesFor(shopV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={shopV}
      />
    ) : null}
    {/* 5 tin nóng 02/12 — safety YELLOW (preview REVIEW ONLY). */}
    {tinNong5PreviewV ? (
      <Composition
        id="5TinNong2026-12-02"
        component={StoryboardVideo}
        durationInFrames={framesFor(tinNong5PreviewV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={tinNong5PreviewV}
      />
    ) : null}
    {/* 5 tin nóng 02/12 — editor approved production 2026-12-02, no watermark, voiced. */}
    {tinNong5ProductionV ? (
      <Composition
        id="5TinNong2026-12-02Production"
        component={StoryboardVideo}
        durationInFrames={framesFor(tinNong5ProductionV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={tinNong5ProductionV}
      />
    ) : null}
    {/* C-01..C-05 5-tin broadcast 01/12 — safety RED (editorial override: preview only). */}
    {banTin5TinPreviewV ? (
      <Composition
        id="BanTinNhanh5Tin2026-12-01"
        component={StoryboardVideo}
        durationInFrames={framesFor(banTin5TinPreviewV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={banTin5TinPreviewV}
      />
    ) : null}
    {/* Clean variant: REVIEW ONLY watermark removed per user QA instruction. Safety Checker still RED — NOT for publication. */}
    {banTin5TinCleanV ? (
      <Composition
        id="BanTinNhanh5Tin2026-12-01Clean"
        component={StoryboardVideo}
        durationInFrames={framesFor(banTin5TinCleanV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={banTin5TinCleanV}
      />
    ) : null}
    {/* 3 tin nóng 03/12 — AUTO_APPROVED_EDITORIAL, attributed news with clear sourcing. */}
    {banTin3TinV ? (
      <Composition
        id="BanTinNhanh3Tin2026-12-03"
        component={StoryboardVideo}
        durationInFrames={framesFor(banTin3TinV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={withTicker('ban-tin-nhanh-3-tin-2026-12-03', banTin3TinV)}
      />
    ) : null}
    {/* 3 tin nóng 03/12 — REVIEW ONLY preview variant (attribution disclaimer shown). */}
    {banTin3TinPreviewV ? (
      <Composition
        id="BanTinNhanh3Tin2026-12-03Preview"
        component={StoryboardVideo}
        durationInFrames={framesFor(banTin3TinPreviewV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={withTicker('ban-tin-nhanh-3-tin-2026-12-03', banTin3TinPreviewV)}
      />
    ) : null}
    {/* 3 tin nóng 03/12 — VOICED (Hải Đăng TTS + real word-timed subtitles). */}
    {banTin3TinVoicedV ? (
      <Composition
        id="BanTinNhanh3Tin2026-12-03Voiced"
        component={StoryboardVideo}
        durationInFrames={framesFor(banTin3TinVoicedV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={banTin3TinVoicedV}
      />
    ) : null}
    {/* 5 tin 04/12 — safety GREEN, but preview keeps REVIEW ONLY watermark:
        only 1 of 5 stories is confirmed; 4 remain unverified/disputed.
        Production render only after editor approval + full 5-story verification. */}
    {banTin5Tin0412PreviewV ? (
      <Composition
        id="BanTin5Tin2026-12-04Preview"
        component={StoryboardVideo}
        durationInFrames={framesFor(banTin5Tin0412PreviewV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={banTin5Tin0412PreviewV}
      />
    ) : null}
    {/* 5 tin 07/12 — safety YELLOW (3/5 tin chưa kiểm chứng). PREVIEW ONLY,
        reviewLabel = "REVIEW ONLY". Production render only after editor
        approval + full 5-story verification. */}
    {banTin5Tin0712PreviewV ? (
      <Composition
        id="BanTin5Tin2026-12-07Preview"
        component={StoryboardVideo}
        durationInFrames={framesFor(banTin5Tin0712PreviewV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={banTin5Tin0712PreviewV}
      />
    ) : null}
    {/* 5 tin 07/12 — VOICED (Hải Đăng TTS + real word-timed subtitles), no
        reviewLabel (REVIEW ONLY removed per editor request). 3/5 stories remain
        unverified: editor owns the decision to publish. NOT auto-uploaded. */}
    {banTin5Tin0712VoicedV ? (
      <Composition
        id="BanTin5Tin2026-12-07Voiced"
        component={StoryboardVideo}
        durationInFrames={framesFor(banTin5Tin0712VoicedV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={banTin5Tin0712VoicedV}
      />
    ) : null}
    {/* 5 tin 08/12 — safety YELLOW (dangerous_misinfo: 'hướng dẫn' trong ngữ cảnh thuế).
        PREVIEW ONLY: reviewLabel = "REVIEW ONLY". Chưa TTS; không production. */}
    {banTin5Tin0812PreviewV ? (
      <Composition
        id="BanTin5Tin2026-12-08Preview"
        component={StoryboardVideo}
        durationInFrames={framesFor(banTin5Tin0812PreviewV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={banTin5Tin0812PreviewV}
      />
    ) : null}
    {/* 5 tin 08/12 — VOICED (Hải Đăng TTS + word-timed subtitles). Safety YELLOW;
        watermark removed per editor's standing instruction (same as 07/12). 2/5
        stories are attributed claims. NOT auto-uploaded. */}
    {banTin5Tin0812VoicedV ? (
      <Composition
        id="BanTin5Tin2026-12-08Voiced"
        component={StoryboardVideo}
        durationInFrames={framesFor(banTin5Tin0812VoicedV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={banTin5Tin0812VoicedV}
      />
    ) : null}
    {/* C-04 Eisenkot/Israel — safety YELLOW (war_conflict: Israel, intrinsic to the story).
        PREVIEW ONLY: reviewLabel = "REVIEW ONLY". No TTS yet -> subtitleSegments empty,
        renderer falls back to whole-subtitle per scene. tickerMode off (no verified
        snapshot for an international explainer). Production render only after editor
        approval + Knesset confidence-vote result. NOT auto-uploaded. */}
    {eisenkotPreviewV ? (
      <Composition
        id="EisenkotIsrael2026-12-07Preview"
        component={StoryboardVideo}
        durationInFrames={framesFor(eisenkotPreviewV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={eisenkotPreviewV}
      />
    ) : null}
    {/* C-04 Eisenkot/Israel — PRODUCTION (editor-approved, no REVIEW ONLY watermark).
        C-04 approved + event confirmed (official source + 9 independent outlets).
        YELLOW verdict was solely from "Israel" (intrinsic war_conflict term), not
        a content violation. No TTS yet -> subtitleSegments empty. NOT auto-uploaded. */}
    {eisenkotProductionV ? (
      <Composition
        id="EisenkotIsrael2026-12-07Production"
        component={StoryboardVideo}
        durationInFrames={framesFor(eisenkotProductionV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={eisenkotProductionV}
      />
    ) : null}
    {/* 5 tin nóng Việt Nam 07/12 — safety YELLOW (hook_0_5s missing marker; 9/10 GREEN).
        PREVIEW ONLY: reviewLabel = "REVIEW ONLY". 4/5 confirmed, 1/5 attributed_claim
        (kept as cáo buộc, no number invented). Ticker off. No TTS yet. NOT auto-uploaded.
        Renderer uses opt-in introLabels/endCardDate/endCardBadge (legacy defaults preserved). */}
    {vn5PreviewV ? (
      <Composition
        id="BanTin5TinVN2026-12-07Preview"
        component={StoryboardVideo}
        durationInFrames={framesFor(vn5PreviewV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={vn5PreviewV}
      />
    ) : null}
    {/* 5 tin nóng Việt Nam 07/12 — VOICED (Hải Đăng TTS + real word-timed subtitles),
        Dark Newsroom palette override (B2), reviewLabel REVIEW ONLY (B3, YELLOW).
        4/5 confirmed, 1/5 attributed (cáo buộc, no number invented). Ticker off.
        Audio: audio/2026-12-07/ban-tin-5-tin-vn-2026-12-07-voiced.wav. NOT auto-uploaded. */}
    {vn5VoicedV ? (
      <Composition
        id="BanTin5TinVN2026-12-07Voiced"
        component={StoryboardVideo}
        durationInFrames={framesFor(vn5VoicedV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={vn5VoicedV}
      />
    ) : null}
    {/* 5 tin nóng Việt Nam 07/12 — PRODUCTION (editor-approved, no REVIEW ONLY watermark).
        All 5 candidates approved (4 confirmed + 1 attributed). Dark Newsroom palette,
        voiced (Hải Đăng TTS + word-timed subtitles). NOT auto-uploaded. */}
    {vn5ProductionV ? (
      <Composition
        id="BanTin5TinVN2026-12-07Production"
        component={StoryboardVideo}
        durationInFrames={framesFor(vn5ProductionV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={vn5ProductionV}
      />
    ) : null}
  </>
);
