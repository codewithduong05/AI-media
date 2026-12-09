import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { approveEpisodeScript, archiveEpisodeScriptVersion, getEpisodeMeta, readEpisodeFile, updateEpisodeMeta, type PipelineStageId } from "./episodes.ts";
import { extractNarrationText, listRemotionCompositions, runOpenCodeStage, runRemotionRender, runTechnicalQa, runTtsGeneration } from "./integrations.ts";
import { jobManager } from "./jobs.ts";
import { modelForStage } from "./model-routing.ts";
import { loadState, REPO_ROOT, safeResolve, type JobRecord, type JobStatus, type StudioSettings } from "./store.ts";
import {
  loadWorkflowState,
  outputsExist,
  recordStageFinish,
  recordStageRetry,
  recordStageSkipped,
  recordStageStart,
  stageInputHash,
  STAGE_DEPENDENCIES,
  type WorkflowStageRecord,
} from "./workflow.ts";

const AUTOMATED_STAGES: readonly PipelineStageId[] = [
  "research", "script_writing", "script_review", "visual_direction", "scene_generation",
  "tts_generation", "remotion_implementation", "video_rendering", "quality_assurance", "seo_generation",
];

const AGENT_BY_STAGE: Partial<Record<PipelineStageId, string>> = {
  research: "researcher",
  script_writing: "script-editor",
  script_review: "script-editor",
  visual_direction: "visual-director",
  scene_generation: "visual-director",
  remotion_implementation: "mindomation",
  quality_assurance: "qa-reviewer",
  seo_generation: "mindomation",
};

const activeEpisodes = new Set<string>();
const TERMINAL_STATUSES = new Set<JobStatus>(["completed", "failed", "cancelled"]);
const TIMEOUT_RECOVERABLE_STAGES = new Set<PipelineStageId>(["research", "script_writing", "visual_direction", "scene_generation", "seo_generation"]);

function isTimeoutFailure(job: JobRecord) {
  return /timed out|process exceeded .*ms/i.test(`${job.error ?? ""}\n${job.logs.filter((line) => line.includes("[timeout]")).join("\n")}`);
}

function researchBriefMatchesEpisode(slug: string) {
  const meta = getEpisodeMeta(slug);
  const brief = readArtifact(episodeArtifact(slug, "brief.md"));
  const research = readArtifact(episodeArtifact(slug, "research.md"));
  const topic = meta?.topic.trim();
  return !!topic
    && brief.toLowerCase().includes(topic.toLowerCase())
    && research.toLowerCase().includes(topic.toLowerCase())
    && /^##\s+Central question\s*\n+(?!\s*#|\s*$).+/im.test(brief)
    && /^##\s+Payoff\s*\n+(?!\s*#|\s*$).+/im.test(brief);
}

export function isRetryableTransientFailure(message: string): boolean {
  if (/quota|insufficient (?:balance|credits)|billing|payment required|unauthorized|invalid api key|401|402/i.test(message)) return false;
  return /ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket hang up|connection reset|fetch failed|temporarily unavailable|generation failed, try later|internal server error|server busy|overloaded|HTTP (?:500|502|503|504)\b|\b(?:500|502|503|504) (?:Internal Server Error|Bad Gateway|Gateway Timeout)\b/i.test(message);
}

function retryPolicy() {
  try {
    const config = JSON.parse(fs.readFileSync(safeResolve(REPO_ROOT, "config/pipeline.json"), "utf-8")) as {
      execution?: { retryLimit?: number; retryBaseDelaySeconds?: number };
    };
    return {
      limit: Math.max(0, Math.min(5, Math.floor(config.execution?.retryLimit ?? 0))),
      baseDelayMs: Math.max(250, Math.min(60000, (config.execution?.retryBaseDelaySeconds ?? 1) * 1000)),
    };
  } catch {
    return { limit: 0, baseDelayMs: 1000 };
  }
}

const waitForRetry = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

function episodeArtifact(slug: string, name: string) {
  return `episodes/${slug}/${name}`;
}

function readArtifact(relativePath: string) {
  const absolutePath = safeResolve(REPO_ROOT, relativePath);
  if (!fs.existsSync(absolutePath) || !fs.statSync(absolutePath).isFile()) return "";
  return fs.readFileSync(absolutePath, "utf-8");
}

function isNonEmptyArtifact(relativePath: string, minimumBytes = 1) {
  const absolutePath = safeResolve(REPO_ROOT, relativePath);
  return fs.existsSync(absolutePath) && fs.statSync(absolutePath).isFile() && fs.statSync(absolutePath).size >= minimumBytes;
}

function writeAtomic(filePath: string, content: string) {
  const temporaryPath = `${filePath}.${process.pid}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(temporaryPath, content, "utf-8");
  fs.renameSync(temporaryPath, filePath);
}

function writeScriptArtifacts(slug: string) {
  const script = readEpisodeFile(slug, "script.md");
  const narration = extractNarrationText(script);
  const words = narration.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const research = readEpisodeFile(slug, "research.md");
  const sourceCount = (research.match(/https?:\/\/[^\s)\]>]+/gi) ?? []).length;
  const sentences = narration.split(/[.!?]+/).map((part) => part.trim().toLowerCase().replace(/[^a-z0-9 ]/g, "")).filter(Boolean);
  const duplicates = sentences.filter((sentence, index) => sentence.length > 20 && sentences.indexOf(sentence) !== index);
  const meta = getEpisodeMeta(slug);
  const hash = crypto.createHash("sha256").update(script.trim()).digest("hex");
  const runtimeSeconds = Math.round((wordCount / 155) * 60);
  const checks = [
    { id: "spoken_narration", status: wordCount >= 20 ? "PASS" : "FAIL", evidence: `${wordCount} spoken words extracted from the Voiceover/Narration section.` },
    { id: "target_word_count", status: wordCount >= 75 && wordCount <= 115 ? "PASS" : "NEEDS_REVIEW", evidence: `${wordCount} words; preferred target is 75–115 for a 35–45 second Short.` },
    { id: "source_ledger", status: sourceCount > 0 ? "PASS" : "NEEDS_REVIEW", evidence: `${sourceCount} source URL(s) found in research.md; manually check which claims each source supports.` },
    { id: "repeated_sentences", status: duplicates.length === 0 ? "PASS" : "NEEDS_REVIEW", evidence: duplicates.length ? `Repeated sentence(s): ${duplicates.join(" | ")}` : "No exact repeated sentence was detected." },
    { id: "language_and_factual_integrity", status: "NEEDS_REVIEW", evidence: "Language consistency and claim-to-source support require semantic review." },
  ];
  const validation = {
    schema_version: 1,
    episode_slug: slug,
    script_sha256: hash,
    status: checks.some((item) => item.status === "FAIL") ? "FAIL" : checks.some((item) => item.status === "NEEDS_REVIEW") ? "NEEDS_REVIEW" : "PASS",
    word_count: wordCount,
    estimated_duration_seconds: runtimeSeconds,
    source_url_count: sourceCount,
    checks,
  };
  const structuredScript = {
    schema_version: 1,
    episode_slug: slug,
    title: meta?.title ?? slug,
    topic: meta?.topic ?? slug,
    language: meta?.language ?? "en-US",
    target_runtime_seconds: meta?.targetRuntime ?? 40,
    word_count: wordCount,
    estimated_duration_seconds: runtimeSeconds,
    narration,
    script_sha256: hash,
  };
  const directory = safeResolve(REPO_ROOT, "episodes", slug);
  writeAtomic(safeResolve(directory, "script.json"), JSON.stringify(structuredScript, null, 2));
  writeAtomic(safeResolve(directory, "script-validation.json"), JSON.stringify(validation, null, 2));
}

function scriptApprovalIsCurrent(slug: string): boolean {
  const scriptPath = safeResolve(REPO_ROOT, "episodes", slug, "script.md");
  const approvalPath = safeResolve(REPO_ROOT, "episodes", slug, "approval.json");
  if (!isNonEmptyArtifact(`episodes/${slug}/script.md`, 50) || !fs.existsSync(approvalPath)) return false;
  try {
    const approval = JSON.parse(fs.readFileSync(approvalPath, "utf-8")) as { status?: string; version_hash?: string };
    const currentHash = crypto.createHash("sha256").update(fs.readFileSync(scriptPath, "utf-8").trim()).digest("hex");
    return approval.status === "approved" && approval.version_hash === currentHash;
  } catch {
    return false;
  }
}

function validateStageArtifacts(slug: string, stage: PipelineStageId, job?: JobRecord): {
  valid: boolean;
  files: string[];
  checks: WorkflowStageRecord["validation_results"];
  message?: string;
} {
  const checkFile = (id: string, relativePath: string, minimumBytes = 1) => {
    const exists = isNonEmptyArtifact(relativePath, minimumBytes);
    return { id, exists, relativePath };
  };
  let files: string[] = [];
  const checks: WorkflowStageRecord["validation_results"] = [];
  const add = (id: string, passed: boolean, evidence: string) => checks.push({ id, status: passed ? "PASS" : "FAIL", evidence });

  if (stage === "research") {
    const item = checkFile("research_ledger", episodeArtifact(slug, "research.md"), 100);
    files = [item.relativePath];
    const research = readArtifact(item.relativePath);
    const hasLedger = /^#{1,4}\s+(?:(?:claim\s*\/\s*source|source\s+ledger|sources?|references)\b)/im.test(research);
    const sourceCount = (research.match(/https?:\/\//gi) ?? []).length;
    const hasClaims = /confirmed facts|claim\/source|central claim/i.test(research);
    const valid = item.exists && hasLedger && sourceCount >= 3 && hasClaims;
    add("research_ledger", valid, !item.exists ? "research.md is missing or empty." : `Claim/source ledger: ${hasLedger ? "present" : "missing"}; ${sourceCount} source URL(s); confirmed-claim section ${hasClaims ? "present" : "missing"}.`);
  } else if (stage === "script_writing") {
    const item = checkFile("script", episodeArtifact(slug, "script.md"), 50);
    const structured = checkFile("script_json", episodeArtifact(slug, "script.json"), 20);
    const validation = checkFile("script_validation", episodeArtifact(slug, "script-validation.json"), 20);
    files = [item.relativePath, structured.relativePath, validation.relativePath];
    const wordCount = readArtifact(item.relativePath).trim().split(/\s+/).filter(Boolean).length;
    add("script_contract", item.exists && structured.exists && validation.exists && wordCount >= 20, `${wordCount} words; script.md, script.json, and script-validation.json are required.`);
  } else if (stage === "script_review") {
    const script = checkFile("approved_script_candidate", episodeArtifact(slug, "script.md"), 50);
    const review = checkFile("script_review_report", episodeArtifact(slug, "script_review.md"), 50);
    const structured = checkFile("script_json", episodeArtifact(slug, "script.json"), 20);
    const validation = checkFile("script_validation", episodeArtifact(slug, "script-validation.json"), 20);
    files = [script.relativePath, review.relativePath, structured.relativePath, validation.relativePath];
    const report = readArtifact(review.relativePath);
    const pass = /\bverdict\b[\s\S]{0,140}\bpass\b/i.test(report) || /^\s*(?:#{1,4}\s*)?(?:verdict|result)\s*:?\s*\*{0,2}pass\b/im.test(report);
    add("script_and_review", script.exists && review.exists && pass, !review.exists ? "script_review.md is missing or empty." : pass ? "Script review report records a PASS verdict." : "Script review report does not record a PASS verdict.");
  } else if (stage === "visual_direction") {
    const item = checkFile("storyboard", episodeArtifact(slug, "storyboard.md"), 100);
    files = [item.relativePath];
    add("storyboard", item.exists, item.exists ? "storyboard.md exists." : "storyboard.md is missing or empty.");
  } else if (stage === "scene_generation") {
    const notes = checkFile("scene_plan", episodeArtifact(slug, "scene_generation.md"), 50);
    const beats = checkFile("beats_contract", episodeArtifact(slug, "beats.json"), 20);
    files = [notes.relativePath, beats.relativePath];
    let validJson = false;
    let beatCount = 0;
    try {
      const parsed = JSON.parse(readArtifact(beats.relativePath)) as { beats?: unknown[]; scenes?: unknown[] };
      const entries = Array.isArray(parsed.beats) ? parsed.beats : Array.isArray(parsed.scenes) ? parsed.scenes : [];
      beatCount = entries.length;
      validJson = beatCount > 0;
    } catch {
      validJson = false;
    }
    add("beats_contract", notes.exists && beats.exists && validJson, validJson ? `Valid beats contract with ${beatCount} scene(s).` : "scene_generation.md and valid beats.json with at least one beat are required.");
  } else if (stage === "tts_generation") {
    const directory = safeResolve(REPO_ROOT, "episodes", slug);
    const rootCandidates = fs.existsSync(directory)
      ? fs.readdirSync(directory).filter((name) => /(?:narration|voice)[^/]*\.(?:mp3|wav)$/i.test(name)).map((name) => episodeArtifact(slug, name))
      : [];
    const localTtsDir = path.join(directory, "tts");
    const localCandidates = fs.existsSync(localTtsDir)
      ? fs.readdirSync(localTtsDir, { withFileTypes: true }).filter((entry) => entry.isDirectory()).flatMap((entry) => [
        `episodes/${slug}/tts/${entry.name}/narration.wav`,
        `episodes/${slug}/tts/${entry.name}/narration.mp3`,
      ])
      : [];
    const candidates = [...rootCandidates, ...localCandidates].filter((file) => isNonEmptyArtifact(file, 1024));
    const newest = candidates.sort((a, b) => fs.statSync(safeResolve(REPO_ROOT, b)).mtimeMs - fs.statSync(safeResolve(REPO_ROOT, a)).mtimeMs)[0];
    files = newest ? [newest] : [];
    if (newest) {
      const folder = path.posix.dirname(newest);
      files.push(`${folder}/narration-alignment.json`, `${folder}/tts-metadata.json`);
      if (newest.endsWith("narration.wav")) files.push(`${folder}/vo.gen.ts`);
    }
    const mediaDir = safeResolve(REPO_ROOT, "media", "projects", slug);
    const mediaAudio = fs.existsSync(mediaDir)
      ? fs.readdirSync(mediaDir).filter((name) => /^narration-.*\.(?:mp3|wav)$/i.test(name)).map((name) => `media/projects/${slug}/${name}`)
      : [];
    const latestMediaAudio = mediaAudio.sort((a, b) => fs.statSync(safeResolve(REPO_ROOT, b)).mtimeMs - fs.statSync(safeResolve(REPO_ROOT, a)).mtimeMs)[0];
    if (latestMediaAudio) files.push(latestMediaAudio);
    for (const reported of job?.outputFiles ?? []) {
      if (reported.startsWith(`media/projects/${slug}/`) && isNonEmptyArtifact(reported)) files.push(reported);
    }
    const valid = files.length > 0 && files.every((file) => isNonEmptyArtifact(file));
    add("narration_audio_and_alignment", valid, valid ? `Measured narration and required timing artifacts exist: ${files.join(", ")}.` : files.length ? `Required local narration alignment artifact is missing: ${files.join(", ")}.` : "No non-empty narration audio artifact was produced.");
  } else if (stage === "remotion_implementation") {
    const meta = getEpisodeMeta(slug);
    const composition = listRemotionCompositions().find((item) => item.id === meta?.compositionId);
    const sourceFile = composition?.file ? path.relative(REPO_ROOT, safeResolve(path.join(REPO_ROOT, "remotion"), composition.file)) : "";
    const exists = !!composition && (!sourceFile || isNonEmptyArtifact(sourceFile, 50));
    files = sourceFile ? [sourceFile] : [];
    add("composition_registered", exists, exists ? `Composition '${meta?.compositionId}' is registered${sourceFile ? ` in ${sourceFile}` : ""}.` : `Composition '${meta?.compositionId}' is missing from remotion/src/shots.manifest.json or its source file is missing.`);
  } else if (stage === "video_rendering") {
    const reported = job?.outputFiles ?? [];
    const recent = loadState().renders.find((render) => render.episodeSlug === slug && render.status === "completed")?.outputFile;
    files = [...new Set([...reported, ...(recent ? [recent] : [])])].filter((file) => isNonEmptyArtifact(file));
    add("render_output", files.length > 0, files.length ? `Rendered output exists: ${files[0]}.` : "Render job completed without a non-empty output file.");
  } else if (stage === "quality_assurance") {
    const json = checkFile("qa_json", episodeArtifact(slug, "qa-report.json"), 20);
    const markdown = checkFile("qa_markdown", episodeArtifact(slug, "qa-report.md"), 50);
    files = [json.relativePath, markdown.relativePath];
    let status = "";
    try {
      const parsed = JSON.parse(readArtifact(json.relativePath)) as { status?: string; final_decision?: string };
      status = String(parsed.status ?? parsed.final_decision ?? "").toUpperCase();
    } catch {
      status = readArtifact(markdown.relativePath).match(/(?:status|verdict|decision)\s*:?\s*\*{0,2}(PASS|FAIL|NEEDS_REVIEW)/i)?.[1]?.toUpperCase() ?? "";
    }
    const passed = json.exists && markdown.exists && status === "PASS";
    add("qa_decision", passed, passed ? "Technical and semantic QA report records PASS." : `QA output must include both reports and a final PASS decision; observed '${status || "unknown"}'.`);
  } else if (stage === "seo_generation") {
    const item = checkFile("seo_metadata", episodeArtifact(slug, "seo.md"), 20);
    files = [item.relativePath];
    const content = readArtifact(item.relativePath);
    const headings = [...content.matchAll(/^#{1,3}\s+(.+)$/gm)].map((match) => match[1].trim().toLowerCase());
    const titleIndex = headings.indexOf("seo title");
    const tagsIndex = headings.indexOf("youtube tags");
    const tagBlock = tagsIndex >= 0 ? content.split(/^#{1,3}\s+youtube tags\s*$/im)[1]?.split(/^#{1,3}\s+/m)[0]?.trim() ?? "" : "";
    const valid = item.exists && headings.length === 2 && titleIndex === 0 && tagsIndex === 1 && tagBlock.length > 0 && tagBlock.length < 500;
    add("seo_contract", valid, valid ? `Exactly two sections; tags use ${tagBlock.length}/500 characters.` : `Expected SEO Title and YouTube Tags only, with fewer than 500 tag characters; found headings: ${headings.join(", ") || "none"}.`);
  }

  const failed = checks.filter((item) => item.status === "FAIL");
  return { valid: failed.length === 0, files: files.filter((file) => isNonEmptyArtifact(file)), checks, message: failed.map((item) => `${item.id}: ${item.evidence}`).join(" ") };
}

function startStage(slug: string, stage: PipelineStageId, customPrompt?: string) {
  const meta = getEpisodeMeta(slug);
  if (!meta) throw new Error(`Episode '${slug}' not found`);

  if (stage === "tts_generation") return runTtsGeneration({ slug, text: readEpisodeFile(slug, "script.md") });
  if (stage === "video_rendering") return runRemotionRender({ slug, compositionId: meta.compositionId });

  const agent = AGENT_BY_STAGE[stage];
  if (!agent) throw new Error(`No production agent configured for '${stage}'`);
  const routedModel = modelForStage(stage, loadState().settings);
  const stageInstructions: Partial<Record<PipelineStageId, string>> = {
    research: "Verify factual claims with reliable sources and maintain a claim/source ledger with source URLs, dates, and uncertainty notes in research.md. Treat brief.md as immutable; write only research.md for this stage.",
    script_writing: "Write natural American English narration in script.md, with a concrete opening and a 75–115 word target for a 35–45 second Short. Do not invent research claims.",
    script_review: "Review and correct script.md against the project rules. Preserve approved wording. Keep a dedicated Voiceover (Final) or Narration section containing only spoken lines. Save script_review.md with a clear PASS, FAIL, or NEEDS_REVIEW verdict.",
    visual_direction: "Create a timed vertical 9:16 storyboard in storyboard.md, mapping every narration beat to visible action, camera, transition and concise on-screen text.",
    scene_generation: "Prepare an original scene/asset plan in scene_generation.md and a valid structured beats.json with at least one beat. Reuse local components/assets and record asset provenance.",
    remotion_implementation: (() => {
      const ttsFiles = loadWorkflowState(meta.slug).stages.tts_generation?.output_files ?? [];
      const audioAsset = ttsFiles.find((file) => file.startsWith(`media/projects/${meta.slug}/narration-`) && /\.(?:wav|mp3)$/i.test(file));
      const alignmentFile = ttsFiles.find((file) => file.endsWith("narration-alignment.json"));
      let measuredDuration = "unknown";
      if (alignmentFile && isNonEmptyArtifact(alignmentFile)) {
        try {
          measuredDuration = String((JSON.parse(readArtifact(alignmentFile)) as { duration_seconds?: number }).duration_seconds ?? "unknown");
        } catch {
          measuredDuration = "unavailable (alignment JSON is invalid)";
        }
      }
      return `Implement the episode in the existing Remotion architecture. Export a compositionConfig whose id is exactly '${meta.compositionId}'. Use the measured narration timing from ${alignmentFile ?? `episodes/${meta.slug}/tts/*/narration-alignment.json`} (duration: ${measuredDuration}s). Include the actual narration asset ${audioAsset ?? `media/projects/${meta.slug}/narration-<content-hash>.wav`} in the Remotion composition with <Audio src={staticFile("${audioAsset ?? `projects/${meta.slug}/narration-<content-hash>.wav`}")} /> and align the composition length to its measured duration. Keep any SFX/music mixed below narration and never duplicate the voice stream. Follow the storyboard; do not render because the next pipeline stage handles rendering.`;
    })(),
    quality_assurance: `Read episodes/${slug}/qa-report.json and qa-report.md from the deterministic FFprobe/FFmpeg gate, then inspect the actual latest render and representative evidence frames. Update both reports with evidence for motion, voice, factual accuracy, and narration-to-visual alignment. Set final status to PASS only if every required check is evidenced; otherwise use FAIL or NEEDS_REVIEW. Do not rerun deterministic checks without reason.`,
    seo_generation: "Save seo.md with exactly two sections in this order: SEO Title and YouTube Tags. Keep tags under 500 characters including commas and spaces.",
  };
  const taskPrompt = customPrompt || `Run stage '${stage}' for episode '${meta.slug}' (Topic: ${meta.topic}). ${stageInstructions[stage] ?? "Follow the repository production rules."} Save outputs in episodes/${meta.slug}/ and follow AGENTS.md plus docs/channel-bible.md.`;
  const prompt = `${taskPrompt}\n\nAutomated-stage rules: Work synchronously in this one run. Do not launch or delegate to subagents/background agents, and do not call background_wait. Finish when this stage's required artifacts are written and checked. Do not edit episode.json or workflow.json; the Studio pipeline controller owns stage state.`;
  return runOpenCodeStage({ slug, stage, agent, prompt, model: routedModel.model });
}

function waitForJob(jobId: string): Promise<JobRecord> {
  return new Promise((resolve, reject) => {
    const initial = jobManager.getJob(jobId);
    if (!initial) return reject(new Error(`Production job '${jobId}' disappeared`));
    if (TERMINAL_STATUSES.has(initial.status)) return resolve(initial);

    const onUpdate = (job: JobRecord) => {
      if (job.id !== jobId || !TERMINAL_STATUSES.has(job.status)) return;
      jobManager.off("job:update", onUpdate);
      resolve(job);
    };
    jobManager.on("job:update", onUpdate);
    const latest = jobManager.getJob(jobId);
    if (latest && TERMINAL_STATUSES.has(latest.status)) {
      jobManager.off("job:update", onUpdate);
      resolve(latest);
    }
  });
}

function jobFailureDetail(job: JobRecord): string {
  const detailedError = [...job.logs].reverse().find((line) => /\b(error|failed|insufficient|rate limit|missing id|not found|timeout)\b/i.test(line));
  if (detailedError) return detailedError.replace(/^.*?\bError:\s*/i, "").trim();
  return job.error ?? job.status;
}

export function stageIsCached(slug: string, stage: PipelineStageId, settings: StudioSettings): boolean {
  const meta = getEpisodeMeta(slug);
  if (meta?.stages[stage] === "failed" && TIMEOUT_RECOVERABLE_STAGES.has(stage)) {
    const workflow = loadWorkflowState(slug);
    const failedRecord = workflow.stages[stage];
    const currentHash = stageInputHash(slug, stage, settings);
    const hashStillMatches = failedRecord?.input_hash === currentHash;
    const compatibleResearchBrief = stage === "research" && researchBriefMatchesEpisode(slug);
    if (failedRecord?.status === "failed" && /timed out|process exceeded .*ms/i.test(failedRecord.error ?? "") && (hashStillMatches || compatibleResearchBrief)) {
      if (stage === "script_writing" && isNonEmptyArtifact(episodeArtifact(slug, "script.md"), 50)) {
        try { writeScriptArtifacts(slug); } catch { /* Re-run this stage if the partial script cannot be normalized. */ }
      }
      const recovered = validateStageArtifacts(slug, stage);
      if (recovered.valid && recovered.files.length > 0) {
        recordStageFinish(slug, stage, { status: "completed", outputFiles: recovered.files, validations: recovered.checks, inputHash: currentHash });
        updateEpisodeMeta(slug, { stages: { ...meta.stages, [stage]: "completed" } });
        return true;
      }
    }
  }
  if ((stage === "script_writing" || stage === "script_review") && scriptApprovalIsCurrent(slug)) {
    const files = ["script.md", "script_review.md", "script.json", "script-validation.json"]
      .map((name) => episodeArtifact(slug, name)).filter((file) => isNonEmptyArtifact(file));
    if (files.includes(episodeArtifact(slug, "script.md"))) {
      recordStageSkipped(slug, stage, stageInputHash(slug, stage, settings), files);
      if (meta && meta.stages[stage] !== "completed") updateEpisodeMeta(slug, { stages: { ...meta.stages, [stage]: "completed" } });
      return true;
    }
  }
  if (!meta || meta.stages[stage] !== "completed") return false;
  const output = validateStageArtifacts(slug, stage);
  if (!output.valid || output.files.length === 0) return false;
  const state = loadWorkflowState(slug);
  const record = state.stages[stage];
  if (!record) {
    recordStageSkipped(slug, stage, stageInputHash(slug, stage, settings), output.files);
    return true;
  }
  if (record.status !== "completed" || (record.input_hash && record.input_hash !== stageInputHash(slug, stage, settings))) return false;
  if (!outputsExist(record.output_files)) return false;
  recordStageSkipped(slug, stage, stageInputHash(slug, stage, settings), output.files);
  return true;
}

async function failPipelineStage(slug: string, stage: PipelineStageId, parent: JobRecord, detail: string, child?: JobRecord, files: string[] = []) {
  const meta = getEpisodeMeta(slug);
  if (meta) updateEpisodeMeta(slug, { stages: { ...meta.stages, [stage]: child?.status === "cancelled" ? "cancelled" : "failed" } });
  recordStageFinish(slug, stage, {
    status: child?.status === "cancelled" ? "failed" : "failed",
    outputFiles: files,
    error: detail,
    validations: [{ id: "stage_execution", status: "FAIL", evidence: detail }],
    jobId: child?.id,
  });
  if (jobManager.getJob(parent.id)?.status !== "running") return;
  if (child?.status === "cancelled") jobManager.finishJob(parent.id, "cancelled", `Cancelled during ${stage.replace(/_/g, " ")}`);
  else {
    jobManager.appendLog(parent.id, `[pipeline] Stopped at ${stage.replace(/_/g, " ")}: ${detail}`);
    jobManager.finishJob(parent.id, "failed", `Pipeline stopped at ${stage.replace(/_/g, " ")}: ${detail}`);
  }
}

async function executePipeline(slug: string, parent: JobRecord, remainingStages: readonly PipelineStageId[], finalizeEpisode = true, customPrompt?: string) {
  try {
    for (const stage of remainingStages) {
      if (jobManager.getJob(parent.id)?.status !== "running") return;

      const settings = loadState().settings;
      const inputHash = stageInputHash(slug, stage, settings);
      if (stageIsCached(slug, stage, settings)) {
        jobManager.appendLog(parent.id, `[pipeline] Skipped ${stage.replace(/_/g, " ")} — input fingerprint and required artifacts are valid.`);
        continue;
      }

      const label = stage.replace(/_/g, " ");
      jobManager.updateJob(parent.id, { stage, title: `${slug}: ${label}` });
      jobManager.appendLog(parent.id, `[pipeline] Starting ${label}`);
      if (stage === "script_writing" || stage === "script_review") archiveEpisodeScriptVersion(slug, `before ${label}`);
      recordStageStart(slug, stage, inputHash, undefined, stage === "tts_generation" || stage === "video_rendering" ? "local-tool" : "opencode");

      if (stage === "quality_assurance") {
        const technicalJob = runTechnicalQa({ slug, targetRuntime: getEpisodeMeta(slug)?.targetRuntime });
        jobManager.setPipelineChild(parent.id, technicalJob.id);
        jobManager.appendLog(parent.id, "[pipeline] Running deterministic FFprobe/FFmpeg QA before semantic review.");
        const technicalResult = await waitForJob(technicalJob.id);
        jobManager.clearPipelineChild(parent.id, technicalJob.id);
        if (technicalResult.status !== "completed") {
          const failureDetail = jobFailureDetail(technicalResult);
          await failPipelineStage(slug, stage, parent, `Technical QA failed: ${failureDetail}`, technicalResult, [episodeArtifact(slug, "qa-report.json"), episodeArtifact(slug, "qa-report.md")].filter((file) => isNonEmptyArtifact(file)));
          return;
        }
        jobManager.appendLog(parent.id, "[pipeline] Technical QA passed; continuing to semantic media review.");
      }

      let child: JobRecord;
      let result: JobRecord;
      let retryNumber = 0;
      let recoveredInputHash: string | undefined;
      const policy = retryPolicy();
      while (true) {
        if (jobManager.getJob(parent.id)?.status !== "running") return;
        child = startStage(slug, stage, remainingStages.length === 1 ? customPrompt : undefined);
        jobManager.setPipelineChild(parent.id, child.id);
        result = await waitForJob(child.id);
        jobManager.clearPipelineChild(parent.id, child.id);
        if (result.status === "completed") break;

        const failureDetail = jobFailureDetail(result);
        if (isTimeoutFailure(result) && TIMEOUT_RECOVERABLE_STAGES.has(stage)) {
          const currentInputHash = stageInputHash(slug, stage, loadState().settings);
          const inputsStillCompatible = currentInputHash === inputHash
            || (stage === "research" && researchBriefMatchesEpisode(slug));
          if (stage === "script_writing" && isNonEmptyArtifact(episodeArtifact(slug, "script.md"), 50)) {
            try { writeScriptArtifacts(slug); } catch { /* Leave the stage failed when the script is incomplete. */ }
          }
          const recovered = validateStageArtifacts(slug, stage);
          if (inputsStillCompatible && recovered.valid && recovered.files.length > 0) {
            jobManager.appendLog(result.id, `[recovery] Process timed out, but stage artifacts passed validation: ${recovered.message}`);
            jobManager.finishJob(result.id, "completed", undefined, recovered.files);
            result = jobManager.getJob(result.id) ?? { ...result, status: "completed", outputFiles: recovered.files, error: undefined };
            recoveredInputHash = currentInputHash;
            jobManager.appendLog(parent.id, `[pipeline] Recovered ${label} after timeout because its saved artifacts passed validation.`);
            break;
          }
        }
        const failureContext = `${failureDetail}\n${result.error ?? ""}\n${result.logs.join("\n")}`;
        if (retryNumber < policy.limit && isRetryableTransientFailure(failureContext)) {
          retryNumber += 1;
          const delayMs = policy.baseDelayMs * 2 ** (retryNumber - 1);
          recordStageRetry(slug, stage, failureDetail, result.id);
          jobManager.appendLog(parent.id, `[pipeline] Transient error in ${label}; retry ${retryNumber}/${policy.limit} after ${Math.ceil(delayMs / 1000)}s.`);
          await waitForRetry(delayMs);
          recordStageStart(slug, stage, inputHash, undefined, stage === "tts_generation" || stage === "video_rendering" ? "local-tool" : "opencode");
          continue;
        }
        await failPipelineStage(slug, stage, parent, failureDetail, result);
        return;
      }

      if (stage === "script_writing" || stage === "script_review") writeScriptArtifacts(slug);
      const validation = validateStageArtifacts(slug, stage, result);
      if (!validation.valid) {
        const failureDetail = `Command exited successfully but required outputs failed validation: ${validation.message}`;
        jobManager.finishJob(result.id, "failed", failureDetail);
        if (stage === "script_review") {
          const approvalPath = safeResolve(REPO_ROOT, "episodes", slug, "approval.json");
          writeAtomic(approvalPath, JSON.stringify({ status: "needs_review", version_hash: null, approved_at: null, approved_by: null, reason: failureDetail }, null, 2));
        }
        await failPipelineStage(slug, stage, parent, failureDetail, { ...result, status: "failed" }, validation.files);
        return;
      }

      if (stage === "script_review") {
        archiveEpisodeScriptVersion(slug, "final script review PASS");
        approveEpisodeScript(slug, "automated-script-review", "automatic-after-pass");
        validation.files.push(episodeArtifact(slug, "approval.json"), episodeArtifact(slug, "script-version-history.json"));
      }

      recordStageFinish(slug, stage, {
        status: "completed",
        outputFiles: validation.files,
        validations: validation.checks,
        jobId: result.id,
        inputHash: recoveredInputHash,
      });
      const meta = getEpisodeMeta(slug);
      if (meta) updateEpisodeMeta(slug, { stages: { ...meta.stages, [stage]: "completed" } });
      jobManager.appendLog(parent.id, `[pipeline] Completed ${label}; validated ${validation.files.length} output artifact(s).`);
    }

    if (jobManager.getJob(parent.id)?.status !== "running") return;
    const meta = getEpisodeMeta(slug);
    if (meta) {
      updateEpisodeMeta(slug, finalizeEpisode
        ? { status: "completed", stages: { ...meta.stages, completed: "completed" } }
        : { status: "in_progress", stages: { ...meta.stages, completed: "pending" } });
    }
    jobManager.updateJob(parent.id, { stage: "completed", title: finalizeEpisode ? `${slug}: production complete` : `${slug}: selected stage complete` });
    jobManager.appendLog(parent.id, finalizeEpisode ? "[pipeline] All production stages completed" : "[pipeline] Selected stage completed and its outputs were validated.");
    jobManager.finishJob(parent.id, "completed");
  } catch (error) {
    const parentJob = jobManager.getJob(parent.id);
    if (parentJob?.status === "running") {
      const reason = error instanceof Error ? error.message : String(error);
      jobManager.appendLog(parent.id, `[pipeline] ${reason}`);
      jobManager.finishJob(parent.id, "failed", reason);
      if (parentJob.stage && AUTOMATED_STAGES.includes(parentJob.stage as PipelineStageId)) {
        const failedStage = parentJob.stage as PipelineStageId;
        const meta = getEpisodeMeta(slug);
        if (meta) updateEpisodeMeta(slug, { stages: { ...meta.stages, [failedStage]: "failed" } });
        recordStageFinish(slug, failedStage, { status: "failed", error: reason, validations: [{ id: "stage_execution", status: "FAIL", evidence: reason }] });
      }
    }
  } finally {
    activeEpisodes.delete(slug);
  }
}

export function runProductionPipeline(slug: string) {
  const meta = getEpisodeMeta(slug);
  if (!meta) throw new Error(`Episode '${slug}' not found`);
  if (activeEpisodes.has(slug)) throw new Error(`Production is already running for '${slug}'`);
  const settings = loadState().settings;
  const remainingStages = AUTOMATED_STAGES.filter((stage) => !stageIsCached(slug, stage, settings));
  if (remainingStages.length === 0) throw new Error(`Production is already complete for '${slug}'`);
  activeEpisodes.add(slug);

  let parent: JobRecord | undefined;
  try {
    parent = jobManager.createJob({ episodeSlug: slug, category: "pipeline", title: `${slug}: automated production` });
    updateEpisodeMeta(slug, { status: "in_progress", stages: { ...meta.stages, completed: "pending" } });
    jobManager.appendLog(parent.id, `[pipeline] Queued ${remainingStages.length} stages after validating existing checkpoints.`);
    void executePipeline(slug, parent, remainingStages);
    return parent;
  } catch (error) {
    activeEpisodes.delete(slug);
    if (parent?.status === "running") jobManager.finishJob(parent.id, "failed", error instanceof Error ? error.message : String(error));
    throw error;
  }
}

export function runProductionStage(slug: string, stage: PipelineStageId, prompt?: string) {
  const meta = getEpisodeMeta(slug);
  if (!meta) throw new Error(`Episode '${slug}' not found`);
  if (!AUTOMATED_STAGES.includes(stage)) throw new Error(`Stage '${stage}' cannot be run directly`);
  if (activeEpisodes.has(slug)) throw new Error(`Production is already running for '${slug}'`);

  const dependencies = STAGE_DEPENDENCIES[stage] ?? [];
  const missingDependencies = dependencies.filter((dependency) => !stageIsCached(slug, dependency, loadState().settings));
  if (missingDependencies.length) {
    throw new Error(`Cannot run '${stage}' yet; complete or restore these dependencies first: ${missingDependencies.join(", ")}`);
  }
  if (stageIsCached(slug, stage, loadState().settings)) {
    throw new Error(`Stage '${stage}' already has valid cached outputs. Resume the pipeline to continue from the next unfinished stage.`);
  }

  activeEpisodes.add(slug);
  let parent: JobRecord | undefined;
  try {
    parent = jobManager.createJob({ episodeSlug: slug, category: "pipeline", stage, title: `${slug}: ${stage.replace(/_/g, " ")}` });
    updateEpisodeMeta(slug, { status: "in_progress", stages: { ...meta.stages, completed: "pending" } });
    void executePipeline(slug, parent, [stage], false, prompt);
    return parent;
  } catch (error) {
    activeEpisodes.delete(slug);
    if (parent?.status === "running") jobManager.finishJob(parent.id, "failed", error instanceof Error ? error.message : String(error));
    throw error;
  }
}
