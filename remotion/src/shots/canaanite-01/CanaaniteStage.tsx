import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { P, STAGE } from '../../lib/hybrid/palette';
import { FONT_DISPLAY, FONT_BODY } from '../../fonts';
import { HeroImage, FourImageGrid, WhiteboardCanvas } from '../../lib/hybrid/VisualModes';
import { HumanRig } from '../../../../animated-test-human/src/character/HumanRig';
import { poseFrom, withPatch, breathing, idleSway, applyBlink, talkingMouth } from '../../../../animated-test-human/src/animation/pose';
import { expressionPose } from '../../../../animated-test-human/src/character/expressions';
import { GESTURES } from '../../../../animated-test-human/src/character/gestures';
import { HEAD_MOTIONS } from '../../../../animated-test-human/src/character/headMotion';
import decisions from './edit-decisions.json';
import type { StoryBeat, StoryChapter, StoryLine, Word } from './types';

type Block = 'hidden' | 'lower-left' | 'upper-left' | 'right' | 'close' | 'pip';
const BLOCKS: Record<Exclude<Block,'hidden'>, {l:number;t:number;w:number;h:number}> = {
  'lower-left': { l: 46, t: 556, w: 290, h: 386 },
  'upper-left': { l: 56, t: 108, w: 250, h: 333 },
  right: { l: 1590, t: 412, w: 270, h: 360 },
  close: { l: 96, t: 448, w: 370, h: 493 },
  pip: { l: 1660, t: 592, w: 180, h: 240 },
};
const ED = decisions as { blocks: Record<string, Block> };
const clamp = (v:number) => Math.max(0, Math.min(1, v));
const mix = (a:number,b:number,t:number) => a + (b-a)*clamp(t);
const ramp = (p:number,a:number,b:number) => clamp((p-a)/Math.max(0.001,b-a));

/* Original symbolic mythological reconstructions — never presented as historical photographs. */
const Reconstruction: React.FC<{ kind?: string; heading: string; label: string; progress: number; frame: number }> = ({ kind, heading, label, progress, frame }) => {
  const f = clamp(progress);
  const descend = kind === 'descent';
  const fight = kind === 'anat';
  const ret = kind === 'return';
  const drift = Math.sin(frame / 90) * 7;
  return (
    <div style={{ position:'absolute', inset:0, overflow:'hidden', background: ret ? '#4A4133' : '#1B1A1C', borderRadius:18 }}>
      <svg viewBox="0 0 1410 790" style={{ position:'absolute', inset:0, width:'100%', height:'100%' }}>
        <defs>
          <radialGradient id="void" cx="50%" cy="62%" r="58%">
            <stop offset="0%" stopColor="#000" />
            <stop offset="60%" stopColor="#151316" />
            <stop offset="100%" stopColor="#3A3129" />
          </radialGradient>
          <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E9C98E" />
            <stop offset="100%" stopColor="#6B5B45" />
          </linearGradient>
        </defs>
        <rect width="1410" height="790" fill={ret ? 'url(#dawn)' : 'url(#void)'} />
        {!ret && Array.from({length:9}).map((_,i) => (
          <path key={i} d={`M ${-40+i*180} 790 Q ${260+i*150} ${600+drift*(i%2?1:-1)} ${480+i*140} 790`} fill="none" stroke="#6A5B4C" strokeWidth={2+i%3} opacity={0.25+f*0.4} />
        ))}
        {descend && <path d="M 705 60 L 705 650" stroke="#D8C9A8" strokeWidth={5} strokeDasharray="16 12" opacity={ramp(f,0.1,0.8)} />}
        {!descend && !fight && !ret && (
          <g opacity={ramp(f,0.15,0.75)}>
            <ellipse cx="705" cy="470" rx={250+f*70} ry={120+f*30} fill="#050505" stroke="#8A7460" strokeWidth={4} />
            {Array.from({length:11}).map((_,i) => <path key={i} d={`M ${490+i*44} 350 l 18 52 l -22 40 l 26 54`} fill="none" stroke="#B9A485" strokeWidth={5} opacity={0.6} />)}
          </g>
        )}
        {fight && <g opacity={ramp(f,0.1,0.7)}>
          <circle cx="480" cy="420" r="60" fill="none" stroke="#D8C9A8" strokeWidth={7} />
          <circle cx="930" cy="420" r="74" fill="#050505" stroke="#8A7460" strokeWidth={7} />
          <path d="M 540 420 L 850 420" stroke="#D8C9A8" strokeWidth={9} opacity={ramp(f,0.4,0.85)} />
          <path d="M 845 405 l 25 15 l -25 15" fill="none" stroke="#D8C9A8" strokeWidth={7} />
        </g>}
        {ret && <g opacity={ramp(f,0.2,0.9)}>
          <circle cx="705" cy="250" r="92" fill="#F6E9CF" />
          <path d="M 300 790 Q 705 520 1110 790 Z" fill="#4A4133" />
        </g>}
      </svg>
      <div style={{ position:'absolute', left:28, top:22, fontFamily:FONT_BODY, fontSize:21, color:'#F6E9CF', background:'rgba(20,19,21,0.78)', border:'2px solid #C9B79A', borderRadius:8, padding:'5px 14px' }}>
        mythological reconstruction · artistic interpretation
      </div>
      <div style={{ position:'absolute', left:34, bottom:28, fontFamily:FONT_DISPLAY, fontSize:50, fontWeight:800, color:'#FFF6E4', textShadow:'0 3px 0 #17161A', maxWidth:'80%' }}>{heading}</div>
      <div style={{ position:'absolute', right:26, bottom:24, fontFamily:FONT_BODY, fontSize:23, color:'#24232B', background:'#F6E9CF', borderRadius:8, padding:'6px 14px' }}>{label}</div>
    </div>
  );
};

const splitCaption = (words: Word[]) => {
  if (words.length <= 8) return [words];
  const total = words.reduce((n,w)=>n+w.w.length+1,0);
  let acc=0, best=Math.floor(words.length/2), diff=Infinity;
  for (let i=1;i<words.length;i++) { acc += words[i-1].w.length+1; const d=Math.abs(acc-total/2); if (d<diff){diff=d;best=i;} }
  return [words.slice(0,best), words.slice(best)];
};
const Captions: React.FC<{t:number;lines:StoryLine[];keywords:string[]}> = ({t,lines,keywords}) => {
  const active = [...lines].reverse().find(l => t>=l.start-0.04 && t<l.end+0.16);
  if (!active) return null;
  const idx = active.words.findIndex(w => t>=w.start && t<=w.end);
  const keys = new Set(keywords.map(k=>k.toLowerCase()));
  const rows = splitCaption(active.words);
  return <div style={{position:'absolute',left:340,right:70,bottom:26,background:'rgba(246,233,207,0.96)',border:`3px solid ${P.ink}`,borderRadius:10,padding:'9px 20px',fontFamily:FONT_BODY,fontSize:29,fontWeight:600,color:P.ink,textAlign:'center',lineHeight:1.32}}>
    {rows.map((row,r)=><div key={r}>{row.map((w,i)=>{
      const g = r===0?i:rows[0].length+i;
      const key = keys.has(w.w.replace(/[^a-zA-Z]/g,'').toLowerCase());
      return <span key={`${w.w}-${g}`} style={{marginRight:7,color:key?P.coral:P.ink,fontWeight:key?800:600,borderBottom:g===idx?`3px solid ${P.teal}`:key?`3px solid ${P.coral}`:'3px solid transparent'}}>{w.w}</span>;
    })}</div>)}
  </div>;
};
const ChapterMark: React.FC<{t:number;chapters:StoryChapter[]}> = ({t,chapters}) => {
  const c = [...chapters].reverse().find(x => t>=x.start);
  if (!c || t-c.start>3.4) return null;
  return <div style={{position:'absolute',top:28,left:470,fontFamily:FONT_DISPLAY,fontSize:24,fontWeight:700,color:P.ink,background:P.cream,border:`3px solid ${P.ink}`,borderRadius:8,padding:'7px 16px',opacity:Math.min(1,(3.4-(t-c.start))*2)}}>
    CHAPTER {String(c.number).padStart(2,'0')} / 11 · {c.title.toUpperCase()}
  </div>;
};

const VisualStage: React.FC<{beat:StoryBeat;progress:number;frame:number}> = ({beat,progress,frame}) => {
  if (beat.mode === 'D') return <Reconstruction kind={beat.recon} heading={beat.heading} label={beat.label} progress={progress} frame={frame} />;
  if (beat.mode === 'C' && beat.diagram) return <WhiteboardCanvas diagram={beat.diagram} progress={progress} />;
  if (beat.mode === 'B') return <FourImageGrid assets={beat.assetPaths ?? (beat.assetPath?[beat.assetPath]:[])} heading={beat.heading} progress={progress} activeIndex={Math.floor(progress*4)} />;
  if (beat.assetPath) return <HeroImage src={beat.assetPath} heading={beat.heading} label={beat.label} action={beat.action} progress={progress} />;
  return <div style={{position:'absolute',inset:0,background:P.cream,borderRadius:18}} />;
};

export const CanaaniteStage: React.FC<{
  beats: StoryBeat[]; lines: StoryLine[]; chapters: StoryChapter[];
  audioFile?: string; showTitle?: boolean;
}> = ({beats, lines, chapters, audioFile, showTitle}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame/fps;
  const beat = [...beats].reverse().find(b => t>=b.start) ?? beats[0];
  const block: Block = ED.blocks[beat.id] ?? 'lower-left';
  const idx = beats.indexOf(beat);
  let fromBlock: Exclude<Block,'hidden'> = 'lower-left';
  for (let i=idx-1;i>=0;i--) { const b=ED.blocks[beats[i].id]; if (b && b!=='hidden'){fromBlock=b as Exclude<Block,'hidden'>;break;} }
  const local = frame - Math.round(beat.start*fps);
  const moveK = clamp(local/12);
  const to = BLOCKS[block==='hidden'?'lower-left':block] ?? BLOCKS['lower-left'];
  const from = BLOCKS[fromBlock];
  const box = {left:mix(from.l,to.l,moveK),top:mix(from.t,to.t,moveK),width:mix(from.w,to.w,moveK),height:mix(from.h,to.h,moveK)};
  const line = [...lines].reverse().find(l => t>=l.start-0.04 && t<l.end+0.16);
  const progress = clamp((t-beat.start)/Math.max(0.2,beat.end-beat.start));
  let pose = poseFrom(expressionPose(beat.expression));
  pose = withPatch(pose, breathing(frame));
  pose = withPatch(pose, idleSway(frame));
  const gd = GESTURES[beat.gesture] ?? GESTURES.none;
  pose = withPatch(pose, gd.sample(clamp((frame%(gd.duration*2))/gd.duration)));
  const hd = HEAD_MOTIONS[beat.head] ?? HEAD_MOTIONS.none;
  pose = withPatch(pose, hd.sample(clamp((frame%(hd.duration*2))/hd.duration)));
  if (line) pose = {...pose, mouth: talkingMouth(frame)};
  pose = applyBlink(pose, frame, true);
  return <AbsoluteFill style={{background:P.paper}}>
    <div style={{position:'absolute',left:STAGE.contentLeft,top:STAGE.contentTop,width:STAGE.contentWidth,height:STAGE.contentHeight}}>
      <VisualStage beat={beat} progress={progress} frame={frame} />
    </div>
    {!beat.hideNarrator && block!=='hidden' ? <div style={{position:'absolute',...box}}><HumanRig pose={pose} frame={frame} effect={beat.effect} /></div> : null}
    {showTitle && t<4.6 ? <AbsoluteFill style={{background:P.paper,alignItems:'center',justifyContent:'center',opacity:ramp(t,0,0.5)*(1-ramp(t,4.0,4.6))}}>
      <div style={{fontFamily:FONT_DISPLAY,fontSize:72,fontWeight:800,color:P.ink,textAlign:'center',maxWidth:1500,lineHeight:1.06}}>Canaanite Underworld</div>
      <div style={{fontFamily:FONT_BODY,fontSize:32,color:P.coral,marginTop:20}}>The Kingdom of the Death God</div>
      <div style={{fontFamily:FONT_BODY,fontSize:23,color:P.ink,opacity:0.7,marginTop:14}}>Ugarit · Ras Shamra · Late Bronze Age</div>
    </AbsoluteFill> : null}
    <ChapterMark t={t} chapters={chapters} />
    <Captions t={t} lines={lines} keywords={beat.keywords ?? []} />
    {audioFile ? <Audio src={staticFile(audioFile)} name="english-narration" /> : null}
  </AbsoluteFill>;
};
