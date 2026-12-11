import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Idea, IdeaCategory, IdeaScores, IdeaSource, IdeaStatus, ProjectDetail, ProjectSummary, Scene, Storyboard, Track } from "./types.js";
import { IDEA_CATEGORIES, IDEA_STATUSES } from "./types.js";

const scoreKeys = ["curiosity", "distinctiveness", "evidence", "visualPotential", "remotionFit", "channelFit"] as const;
const categorySet = new Set<string>(IDEA_CATEGORIES);
const statusSet = new Set<string>(IDEA_STATUSES);
const tracks = ["shorts", "ai-shorts", "vox-shorts"] as const;
const sceneTypes = ["diagram", "character", "map", "chart", "typography", "photo", "generated-still", "generated-clip"] as const;
const sceneStatuses = ["draft", "needs_review", "ready", "approved"] as const;

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export interface StoreOptions { repoRoot: string; dataDir?: string; }

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
function text(value: unknown, field: string, max = 20000, required = false): string {
  if (typeof value !== "string") throw new HttpError(400, `${field} phải là chuỗi.`);
  const result = value.trim();
  if (required && !result) throw new HttpError(400, `${field} không được để trống.`);
  if (result.length > max) throw new HttpError(400, `${field} vượt quá ${max} ký tự.`);
  return result;
}
function bool(value: unknown, field: string): boolean {
  if (typeof value !== "boolean") throw new HttpError(400, `${field} phải là true hoặc false.`);
  return value;
}
function boundedNumber(value: unknown, field: string, min: number, max: number, integer = false): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n < min || n > max || (integer && !Number.isInteger(n))) {
    throw new HttpError(400, `${field} phải nằm trong khoảng ${min}–${max}${integer ? " và là số nguyên" : ""}.`);
  }
  return n;
}
function safeTrack(value: string): Track {
  if (!(tracks as readonly string[]).includes(value)) throw new HttpError(400, "Track không hợp lệ.");
  return value as Track;
}
function safeSlug(value: string, track?: Track): string {
  const valid = track === "shorts"
    ? /^short-\d+-[a-z0-9]+(?:-[a-z0-9]+)*$/
    : /^[a-z0-9][a-z0-9-]{0,89}$/;
  if (!valid.test(value) || value.includes("..")) throw new HttpError(400, "Mã tập không hợp lệ.");
  return value;
}
function slugPart(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 54).replace(/-$/g, "") || "video";
}
function validateIdea(raw: unknown, existing?: Idea): Omit<Idea, "id" | "createdAt" | "updatedAt" | "projectSlug"> {
  if (!isObject(raw)) throw new HttpError(400, "Dữ liệu ý tưởng không hợp lệ.");
  const category = raw.category ?? existing?.category ?? "Khác";
  const status = raw.status ?? existing?.status ?? "inbox";
  if (typeof category !== "string" || !categorySet.has(category)) throw new HttpError(400, "Danh mục không hợp lệ.");
  if (typeof status !== "string" || !statusSet.has(status)) throw new HttpError(400, "Trạng thái không hợp lệ.");
  const scoresRaw = isObject(raw.scores) ? raw.scores : (existing?.scores ?? {});
  const scores = Object.fromEntries(scoreKeys.map((key) => [key, boundedNumber(scoresRaw[key] ?? 3, `scores.${key}`, 1, 5, true)])) as unknown as IdeaScores;
  const sourcesRaw = raw.sources ?? existing?.sources ?? [];
  if (!Array.isArray(sourcesRaw) || sourcesRaw.length > 100) throw new HttpError(400, "Danh sách nguồn không hợp lệ.");
  const sources: IdeaSource[] = [];
  for (let i = 0; i < sourcesRaw.length; i++) {
    const source = sourcesRaw[i];
    if (!isObject(source)) throw new HttpError(400, `Nguồn ${i + 1} không hợp lệ.`);
    const claimRaw = typeof source.claim === "string" ? source.claim.trim() : "";
    const urlRaw = typeof source.url === "string" ? source.url.trim() : "";
    if (!claimRaw && !urlRaw) continue;
    if (!urlRaw) throw new HttpError(400, `Nguồn ${i + 1} đã nhập luận điểm nhưng thiếu URL tham khảo (http:// hoặc https://).`);
    const url = text(urlRaw, `sources[${i}].url`, 2048, true);
    let parsed: URL;
    try { parsed = new URL(url); } catch { throw new HttpError(400, `URL nguồn ${i + 1} không hợp lệ.`); }
    if (!(["http:", "https:"].includes(parsed.protocol))) throw new HttpError(400, "Nguồn chỉ chấp nhận URL HTTP hoặc HTTPS.");
    const accessedAt = text(source.accessedAt ?? "", `sources[${i}].accessedAt`, 40);
    if (accessedAt && Number.isNaN(Date.parse(accessedAt))) throw new HttpError(400, `Ngày truy cập nguồn ${i + 1} không hợp lệ.`);
    sources.push({ claim: text(claimRaw, `sources[${i}].claim`, 1000), url: parsed.toString(), accessedAt });
  }
  return {
    title: text(raw.title ?? existing?.title, "Tiêu đề", 180, true),
    hook: text(raw.hook ?? existing?.hook ?? "", "Hook", 600),
    summary: text(raw.summary ?? existing?.summary ?? "", "Tóm tắt", 5000),
    centralQuestion: text(raw.centralQuestion ?? existing?.centralQuestion ?? "", "Câu hỏi trung tâm", 1000),
    category: category as IdeaCategory,
    status: status as IdeaStatus,
    targetRuntimeSec: boundedNumber(raw.targetRuntimeSec ?? existing?.targetRuntimeSec ?? 45, "Thời lượng mục tiêu", 20, 180, true),
    scores,
    remotionEasy: bool(raw.remotionEasy ?? existing?.remotionEasy ?? false, "remotionEasy"),
    diagramPossible: bool(raw.diagramPossible ?? existing?.diagramPossible ?? false, "diagramPossible"),
    timely: bool(raw.timely ?? existing?.timely ?? false, "timely"),
    evergreen: bool(raw.evergreen ?? existing?.evergreen ?? true, "evergreen"),
    sources,
    verificationNotes: text(raw.verificationNotes ?? existing?.verificationNotes ?? "", "Ghi chú cần kiểm chứng", 6000),
    notes: text(raw.notes ?? existing?.notes ?? "", "Ghi chú", 6000),
  };
}

async function writeAtomic(filePath: string, content: string): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const temp = path.join(path.dirname(filePath), `.${path.basename(filePath)}.${randomUUID()}.tmp`);
  try {
    await fs.writeFile(temp, content, { encoding: "utf8", flag: "wx" });
    await fs.rename(temp, filePath);
  } catch (error) {
    await fs.rm(temp, { force: true });
    throw error;
  }
}
async function writeJson(filePath: string, value: unknown): Promise<void> {
  await writeAtomic(filePath, `${JSON.stringify(value, null, 2)}\n`);
}
async function readJson<T>(filePath: string, fallback: T): Promise<T> {
  try { return JSON.parse(await fs.readFile(filePath, "utf8")) as T; }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    if (error instanceof SyntaxError) throw new HttpError(500, `Tệp dữ liệu ${path.basename(filePath)} bị lỗi JSON; dữ liệu gốc được giữ nguyên.`);
    throw error;
  }
}
function within(root: string, candidate: string): boolean {
  const rel = path.relative(root, candidate);
  return rel === "" || (!rel.startsWith(`..${path.sep}`) && rel !== ".." && !path.isAbsolute(rel));
}

export function createStore(options: StoreOptions) {
  const repoRoot = path.resolve(options.repoRoot);
  const dataDir = path.resolve(options.dataDir ?? path.join(repoRoot, "studio", "data"));
  const ideasPath = path.join(dataDir, "ideas.json");
  const jobsPath = path.join(dataDir, "jobs.json");
  let ideasQueue: Promise<unknown> = Promise.resolve();
  let jobsQueue: Promise<unknown> = Promise.resolve();
  function withIdeasLock<T>(fn: () => Promise<T>): Promise<T> {
    const run = ideasQueue.then(fn, fn);
    ideasQueue = run.then(() => undefined, () => undefined);
    return run;
  }
  function withJobsLock<T>(fn: () => Promise<T>): Promise<T> {
    const run = jobsQueue.then(fn, fn);
    jobsQueue = run.then(() => undefined, () => undefined);
    return run;
  }

  async function assertInsideRepo(candidate: string): Promise<string> {
    const realRoot = await fs.realpath(repoRoot);
    // realpath() ném ENOENT nếu file chưa tồn tại (vd voice.wav trước khi TTS chạy).
    // Fallback về path.resolve để vẫn kiểm tra traversal mà không gây log nhiễu/lỗi giả.
    const realCandidate = await fs.realpath(candidate).catch(() => path.resolve(candidate));
    if (!within(realRoot, realCandidate)) throw new HttpError(400, "Đường dẫn nằm ngoài workspace.");
    return realCandidate;
  }
  async function projectDir(trackInput: string, slugInput: string): Promise<{ track: Track; slug: string; dir: string }> {
    const track = safeTrack(trackInput);
    const slug = safeSlug(slugInput, track);
    const base = path.join(repoRoot, track);
    await fs.mkdir(base, { recursive: true });
    const realBase = await assertInsideRepo(base);
    const dir = path.join(realBase, slug);
    const realDir = await assertInsideRepo(dir).catch(async (error) => {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") throw new HttpError(404, "Không tìm thấy tập.");
      throw error;
    });
    if (path.dirname(realDir) !== realBase) throw new HttpError(400, "Đường dẫn tập không hợp lệ.");
    return { track, slug, dir: realDir };
  }
  async function readIdeas(): Promise<Idea[]> {
    const data = await readJson<{ schemaVersion?: number; ideas?: Idea[] }>(ideasPath, { schemaVersion: 1, ideas: [] });
    if (data.schemaVersion !== 1 || !Array.isArray(data.ideas)) throw new HttpError(500, "Kho ý tưởng có phiên bản dữ liệu không được hỗ trợ.");
    return data.ideas;
  }
  async function saveIdeas(ideas: Idea[]): Promise<void> { await writeJson(ideasPath, { schemaVersion: 1, ideas }); }
  async function readJobs(): Promise<any[]> {
    const data = await readJson<{ schemaVersion?: number; jobs?: unknown[] }>(jobsPath, { schemaVersion: 1, jobs: [] });
    if (data.schemaVersion !== 1 || !Array.isArray(data.jobs)) return [];
    return data.jobs;
  }
  async function saveJobs(jobs: unknown[]): Promise<void> { return withJobsLock(() => writeJson(jobsPath, { schemaVersion: 1, jobs: jobs.slice(-100) })); }
  /** Cập nhật 1 job dưới cùng lock với saveJobs để không mất log khi ghi đồng thời. */
  async function updateJob(job: unknown): Promise<any[]> {
    return withJobsLock(async () => {
      const raw = await readJson(jobsPath, { schemaVersion: 1, jobs: [] });
      const jobs = Array.isArray(raw.jobs) ? raw.jobs : [];
      const next = [job, ...jobs.filter((entry: any) => entry?.id !== (job as any)?.id)].slice(0, 100);
      await writeJson(jobsPath, { schemaVersion: 1, jobs: next });
      return next;
    });
  }

  async function listProjects(): Promise<ProjectSummary[]> {
    const result: ProjectSummary[] = [];
    const now = new Date(0).toISOString();
    for (const track of tracks) {
      const base = path.join(repoRoot, track);
      let entries: import("node:fs").Dirent[];
      try { entries = await fs.readdir(base, { withFileTypes: true }); }
      catch { continue; }
      for (const entry of entries) {
        if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
        try {
          const { dir } = await projectDir(track, entry.name);
          const project = await readJson<Record<string, unknown>>(path.join(dir, "project.json"), {});
          const beats = await readJson<Record<string, any>>(path.join(dir, "beats.json"), {});
          const script = await fs.readFile(path.join(dir, "script.md"), "utf8").catch(() => "");
          const storyboard = await readJson<Storyboard>(path.join(dir, "storyboard.json"), { schemaVersion: 1, targetRuntimeSec: Number(beats.format?.durationSec ?? 45), scenes: [], updatedAt: now });
          const research = await readJson<Record<string, any>>(path.join(dir, "research.json"), {});
          const qa = await readJson<Record<string, any>>(path.join(dir, "qa.json"), {});
          const seo = await readJson<Record<string, any>>(path.join(dir, "seo.json"), {});
          const projectStat = await fs.stat(path.join(dir, "project.json")).catch(() => fs.stat(dir));
          const folderId = entry.name.match(/short-(\d+)/)?.[1];
          const shotDir = folderId ? path.join(repoRoot, "remotion", "src", "shots", `short-${folderId}`) : "";
          const composition = shotDir ? await fs.readdir(shotDir).catch(() => []) : [];
          const hasComposition = composition.some((name) => name.endsWith(".tsx"));
          const voiceReady = await fs.stat(path.join(dir, "voice", "voice.wav")).then(() => true).catch(() => false);
          const renders = await findProjectRenders(track, entry.name, project, beats);
          const scenes = Array.isArray(storyboard.scenes) ? storyboard.scenes : [];
          const researchSources = Array.isArray(research.sources) ? research.sources : [];
          const stages = {
            research: researchSources.length > 0 ? (research.confidence === "verified" ? "ready" : "needs_review") : "pending",
            script: project.scriptApprovedAt ? "ready" : script.trim().length > 120 && !/\[(?:viết|câu hỏi|tóm tắt|thêm|hook)/i.test(script) ? "needs_review" : "pending",
            storyboard: scenes.length ? (scenes.some((scene) => scene.status !== "approved") ? "needs_review" : "ready") : "pending",
            voice: voiceReady ? "ready" : "pending",
            visual: hasComposition ? "ready" : "blocked",
            render: renders.length ? "needs_review" : "pending",
            qa: qa.status === "PASS" ? "ready" : qa.status === "FAIL" ? "blocked" : "pending",
            seo: Object.keys(seo).length > 0 && Boolean(seo.description) ? "ready" : "pending",
          } as ProjectSummary["stages"];
          const title = String(project.title ?? beats.title ?? script.match(/^#\s+(.+)$/m)?.[1] ?? entry.name);
          result.push({
            track,
            slug: entry.name,
            title,
            topic: String(project.topic ?? project.title ?? beats.title ?? title),
            status: String(project.status ?? (stages.qa === "ready" ? "QA PASS" : "Đang chuẩn bị")),
            targetRuntimeSec: Number(project.targetRuntimeSec ?? beats.format?.durationSec ?? storyboard.targetRuntimeSec ?? 45),
            updatedAt: project.updatedAt ? String(project.updatedAt) : projectStat.mtime.toISOString(),
            ...(typeof project.ideaId === "string" ? { ideaId: project.ideaId } : {}),
            ...(typeof beats.composition === "string" ? { compositionId: beats.composition } : {}),
            stages,
          });
        } catch (error) {
          if (!(error instanceof HttpError)) continue;
        }
      }
    }
    return result.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async function findRenders(slug?: string): Promise<Array<{ name: string; path: string; type: string; bytes: number; updatedAt: string }>> {
    const outDir = path.join(repoRoot, "remotion", "out");
    let entries: import("node:fs").Dirent[];
    try { entries = await fs.readdir(outDir, { withFileTypes: true }); } catch { return []; }
    const items = [];
    for (const entry of entries) {
      if (!entry.isFile() || !/\.(mp4|mov|webm)$/i.test(entry.name)) continue;
      if (slug && !entry.name.toLowerCase().includes(slug.toLowerCase())) continue;
      const file = path.join(outDir, entry.name);
      const stat = await fs.stat(file);
      items.push({ name: entry.name, path: path.relative(repoRoot, file), type: path.extname(entry.name).slice(1).toLowerCase(), bytes: stat.size, updatedAt: stat.mtime.toISOString() });
    }
    return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async function findProjectRenders(trackInput: string, slugInput: string, project?: Record<string, unknown>, beats?: Record<string, any>) {
    const { track, slug, dir } = await projectDir(trackInput, slugInput);
    const outputs: Array<{ name: string; path: string; type: string; bytes: number; updatedAt: string }> = [];
    const outputDir = path.join(dir, "output");
    const outputEntries = await fs.readdir(outputDir, { withFileTypes: true }).catch(() => []);
    for (const entry of outputEntries) {
      if (!entry.isFile() || !/\.(mp4|mov|webm)$/i.test(entry.name)) continue;
      const file = path.join(outputDir, entry.name);
      const stat = await fs.stat(file);
      outputs.push({ name: entry.name, path: path.relative(repoRoot, file), type: path.extname(entry.name).slice(1).toLowerCase(), bytes: stat.size, updatedAt: stat.mtime.toISOString() });
    }
    const id = slug.match(/^short-(\d+)/)?.[1];
    const compositionId = String(project?.compositionId ?? beats?.composition ?? "");
    const all = await findRenders();
    return [...outputs, ...all.filter((render) => {
      const filename = render.name.toLowerCase();
      return filename.includes(slug.toLowerCase()) || (compositionId && filename.includes(compositionId.toLowerCase())) || (track === "shorts" && id && new RegExp(`^short${id}(?:[^0-9]|$)`, "i").test(render.name));
    })].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async function createIdea(raw: unknown): Promise<Idea> {
    return withIdeasLock(async () => {
      const fields = validateIdea(raw);
      const now = new Date().toISOString();
      const idea: Idea = { ...fields, id: randomUUID(), projectSlug: null, createdAt: now, updatedAt: now };
      const ideas = await readIdeas();
      ideas.unshift(idea);
      await saveIdeas(ideas);
      return idea;
    });
  }
  async function updateIdea(id: string, raw: unknown): Promise<Idea> {
    return withIdeasLock(async () => {
      const ideas = await readIdeas();
      const index = ideas.findIndex((idea) => idea.id === id);
      if (index < 0) throw new HttpError(404, "Không tìm thấy ý tưởng.");
      if (!isObject(raw)) throw new HttpError(400, "Dữ liệu cập nhật không hợp lệ.");
      if (ideas[index].projectSlug && raw.status !== undefined && raw.status !== "converted") throw new HttpError(409, "Ý tưởng đã chuyển thành tập không thể quay lại trạng thái trước.");
      const fields = validateIdea({ ...ideas[index], ...raw, scores: { ...ideas[index].scores, ...(isObject(raw.scores) ? raw.scores : {}) } }, ideas[index]);
      ideas[index] = { ...ideas[index], ...fields, updatedAt: new Date().toISOString() };
      await saveIdeas(ideas);
      return ideas[index];
    });
  }
  async function deleteIdea(id: string): Promise<void> {
    return withIdeasLock(async () => {
      const ideas = await readIdeas();
      const next = ideas.filter((idea) => idea.id !== id);
      if (next.length === ideas.length) throw new HttpError(404, "Không tìm thấy ý tưởng.");
      await saveIdeas(next);
    });
  }

  async function createProjectFromIdea(id: string): Promise<ProjectSummary> {
    return withIdeasLock(async () => {
      const ideas = await readIdeas();
      const index = ideas.findIndex((idea) => idea.id === id);
      if (index < 0) throw new HttpError(404, "Không tìm thấy ý tưởng.");
      const idea = ideas[index];
      if (idea.projectSlug) throw new HttpError(409, "Ý tưởng này đã được chuyển thành tập.");
      if (idea.status !== "approved") throw new HttpError(409, "Hãy duyệt ý tưởng trước khi tạo tập.");
      const shortsRoot = path.join(repoRoot, "shorts");
      await fs.mkdir(shortsRoot, { recursive: true });
      await assertInsideRepo(shortsRoot);
      const shotRoot = path.join(repoRoot, "remotion", "src", "shots");
      const ids = new Set<number>();
      for (const base of [shortsRoot, shotRoot]) {
        for (const entry of await fs.readdir(base, { withFileTypes: true }).catch(() => [])) {
          const n = entry.name.match(/^short-(\d+)(?:-|$)/)?.[1];
          if (n) ids.add(Number(n));
        }
      }
      let number = 1;
      while (ids.has(number)) number++;
      const slug = `short-${number}-${slugPart(idea.title)}`;
      const dir = path.join(shortsRoot, slug);
      try { await fs.mkdir(dir, { recursive: false }); }
      catch (error) {
        if ((error as NodeJS.ErrnoException).code === "EEXIST") throw new HttpError(409, "Thư mục tập đã tồn tại, dữ liệu cũ được giữ nguyên.");
        throw error;
      }
      const now = new Date().toISOString();
      const project = { schemaVersion: 1, track: "shorts", slug, title: idea.title, topic: idea.title, ideaId: idea.id, status: "draft", targetRuntimeSec: idea.targetRuntimeSec, language: "vi", format: { width: 1080, height: 1920, fps: 30 }, visualMode: "remotion-2d", createdAt: now, updatedAt: now };
      const research = { schemaVersion: 1, summary: idea.summary, centralQuestion: idea.centralQuestion, confidence: idea.sources.length ? "unreviewed" : "unverified", sources: idea.sources, verificationNotes: idea.verificationNotes, accessedAt: now };
      const storyboard: Storyboard = { schemaVersion: 1, targetRuntimeSec: idea.targetRuntimeSec, scenes: [], updatedAt: now };
      const qa = { schemaVersion: 1, status: "NOT_STARTED", checklist: ["Khung hình đầu rõ ý và dùng được làm thumbnail", "Chữ đọc được ở kích thước điện thoại", "Hình minh họa giải thích đúng nội dung", "Caption khớp lời đọc", "Âm thanh cân bằng, không clipping", "Đã xem frame cuối và kiểm tra loop"] .map((label) => ({ label, checked: false })), reviewedAt: null, notes: "" };
      const seo = { schemaVersion: 1, titleOptions: [], description: "", hashtags: [], tags: [], thumbnailText: "", thumbnailPrompt: "" };
      const beats = { id: slug, title: idea.title, language: "vi", format: { width: 1080, height: 1920, fps: 30, durationSec: idea.targetRuntimeSec }, voiceStatus: "not-generated", notes: "Thời điểm narration từ storyboard là ước tính; hãy duyệt lại sau khi tạo giọng đọc.", vo: [], beats: [] };
      const script = `# ${idea.title}\n\n## Trạng thái\nBản nháp — kiểm chứng nguồn trước khi khóa kịch bản.\n\n## Hook\n${idea.hook || "[Viết hook sau khi hoàn tất nghiên cứu]"}\n\n## Câu hỏi trung tâm\n${idea.centralQuestion || "[Câu hỏi video cần trả lời]"}\n\n## Tóm tắt\n${idea.summary || "[Tóm tắt lập luận sau khi kiểm chứng nguồn]"}\n\n## Kịch bản / beat sheet\nThêm lời dẫn trong Storyboard Editor; kiểm tra mọi con số và mốc thời gian với nguồn đã lưu.\n`;
      try {
        await Promise.all([
          writeJson(path.join(dir, "project.json"), project),
          writeJson(path.join(dir, "research.json"), research),
          writeJson(path.join(dir, "storyboard.json"), storyboard),
          writeJson(path.join(dir, "qa.json"), qa),
          writeJson(path.join(dir, "seo.json"), seo),
          writeJson(path.join(dir, "beats.json"), beats),
          writeJson(path.join(dir, "assets_manifest.json"), { schemaVersion: 1, assets: [] }),
          writeAtomic(path.join(dir, "script.md"), script),
          writeJson(path.join(dir, "idea-link.json"), { ideaId: idea.id, ideaTitle: idea.title, createdAt: now }),
        ]);
        const updated = { ...idea, status: "converted" as const, projectSlug: slug, updatedAt: now };
        ideas[index] = updated;
        await saveIdeas(ideas);
      } catch (error) {
        await fs.rm(dir, { recursive: true, force: true });
        throw error;
      }
      const projects = await listProjects();
      const created = projects.find((item) => item.track === "shorts" && item.slug === slug);
      if (!created) throw new Error("Project created but could not be indexed.");
      return created;
    });
  }

  async function loadProject(trackInput: string, slugInput: string): Promise<ProjectDetail> {
    const { track, slug, dir } = await projectDir(trackInput, slugInput);
    const project = await readJson<Record<string, unknown>>(path.join(dir, "project.json"), {});
    const beats = await readJson<Record<string, any>>(path.join(dir, "beats.json"), {});
    const storyboard = await readJson<Storyboard>(path.join(dir, "storyboard.json"), { schemaVersion: 1, targetRuntimeSec: Number(beats.format?.durationSec ?? 45), scenes: [], updatedAt: new Date(0).toISOString() });
    const research = await readJson<Record<string, unknown>>(path.join(dir, "research.json"), { schemaVersion: 1, summary: "", confidence: "unverified", sources: [], verificationNotes: "" });
    const qa = await readJson<Record<string, unknown>>(path.join(dir, "qa.json"), { schemaVersion: 1, status: "NOT_STARTED", checklist: [], notes: "" });
    const seo = await readJson<Record<string, unknown>>(path.join(dir, "seo.json"), { schemaVersion: 1, titleOptions: [], description: "", hashtags: [], tags: [], thumbnailText: "", thumbnailPrompt: "" });
    const script = await fs.readFile(path.join(dir, "script.md"), "utf8").catch(() => "");
    const summary = (await listProjects()).find((item) => item.track === track && item.slug === slug);
    if (!summary) throw new HttpError(404, "Không tìm thấy tập.");
    const renders = await findProjectRenders(track, slug, project, beats);
    return { ...summary, project, research, script, beats, storyboard, qa, seo, jobs: (await readJobs()).filter((job: any) => job.projectSlug === slug), renders };
  }

  async function writeProjectJson(track: string, slug: string, name: string, value: unknown): Promise<void> {
    const allowed = new Set(["research.json", "storyboard.json", "qa.json", "seo.json", "beats.json", "project.json"]);
    if (!allowed.has(name)) throw new HttpError(400, "Tài liệu không được hỗ trợ.");
    const { dir } = await projectDir(track, slug);
    const filePath = path.join(dir, name);
    await writeJson(filePath, value);
    if (["research.json", "storyboard.json", "beats.json"].includes(name)) {
      const projectPath = path.join(dir, "project.json");
      const project = await readJson<Record<string, unknown>>(projectPath, {});
      if (project.scriptApprovedAt) {
        delete project.scriptApprovedAt;
        project.updatedAt = new Date().toISOString();
        await writeJson(projectPath, project);
      }
    }
  }
  async function writeScript(track: string, slug: string, content: unknown): Promise<void> {
    const script = text(content, "Kịch bản", 50000);
    const { dir } = await projectDir(track, slug);
    await writeAtomic(path.join(dir, "script.md"), script);
    const projectPath = path.join(dir, "project.json");
    const project = await readJson<Record<string, unknown>>(projectPath, {});
    delete project.scriptApprovedAt;
    project.updatedAt = new Date().toISOString();
    await writeJson(projectPath, project);
  }
  async function readProjectFile(track: string, slug: string, name: string): Promise<string> {
    const { dir } = await projectDir(track, slug);
    const allowed = new Set(["beats.json"]);
    if (!allowed.has(name)) throw new HttpError(400, "Tệp không được hỗ trợ.");
    return path.join(dir, name);
  }

  async function scanMedia(): Promise<Array<{ name: string; path: string; type: string; bytes: number; updatedAt: string }>> {
    const roots = ["media/library", "media/projects", "shorts", "ai-shorts", "vox-shorts"];
    const allowed = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".mp3", ".wav", ".m4a", ".mp4", ".mov", ".webm", ".svg"]);
    const results: Array<{ name: string; path: string; type: string; bytes: number; updatedAt: string }> = [];
    async function visit(dir: string, depth: number) {
      if (depth > 6) return;
      const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
      for (const entry of entries) {
        if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.isSymbolicLink()) continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) await visit(full, depth + 1);
        else if (entry.isFile() && allowed.has(path.extname(entry.name).toLowerCase())) {
          const stat = await fs.stat(full);
          results.push({ name: entry.name, path: path.relative(repoRoot, full), type: path.extname(entry.name).slice(1).toUpperCase(), bytes: stat.size, updatedAt: stat.mtime.toISOString() });
        }
      }
    }
    for (const root of roots) await visit(path.join(repoRoot, root), 0);
    return results.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async function readAllowedFile(relativePath: string): Promise<string> {
    const cleaned = text(relativePath, "Đường dẫn", 500, true).replace(/\\/g, "/");
    const resolved = path.resolve(repoRoot, cleaned);
    if (!within(repoRoot, resolved)) throw new HttpError(400, "Đường dẫn không hợp lệ.");
    const allowedRoots = ["media", "remotion/out", "shorts", "ai-shorts", "vox-shorts"];
    if (!allowedRoots.some((root) => within(path.resolve(repoRoot, root), resolved))) throw new HttpError(403, "Không thể truy cập tệp này.");
    const realPath = await assertInsideRepo(resolved);
    const stat = await fs.stat(realPath);
    if (!stat.isFile() || stat.size > 512 * 1024 * 1024) throw new HttpError(404, "Không tìm thấy tệp hoặc tệp quá lớn.");
    return realPath;
  }

  return { repoRoot, dataDir, ideasPath, jobsPath, readIdeas, saveIdeas, readJobs, saveJobs, updateJob, listProjects, findRenders, findProjectRenders, createIdea, updateIdea, deleteIdea, createProjectFromIdea, loadProject, writeProjectJson, writeScript, readProjectFile, scanMedia, readAllowedFile, projectDir, assertInsideRepo };
}

export function normalizeStoryboard(raw: unknown, targetRuntimeSec: number): Storyboard {
  if (!isObject(raw) || !Array.isArray(raw.scenes) || raw.scenes.length > 100) throw new HttpError(400, "Storyboard không hợp lệ.");
  const scenes: Scene[] = raw.scenes.map((value, index) => {
    if (!isObject(value)) throw new HttpError(400, `Cảnh ${index + 1} không hợp lệ.`);
    const visualType = value.visualType ?? "diagram";
    const status = value.status ?? "draft";
    if (!(sceneTypes as readonly unknown[]).includes(visualType)) throw new HttpError(400, `Loại hình của cảnh ${index + 1} không hợp lệ.`);
    if (!(sceneStatuses as readonly unknown[]).includes(status)) throw new HttpError(400, `Trạng thái của cảnh ${index + 1} không hợp lệ.`);
    return {
      id: typeof value.id === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(value.id) ? value.id : randomUUID(),
      title: text(value.title ?? `Cảnh ${index + 1}`, `Cảnh ${index + 1} · tiêu đề`, 120, true),
      startSec: boundedNumber(value.startSec ?? 0, `Cảnh ${index + 1} · startSec`, 0, 600),
      durationSec: boundedNumber(value.durationSec ?? 3, `Cảnh ${index + 1} · durationSec`, 0.25, 120),
      narration: text(value.narration ?? "", `Cảnh ${index + 1} · narration`, 2500),
      onScreen: text(value.onScreen ?? "", `Cảnh ${index + 1} · onScreen`, 400),
      objective: text(value.objective ?? "", `Cảnh ${index + 1} · objective`, 1000),
      visualDescription: text(value.visualDescription ?? "", `Cảnh ${index + 1} · visualDescription`, 2000),
      visualType: visualType as Scene["visualType"],
      motion: text(value.motion ?? "", `Cảnh ${index + 1} · motion`, 600),
      assetPath: text(value.assetPath ?? "", `Cảnh ${index + 1} · assetPath`, 500),
      status: status as Scene["status"],
    };
  }).sort((a, b) => a.startSec - b.startSec);
  for (const [i, scene] of scenes.entries()) {
    if (scene.startSec + scene.durationSec > targetRuntimeSec + 0.01) throw new HttpError(400, `Cảnh ${i + 1} vượt quá thời lượng mục tiêu (${targetRuntimeSec}s).`);
    const next = scenes[i + 1];
    if (next && scene.startSec + scene.durationSec > next.startSec + 0.01) throw new HttpError(400, `Cảnh “${scene.title}” bị chồng thời gian với cảnh “${next.title}”.`);
  }
  const ids = new Set<string>();
  for (const scene of scenes) {
    if (ids.has(scene.id)) throw new HttpError(400, "Mỗi cảnh phải có scene_id riêng.");
    ids.add(scene.id);
  }
  return { schemaVersion: 1, targetRuntimeSec: boundedNumber(targetRuntimeSec, "Thời lượng mục tiêu", 20, 180, true), scenes, updatedAt: new Date().toISOString() };
}

export function validateResearch(raw: unknown): Record<string, unknown> {
  if (!isObject(raw)) throw new HttpError(400, "Nội dung nghiên cứu không hợp lệ.");
  const confidence = raw.confidence ?? "unverified";
  if (!["unverified", "unreviewed", "reviewed", "verified"].includes(String(confidence))) throw new HttpError(400, "Mức độ tin cậy không hợp lệ.");
  const sources = raw.sources ?? [];
  if (!Array.isArray(sources) || sources.length > 100) throw new HttpError(400, "Danh sách nguồn không hợp lệ.");
  const normalizedSources = sources.map((source, i) => {
    if (!isObject(source)) throw new HttpError(400, `Nguồn ${i + 1} không hợp lệ.`);
    const url = text(source.url, `Nguồn ${i + 1} · URL`, 2048, true);
    let parsed: URL;
    try { parsed = new URL(url); } catch { throw new HttpError(400, `URL nguồn ${i + 1} không hợp lệ.`); }
    if (!["http:", "https:"].includes(parsed.protocol)) throw new HttpError(400, "Nguồn chỉ chấp nhận HTTP hoặc HTTPS.");
    const accessedAt = text(source.accessedAt ?? "", `Nguồn ${i + 1} · ngày truy cập`, 40);
    if (accessedAt && Number.isNaN(Date.parse(accessedAt))) throw new HttpError(400, `Ngày truy cập nguồn ${i + 1} không hợp lệ.`);
    return { claim: text(source.claim ?? "", `Nguồn ${i + 1} · nhận định`, 1000), url: parsed.toString(), accessedAt };
  });
  return { schemaVersion: 1, summary: text(raw.summary ?? "", "Tóm tắt nghiên cứu", 12000), confidence, sources: normalizedSources, verificationNotes: text(raw.verificationNotes ?? "", "Điểm cần kiểm chứng", 6000), accessedAt: new Date().toISOString() };
}

export function validateQa(raw: unknown): Record<string, unknown> {
  if (!isObject(raw) || !Array.isArray(raw.checklist) || raw.checklist.length > 100) throw new HttpError(400, "Checklist QA không hợp lệ.");
  const checklist = raw.checklist.map((item, i) => {
    if (!isObject(item)) throw new HttpError(400, `QA ${i + 1} không hợp lệ.`);
    return { label: text(item.label, `QA ${i + 1}`, 300, true), checked: bool(item.checked, `QA ${i + 1}`) };
  });
  const required = ["Khung hình đầu rõ ý và dùng được làm thumbnail", "Chữ đọc được ở kích thước điện thoại", "Hình minh họa giải thích đúng nội dung", "Caption khớp lời đọc", "Âm thanh cân bằng, không clipping", "Đã xem frame cuối và kiểm tra loop"];
  const completeList = checklist.length === required.length && required.every((label) => checklist.some((item) => item.label === label));
  const status = completeList && checklist.every((item) => item.checked) ? "PASS" : checklist.some((item) => item.checked) ? "IN_PROGRESS" : "NOT_STARTED";
  return { schemaVersion: 1, status, checklist, reviewedAt: new Date().toISOString(), notes: text(raw.notes ?? "", "Ghi chú QA", 6000) };
}

export function validateSeo(raw: unknown): Record<string, unknown> {
  if (!isObject(raw)) throw new HttpError(400, "SEO không hợp lệ.");
  const list = (value: unknown, field: string) => {
    if (!Array.isArray(value) || value.length > 50) throw new HttpError(400, `${field} không hợp lệ.`);
    return value.map((item, i) => text(item, `${field}[${i}]`, 300)).filter(Boolean);
  };
  return { schemaVersion: 1, titleOptions: list(raw.titleOptions ?? [], "Tiêu đề"), description: text(raw.description ?? "", "Mô tả", 5000), hashtags: list(raw.hashtags ?? [], "Hashtag"), tags: list(raw.tags ?? [], "Tag"), thumbnailText: text(raw.thumbnailText ?? "", "Chữ thumbnail", 120), thumbnailPrompt: text(raw.thumbnailPrompt ?? "", "Ý tưởng thumbnail", 1500) };
}
