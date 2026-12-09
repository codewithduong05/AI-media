// Brand 3-font system, loaded from Google Fonts (bundled by Remotion at render time).
// Vietnamese support: Inter and BeVietnamPro load the `vietnamese` subset so diacritics
// (dấu) render correctly on Vietnamese shorts — the latin-only default leaves them as tofu.
import { loadFont as loadDisplay } from '@remotion/google-fonts/SpaceGrotesk';
import { loadFont as loadBody } from '@remotion/google-fonts/Inter';
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono';
import { loadFont as loadSerif } from '@remotion/google-fonts/Spectral';
import { loadFont as loadEditorial } from '@remotion/google-fonts/SourceSerif4';
import { loadFont as loadBeVietnam } from '@remotion/google-fonts/BeVietnamPro';

export const FONT_DISPLAY = loadDisplay('normal', { weights: ['500', '600', '700'], subsets: ['latin'] }).fontFamily;
export const FONT_BODY = loadBody('normal', { weights: ['400', '500', '600', '700'], subsets: ['latin', 'vietnamese'] }).fontFamily;
export const FONT_MONO = loadMono('normal', { weights: ['400', '500', '700'], subsets: ['latin'] }).fontFamily;
// serif for the Claude Code wordmark clone (close match to the app's serif)
export const FONT_SERIF = loadSerif('normal', { weights: ['500', '600'], subsets: ['latin'] }).fontFamily;
// heavy editorial serif for the vox collage engine's headlines (Publico-ish; Spectral maxes
// at 600 and reads too light/bookish over collage layers)
export const FONT_EDITORIAL = loadEditorial('normal', { weights: ['600', '700', '900'], subsets: ['latin'] }).fontFamily;
// Be Vietnam Pro — the brand font for Vietnamese shorts: a clean grotesk designed with a full
// Vietnamese diacritic set. Used as the display face when a composition is in Vietnamese.
export const FONT_DISPLAY_VI = loadBeVietnam('normal', { weights: ['500', '600', '700'], subsets: ['latin', 'vietnamese'] }).fontFamily;
