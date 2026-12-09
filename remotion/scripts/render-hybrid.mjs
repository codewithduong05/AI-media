import { bundle } from '@remotion/bundler';
import { selectComposition, renderMedia } from '@remotion/renderer';
import path from 'path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const output = path.resolve(root, '../animated-studio/episodes/longform-sumerian-underworld-v3-hybrid/final.mp4');
console.log('bundling…');
const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, '..', 'media') });
const composition = await selectComposition({ serveUrl, id: 'SumerianHybrid' });
console.log('rendering', composition.durationInFrames, 'frames at', composition.width + 'x' + composition.height);
await renderMedia({
  serveUrl, composition, outputLocation: output, scale: 1, overwrite: true,
  codec: 'h264', crf: 18, pixelFormat: 'yuv420p',
  onProgress: ({ progress }) => process.stdout.write(`\r  ${Math.round(progress * 100)}%`),
});
process.stdout.write('\n');
console.log('done:', output);
