import { bundle } from '@remotion/bundler';
import { selectComposition, renderStill } from '@remotion/renderer';
import path from 'path';
import { mkdirSync } from 'fs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const outDir = path.resolve(root, '../animated-studio/episodes/longform-sumerian-underworld-v3-hybrid/qa');
mkdirSync(outDir, { recursive: true });
const frames = process.argv.slice(2).map(Number);
const list = frames.length ? frames : [45, 900, 2100, 4300, 6800, 9500, 11800, 14500, 17200, 20000, 21400];
console.log('bundling…');
const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, '..', 'media') });
const composition = await selectComposition({ serveUrl, id: 'SumerianHybrid' });
for (const frame of list) {
  const out = path.join(outDir, `hybrid-f${String(frame).padStart(5, '0')}.png`);
  await renderStill({ serveUrl, composition, output: out, frame, scale: 0.5, overwrite: true, imageFormat: 'png' });
  console.log('still', frame, path.relative(root, out));
}
