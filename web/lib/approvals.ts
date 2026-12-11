/**
 * Canonical approval targets.
 *
 * B-30: render approvals used to be recorded against three different strings
 * (job args, bare slug, safety report path), so a human "Xác nhận render" could
 * never satisfy the job gate. Both the Safety Desk and /api/jobs now derive the
 * target from the same helper: the script slug.
 */

export function renderApprovalTarget(input: string): string {
  const value = (input ?? "").trim();
  if (!value) return "";
  // Accept both "reports/youtube-safety/<date>/<slug>.md" and "<slug> production".
  const fileName = value.split(/[\\/]/).pop() ?? value;
  const withoutExt = fileName.replace(/\.md$/i, "");
  const slug = withoutExt.trim().split(/\s+/)[0];
  return slug;
}
