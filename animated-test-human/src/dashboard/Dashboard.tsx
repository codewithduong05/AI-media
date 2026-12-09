import React, { useMemo, useRef, useState } from 'react';
import { useAnimationController } from '../animation/controller';
import { easeInOut } from '../animation/easing';
import { blendPose, applyBlink, breathing, idleSway, poseFrom, talkingMouth, withPatch } from '../animation/pose';
import { sequenceAt, sequenceById, SEQUENCES } from '../animation/sequences';
import { HumanRig } from '../character/HumanRig';
import { EXPRESSIONS, EXPRESSION_NAMES, expressionPose, labelFor } from '../character/expressions';
import { effectLabel, EFFECT_NAMES } from '../character/effects';
import { GESTURES, GESTURE_NAMES, gestureLabel } from '../character/gestures';
import { HEAD_MOTIONS, HEAD_NAMES, headLabel } from '../character/headMotion';
import { MOUTH_LABELS, MOUTH_STATES } from '../character/mouths';
import type { EffectSelection, ExpressionName, GestureName, HeadMotionName, MouthState } from '../character/types';
import { OptionGrid, Panel } from './Controls';
import { s } from './styles';

type MouthSelection = 'auto' | 'talking' | MouthState;
type Background = 'white' | 'warm' | 'grey' | 'checker';

const backgrounds: Record<Background, React.CSSProperties> = {
  white: { background: '#FFFFFF' },
  warm: { background: '#FFF8EC' },
  grey: { background: '#EDEDEA' },
  checker: { backgroundImage: 'repeating-conic-gradient(#E2E2DC 0% 25%, #FFFFFF 0% 50%)', backgroundSize: '26px 26px' },
};

export const Dashboard: React.FC = () => {
  const ctrl = useAnimationController();
  const [expression, setExpression] = useState<ExpressionName>('neutral');
  const [gesture, setGesture] = useState<GestureName>('none');
  const [headMotion, setHeadMotion] = useState<HeadMotionName>('none');
  const [mouth, setMouth] = useState<MouthSelection>('auto');
  const [effect, setEffect] = useState<EffectSelection>('auto');
  const [background, setBackground] = useState<Background>('warm');
  const [sequenceId, setSequenceId] = useState<string | null>(null);
  const exprTransition = useRef<{ from: ExpressionName; to: ExpressionName; at: number } | null>(null);

  const selectExpression = (id: string) => {
    exprTransition.current = ctrl.playing ? { from: expression, to: id as ExpressionName, at: ctrl.frame } : null;
    setExpression(id as ExpressionName);
  };
  const selectGesture = (id: string) => { setGesture(id as GestureName); setSequenceId(null); ctrl.restart(); };
  const selectHead = (id: string) => { setHeadMotion(id as HeadMotionName); setSequenceId(null); ctrl.restart(); };
  const selectMouth = (id: string) => { setMouth(id as MouthSelection); setSequenceId(null); };
  const selectEffect = (id: string) => { setEffect(id as EffectSelection); };
  const selectSequence = (id: string) => { setSequenceId(id); setGesture('none'); setHeadMotion('none'); ctrl.restart(); };

  const localTime = (duration: number) => ctrl.loop ? (ctrl.frame % duration) / duration : Math.min(1, ctrl.frame / duration);

  const pose = useMemo(() => {
    let result = poseFrom(expressionPose(expression));
    let activeEffect: EffectSelection = effect;
    let currentMouth: MouthState = result.mouth;

    const seq = sequenceId ? sequenceById(sequenceId) : undefined;
    if (seq) {
      const { step, local, index } = sequenceAt(seq, ctrl.frame);
      result = poseFrom(expressionPose(step.expression));
      if (index > 0 && local < 0.22) {
        const prev = poseFrom(expressionPose(seq.steps[index - 1].expression));
        result = blendPose(prev, result, easeInOut(local / 0.22));
      }
      if (step.gesture && step.gesture !== 'none') result = withPatch(result, GESTURES[step.gesture].sample(local));
      if (step.head && step.head !== 'none') result = withPatch(result, HEAD_MOTIONS[step.head].sample(local));
      const m = step.mouth ?? 'auto';
      currentMouth = m === 'talking' ? talkingMouth(ctrl.frame) : m === 'auto' ? result.mouth : m;
      activeEffect = step.effect ?? 'auto';
    } else {
      const tr = exprTransition.current;
      if (ctrl.playing && tr && tr.to === expression && ctrl.frame - tr.at < 9) {
        const from = poseFrom(expressionPose(tr.from));
        result = blendPose(from, result, easeInOut((ctrl.frame - tr.at) / 9));
      }
      if (gesture !== 'none') {
        result = withPatch(result, GESTURES[gesture].sample(localTime(GESTURES[gesture].duration)));
      } else {
        result = withPatch(result, breathing(ctrl.frame));
        result = withPatch(result, idleSway(ctrl.frame));
      }
      if (headMotion !== 'none') {
        result = withPatch(result, HEAD_MOTIONS[headMotion].sample(localTime(HEAD_MOTIONS[headMotion].duration)));
      }
      if (mouth === 'talking') currentMouth = talkingMouth(ctrl.frame);
      else if (mouth !== 'auto') currentMouth = mouth;
    }
    result.mouth = currentMouth;
    return applyBlink(result, ctrl.frame, true);
  }, [ctrl.frame, expression, gesture, headMotion, mouth, effect, sequenceId, ctrl.loop]);

  const seq = sequenceId ? sequenceById(sequenceId) : undefined;
  const seqStep = seq ? sequenceAt(seq, ctrl.frame).step : undefined;
  const activeExpression = seqStep?.expression ?? expression;
  const activeGesture = seqStep?.gesture ?? gesture;
  const activeHead = seqStep?.head ?? headMotion;
  const activeEffect = seqStep?.effect ?? effect;
  const activeMouth = seqStep?.mouth ?? mouth;

  return (
    <div style={s.app}>
      <header style={s.header}>
        <span style={s.headerTitle}>ANIMATED TEST HUMAN</span>
        <span style={{ fontSize: 13, opacity: 0.8 }}>Interactive character animation showcase — rig test only, no video production</span>
        <span style={s.headerSub}>25 expressions · 13 mouths · 22 gestures · 12 head moves · 11 effects</span>
      </header>

      <div style={s.body}>
        <main style={s.stageWrap}>
          <div style={{ ...s.stageBox, ...backgrounds[background] }} data-testid="preview-background">
            <div style={{ width: '100%', height: '100%', maxWidth: 700 }}>
              <HumanRig pose={pose} frame={ctrl.frame} effect={activeEffect} />
            </div>
          </div>
          <div style={s.status} data-testid="status-bar">
            <span style={s.statusItem}>Expression <b style={s.statusValue}>{labelFor(activeExpression)}</b></span>
            <span style={s.statusItem}>Gesture <b style={s.statusValue}>{gestureLabel(activeGesture)}</b></span>
            <span style={s.statusItem}>Head <b style={s.statusValue}>{headLabel(activeHead)}</b></span>
            <span style={s.statusItem}>Mouth <b style={s.statusValue}>{activeMouth === 'auto' ? 'Auto' : activeMouth === 'talking' ? 'Talking' : MOUTH_LABELS[activeMouth as MouthState]}</b></span>
            <span style={s.statusItem}>Effect <b style={s.statusValue}>{activeEffect === 'auto' ? 'Auto' : activeEffect === 'none' ? 'None' : effectLabel(activeEffect)}</b></span>
            <span style={s.statusItem}>Frame <b style={s.statusValue}>{ctrl.frame}</b></span>
            <span style={s.statusItem}>Loop <b style={s.statusValue}>{ctrl.loop ? 'ON' : 'OFF'}</b></span>
            <span style={s.statusItem}>Speed <b style={s.statusValue}>{ctrl.speed.toFixed(2)}×</b></span>
            <span style={s.statusItem}>State <b style={s.statusValue}>{ctrl.playing ? 'PLAYING' : 'PAUSED'}</b>{seq ? ` · ${seq.title}` : ''}</span>
          </div>
        </main>

        <aside style={s.panelCol} data-testid="control-panel">
          <Panel title="Playback">
            <div style={s.row}>
              <button type="button" data-testid="play" style={s.bigButton} onClick={ctrl.play}>▶ Play</button>
              <button type="button" data-testid="pause" style={s.bigButton} onClick={ctrl.pause}>❚❚ Pause</button>
              <button type="button" data-testid="reset" style={s.bigButton} onClick={() => { ctrl.reset(); exprTransition.current = null; }}>↺ Reset</button>
            </div>
            <div style={{ ...s.row, marginTop: 10 }}>
              <button type="button" data-testid="loop" style={ctrl.loop ? s.buttonActive : s.button} onClick={() => ctrl.setLoop(!ctrl.loop)}>Loop: {ctrl.loop ? 'ON' : 'OFF'}</button>
              <label style={{ flex: 1, fontSize: 12 }}>Speed <b>{ctrl.speed.toFixed(2)}×</b>
                <input data-testid="speed" style={s.slider} type="range" min="0.25" max="2.5" step="0.05" value={ctrl.speed} onChange={(e) => ctrl.setSpeed(Number(e.target.value))} />
              </label>
            </div>
          </Panel>

          <Panel title="Background">
            <div style={s.gridWide}>
              {(['white', 'warm', 'grey', 'checker'] as Background[]).map((b) => (
                <button key={b} type="button" data-testid={`background-${b}`} style={background === b ? s.buttonActive : s.button} onClick={() => setBackground(b)}>{b === 'checker' ? 'Checkerboard' : labelFor(b)}</button>
              ))}
            </div>
          </Panel>

          <Panel title="Test sequences" hint="Each sequence is independently playable. Selecting one restarts the clock.">
            <div style={s.gridWide}>
              {SEQUENCES.map((sq) => (
                <button key={sq.id} type="button" data-testid={`sequence-${sq.id}`} style={s.seqButton} onClick={() => selectSequence(sq.id)}>{sq.title}</button>
              ))}
              <button type="button" data-testid="sequence-stop" style={s.button} onClick={() => setSequenceId(null)}>Stop sequence / manual mode</button>
            </div>
          </Panel>

          <Panel title={`Expressions (${EXPRESSION_NAMES.length})`}>
            <OptionGrid prefix="expression" wide items={EXPRESSION_NAMES.map((n) => ({ id: n, label: EXPRESSIONS[n].label }))} value={expression} onSelect={selectExpression} />
          </Panel>

          <Panel title={`Gestures (${GESTURE_NAMES.length})`}>
            <OptionGrid prefix="gesture" wide items={GESTURE_NAMES.map((n) => ({ id: n, label: gestureLabel(n) }))} value={gesture} onSelect={selectGesture} />
          </Panel>

          <Panel title={`Head movement (${HEAD_NAMES.length})`}>
            <OptionGrid prefix="head" items={HEAD_NAMES.map((n) => ({ id: n, label: headLabel(n) }))} value={headMotion} onSelect={selectHead} />
          </Panel>

          <Panel title={`Mouth animation (${MOUTH_STATES.length + 2})`}>
            <OptionGrid prefix="mouth" wide items={[
              { id: 'auto', label: 'Auto (expression)' },
              { id: 'talking', label: 'Talking demo' },
              ...MOUTH_STATES.map((m) => ({ id: m, label: MOUTH_LABELS[m] })),
            ]} value={mouth} onSelect={selectMouth} />
          </Panel>

          <Panel title={`Visual effects (${EFFECT_NAMES.length + 2})`} hint="Auto shows an effect only when the current expression calls for it.">
            <OptionGrid prefix="effect" wide items={[
              { id: 'auto', label: 'Auto (expression)' },
              { id: 'none', label: 'No effect' },
              ...EFFECT_NAMES.map((e) => ({ id: e, label: effectLabel(e) })),
            ]} value={effect} onSelect={selectEffect} />
          </Panel>
        </aside>
      </div>
    </div>
  );
};
