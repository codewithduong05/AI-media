import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(currentDir, "../..");
const port = Number(process.env.STUDIO_PORT ?? 3100);
const app = createApp({ repoRoot });

app.listen(port, "127.0.0.1", () => {
  console.log(`ĐỦ THỨ HAY Studio: http://127.0.0.1:${port}`);
});
