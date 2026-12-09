import React from 'react';
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { P, STAGE } from '../../lib/hybrid/palette';
import { FONT_DISPLAY, FONT_BODY } from '../../fonts';
import { WhiteboardCanvas, type DiagramSpec } from '../../lib/hybrid/VisualModes';
import { HumanRig } from '../../../../animated-test-human/src/character/HumanRig';
import { poseFrom, withPatch, breathing, idleSway, applyBlink, talkingMouth } from '../../../../animated-test-human/src/animation/pose';
import { expressionPose } from '../../../../animated-test-human/src/character/expressions';
import { GESTURES } from '../../../../animated-test-human/src/character/gestures';
import { HEAD_MOTIONS } from '../../../../animated-test-human/src/character/headMotion';
import edits from './edit-decisions.json';

type Word = { w: string; start: number; end: number };
type Expression = Parameters<typeof expressionPose>[0];
type Gesture = keyof typeof GESTURES;
type Head = keyof typeof HEAD_MOTIONS;
export type Beat = {
  id: string; chapter: string; start: number; end: number; narration: string; words: Word[];
  assetPath?: string; assets?: string[]; mode: 'A' | 'B' | 'C' | 'D';
  heading: string; label: string; expression: Expression; gesture: Gesture;
  head: Head; effect: 'none'; hideNarrator: boolean; diagram?: DiagramSpec; variant?: string;
  keywords?: string[]; sourceTitle?: string; sourceCredit?: string; action?: string;
};
type StoryLine = { beatId: string; text: string; start: number; end: number; words: Word[] };
type Chapter = { id: string; number: number; title: string; start: number; end: number };
type Block = 'hidden' | 'lower-left' | 'upper-left' | 'right' | 'close' | 'pip';
const ED = edits as { blocks: Record<string, Block> };

const DIAGRAMS: Record<string, DiagramSpec> = {
  realms: {
    title: 'Ọ̀run and Ayé — one interacting cosmos', kind: 'cosmology',
    nodes: [
      { x: 90, y: 190, w: 380, h: 130, t: 'Ọ̀run\nunseen realm of spirits,\nòrìṣà and ancestors' },
      { x: 640, y: 190, w: 380, h: 130, t: 'Ayé\nvisible world of\nthe living' },
      { x: 380, y: 430, w: 350, h: 100, t: 'àṣẹ — power that connects' },
    ],
    links: [{ 'from': 2, 'to': 0, 'label': '' }, { 'from': 2, 'to': 1, 'label': '' }],
    notes: ['Not Christian heaven and earth', 'A permeable threshold'],
  },
  categories: {
    title: 'Ancestors and òrìṣà are different', kind: 'ethics',
    nodes: [
      { x: 90, y: 180, w: 380, h: 140, t: 'Lineage ancestors\nfamily dead, remembered\nby name' },
      { x: 640, y: 180, w: 380, h: 140, t: 'Òrìṣà\nforces of natural and\ncultural phenomena' },
      { x: 360, y: 430, w: 380, h: 100, t: 'Living community' },
    ],
    links: [{ 'from': 2, 'to': 0, 'label': '' }, { 'from': 2, 'to': 1, 'label': '' }],
    notes: ['Apotheosis is a specific process', 'Egúngún ≠ Gẹ̀lẹ̀dé'],
  },
};

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (p: number, a: number, b: number) => clamp((p - a) / Math.max(0.001, b - a));
const mix = (a: number, b: number, t: number) => a + (b - a) * clamp(t);

export const buildBeats = (
  raw: { id: string; chapter: string; start: number; end: number; narration: string; words: Word[]; assetPath?: string }[],
  chapters: Chapter[],
  plan: Record<string, { mode: 'A' | 'B' | 'C' | 'D'; heading: string; label: string; expression: Expression; gesture: Gesture; head: Head; effect: 'none'; hideNarrator: boolean }>,
  assets: Record<string, { title: string; artist: string }>,
): Beat[] => raw.map((b, i) => {
  const p = plan[b.id] ?? Object.values(plan).find((x) => x && x.mode) ?? ({ mode: 'A', heading: '', label: '', expression: 'neutral', gesture: 'rest', head: 'neutral', effect: 'none', hideNarrator: false } as never);
  const ch = chapters.find((c) => c.id === b.chapter);
  const key = ch?.number === 2 ? 'realms' : 'categories';
  return {
    ...b,
    mode: p.mode, heading: p.heading, label: p.label, expression: p.expression,
    gesture: p.gesture, head: p.head, effect: 'none', hideNarrator: p.hideNarrator,
    assets: [b.assetPath, raw[i + 1]?.assetPath, raw[i + 2]?.assetPath, raw[i + 3]?.assetPath].filter(Boolean) as string[],
    diagram: p.mode === 'C' ? DIAGRAMS[key] : undefined,
    variant: p.mode === 'D' ? (ch?.number === 2 ? 'realms' : 'lineage') : undefined,
    keywords: [p.heading.split(' ')[0]],
    sourceTitle: assets[b.id]?.title, sourceCredit: assets[b.id]?.artist,
  };
});

const SourceChip: React.FC<{ beat: Beat }> = ({ beat }) => (
  <div style={{ position: 'absolute', left: 22, top: 18, background: P.chalk, border: `2px solid ${P.ink}`, borderRadius: 8, padding: '5px 12px', fontFamily: FONT_BODY, fontSize: 18, color: P.ink, maxWidth: 1100 }}>
    {beat.sourceTitle ? `${beat.sourceTitle} · ${beat.sourceCredit || ''}` : beat.heading}
  </div>
);

const PhotoMontage: React.FC<{ beat: Beat; progress: number }> = ({ beat, progress }) => {
  const images = (beat.assets ?? []).slice(0, 4);
  const p = clamp(progress);
  return (
    <div style={{ position: 'absolute', inset: 0, background: P.cream, borderRadius: 18 }}>
      <div style={{ position: 'absolute', inset: 62, display: 'grid', gridTemplateColumns: images.length > 2 ? '1fr 1fr' : '1fr', gap: 14 }}>
        {images.map((src, i) => {
          const appear = ramp(p, 0.05 + i * 0.22, 0.3 + i * 0.22);
          return (
            <div key={src + i} style={{ position: 'relative', overflow: 'hidden', background: P.paper, borderRadius: 10,
              border: `5px solid ${i === Math.min(images.length - 1, Math.floor(p * images.length)) ? P.coral : P.ink}`,
              opacity: appear, transform: `translateY(${(1 - appear) * 20}px)` }}>
              <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.05 - p * 0.05}) translateX(${(i % 2 ? -1 : 1) * (8 - p * 8)}px)` }} />
              <span style={{ position: 'absolute', left: 8, top: 8, width: 34, height: 34, background: P.ink, color: P.chalk, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_DISPLAY, fontSize: 18 }}>{i + 1}</span>
            </div>
          );
        })}
      </div>
      <SourceChip beat={beat} />
    </div>
  );
};

const ConceptScene: React.FC<{ beat: Beat; progress: number }> = ({ beat, progress }) => {
  const p = clamp(progress);
  const lineage = beat.variant === 'lineage';
  return (
    <div style={{ position: 'absolute', inset: 0, background: P.paper, borderRadius: 18 }}>
      <svg viewBox="0 0 1410 790" style={{ width: '100%', height: '100%' }}>
        <circle cx="500" cy="380" r={220 + p * 30} fill={P.mustard} opacity={0.22} />
        <circle cx="910" cy="380" r={220 + p * 30} fill={P.teal} opacity={0.2} />
        <text x="500" y="380" textAnchor="middle" fontFamily={FONT_DISPLAY} fontSize={44} fontWeight={800} fill={P.ink}>Ọ̀run</text>
        <text x="910" y="380" textAnchor="middle" fontFamily={FONT_DISPLAY} fontSize={44} fontWeight={800} fill={P.ink}>Ayé</text>
        <path d="M720 380 L690 380" stroke={P.coral} strokeWidth={8} strokeLinecap="round" opacity={ramp(p, 0.3, 0.7)} />
        {lineage && [0, 1, 2, 3].map((i) => (
          <g key={i} opacity={ramp(p, 0.15 + i * 0.18, 0.4 + i * 0.18)}>
            <circle cx={240 + i * 310} cy={640} r={26} fill={i % 2 ? P.teal : P.coral} stroke={P.ink} strokeWidth={4} />
            {i > 0 && <path d={`M${240 + (i - 1) * 310} 640 L${240 + i * 310} 640`} stroke={P.ink} strokeWidth={5} />}
          </g>
        ))}
        <text x="705" y="730" textAnchor="middle" fontFamily={FONT_BODY} fontSize={28} fill={P.ink} opacity={ramp(p, 0.6, 0.9)}>{lineage ? 'A line of family memory' : 'Two aspects of one cosmos'}</text>
      </svg>
      <SourceChip beat={beat} />
    </div>
  );
};

const PhotoHero: React.FC<{ src: string; progress: number }> = ({ src, progress }) => {
  const p = clamp(progress);
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: P.cream, borderRadius: 18 }}>
      <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 12, transform: `scale(${1.03 - p * 0.03}) translateX(${(1 - p) * 10}px)` }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(36,35,43,0.16) 0%, rgba(36,35,43,0) 32%, rgba(36,35,43,0.22) 100%)', pointerEvents: 'none' }} />
    </div>
  );
};

const VisualStage: React.FC<{ beat: Beat; progress: number }> = ({ beat, progress }) => {
  if (beat.mode === 'B') return <PhotoMontage beat={beat} progress={progress} />;
  if (beat.mode === 'C' && beat.diagram) return <WhiteboardCanvas diagram={beat.diagram} progress={progress} />;
  if (beat.mode === 'D') return <ConceptScene beat={beat} progress={progress} />;
  return beat.assetPath ? <><PhotoHero src={beat.assetPath} progress={progress} /><SourceChip beat={beat} /></> : <div style={{ position: 'absolute', inset: 0, background: P.chalk }} />;
};

const splitCaption = (words: Word[]) => {
  if (words.length <= 8) return [words];
  const total = words.reduce((n, w) => n + w.w.length + 1, 0);
  let best = Math.floor(words.length / 2), diff = Infinity, acc = 0;
  for (let i = 1; i < words.length; i++) { acc += words[i - 1].w.length + 1; const d = Math.abs(acc - total / 2); if (d < diff) { diff = d; best = i; } }
  return [words.slice(0, best), words.slice(best)];
};

const Captions: React.FC<{ t: number; lines: StoryLine[] }> = ({ t, lines }) => {
  const active = lines.find((l) => t >= l.start - 0.04 && t < l.end + 0.16);
  if (!active) return null;
  const idx = active.words.findIndex((w) => t >= w.start && t <= w.end);
  const rows = splitCaption(active.words);
  return (
    <div style={{ position: 'absolute', left: 360, right: 80, bottom: 28, background: 'rgba(246,233,207,0.95)', border: `3px solid ${P.ink}`, borderRadius: 10, padding: '9px 20px', fontFamily: FONT_BODY, fontSize: 29, fontWeight: 600, color: P.ink, textAlign: 'center', lineHeight: 1.32 }}>
      {rows.map((row, r) => <div key={r}>{row.map((w, i) => {
        const g = r === 0 ? i : rows[0].length + i;
        return <span key={g} style={{ marginRight: 7, borderBottom: g === idx ? `3px solid ${P.teal}` : '3px solid transparent' }}>{w.w}</span>;
      })}</div>)}
    </div>
  );
};

const BOX: Record<Block, { l: number; t: number; w: number; h: number }> = {
  hidden: { l: 0, t: 0, w: 0, h: 0 },
  'lower-left': { l: 52, t: 590, w: 280, h: 373 },
  'upper-left': { l: 60, t: 120, w: 250, h: 333 },
  right: { l: 1580, t: 430, w: 270, h: 360 },
  close: { l: 110, t: 470, w: 350, h: 467 },
  pip: { l: 1640, t: 600, w: 180, h: 240 },
};

export const YorubaStage: React.FC<{
  beats: Beat[]; lines: StoryLine[]; chapters: Chapter[]; audioFile?: string;
}> = ({ beats, lines, chapters, audioFile }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const beat = [...beats].reverse().find((b) => t >= b.start) ?? beats[0];
  const block: Block = ED.blocks[beat.id] ?? 'lower-left';
  const idx = beats.indexOf(beat);
  let from: Block = 'lower-left';
  for (let i = idx - 1; i >= 0; i--) { const b = ED.blocks[beats[i].id]; if (b && b !== 'hidden') { from = b; break; } }
  const k = clamp((frame - Math.round(beat.start * fps)) / 12);
  const a = BOX[from], b = BOX[block];
  const box = { left: mix(a.l, b.l, k), top: mix(a.t, b.t, k), width: mix(a.w, b.w, k), height: mix(a.h, b.h, k) };
  const line = lines.find((l) => t >= l.start - 0.04 && t < l.end + 0.16);
  const progress = clamp((t - beat.start) / Math.max(0.2, beat.end - beat.start));
  let pose = poseFrom(expressionPose(beat.expression));
  pose = withPatch(pose, breathing(frame));
  pose = withPatch(pose, idleSway(frame));
  pose = withPatch(pose, (GESTURES[beat.gesture] ?? GESTURES.none).sample(clamp((frame % 900) / 480)));
  pose = withPatch(pose, (HEAD_MOTIONS[beat.head] ?? HEAD_MOTIONS.none).sample(clamp((frame % 600) / 300)));
  if (line?.words.length) pose = { ...pose, mouth: talkingMouth(frame) };
  pose = applyBlink(pose, frame, true);

  return (
    <AbsoluteFill style={{ background: P.paper }}>
      <div style={{ position: 'absolute', left: STAGE.contentLeft, top: STAGE.contentTop, width: STAGE.contentWidth, height: STAGE.contentHeight }}>
        <VisualStage beat={beat} progress={progress} />
      </div>
      {!beat.hideNarrator && block !== 'hidden' ? (
        <div style={{ position: 'absolute', ...box }}><HumanRig pose={pose} frame={frame} effect="none" /></div>
      ) : null}
      <Captions t={t} lines={lines} />
      {audioFile ? <Audio src={staticFile(audioFile)} name="english-narration" /> : null}
    </AbsoluteFill>
  );
};
