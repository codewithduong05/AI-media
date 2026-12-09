import { build } from '../remotion/node_modules/esbuild/lib/main.js';
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const nodeModules = resolve(here, '..', 'remotion', 'node_modules');

await build({
  absWorkingDir: here,
  entryPoints: [resolve(here, 'src/main.tsx')],
  outfile: resolve(here, 'dist/app.js'),
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2022'],
  jsx: 'automatic',
  nodePaths: [nodeModules],
  minify: false,
  sourcemap: true,
  logLevel: 'info',
});

mkdirSync(resolve(here, 'dist'), { recursive: true });
copyFileSync(resolve(here, 'index.html'), resolve(here, 'dist/index.html'));
console.log('built -> dist/');
