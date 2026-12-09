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
  const p=clamp(progress);
  const boat=kind==='boat', ferry=kind==='ferry', nets=kind==='nets', dawn=kind==='dawn';
  const drift=Math.sin(frame/100)*6;
  return (
    <div style={{position:'absolute',inset:0,overflow:'hidden',background:dawn?'#3B4250':'#101820',borderRadius:18}}>
      <svg viewBox="0 0 1410 790" style={{position:'absolute',inset:0,width:'100%',height:'100%'}}>
        <defs><linearGradient id="fjord" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={dawn?'#C8D7DA':'#1B2A35'} />
          <stop offset="100%" stopColor={dawn?'#6C7C82':'#050B10'} />
        </linearGradient></defs>
        <rect width="1410" height="790" fill="url(#fjord)" />
        {Array.from({length:12}).map((_,i)=><path key={i} d={`M -30 ${360+i*36} Q ${330+i*70} ${350+drift*(i%2?1:-1)} ${720+i*30} ${360+i*36} T 1460 ${360+i*36}`} fill="none" stroke={dawn?'#A8B6B8':'#4C6674'} strokeWidth={i%3+1} opacity={0.18+p*0.34} />)}
        {!dawn && <g opacity={ramp(p,0.15,0.7)}><ellipse cx="705" cy="520" rx={200+p*80} ry={42} fill="#03070B" stroke="#6D8794" strokeWidth={4} /></g>}
        {boat && <g opacity={ramp(p,0.25,0.8)}>
          <path d="M 560 500 Q 705 570 850 500 Z" fill="#2B1B12" stroke="#D6C6A6" strokeWidth={6} />
          <circle cx="705" cy="455" r="26" fill="#D6C6A6" /><path d="M 705 480 L 705 505" stroke="#D6C6A6" strokeWidth={7} />
        </g>}
        {ferry && <g opacity={ramp(p,0.2,0.75)}>
          <circle cx="420" cy="430" r="42" fill="none" stroke="#D6C6A6" strokeWidth={7} />
          <circle cx="985" cy="430" r="52" fill="#03070B" stroke="#6D8794" strokeWidth={7} />
          <path d="M 470 430 L 925 430" stroke="#D6C6A6" strokeWidth={6} strokeDasharray="14 10" opacity={ramp(p,0.4,0.9)} />
        </g>}
        {nets && <g opacity={ramp(p,0.2,0.8)} stroke="#B8C6C2" strokeWidth={3}>
          {Array.from({length:9}).map((_,i)=><path key={'a'+i} d={`M ${420+i*70} 300 L ${980-i*70} 620`} />)}
          {Array.from({length:7}).map((_,i)=><path key={'b'+i} d={`M ${420} ${320+i*45} L ${980} ${320+i*45}`} opacity={0.6} />)}
        </g>}
        {dawn && <g opacity={ramp(p,0.25,0.9)}>
          <circle cx="705" cy="250" r="86" fill="#E8EECF" /><path d="M 240 790 Q 705 520 1170 790 Z" fill="#35434B" />
        </g>}
      </svg>
      <div style={{position:'absolute',left:28,top:22,fontFamily:FONT_BODY,fontSize:21,color:'#E7EEE9',background:'rgba(12,20,25,0.78)',border:'2px solid #B9C9C2',borderRadius:8,padding:'5px 14px'}}>mythological reconstruction · artistic interpretation</div>
      <div style={{position:'absolute',left:34,bottom:28,fontFamily:FONT_DISPLAY,fontSize:50,fontWeight:800,color:'#FFF6E4',textShadow:'0 3px 0 #10161B',maxWidth:'80%'}}>{heading}</div>
      <div style={{position:'absolute',right:26,bottom:24,fontFamily:FONT_BODY,fontSize:23,color:'#24232B',background:'#F6E9CF',borderRadius:8,padding:'6px 14px'}}>{label}</div>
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

export const GenericStage: React.FC<{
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
      <div style={{fontFamily:FONT_DISPLAY,fontSize:72,fontWeight:800,color:P.ink,textAlign:'center',maxWidth:1500,lineHeight:1.06}}>Hittite Underworld</div>
      <div style={{fontFamily:FONT_BODY,fontSize:32,color:P.coral,marginTop:20}}>The Forgotten Gods Beneath the Earth</div>
      <div style={{fontFamily:FONT_BODY,fontSize:23,color:P.ink,opacity:0.7,marginTop:14}}>Archaeology · texts · scholarship</div>
    </AbsoluteFill> : null}
    <ChapterMark t={t} chapters={chapters} />
    <Captions t={t} lines={lines} keywords={beat.keywords ?? []} />
    {audioFile ? <Audio src={staticFile(audioFile)} name="english-narration" /> : null}
  </AbsoluteFill>;
};
