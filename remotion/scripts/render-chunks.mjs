import { bundle } from '@remotion/bundler';
import { selectComposition, renderMedia } from '@remotion/renderer';
import { mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const chunkArg = args.find((a) => a.startsWith('--chunk='));
const scaleArg = args.find((a) => a.startsWith('--scale='));
const SCALE = scaleArg ? Number(scaleArg.split('=')[1]) : 1;
const CHUNK = chunkArg ? Number(chunkArg.split('=')[1]) : 0;
const CHUNK_FRAMES = 1800;
const TOTAL = 21600;
const outDir = path.join(root, 'out', 'sumerian-chunks');
mkdirSync(outDir, { recursive: true });

const start = CHUNK * CHUNK_FRAMES;
const end = Math.min(TOTAL - 1, start + CHUNK_FRAMES - 1);
if (start >= TOTAL) throw new Error(`chunk ${CHUNK} out of range`);

console.log(`bundling... chunk ${CHUNK} frames ${start}-${end}`);
const serveUrl = await bundle({ entryPoint: path.join(root, 'src', 'index.ts'), publicDir: path.join(root, '..', 'media') });
const composition = await selectComposition({ serveUrl, id: 'SumerianUnderworld' });
const out = path.join(outDir, `ch-${String(CHUNK + 1).padStart(2, '0')}.ts`);
await renderMedia({
  serveUrl, composition, outputLocation: out,
  frameRange: [start, end],
  compositionStart: 0,
  scale: SCALE,
  overwrite: true,
  codec: 'h264-ts',
  audioCodec: 'aac',
  forSeamlessAacConcatenation: true,
  audioBitrate: '192k',
  crf: 19,
  imageFormat: 'jpeg',
  onProgress: ({ progress }) => process.stdout.write(`\r  chunk ${CHUNK}: ${Math.round(progress * 100)}%   `),
});
process.stdout.write('\n');
console.log('->', path.relative(root, out));
