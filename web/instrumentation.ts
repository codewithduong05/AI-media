/**
 * B-33: run job recovery once, explicitly, when the Next server boots.
 * The runner no longer performs recovery as an import side effect, so `next
 * build`, HMR and route imports can never mark a live long-running render as
 * failed.
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { recoverJobs } = await import("./lib/runner");
  const { recovered } = recoverJobs();
  if (recovered > 0) {
    console.warn(`[runner] recovered ${recovered} job(s) without a live child process`);
  }
}
