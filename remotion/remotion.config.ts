import { existsSync } from 'node:fs';
import { Config } from '@remotion/cli/config';

/**
 * Dùng headless shell đã có sẵn (tránh tải lại + giảm rủi ro OOM).
 *
 * Remotion chỉ đọc `remotion.config.ts`, không đọc `.mjs`; trước 2026-12-10 file
 * này tên `remotion.config.mjs` nên bị bỏ qua và Remotion tự tải browser riêng
 * (bản cache thiếu icudtl.dat → "Target closed" mọi lần render).
 *
 * Đặt `REMOTION_BROWSER_EXECUTABLE` khi chuyển sang máy khác. Nếu đường dẫn
 * không tồn tại, bỏ trống để Remotion tự chọn browser mặc định.
 */
const browserExecutable =
  process.env.REMOTION_BROWSER_EXECUTABLE ??
  '/Users/duongdev/.cache/puppeteer/chrome-headless-shell/mac_arm-157.0.8103.78/chrome-headless-shell-mac-arm64/chrome-headless-shell';

if (existsSync(browserExecutable)) {
  Config.setBrowserExecutable(browserExecutable);
}

// RAM 8GB: giảm heap cho browser để không OOM khi render.
// (Chờ `sudo purge` trước render để thải memory compressor ~22GB.)
