import os from "node:os";

const CONTROL_PLANE_URL = (process.env.CONTROL_PLANE_URL ?? `http://127.0.0.1:${process.env.STUDIO_PORT ?? 4173}`).replace(/\/+$/, "");
const AGENT_TOKEN = process.env.AGENT_TOKEN?.trim() ?? "";
const DEVICE_ID = process.env.AGENT_DEVICE_ID?.trim() || `${os.hostname()}-${process.pid}`;
const HEARTBEAT_INTERVAL_MS = 10_000;

function headers(): Record<string, string> {
  const base: Record<string, string> = { "content-type": "application/json" };
  if (AGENT_TOKEN) base.authorization = `Bearer ${AGENT_TOKEN}`;
  return base;
}

async function register(): Promise<void> {
  const response = await fetch(`${CONTROL_PLANE_URL}/api/agent/register`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      deviceId: DEVICE_ID,
      hostname: os.hostname(),
      platform: `${os.platform()}-${os.arch()}`,
      capabilities: ["tts", "remotion-render", "wikimedia-fetch", "qa"],
    }),
  });
  if (!response.ok) {
    throw new Error(`Agent registration failed (${response.status})`);
  }
}

async function heartbeat(activeJobId: string | null = null): Promise<void> {
  const response = await fetch(`${CONTROL_PLANE_URL}/api/agent/heartbeat`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ deviceId: DEVICE_ID, activeJobId }),
  });
  if (response.status === 404) {
    await register();
  }
}

async function start(): Promise<void> {
  console.log(`[mac-agent] Connecting to ${CONTROL_PLANE_URL} as ${DEVICE_ID}`);
  await register();
  console.log("[mac-agent] Registered with Control Plane.");
  setInterval(() => {
    void heartbeat().catch((error) => {
      console.error(`[mac-agent] Heartbeat error: ${(error as Error).message}`);
    });
  }, HEARTBEAT_INTERVAL_MS);
}

void start().catch((error) => {
  console.error(`[mac-agent] Fatal: ${(error as Error).message}`);
  process.exit(1);
});
