// Single-composition renderer for ĐỦ THỨ HAY Studio.
// Usage: node scripts/render-one.mjs --id=<CompositionId> --out=<OutputPath> [--scale=1] [--audio=<AudioPath>]
import { bundle } from '@remotion/bundler';
import { selectComposition, renderMedia } from '@remotion/renderer';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const getArg = (prefix) => {
  const found = args.find((a) => a.startsWith(prefix));
  return found ? found.slice(prefix.length) : undefined;
};

const compId = getArg('--id=');
const outArg = getArg('--out=');
const scale = Number(getArg('--scale=') ?? '1');
const audioPath = getArg('--audio=');

if (!compId || !outArg) {
  console.error('Usage: node scripts/render-one.mjs --id=<CompositionId> --out=<OutputPath> [--scale=1] [--audio=<AudioPath>]');
  process.exit(1);
}

const outPath = path.resolve(outArg);
if (existsSync(outPath)) {
  console.error(`Refusing to overwrite existing output: ${outPath}`);
  process.exit(2);
}

const manifestPath = path.join(root, 'src', 'shots.manifest.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const meta = manifest.find((m) => m.id === compId);
if (!meta) {
  console.error(`Composition "${compId}" not found in src/shots.manifest.json`);
  process.exit(1);
}

mkdirSync(path.dirname(outPath), { recursive: true });
const rawRenderPath = audioPath ? `${outPath}.video-only.mp4` : outPath;

console.log(`[remotion] bundling entry point for ${compId}...`);
const serveUrl = await bundle({
  entryPoint: path.join(root, 'src', 'index.ts'),
  publicDir: path.join(root, '..', 'media'),
});

const composition = await selectComposition({ serveUrl, id: compId });
console.log(`[remotion] rendering ${compId} (${composition.width}x${composition.height}@${composition.fps}fps, ${composition.durationInFrames} frames, scale=${scale})...`);

await renderMedia({
  serveUrl,
  composition,
  outputLocation: rawRenderPath,
  scale: Number.isFinite(scale) && scale > 0 ? scale : 1,
  overwrite: false,
  codec: 'h264',
  pixelFormat: 'yuv420p',
  imageFormat: 'jpeg',
  crf: scale < 1 ? 24 : 18,
  onProgress: ({ progress }) => {
    process.stdout.write(`[remotion] progress: ${Math.round(progress * 100)}%\n`);
  },
});

if (audioPath && existsSync(audioPath)) {
  console.log(`[ffmpeg] muxing narration audio: ${audioPath}`);
  const muxTmp = `${outPath}.mux.mp4`;
  execFileSync('ffmpeg', [
    '-hide_banner', '-y', '-v', 'error',
    '-i', rawRenderPath, '-i', audioPath,
    '-map', '0:v:0', '-map', '1:a:0',
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
    '-shortest', '-movflags', '+faststart',
    muxTmp,
  ], { stdio: 'inherit' });
  rmSync(rawRenderPath, { force: true });
  renameSync(muxTmp, outPath);
}

const probeOut = execFileSync('ffprobe', [
  '-v', 'error', '-show_format', '-show_streams', '-of', 'json', outPath,
], { encoding: 'utf8' });
console.log(`[ffprobe] verified: ${outPath}`);
console.log(probeOut);
