import React from 'react';
import { Composition } from 'remotion';
import { NewsVideo, NewsVideoProps } from './NewsVideo';
import { StoryboardVideo, StoryboardVideoProps } from './StoryboardVideo';
import { TickerDemo, TickerDemoProps } from './TickerDemo';
import tickerDemoProps from '../../data/ticker/_demo/demo-props.json';
import explainerStoryboard from '../../data/storyboards/rua-tien-373-ty-explainer.json';
import breakingStoryboard from '../../data/storyboards/ban-tin-nhanh-2911.json';
import nganHangStoryboard from '../../data/storyboards/ngan-hang-my-dong-cua-fdic-explainer.json';
import nganHangVoiced from '../../data/runtime/ngan-hang-my-voiced.json';
import apecVoiced from '../../data/runtime/apec-2027-3-uu-tien-safe-v2b-voiced.json';
import muaLuPreview from '../../data/runtime/mua-lu-mien-trung-3011-preview-review-only.json';
import muaLuProduction from '../../data/runtime/mua-lu-mien-trung-3011-production.json';
import vneidVoiced from '../../data/runtime/vneid-suc-khoe-dien-tu-voiced.json';
import starlinkPreview from '../../data/runtime/starlink-iran-tranh-cai-review-only.json';
import starlinkProduction from '../../data/runtime/starlink-iran-tranh-cai-production.json';
import tbnVoiced from '../../data/runtime/tay-ban-nha-2026-bau-cu-voiced.json';
import shopVoiced from '../../data/runtime/56000-shop-online-voiced.json';
import banTin5TinPreview from '../../data/runtime/ban-tin-nhanh-5-tin-2026-12-01-preview-review-only.json';
import banTin5TinClean from '../../data/runtime/ban-tin-nhanh-5-tin-2026-12-01-review-only-removed.json';
import tinNong5Preview from '../../data/runtime/5-tin-nong-2026-12-02-preview-review-only-v6.json';
import tinNong5Production from '../../data/runtime/5-tin-nong-2026-12-02-production-voiced.json';
import banTin3Tin0312 from '../../data/runtime/ban-tin-nhanh-3-tin-2026-12-03.json';
import banTin3Tin0312Preview from '../../data/runtime/ban-tin-nhanh-3-tin-2026-12-03-preview.json';
import banTin3Tin0312Voiced from '../../data/runtime/ban-tin-nhanh-3-tin-2026-12-03-voiced.json';
import banTin5Tin0412Preview from '../../data/runtime/ban-tin-5-tin-2026-12-04-preview-review-only.json';
import banTin5Tin0712Preview from '../../data/runtime/ban-tin-5-tin-2026-12-07-preview-review-only.json';
import banTin5Tin0712Voiced from '../../data/runtime/ban-tin-5-tin-2026-12-07-voiced.json';
import banTin5Tin0812Preview from '../../data/runtime/ban-tin-5-tin-2026-12-08-preview-review-only.json';
import banTin5Tin0812Voiced from '../../data/runtime/ban-tin-5-tin-2026-12-08-voiced.json';
import eisenkotPreview from '../../data/runtime/eisenkot-israel-2026-12-07-preview-review-only.json';
import eisenkotProduction from '../../data/runtime/eisenkot-israel-2026-12-07-production.json';
import vn5Preview from '../../data/runtime/ban-tin-5-tin-vn-2026-12-07-preview-review-only.json';
import vn5Voiced from '../../data/runtime/ban-tin-5-tin-vn-2026-12-07-voiced.json';
import vn5Production from '../../data/runtime/ban-tin-5-tin-vn-2026-12-07-production.json';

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
 * Each composition opts into a frozen snapshot by story id; the loader is lazy
 * so projects with no ticker data still compile/render exactly as before.
 * Remotion frames never call a network or MCP tool.
 *
 * Ticker directories are checked in reverse date order so newer snapshots
 * (e.g. 2026-12-03) are found first, with fallback to older days.
 */
const TICKER_DAYS = ['2026-12-03', '2026-11-30'];
const loadTickerSnapshot = (storyId: string): Partial<StoryboardVideoProps> => {
  for (const day of TICKER_DAYS) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const snap = require(`../../data/ticker/${day}/${storyId}.json`) as {
        items: unknown;
        tickerMode?: StoryboardVideoProps['tickerMode'];
        generatedAt: string;
        edition?: StoryboardVideoProps['edition'];
      };
      return {
        tickerItems: (snap.items ?? []) as StoryboardVideoProps['tickerItems'],
        tickerMode: snap.tickerMode,
        tickerSnapshotAt: snap.generatedAt,
        edition: snap.edition,
      };
    } catch {
      // try next day
    }
  }
  return {};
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
const nganHangV = nganHangVoiced as unknown as StoryboardVideoProps;
const apecV = apecVoiced as unknown as StoryboardVideoProps;
const muaLuPreviewV = muaLuPreview as unknown as StoryboardVideoProps;
const muaLuProductionV = muaLuProduction as unknown as StoryboardVideoProps;
const vneidV = vneidVoiced as unknown as StoryboardVideoProps;
const starlinkPreviewV = starlinkPreview as unknown as StoryboardVideoProps;
const starlinkProductionV = starlinkProduction as unknown as StoryboardVideoProps;
const tbnV = tbnVoiced as unknown as StoryboardVideoProps;
const shopV = shopVoiced as unknown as StoryboardVideoProps;
const banTin5TinPreviewV = banTin5TinPreview as unknown as StoryboardVideoProps;
const banTin5TinCleanV = banTin5TinClean as unknown as StoryboardVideoProps;
const tinNong5PreviewV = tinNong5Preview as unknown as StoryboardVideoProps;
const tinNong5ProductionV = tinNong5Production as unknown as StoryboardVideoProps;
const banTin3TinV = banTin3Tin0312 as unknown as StoryboardVideoProps;
const banTin3TinPreviewV = banTin3Tin0312Preview as unknown as StoryboardVideoProps;
const banTin3TinVoicedV = banTin3Tin0312Voiced as unknown as StoryboardVideoProps;
const banTin5Tin0412PreviewV = banTin5Tin0412Preview as unknown as StoryboardVideoProps;
const banTin5Tin0712PreviewV = banTin5Tin0712Preview as unknown as StoryboardVideoProps;
const banTin5Tin0712VoicedV = banTin5Tin0712Voiced as unknown as StoryboardVideoProps;
const banTin5Tin0812PreviewV = banTin5Tin0812Preview as unknown as StoryboardVideoProps;
const banTin5Tin0812VoicedV = banTin5Tin0812Voiced as unknown as StoryboardVideoProps;
const eisenkotPreviewV = eisenkotPreview as unknown as StoryboardVideoProps;
const eisenkotProductionV = eisenkotProduction as unknown as StoryboardVideoProps;
const vn5PreviewV = vn5Preview as unknown as StoryboardVideoProps;
const vn5VoicedV = vn5Voiced as unknown as StoryboardVideoProps;
const vn5ProductionV = vn5Production as unknown as StoryboardVideoProps;

/** Duration follows the REAL voice track, never the written estimate. */
const framesFor = (seconds: number) => Math.ceil(seconds * 30);

export const Root: React.FC = () => (
  <>
    <Composition id="VietnamNews" component={NewsVideo} durationInFrames={900} fps={30} width={1080} height={1920} defaultProps={demo} />
    <Composition id="TickerDemo" component={TickerDemo} durationInFrames={180} fps={30} width={1080} height={1920} defaultProps={tickerDemoProps as TickerDemoProps} />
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
    <Composition
      id="NganHangMyFdICVoiced"
      component={StoryboardVideo}
      durationInFrames={framesFor(nganHangV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={withTicker('ngan-hang-my-dong-cua-fdic-explainer', nganHangV)}
    />
    {/* APEC 2027 — safety GREEN 2026-11-30; no REVIEW ONLY watermark. */}
    <Composition
      id="Apec2027Voiced"
      component={StoryboardVideo}
      durationInFrames={framesFor(apecV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={apecV}
    />
    {/* C-10 mưa lũ — safety YELLOW (false-positive lexicon 'lũ').
        PREVIEW ONLY: reviewLabel renders a REVIEW ONLY overlay at top-left. */}
    <Composition
      id="MuaLuMienTrung3011Preview"
      component={StoryboardVideo}
      durationInFrames={framesFor(muaLuPreviewV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={muaLuPreviewV}
    />
    {/* C-10 mưa lũ — editor accepted YELLOW false positive; reviewLabel cleared. */}
    <Composition
      id="MuaLuMienTrung3011Production"
      component={StoryboardVideo}
      durationInFrames={framesFor(muaLuProductionV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={muaLuProductionV}
    />
    {/* C-13 VNeID — safety GREEN, production. */}
    <Composition
      id="VneidSucKhoeDienTuVoiced"
      component={StoryboardVideo}
      durationInFrames={framesFor(vneidV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={vneidV}
    />
    {/* C-14 Starlink — safety YELLOW (false-positive 'Iran'); PREVIEW ONLY. */}
    <Composition
      id="StarlinkIranTranhCaiPreview"
      component={StoryboardVideo}
      durationInFrames={framesFor(starlinkPreviewV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={starlinkPreviewV}
    />
    {/* C-14 Starlink — editor accepted YELLOW; production with ticker, no watermark. */}
    <Composition
      id="StarlinkIranTranhCaiProduction"
      component={StoryboardVideo}
      durationInFrames={framesFor(starlinkProductionV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={starlinkProductionV}
    />
    {/* C-02 Spain election — safety GREEN, production. */}
    <Composition
      id="TayBanNhaBauCu2026Voiced"
      component={StoryboardVideo}
      durationInFrames={framesFor(tbnV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={tbnV}
    />
    {/* C-15 56k shops — safety GREEN, production. */}
    <Composition
      id="ShopOnline56000Voiced"
      component={StoryboardVideo}
      durationInFrames={framesFor(shopV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={shopV}
    />
    {/* 5 tin nóng 02/12 — safety YELLOW (preview REVIEW ONLY). */}
    <Composition
      id="5TinNong2026-12-02"
      component={StoryboardVideo}
      durationInFrames={framesFor(tinNong5PreviewV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={tinNong5PreviewV}
    />
    {/* 5 tin nóng 02/12 — editor approved production 2026-12-02, no watermark, voiced. */}
    <Composition
      id="5TinNong2026-12-02Production"
      component={StoryboardVideo}
      durationInFrames={framesFor(tinNong5ProductionV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={tinNong5ProductionV}
    />
    {/* C-01..C-05 5-tin broadcast 01/12 — safety RED (editorial override: preview only). */}
    <Composition
      id="BanTinNhanh5Tin2026-12-01"
      component={StoryboardVideo}
      durationInFrames={framesFor(banTin5TinPreviewV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={banTin5TinPreviewV}
    />
    {/* Clean variant: REVIEW ONLY watermark removed per user QA instruction. Safety Checker still RED — NOT for publication. */}
    <Composition
      id="BanTinNhanh5Tin2026-12-01Clean"
      component={StoryboardVideo}
      durationInFrames={framesFor(banTin5TinCleanV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={banTin5TinCleanV}
    />
    {/* 3 tin nóng 03/12 — AUTO_APPROVED_EDITORIAL, attributed news with clear sourcing. */}
    <Composition
      id="BanTinNhanh3Tin2026-12-03"
      component={StoryboardVideo}
      durationInFrames={framesFor(banTin3TinV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={withTicker('ban-tin-nhanh-3-tin-2026-12-03', banTin3TinV)}
    />
    {/* 3 tin nóng 03/12 — REVIEW ONLY preview variant (attribution disclaimer shown). */}
    <Composition
      id="BanTinNhanh3Tin2026-12-03Preview"
      component={StoryboardVideo}
      durationInFrames={framesFor(banTin3TinPreviewV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={withTicker('ban-tin-nhanh-3-tin-2026-12-03', banTin3TinPreviewV)}
    />
    {/* 3 tin nóng 03/12 — VOICED (Hải Đăng TTS + real word-timed subtitles). */}
    <Composition
      id="BanTinNhanh3Tin2026-12-03Voiced"
      component={StoryboardVideo}
      durationInFrames={framesFor(banTin3TinVoicedV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={banTin3TinVoicedV}
    />
    {/* 5 tin 04/12 — safety GREEN, but preview keeps REVIEW ONLY watermark:
        only 1 of 5 stories is confirmed; 4 remain unverified/disputed.
        Production render only after editor approval + full 5-story verification. */}
    <Composition
      id="BanTin5Tin2026-12-04Preview"
      component={StoryboardVideo}
      durationInFrames={framesFor(banTin5Tin0412PreviewV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={banTin5Tin0412PreviewV}
    />
    {/* 5 tin 07/12 — safety YELLOW (3/5 tin chưa kiểm chứng). PREVIEW ONLY,
        reviewLabel = "REVIEW ONLY". Production render only after editor
        approval + full 5-story verification. */}
    <Composition
      id="BanTin5Tin2026-12-07Preview"
      component={StoryboardVideo}
      durationInFrames={framesFor(banTin5Tin0712PreviewV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={banTin5Tin0712PreviewV}
    />
    {/* 5 tin 07/12 — VOICED (Hải Đăng TTS + real word-timed subtitles), no
        reviewLabel (REVIEW ONLY removed per editor request). 3/5 stories remain
        unverified: editor owns the decision to publish. NOT auto-uploaded. */}
    <Composition
      id="BanTin5Tin2026-12-07Voiced"
      component={StoryboardVideo}
      durationInFrames={framesFor(banTin5Tin0712VoicedV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={banTin5Tin0712VoicedV}
    />
    {/* 5 tin 08/12 — safety YELLOW (dangerous_misinfo: 'hướng dẫn' trong ngữ cảnh thuế).
        PREVIEW ONLY: reviewLabel = "REVIEW ONLY". Chưa TTS; không production. */}
    <Composition
      id="BanTin5Tin2026-12-08Preview"
      component={StoryboardVideo}
      durationInFrames={framesFor(banTin5Tin0812PreviewV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={banTin5Tin0812PreviewV}
    />
    {/* 5 tin 08/12 — VOICED (Hải Đăng TTS + word-timed subtitles). Safety YELLOW;
        watermark removed per editor's standing instruction (same as 07/12). 2/5
        stories are attributed claims. NOT auto-uploaded. */}
    <Composition
      id="BanTin5Tin2026-12-08Voiced"
      component={StoryboardVideo}
      durationInFrames={framesFor(banTin5Tin0812VoicedV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={banTin5Tin0812VoicedV}
    />
    {/* C-04 Eisenkot/Israel — safety YELLOW (war_conflict: Israel, intrinsic to the story).
        PREVIEW ONLY: reviewLabel = "REVIEW ONLY". No TTS yet -> subtitleSegments empty,
        renderer falls back to whole-subtitle per scene. tickerMode off (no verified
        snapshot for an international explainer). Production render only after editor
        approval + Knesset confidence-vote result. NOT auto-uploaded. */}
    <Composition
      id="EisenkotIsrael2026-12-07Preview"
      component={StoryboardVideo}
      durationInFrames={framesFor(eisenkotPreviewV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={eisenkotPreviewV}
    />
    {/* C-04 Eisenkot/Israel — PRODUCTION (editor-approved, no REVIEW ONLY watermark).
        C-04 approved + event confirmed (official source + 9 independent outlets).
        YELLOW verdict was solely from "Israel" (intrinsic war_conflict term), not
        a content violation. No TTS yet -> subtitleSegments empty. NOT auto-uploaded. */}
    <Composition
      id="EisenkotIsrael2026-12-07Production"
      component={StoryboardVideo}
      durationInFrames={framesFor(eisenkotProductionV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={eisenkotProductionV}
    />
    {/* 5 tin nóng Việt Nam 07/12 — safety YELLOW (hook_0_5s missing marker; 9/10 GREEN).
        PREVIEW ONLY: reviewLabel = "REVIEW ONLY". 4/5 confirmed, 1/5 attributed_claim
        (kept as cáo buộc, no number invented). Ticker off. No TTS yet. NOT auto-uploaded.
        Renderer uses opt-in introLabels/endCardDate/endCardBadge (legacy defaults preserved). */}
    <Composition
      id="BanTin5TinVN2026-12-07Preview"
      component={StoryboardVideo}
      durationInFrames={framesFor(vn5PreviewV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={vn5PreviewV}
    />
    {/* 5 tin nóng Việt Nam 07/12 — VOICED (Hải Đăng TTS + real word-timed subtitles),
        Dark Newsroom palette override (B2), reviewLabel REVIEW ONLY (B3, YELLOW).
        4/5 confirmed, 1/5 attributed (cáo buộc, no number invented). Ticker off.
        Audio: audio/2026-12-07/ban-tin-5-tin-vn-2026-12-07-voiced.wav. NOT auto-uploaded. */}
    <Composition
      id="BanTin5TinVN2026-12-07Voiced"
      component={StoryboardVideo}
      durationInFrames={framesFor(vn5VoicedV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={vn5VoicedV}
    />
    {/* 5 tin nóng Việt Nam 07/12 — PRODUCTION (editor-approved, no REVIEW ONLY watermark).
        All 5 candidates approved (4 confirmed + 1 attributed). Dark Newsroom palette,
        voiced (Hải Đăng TTS + word-timed subtitles). NOT auto-uploaded. */}
    <Composition
      id="BanTin5TinVN2026-12-07Production"
      component={StoryboardVideo}
      durationInFrames={framesFor(vn5ProductionV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={vn5ProductionV}
    />
  </>
);
