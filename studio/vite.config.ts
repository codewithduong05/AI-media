import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const apiPort = process.env.STUDIO_PORT ?? "3100";
const vitePort = Number(process.env.STUDIO_VITE_PORT ?? 5173);

export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: vitePort,
    strictPort: true,
    proxy: { "/api": `http://127.0.0.1:${apiPort}` },
  },
});
