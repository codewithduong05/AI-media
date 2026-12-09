# One-click pipeline contract (verified against command files)

| Step | Invocation / input | Observable output | Gate / adapter behavior |
|---|---|---|---|
| Scan | `/scan-news <tiktok|youtube|rss>` | `data/scans/YYYY-MM-DD/<mode>/candidates*.json`, reports; social modes use `scripts/social_scan.py` | Read only files created by this child; suffixes may be numbered. |
| Daily pack | `/daily-pack` (no positional args documented) | `data/research/daily-pack*.md`; proposes two stories | Parse separate story sections; ambiguous parse stops for human review. |
| Research | `/research-candidates` | `data/research/YYYY-MM-DD/candidates.json`; `scripts/investigation_desk.py` enforces no overwrite/status history | Existing file requires command's own safe behavior; no adapter writes candidates. |
| Verify news | `/verify-news <topic>` | CLI report/log; no machine artifact documented | Normalize only explicit status fields; otherwise needs_human_review. |
| Verify candidate | `/verify-candidate <candidate_id> [date]` | candidate JSON status/history through investigation script | Does not approve. |
| Candidate decisions | `/approve-candidate`, `/hold-candidate`, `/reject-candidate` `<candidate_id> [date]` | `candidates.json` status_history | Always human checkpoint; one item at a time. |
| Write | `/write-news <topic>` | `data/scripts/<slug>.md` | snapshot before/after; only exactly one new script may attach. |
| Safety | `/youtube-safe-check <slug|script path>` | `reports/youtube-safety/YYYY-MM-DD/<video-id>.md` | Parse GREEN/YELLOW/RED from report; missing/ambiguous stops. |
| Storyboard | `/make-storyboard <script path>` (explicit argument supported by prompt) | new JSON in `data/storyboards/` | Unique new JSON required; preserve old files. |
| Review | `/review-video <storyboard path>` | CLI report/log, no file contract | Human review checkpoint. |
| Render | `/render-video <composition-or-slug>` | output path described by CLI; no explicit path argument contract | Legacy command does not expose path; no automatic production render until explicit renderer adapter is implemented. |
| Cleanup | `/cleanup-day YYYY-MM-DD` (optional `--confirm`) | dry-run/report; destructive `--confirm` | Excluded from production pipeline. |

All commands run through `opencode run --auto --archived`. The adapter never uses a `latest` artifact alias: it snapshots allowed directories around a child, validates newly created files and hashes, and stops if attribution is ambiguous. The legacy render command does not specify storyboard/output CLI args; automatic render therefore remains a human-controlled checkpoint until a non-overwriting explicit Remotion invocation is validated.
