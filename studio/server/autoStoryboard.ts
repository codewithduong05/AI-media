import path from "node:path";
import { promises as fs } from "node:fs";

export interface AutoScene {
  id: string;
  title: string;
  startSec: number;
  durationSec: number;
  narration: string;
  onScreen: string;
  objective: string;
  visualDescription: string;
  visualType: "diagram" | "character" | "map" | "chart" | "typography" | "photo" | "generated-still" | "generated-clip";
  motion: string;
  assetPath: string;
  status: "draft" | "needs_review" | "ready" | "approved";
}

/** Tách script dạng beat sheet `[0–5s | HOOK]` hoặc `[00:00-00:05]` thành scenes. */
export function parseBeatsFromScript(script: string, fallbackDurationSec: number): AutoScene[] {
  const lines = script.split(/\r?\n/);
  const beats: Array<{ start: number; end: number; label: string; text: string }> = [];
  let current: { start: number; end: number; label: string; text: string[] } | null = null;

  const rangeRe = /^\s*[\[(]?\s*(\d{1,2})\s*[–\-:]\s*(\d{1,2})\s*s?\s*[|\]]?\s*([^\]\n]*?)\s*[\])]?\s*$/i;
  for (const line of lines) {
    const trimmed = line.trim();
    const match = trimmed.match(rangeRe);
    if (match) {
      if (current) beats.push({ ...current, text: current.text.join(" ").trim() });
      current = { start: Number(match[1]), end: Number(match[2]), label: match[3].trim(), text: [] };
      continue;
    }
    if (current && trimmed && !/^#/.test(trimmed)) current.text.push(trimmed);
  }
  if (current) beats.push({ ...current, text: current.text.join(" ").trim() });

  if (beats.length < 2) {
    // Fallback: script thường là 1 đoạn liền -> tách theo câu, gom thành ~5 cảnh
    // để chia đều 45s thay vì chỉ 1 cảnh dài.
    const clean = script.replace(/^#+\s*/gm, "").replace(/\*\*/g, "").trim();
    const sentences = clean.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length > 12);
    const groupCount = Math.min(6, Math.max(3, Math.ceil(sentences.length / 2)));
    const per = Math.ceil(sentences.length / groupCount);
    const step = fallbackDurationSec / groupCount;
    for (let i = 0; i < groupCount; i++) {
      const text = sentences.slice(i * per, (i + 1) * per).join(" ").trim();
      if (!text) continue;
      beats.push({
        start: Math.round(i * step),
        end: i === groupCount - 1 ? fallbackDurationSec : Math.round((i + 1) * step),
        label: i === 0 ? "HOOK" : i === groupCount - 1 ? "KẾT" : `PHẦN ${i + 1}`,
        text,
      });
    }
  }

  return beats.filter((b) => b.text).map((beat, index) => ({
    id: `scene-${index + 1}`,
    title: beat.label || `Cảnh ${index + 1}`,
    startSec: beat.start,
    durationSec: Math.max(1, beat.end - beat.start),
    narration: beat.text,
    onScreen: beat.text.slice(0, 70),
    objective: index === 0 ? "Hook gây tò mò" : index === beats.length - 1 ? "Kết luận ngắn gọn" : "Giải thích trực quan",
    visualDescription: `Minh họa 2D cho: ${beat.text.slice(0, 90)}`,
    visualType: /sóng|bước sóng|lưới|kim loại|vật lý|liên kết|hạt|từ/i.test(beat.text) ? "diagram" : "typography",
    motion: "fade + slide nhẹ theo nhịp lời dẫn",
    assetPath: "",
    status: "ready" as const,
  }));
}

/** Ghi storyboard.json + beats.json từ script nếu đang rỗng. Trả về số scenes. */
export async function ensureAutoStoryboard(dir: string, targetRuntimeSec: number): Promise<number> {
  const script = await fs.readFile(path.join(dir, "script.md"), "utf8").catch(() => "");
  const storyboardPath = path.join(dir, "storyboard.json");
  const beatsPath = path.join(dir, "beats.json");
  const sb = await fs.readFile(storyboardPath, "utf8").then((t) => JSON.parse(t)).catch(() => ({ schemaVersion: 1, targetRuntimeSec, scenes: [] }));
  if (Array.isArray(sb.scenes) && sb.scenes.length > 0) return sb.scenes.length;
  if (!script.trim()) return 0;

  const scenes = parseBeatsFromScript(script, targetRuntimeSec);
  if (scenes.length === 0) return 0;

  await fs.writeFile(storyboardPath, JSON.stringify({ schemaVersion: 1, targetRuntimeSec, scenes, updatedAt: new Date().toISOString() }, null, 2), "utf8");

  const beatsRaw = await fs.readFile(beatsPath, "utf8").then((t) => JSON.parse(t)).catch(() => ({ schemaVersion: 1 }));
  const vo = scenes.map((scene) => ({
    beat: scene.title,
    sceneId: scene.id,
    // Lời dẫn sạch: TTS sẽ đọc chính text này, không được đọc metadata.
    text: scene.narration.replace(/\[[^\]]*\]/g, "").replace(/minh họa 2d cho:/gi, "").replace(/\s+/g, " ").trim(),
    start: scene.startSec,
    end: scene.startSec + scene.durationSec,
  }));
  await fs.writeFile(beatsPath, JSON.stringify({ ...beatsRaw, format: { ...(beatsRaw.format ?? {}), durationSec: targetRuntimeSec }, vo }, null, 2), "utf8");
  return scenes.length;
}
