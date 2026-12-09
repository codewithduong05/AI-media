import React from 'react';
import { Composition } from 'remotion';
import { NewsVideo, NewsVideoProps } from './NewsVideo';
import { StoryboardVideo, StoryboardVideoProps } from './StoryboardVideo';
import explainerStoryboard from '../../data/storyboards/rua-tien-373-ty-explainer.json';
import breakingStoryboard from '../../data/storyboards/ban-tin-nhanh-2911.json';
import nganHangStoryboard from '../../data/storyboards/ngan-hang-my-dong-cua-fdic-explainer.json';
import nganHangVoiced from '../../data/runtime/ngan-hang-my-voiced.json';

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

const demo: NewsVideoProps = {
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

/** Duration follows the REAL voice track, never the written estimate. */
const framesFor = (seconds: number) => Math.ceil(seconds * 30);

export const Root: React.FC = () => (
  <>
    <Composition id="VietnamNews" component={NewsVideo} durationInFrames={900} fps={30} width={1080} height={1920} defaultProps={demo} />
    <Composition id="RuaTienExplainer" component={StoryboardVideo} durationInFrames={2340} fps={30} width={1080} height={1920} defaultProps={explainer} />
    <Composition id="BanTinNhanh2911" component={StoryboardVideo} durationInFrames={2520} fps={30} width={1080} height={1920} defaultProps={breaking} />
    <Composition id="NganHangMyFdIC" component={StoryboardVideo} durationInFrames={framesFor(nganHang.totalDurationSeconds)} fps={30} width={1080} height={1920} defaultProps={nganHang} />

    {/* Voiced masters: only when runtime props exist (regenerated after TTS). */}
    {explainerV ? (
      <Composition
        id="RuaTienExplainerVoiced"
        component={StoryboardVideo}
        durationInFrames={framesFor(explainerV.totalDurationSeconds)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={explainerV}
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
        defaultProps={breakingV}
      />
    ) : null}
    <Composition
      id="NganHangMyFdICVoiced"
      component={StoryboardVideo}
      durationInFrames={framesFor(nganHangV.totalDurationSeconds)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={nganHangV}
    />
  </>
);
