import { Config } from '@remotion/cli/config';

// Dùng headless shell đã có sẵn (tránh tải lại + giảm rủi ro OOM).
Config.setBrowserExecutable(
  '/Users/duongdev/.cache/puppeteer/chrome-headless-shell/mac_arm-157.0.8103.78/chrome-headless-shell-mac-arm64/chrome-headless-shell'
);

// RAM 8GB: giảm heap cho browser để không OOM khi render.
// (Chờ `sudo purge` trước render để thải memory compressor ~22GB.)
