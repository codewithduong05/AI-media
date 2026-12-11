/**
 * B-20 regression check for ticker snapshot discovery (no browser/render needed).
 * Run: npm run check:ticker
 */
import assert from 'node:assert/strict';
import { indexTickerSnapshotKeys, parseTickerSnapshotKey } from '../src/ticker/tickerSnapshots.ts';

// 1. Date-folder keys are parsed; demo/cache keys and nested junk are ignored.
assert.deepEqual(parseTickerSnapshotKey('./2026-12-11/ban-tin-5-tin.json'), {
  day: '2026-12-11',
  storyId: 'ban-tin-5-tin',
});
assert.equal(parseTickerSnapshotKey('./_demo/demo-props.json'), null);
assert.equal(parseTickerSnapshotKey('./_cache/weather_Ha_Noi.json'), null);
assert.equal(parseTickerSnapshotKey('./2026-12-11/nested/x.json'), null);

// 2. A newly added day becomes the first entry, so new snapshots win over old ones.
const indexed = indexTickerSnapshotKeys([
  './2026-11-30/mua-lu.json',
  './2026-12-03/starlink.json',
  './2026-12-11/ban-tin-5-tin.json',
  './_demo/demo-props.json',
]);
assert.deepEqual(indexed.map((entry) => entry.day), ['2026-12-11', '2026-12-03', '2026-11-30']);
assert.equal(indexed[0].storyId, 'ban-tin-5-tin');

// 3. Same story on several days resolves to the newest snapshot.
const found = indexed.find((entry) => entry.storyId === 'starlink');
assert.equal(found?.day, '2026-12-03');

console.log('ticker discovery ok');
