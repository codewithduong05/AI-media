import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const studioDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const node = process.execPath;

async function freePort() {
  const probe = net.createServer();
  await new Promise((resolve, reject) => probe.once("error", reject).listen(0, "127.0.0.1", resolve));
  const address = probe.address();
  if (!address || typeof address === "string") throw new Error("Unable to reserve a local port.");
  const port = address.port;
  await new Promise((resolve, reject) => probe.close((error) => error ? reject(error) : resolve()));
  return port;
}

const apiPort = await freePort();
let vitePort = await freePort();
while (vitePort === apiPort) vitePort = await freePort();
const env = { ...process.env, STUDIO_PORT: String(apiPort), STUDIO_VITE_PORT: String(vitePort) };
const processes = [
  spawn(node, [path.join(studioDir, "node_modules/tsx/dist/cli.mjs"), "watch", "server/index.ts"], { cwd: studioDir, env, stdio: ["inherit", "pipe", "pipe"] }),
  spawn(node, [path.join(studioDir, "node_modules/vite/bin/vite.js")], { cwd: studioDir, env, stdio: ["inherit", "pipe", "pipe"] }),
];

for (const [index, child] of processes.entries()) {
  const label = index === 0 ? "api" : "web";
  child.stdout?.on("data", (chunk) => process.stdout.write(`[${label}] ${chunk}`));
  child.stderr?.on("data", (chunk) => process.stderr.write(`[${label}] ${chunk}`));
  child.on("exit", (code) => {
    if (code !== null && code !== 0) shutdown(code);
  });
}
console.log(`ĐỦ THỨ HAY Studio dev: http://127.0.0.1:${vitePort} (API ${apiPort})`);

let closing = false;
function shutdown(code = 0) {
  if (closing) return;
  closing = true;
  for (const child of processes) if (child.exitCode === null) child.kill("SIGTERM");
  setTimeout(() => process.exit(code), 300).unref();
}
process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
