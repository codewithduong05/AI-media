/**
 * B-19 regression check for subtitle fade timing (no browser/Remotion render needed).
 * Run: npm run check:subtitle
 */
import assert from 'node:assert/strict';
import { subtitleFadeLength, subtitleFadeOpacity } from '../src/subtitleTiming.ts';

// 1. For every cue length, the fade must keep Remotion's inputRange strictly increasing.
for (let span = 0; span <= 60; span += 1) {
  const from = 10;
  const to = from + span;
  const len = subtitleFadeLength(from, to);
  if (len > 0) {
    assert.ok(
      from < from + len && from + len < to - len && to - len < to,
      `non-increasing inputRange for span=${span} len=${len}`,
    );
  }
}

// 2. Every frame of every cue length resolves without throwing, opacity stays in [0,1].
for (let span = 0; span <= 60; span += 1) {
  for (let frame = -2; frame <= span + 2; frame += 1) {
    const opacity = subtitleFadeOpacity(frame, 0, span);
    assert.ok(
      Number.isFinite(opacity) && opacity >= 0 && opacity <= 1,
      `bad opacity for span=${span} frame=${frame}: ${opacity}`,
    );
  }
}

// 3. A 0.1s cue at 30fps (3 frames) no longer throws and stays fully visible.
assert.equal(subtitleFadeOpacity(1, 0, 3), 1);

// 4. Long cues keep the original 6-frame fade.
assert.equal(subtitleFadeLength(0, 30), 6);
assert.equal(subtitleFadeOpacity(0, 0, 30), 0);
assert.equal(subtitleFadeOpacity(6, 0, 30), 1);
assert.equal(subtitleFadeOpacity(24, 0, 30), 1);
assert.equal(subtitleFadeOpacity(30, 0, 30), 0);

console.log('subtitle timing ok');
