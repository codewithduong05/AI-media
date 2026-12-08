import { spawn, type ChildProcess } from "node:child_process";
import { EventEmitter } from "node:events";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { loadState, saveState, redactSecrets, REPO_ROOT, type JobCategory, type JobRecord } from "./store.ts";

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

const ALLOWED_BINARIES = new Set(["opencode", "edge-tts", "node", "ffmpeg", "ffprobe"]);

class JobManager extends EventEmitter {
  private activeProcesses = new Map<string, ChildProcess>();
  private pipelineChildren = new Map<string, string>();

  listJobs(): JobRecord[] {
    return loadState().jobs.slice().reverse();
  }

  getJob(id: string): JobRecord | undefined {
    return loadState().jobs.find((j) => j.id === id);
  }

  updateJob(id: string, patch: Partial<Pick<JobRecord, "stage" | "title">>) {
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
  }): JobRecord {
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
    const clean = redactSecrets(line);
    const state = loadState();
    const job = state.jobs.find((j) => j.id === jobId);
    if (!job) return;
    job.logs.push(clean);
    if (job.logs.length > 1000) {
      job.logs = job.logs.slice(-1000);
    }
    saveState(state);
    this.emit("job:log", { jobId, line: clean });
  }

  finishJob(jobId: string, status: "completed" | "failed" | "cancelled", error?: string, outputFiles?: string[]) {
    const state = loadState();
    const job = state.jobs.find((j) => j.id === jobId);
    if (!job) return;
    job.status = status;
    job.completedAt = new Date().toISOString();
    job.durationMs = new Date(job.completedAt).getTime() - new Date(job.startedAt).getTime();
    if (error) job.error = redactSecrets(error);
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
    onSuccess?: () => string[] | Promise<string[]>;
  }): Promise<{ code: number | null }> {
    if (!ALLOWED_BINARIES.has(params.bin)) {
      this.finishJob(params.jobId, "failed", `Disallowed binary: ${params.bin}`);
      return Promise.resolve({ code: 1 });
    }

    return new Promise((resolve) => {
      this.appendLog(params.jobId, `$ ${params.bin} ${params.args.join(" ")}`);
      const child = spawn(params.bin, params.args, {
        cwd: params.cwd,
        env: { ...process.env, ...loadAuthEnv() },
        stdio: ["ignore", "pipe", "pipe"],
      });

      this.activeProcesses.set(params.jobId, child);

      let timer: NodeJS.Timeout | undefined;
      let timedOut = false;
      if (params.timeoutMs) {
        timer = setTimeout(() => {
          timedOut = true;
          this.appendLog(params.jobId, `[timeout] Process exceeded ${params.timeoutMs}ms, terminating...`);
          child.kill("SIGTERM");
        }, params.timeoutMs);
      }

      const handleData = (chunk: Buffer) => {
        const lines = chunk.toString("utf-8").split(/\r?\n/);
        for (const l of lines) {
          if (l.trim()) this.appendLog(params.jobId, l);
        }
      };

      child.stdout?.on("data", handleData);
      child.stderr?.on("data", handleData);

      child.on("error", (err) => {
        if (timer) clearTimeout(timer);
        this.finishJob(params.jobId, "failed", err.message);
        resolve({ code: 1 });
      });

      child.on("close", async (code, signal) => {
        if (timer) clearTimeout(timer);
        const current = this.getJob(params.jobId);
        if (current?.status === "cancelled") {
          resolve({ code });
          return;
        }
        if (code === 0) {
          try {
            const outputs = params.onSuccess ? await params.onSuccess() : undefined;
            this.finishJob(params.jobId, "completed", undefined, outputs);
          } catch (e) {
            this.finishJob(params.jobId, "failed", e instanceof Error ? e.message : String(e));
          }
        } else if (timedOut) {
          this.finishJob(params.jobId, "failed", `Timed out after ${params.timeoutMs}ms`);
        } else {
          this.finishJob(
            params.jobId,
            "failed",
            signal ? `Terminated by signal ${signal}` : `Exited with code ${code}`
          );
        }
        resolve({ code });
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
    this.appendLog(jobId, "[cancelled] Sending SIGTERM...");
    child.kill("SIGTERM");
    setTimeout(() => {
      if (child.exitCode === null && child.signalCode === null) child.kill("SIGKILL");
    }, 3000);
    this.finishJob(jobId, "cancelled", "Cancelled by user");
    return true;
  }
}

export const jobManager = new JobManager();
