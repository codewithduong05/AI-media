import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { P, STAGE } from '../../lib/hybrid/palette';
import { FONT_DISPLAY, FONT_BODY } from '../../fonts';
import { HeroImage, FourImageGrid, WhiteboardCanvas } from '../../lib/hybrid/VisualModes';
import { CosmicOpening, SevenCreations, GumezishnDiagram, GayomardReconstruction, HistoricalEvidence, RealmScene, FireTempleScene } from './Visuals';
import { HumanRig } from '../../../../animated-test-human/src/character/HumanRig';
import { poseFrom, withPatch, breathing, idleSway, applyBlink, talkingMouth } from '../../../../animated-test-human/src/animation/pose';
import { expressionPose } from '../../../../animated-test-human/src/character/expressions';
import { GESTURES } from '../../../../animated-test-human/src/character/gestures';
import { HEAD_MOTIONS } from '../../../../animated-test-human/src/character/headMotion';
import decisions from './edit-decisions.json';
import type { StoryBeat, StoryChapter, StoryLine } from './types';

type Block = 'hidden' | 'lower-left' | 'upper-left' | 'right' | 'close' | 'pip' | 'walking';
const BLOCKS: Record<Exclude<Block, 'hidden'>, { l: number; t: number; w: number; h: number }> = {
  'lower-left': { l: 52, t: 590, w: 280, h: 373 },
  'upper-left': { l: 60, t: 120, w: 250, h: 333 },
  right: { l: 1580, t: 430, w: 270, h: 360 },
  close: { l: 110, t: 470, w: 360, h: 480 },
  pip: { l: 1660, t: 600, w: 180, h: 240 },
  walking: { l: 52, t: 590, w: 280, h: 373 },
};
const mix = (a: number, b: number, t: number) => a + (b - a) * clamp(t);
const ED = decisions as { blocks: Record<string, Block>; scenes: Record<string, StoryBeat['scene']> };

const overlayForScene = (scene: StoryBeat['scene']): string | undefined => ({
  attack: 'overlays/02-attack.svg',
  bull: 'overlays/03-bull.svg',
  firstCouple: 'overlays/05-first-couple.svg',
  restoration: 'overlays/06-restoration.svg',
} as Record<string, string>)[scene ?? ''];

const PROJECT = 'projects/zoroastrian-creation-01';
const clamp = (v: number) => Math.max(0, Math.min(1, v));

export const buildBeats = (
  raw: { id: string; chapter: string; start: number; end: number; narration: string; words: { w: string; start: number; end: number }[]; assetPath?: string }[],
  chapters: StoryChapter[],
  plan: import('./types').VisualPlan,
): StoryBeat[] => raw.map((b, i) => {
  const p = plan.beats?.[b.id] ?? ({} as never);
  const ch = chapters.find((c) => c.id === b.chapter);
  const n = ch?.number ?? 1;
  const overlay = n === 1 || n === 2 || n === 9 ? 'overlays/01-before-light-dark.svg'
    : n === 3 || n === 5 ? 'overlays/02-attack.svg'
    : n === 6 ? 'overlays/03-bull.svg'
    : n === 7 ? (i % 6 === 3 ? 'overlays/05-first-couple.svg' : 'overlays/04-gayomard.svg')
    : 'overlays/06-restoration.svg';
  const diagramKey = n === 2 ? 'twoRealms' : n === 3 && i % 6 === 0 ? 'menogGetig'
    : n === 4 && i % 6 === 0 ? 'seven' : n === 5 && i % 6 === 4 ? 'mixture'
    : n === 8 && i % 6 === 2 ? 'ashaDruj' : n === 9 ? 'timeline' : undefined;
  const KEYWORDS = ['Ohrmazd', 'Ahura Mazda', 'Ahriman', 'Angra Mainyu', 'Bundahišn', 'Avesta',
    'mēnōg', 'gētīg', 'gumēzišn', 'Asha', 'Druj', 'Gayōmard', 'Mashya', 'Mashyāne',
    'Saoshyant', 'Frashokereti', 'frašegird', 'seven creations', 'twelve thousand', 'nine thousand'];
  const keywords = KEYWORDS.filter((k) => b.narration.toLowerCase().includes(k.toLowerCase())).slice(0, 2);
  const scene = ED.scenes[b.id];
  return {
    ...b,
    scene: scene as StoryBeat['scene'],
    revealCount: scene === 'seven' ? Math.max(1, Math.min(7, Number(b.id.slice(1)) - 18)) : undefined,
    keywords,
    mode: p.mode, heading: p.heading, label: p.label, action: p.action,
    expression: p.expression, gesture: p.gesture, head: p.head,
    effect: p.effect, hideNarrator: p.hideNarrator,
    assets: [b.assetPath, raw[i + 1]?.assetPath, raw[i + 2]?.assetPath, raw[i + 3]?.assetPath].filter(Boolean) as string[],
    diagram: (diagramKey ? plan.diagrams[diagramKey] : scene === 'diagram'
      ? plan.diagrams[n === 3 ? 'menogGetig' : n === 4 ? 'seven' : n === 5 || n === 6 ? 'mixture'
        : n === 8 ? 'ashaDruj' : n === 9 ? 'timeline' : 'twoRealms'] : undefined),
    overlay: (p.mode === 'D' || overlayForScene(scene)) ? `${PROJECT}/${overlayForScene(scene) ?? overlay}` : undefined,
  };
});

const ReconstructionScene: React.FC<{ src: string; heading: string; label: string; progress: number }> = ({ src, heading, label, progress }) => {
  const scale = 1.04 - clamp(progress) * 0.04;
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: P.paper, borderRadius: 18 }}>
      <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})` }} />
      <div style={{ position: 'absolute', left: 30, top: 22, fontFamily: FONT_BODY, fontSize: 20, color: P.ink, background: P.chalk, border: `2px solid ${P.ink}`, borderRadius: 8, padding: '4px 12px' }}>modern reconstruction · mythological scene</div>
      <div style={{ position: 'absolute', left: 34, bottom: 30, fontFamily: FONT_DISPLAY, fontSize: 52, fontWeight: 800, color: P.ink, background: P.chalk, border: `4px solid ${P.ink}`, borderRadius: 12, padding: '10px 20px', maxWidth: '78%' }}>{heading}</div>
      <div style={{ position: 'absolute', right: 26, bottom: 24, fontFamily: FONT_BODY, fontSize: 24, color: P.chalk, background: P.ink, borderRadius: 8, padding: '6px 14px' }}>{label}</div>
    </div>
  );
};

const VisualStage: React.FC<{ beat: StoryBeat; progress: number; frame: number }> = ({ beat, progress, frame }) => {
  if (beat.scene === 'cosmic') return <CosmicOpening progress={progress} frame={frame} />;
  if (beat.scene === 'seven') return <SevenCreations progress={progress} revealCount={beat.revealCount} />;
  if (beat.scene === 'gumezishn') return <GumezishnDiagram progress={progress} />;
  if (beat.scene === 'gayomard') return <GayomardReconstruction progress={progress} frame={frame} />;
  if (beat.scene === 'realmLight') return <RealmScene focus="light" progress={progress} frame={frame} />;
  if (beat.scene === 'realmDark') return <RealmScene focus="dark" progress={progress} frame={frame} />;
  if (beat.scene === 'diagram' && beat.diagram) return <WhiteboardCanvas diagram={beat.diagram} progress={progress} />;
  if (beat.scene === 'historical' && beat.assetPath) return <HistoricalEvidence src={beat.assetPath} progress={progress} />;
  if (beat.scene === 'fireTemple' && beat.assetPath) return <FireTempleScene src={beat.assetPath} progress={progress} />;
  if (['attack', 'bull', 'firstCouple', 'restoration'].includes(beat.scene ?? '') && beat.overlay) {
    return <ReconstructionScene src={beat.overlay} heading={beat.heading} label={beat.label} progress={progress} />;
  }
  if (beat.mode === 'B') return <FourImageGrid assets={beat.assets ?? []} heading={beat.heading} progress={progress} activeIndex={Math.floor(progress * 4)} />;
  if (beat.mode === 'C' && beat.diagram) return <WhiteboardCanvas diagram={beat.diagram} progress={progress} />;
  if (beat.mode === 'D' && beat.overlay) return <ReconstructionScene src={beat.overlay} heading={beat.heading} label={beat.label} progress={progress} />;
  if (beat.assetPath) return <HeroImage src={beat.assetPath} heading={beat.heading} label={beat.label} action={beat.action} progress={progress} />;
  return <div style={{ position: 'absolute', inset: 0, background: P.chalk, borderRadius: 18 }} />;
};

const splitCaption = (words: { w: string }[]) => {
  if (words.length <= 8) return [words];
  const total = words.reduce((n, w) => n + w.w.length + 1, 0);
  let best = Math.floor(words.length / 2);
  let diff = Infinity;
  let acc = 0;
  for (let i = 1; i < words.length; i++) {
    acc += words[i - 1].w.length + 1;
    const d = Math.abs(acc - total / 2);
    if (d < diff) { diff = d; best = i; }
  }
  return [words.slice(0, best), words.slice(best)];
};

const Captions: React.FC<{ t: number; lines: StoryLine[]; keywords: string[] }> = ({ t, lines, keywords }) => {
  const active = lines.find((l) => t >= l.start - 0.04 && t < l.end + 0.16);
  if (!active) return null;
  const idx = active.words.findIndex((w) => t >= w.start && t <= w.end);
  const keySet = new Set(keywords.map((k) => k.toLowerCase()));
  const rows = splitCaption(active.words);
  return (
    <div style={{
      position: 'absolute', left: 360, right: 80, bottom: 28,
      background: 'rgba(246,233,207,0.95)', border: `3px solid ${P.ink}`, borderRadius: 10,
      padding: '9px 20px', fontFamily: FONT_BODY, fontSize: 29, fontWeight: 600,
      color: P.ink, textAlign: 'center', lineHeight: 1.32,
    }}>
      {rows.map((row, r) => (
        <div key={r}>
          {row.map((w, i) => {
            const global = r === 0 ? i : rows[0].length + i;
            const key = keySet.has(w.w.replace(/[^a-zA-Zāēīōūšāēīōū]/g, '').toLowerCase());
            return (
              <span key={`${w.w}-${global}`} style={{
                marginRight: 7,
                color: key ? P.coral : P.ink,
                fontWeight: key ? 800 : 600,
                borderBottom: global === idx ? `3px solid ${P.teal}` : key ? `3px solid ${P.coral}` : '3px solid transparent',
                paddingBottom: 1,
              }}>{w.w}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const ChapterMark: React.FC<{ t: number; chapters: StoryChapter[] }> = ({ t, chapters }) => {
  const chapter = [...chapters].reverse().find((c) => t >= c.start);
  if (!chapter || t - chapter.start > 3.4) return null;
  return (
    <div style={{
      position: 'absolute', top: 28, left: 470, fontFamily: FONT_DISPLAY, fontSize: 24, fontWeight: 700,
      color: P.ink, background: P.cream, border: `3px solid ${P.ink}`, borderRadius: 8,
      padding: '7px 16px', opacity: Math.min(1, (3.4 - (t - chapter.start)) * 2),
    }}>CHAPTER {String(chapter.number).padStart(2, '0')} / 11 · {chapter.title.toUpperCase()}</div>
  );
};

const TitleCard: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const p = clamp(frame / (fps * 0.6));
  const out = clamp((frame - fps * 4.2) / (fps * 0.6));
  return (
    <AbsoluteFill style={{ background: P.paper, alignItems: 'center', justifyContent: 'center', opacity: p * (1 - out) }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 74, fontWeight: 800, color: P.ink, textAlign: 'center', maxWidth: 1500, lineHeight: 1.06 }}>
        The ENTIRE Zoroastrian Creation Story
      </div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 34, color: P.coral, marginTop: 22 }}>A walkthrough in twelve minutes</div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 24, color: P.ink, opacity: 0.7, marginTop: 16 }}>Later Pahlavi tradition · Bundahišn</div>
    </AbsoluteFill>
  );
};

export const ZoroastrianStage: React.FC<{
  beats: StoryBeat[]; lines: StoryLine[]; chapters: StoryChapter[];
  audioFile?: string; showTitle?: boolean;
}> = ({ beats, lines, chapters, audioFile, showTitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const beat = [...beats].reverse().find((b) => t >= b.start) ?? beats[0];
  const blockMap = ED.blocks;
  const block: Block = blockMap[beat.id] ?? 'lower-left';
  const idx = beats.indexOf(beat);
  let fromBlock: Exclude<Block, 'hidden'> = 'lower-left';
  for (let i = idx - 1; i >= 0; i--) {
    const b = blockMap[beats[i].id];
    if (b && b !== 'hidden') { fromBlock = b as Exclude<Block, 'hidden'>; break; }
  }
  const localFrame = frame - Math.round(beat.start * fps);
  const moveK = clamp(localFrame / (block === 'walking' ? 24 : 12));
  const toPos = BLOCKS[block === 'hidden' ? 'lower-left' : block as Exclude<Block, 'hidden'>] ?? BLOCKS['lower-left'];
  const fromPos = BLOCKS[fromBlock];
  const narratorBox = {
    left: mix(block === 'walking' ? -340 : fromPos.l, toPos.l, moveK),
    top: mix(fromPos.t, toPos.t, moveK),
    width: mix(fromPos.w, toPos.w, moveK),
    height: mix(fromPos.h, toPos.h, moveK),
  };
  const line = lines.find((l) => t >= l.start - 0.04 && t < l.end + 0.16);
  const progress = clamp((t - beat.start) / Math.max(0.2, beat.end - beat.start));
  const talking = !!line;
  const words = line?.words ?? [];
  const wordIndex = words.findIndex((w) => t >= w.start && t <= w.end);

  let pose = poseFrom(expressionPose(beat.expression));
  pose = withPatch(pose, breathing(frame));
  pose = withPatch(pose, idleSway(frame));
  const gd = block === 'walking' ? GESTURES.walk : (GESTURES[beat.gesture] ?? GESTURES.none);
  pose = withPatch(pose, gd.sample(clamp((frame % (gd.duration * 2)) / gd.duration)));
  const hd = HEAD_MOTIONS[beat.head] ?? HEAD_MOTIONS.none;
  pose = withPatch(pose, hd.sample(clamp((frame % (hd.duration * 2)) / hd.duration)));
  if (talking && words.length) pose = { ...pose, mouth: talkingMouth(frame) };
  else if (words.length) pose = { ...pose, mouth: wordIndex >= 0 ? 'talkE' : 'rest' };
  pose = applyBlink(pose, frame, true);

  return (
    <AbsoluteFill style={{ background: P.paper }}>
      <div style={{ position: 'absolute', left: STAGE.contentLeft, top: STAGE.contentTop, width: STAGE.contentWidth, height: STAGE.contentHeight }}>
        <VisualStage beat={beat} progress={progress} frame={frame} />
      </div>
      {!beat.hideNarrator && block !== 'hidden' ? (
        <div style={{ position: 'absolute', ...narratorBox }}>
          <HumanRig pose={pose} frame={frame} effect={beat.effect} />
        </div>
      ) : null}
      {showTitle && t < 4.9 ? <TitleCard frame={frame} fps={fps} /> : null}
      <ChapterMark t={t} chapters={chapters} />
      <Captions t={t} lines={lines} keywords={beat.keywords ?? []} />
      {audioFile ? <Audio src={staticFile(audioFile)} name="english-narration" /> : null}
    </AbsoluteFill>
  );
};
