import { spawn, type ChildProcess } from "node:child_process";
import { EventEmitter } from "node:events";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { loadState, saveState, redactSecrets, REPO_ROOT, type JobCategory, type JobRecord } from "./store.ts";
import { mergeTokenUsage, parseOpenCodeUsageEvent, recordUsageInState, type UsageDelta } from "./usage.ts";

function loadAuthEnv(): Record<string, string> {
  const authPath = path.join(REPO_ROOT, "studio", "data", "opencode-auth.json");
  if (!fs.existsSync(authPath)) return {};
  try {
    const raw = JSON.parse(fs.readFileSync(authPath, "utf-8")) as Record<string, string>;
    const env: Record<string, string> = {};
    if (raw.openrouter) env.OPENROUTER_API_KEY = raw.openrouter;
    if (raw.google) {
      env.GOOGLE_GENERATIVE_AI_API_KEY = raw.google;
      env.GEMINI_API_KEY = raw.google;
    }
    if (raw.openai) env.OPENAI_API_KEY = raw.openai;
    if (raw["302ai"]) env.AI_302_API_KEY = raw["302ai"];
    return env;
  } catch {
    return {};
  }
}

const ALLOWED_BINARIES = new Set(["opencode", "edge-tts", "node", "python", "python3", "ffmpeg", "ffprobe"]);

function signalProcessTree(child: ChildProcess, signal: NodeJS.Signals) {
  if (process.platform !== "win32" && child.pid) {
    try {
      process.kill(-child.pid, signal);
      return;
    } catch {
      // The process group may already have exited; fall back to the direct child.
    }
  }
  try {
    child.kill(signal);
  } catch {
    // The process exited between the status check and signal delivery.
  }
}

class JobManager extends EventEmitter {
  private activeProcesses = new Map<string, ChildProcess>();
  private pipelineChildren = new Map<string, string>();
  private pendingLogs = new Map<string, string[]>();
  private pendingUsage = new Map<string, UsageDelta[]>();
  private persistTimer: NodeJS.Timeout | undefined;

  private flushPendingLogs() {
    if (this.persistTimer) clearTimeout(this.persistTimer);
    this.persistTimer = undefined;
    if (this.pendingLogs.size === 0 && this.pendingUsage.size === 0) return;

    const pending = this.pendingLogs;
    const pendingUsage = this.pendingUsage;
    this.pendingLogs = new Map();
    this.pendingUsage = new Map();
    const state = loadState();
    for (const jobId of new Set([...pending.keys(), ...pendingUsage.keys()])) {
      const job = state.jobs.find((item) => item.id === jobId);
      if (!job) continue;
      job.logs.push(...(pending.get(jobId) ?? []));
      if (job.logs.length > 1000) job.logs = job.logs.slice(-1000);
      for (const delta of pendingUsage.get(jobId) ?? []) {
        const now = new Date().toISOString();
        job.tokenUsage = mergeTokenUsage(job.tokenUsage, delta, now);
        recordUsageInState(state, job, delta, now);
      }
    }
    saveState(state);
  }

  private scheduleLogFlush() {
    if (this.persistTimer) return;
    this.persistTimer = setTimeout(() => this.flushPendingLogs(), 250);
    this.persistTimer.unref?.();
  }

  listJobs(): JobRecord[] {
    return loadState().jobs.slice().reverse();
  }

  getJob(id: string): JobRecord | undefined {
    return loadState().jobs.find((j) => j.id === id);
  }

  updateJob(id: string, patch: Partial<Pick<JobRecord, "stage" | "title" | "pid" | "model">>) {
    this.flushPendingLogs();
    const state = loadState();
    const job = state.jobs.find((j) => j.id === id);
    if (!job) return;
    Object.assign(job, patch);
    saveState(state);
    this.emit("job:update", job);
  }

  setPipelineChild(parentId: string, childId: string) {
    this.pipelineChildren.set(parentId, childId);
  }

  clearPipelineChild(parentId: string, childId: string) {
    if (this.pipelineChildren.get(parentId) === childId) {
      this.pipelineChildren.delete(parentId);
    }
  }

  createJob(params: {
    episodeSlug?: string;
    stage?: string;
    category: JobCategory;
    title: string;
    model?: string;
  }): JobRecord {
    this.flushPendingLogs();
    const state = loadState();
    const job: JobRecord = {
      id: crypto.randomUUID(),
      episodeSlug: params.episodeSlug,
      stage: params.stage,
      category: params.category,
      title: params.title,
      status: "running",
      startedAt: new Date().toISOString(),
      logs: [],
      model: params.model,
    };
    state.jobs.push(job);
    if (state.jobs.length > 200) {
      state.jobs = state.jobs.slice(-200);
    }
    saveState(state);
    this.emit("job:update", job);
    return job;
  }

  appendLog(jobId: string, line: string) {
    const usage = parseOpenCodeUsageEvent(line);
    if (usage) {
      const deltas = this.pendingUsage.get(jobId) ?? [];
      deltas.push(usage);
      this.pendingUsage.set(jobId, deltas);
    }
    let displayLine = line;
    try {
      const event = JSON.parse(line) as { type?: string; event?: string; part?: any; properties?: any; error?: any };
      const eventType = String(event.type ?? event.event ?? "event");
      if (eventType === "text" && event.part?.text) displayLine = event.part.text;
      else if (/step[_-]finish/i.test(eventType) && usage) displayLine = `[model usage] ${usage.input} input + ${usage.output} output tokens`;
      else if (/^(?:tool_use|tool-call|tool_call)$/i.test(eventType)) {
        const name = event.part?.tool?.name ?? event.part?.name ?? event.part?.toolCall?.function?.name ?? event.properties?.tool?.name ?? "tool";
        displayLine = `[OpenCode tool] ${String(name).slice(0, 100)}`;
      } else if (/^(?:error|session.error)$/i.test(eventType)) {
        const message = event.error?.message ?? event.properties?.error?.message ?? event.part?.message ?? "OpenCode reported an error";
        displayLine = `[OpenCode error] ${String(message).slice(0, 1000)}`;
      } else displayLine = `[OpenCode] ${eventType}`;
    } catch {
      // Ordinary text log line.
    }
    const clean = redactSecrets(displayLine);
    const pending = this.pendingLogs.get(jobId) ?? [];
    pending.push(clean);
    this.pendingLogs.set(jobId, pending);
    this.scheduleLogFlush();
    this.emit("job:log", { jobId, line: clean });
  }

  finishJob(jobId: string, status: "completed" | "failed" | "cancelled", error?: string, outputFiles?: string[]) {
    this.flushPendingLogs();
    const state = loadState();
    const job = state.jobs.find((j) => j.id === jobId);
    if (!job) return;
    job.status = status;
    job.completedAt = new Date().toISOString();
    job.durationMs = new Date(job.completedAt).getTime() - new Date(job.startedAt).getTime();
    if (error) job.error = redactSecrets(error);
    else if (status === "completed") delete job.error;
    if (outputFiles) job.outputFiles = outputFiles;
    delete job.pid;
    saveState(state);
    this.activeProcesses.delete(jobId);
    this.emit("job:update", job);
  }

  runCommand(params: {
    jobId: string;
    bin: string;
    args: string[];
    cwd: string;
    timeoutMs?: number;
    killGraceMs?: number;
    includeAuth?: boolean;
    abortOnRepeatedLog?: { pattern: string; occurrences: number; errorMessage: string };
    onSuccess?: () => string[] | Promise<string[]>;
  }): Promise<{ code: number | null }> {
    const verifiedAbsolutePython = path.isAbsolute(params.bin)
      && /^python(?:3(?:\.\d+)*)?$/.test(path.basename(params.bin))
      && fs.existsSync(params.bin);
    if (!ALLOWED_BINARIES.has(params.bin) && !verifiedAbsolutePython) {
      this.finishJob(params.jobId, "failed", `Disallowed binary: ${params.bin}`);
      return Promise.resolve({ code: 1 });
    }

    return new Promise((resolve) => {
      this.appendLog(params.jobId, `$ ${params.bin} ${params.args.join(" ")}`);
      let child: ChildProcess;
      try {
        child = spawn(params.bin, params.args, {
          cwd: params.cwd,
          env: { ...process.env, ...(params.includeAuth === false ? {} : loadAuthEnv()) },
          stdio: ["ignore", "pipe", "pipe"],
          detached: process.platform !== "win32",
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        this.finishJob(params.jobId, "failed", message);
        resolve({ code: 1 });
        return;
      }

      this.activeProcesses.set(params.jobId, child);
      if (child.pid) this.updateJob(params.jobId, { pid: child.pid });

      let timer: NodeJS.Timeout | undefined;
      let killTimer: NodeJS.Timeout | undefined;
      let timedOut = false;
      let earlyAbortReason: string | undefined;
      let matchingLogCount = 0;
      let settled = false;
      const buffers: Record<"stdout" | "stderr", string> = { stdout: "", stderr: "" };
      const flushStream = (stream: "stdout" | "stderr", final = false) => {
        const lines = buffers[stream].split(/\r?\n/);
        buffers[stream] = final ? "" : (lines.pop() ?? "");
        for (const value of final ? lines.concat(buffers[stream]) : lines) {
          if (!value.trim()) continue;
          this.appendLog(params.jobId, value);
          if (params.abortOnRepeatedLog && !earlyAbortReason && new RegExp(params.abortOnRepeatedLog.pattern, "i").test(value)) {
            matchingLogCount += 1;
            if (matchingLogCount >= Math.max(1, params.abortOnRepeatedLog.occurrences)) {
              earlyAbortReason = params.abortOnRepeatedLog.errorMessage;
              this.appendLog(params.jobId, `[recovery] ${earlyAbortReason}; stopping OpenCode's internal retry loop so the pipeline can apply its bounded retry policy.`);
              signalProcessTree(child, "SIGTERM");
              killTimer = setTimeout(() => {
                if (child.exitCode === null && child.signalCode === null) signalProcessTree(child, "SIGKILL");
              }, params.killGraceMs ?? 5000);
            }
          }
        }
      };
      if (params.timeoutMs) {
        timer = setTimeout(() => {
          if (settled) return;
          timedOut = true;
          this.appendLog(params.jobId, `[timeout] Process exceeded ${params.timeoutMs}ms; sending SIGTERM to its process group.`);
          signalProcessTree(child, "SIGTERM");
          killTimer = setTimeout(() => {
            if (child.exitCode === null && child.signalCode === null) {
              this.appendLog(params.jobId, "[timeout] Process did not stop after SIGTERM; sending SIGKILL.");
              signalProcessTree(child, "SIGKILL");
            }
          }, params.killGraceMs ?? 5000);
        }, params.timeoutMs);
        timer.unref?.();
      }

      const handleData = (stream: "stdout" | "stderr") => (chunk: Buffer) => {
        buffers[stream] += chunk.toString("utf-8");
        flushStream(stream);
      };

      child.stdout?.on("data", handleData("stdout"));
      child.stderr?.on("data", handleData("stderr"));

      child.on("error", (err) => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        if (killTimer) clearTimeout(killTimer);
        this.finishJob(params.jobId, "failed", err.message);
        resolve({ code: 1 });
      });

      child.on("close", async (code, signal) => {
        if (timer) clearTimeout(timer);
        if (killTimer) clearTimeout(killTimer);
        flushStream("stdout", true);
        flushStream("stderr", true);
        if (settled) return;
        settled = true;
        const current = this.getJob(params.jobId);
        if (current?.status === "cancelled") {
          resolve({ code });
          return;
        }
        let resultCode = code;
        if (code === 0) {
          try {
            const outputs = params.onSuccess ? await params.onSuccess() : undefined;
            this.finishJob(params.jobId, "completed", undefined, outputs);
          } catch (e) {
            this.finishJob(params.jobId, "failed", e instanceof Error ? e.message : String(e));
            resultCode = 1;
          }
        } else if (earlyAbortReason) {
          this.finishJob(params.jobId, "failed", earlyAbortReason);
          resultCode = 1;
        } else if (timedOut) {
          this.finishJob(params.jobId, "failed", `Timed out after ${params.timeoutMs}ms`);
        } else {
          this.finishJob(
            params.jobId,
            "failed",
            signal ? `Terminated by signal ${signal}` : `Exited with code ${code}`
          );
        }
        resolve({ code: resultCode });
      });
    });
  }

  cancelJob(jobId: string): boolean {
    const activeChildId = this.pipelineChildren.get(jobId);
    if (activeChildId) {
      const cancelled = this.cancelJob(activeChildId);
      if (!cancelled) return false;
      this.finishJob(jobId, "cancelled", "Cancelled by user");
      return true;
    }

    const child = this.activeProcesses.get(jobId);
    if (!child) return false;
    this.appendLog(jobId, "[cancelled] Sending SIGTERM to the process group...");
    signalProcessTree(child, "SIGTERM");
    setTimeout(() => {
      if (child.exitCode === null && child.signalCode === null) signalProcessTree(child, "SIGKILL");
    }, 3000);
    this.finishJob(jobId, "cancelled", "Cancelled by user");
    return true;
  }
}

export const jobManager = new JobManager();
