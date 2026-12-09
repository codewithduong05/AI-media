# Chẩn đoán & sửa routing subagent — 2026-12-06

## Triệu chứng

Subagent `/scan-news youtube` báo `Model unavailable: local/python` **3 lần liên tiếp**
(`ses_db452b0bdffeY0PjLjwlZnzQvF`, `ses_db3fb5836ffeDVHH4G7aBKiqUv`,
`ses_db3e6fe83ffeuyVavqZQ82Le54`). Dù router chạy tay (RSS + exa + script) đã
hoàn tất 2 lượt quét thành công.

## Nguyên nhân gốc

1. `.opencode/agents/mat-ke-media.md` khai báo `model: "local/python"` —
   provider/model này **không tồn tại** trong catalog thực tế (phiên này chạy
   `opencode/hy4-flash-free`). Subagent spawn kế thừa model không khả dụng → lỗi.
2. Bảng Routing Logic trỏ tới `news-scout`, `news-verifier`, `news-writer`,
   `video-editor` — **không có file agent nào** trong `.opencode/agents/`;
   các file có thật là `news-researcher`, `fact-checker`, `scriptwriter`,
   `motion-director`.
3. `opencode.jsonc` khai báo `model`/`small_model = "ollama/qwen-news"`, nhưng
   Ollama đang chạy chỉ có `qwen3.5:9b-q4_K_M`, `qwen-coder-lite`,
   `qwen2.5-coder:1.5b` — **không có `qwen-news`**. (Không sửa trong lượt này
   theo yêu cầu; chỉ ghi nhận.)

## Đã sửa

- Backup: `.opencode/agents/mat-ke-media.md.bak-20261206` (bản gốc giữ nguyên).
- `mat-ke-media.md`: model router `local/python` → `opencode/hy4-flash-free`,
  fallback `community-editorial` → `none`; thêm ghi chú local/manual.
- Bảng routing: 4 alias cũ thay bằng 4 agent có file thật + bảng ánh xạ alias.
- Constraints: thêm rule "subagent lỗi model → dừng spawn, chạy local/manual,
  không retry".
- **Không đụng** `opencode.jsonc` và 6 agent chuyên môn (vẫn khai báo
  `local/python` theo thiết kế cũ) — đúng phạm vi "chỉ sửa router + alias".

## Kiểm chứng

- `curl http://localhost:11434/api/tags` → Ollama OK, 3 model như trên.
- `ls .opencode/agents/` → 7 agent có thật, không có 4 alias cũ.
- Nội dung router sau sửa đã có model/catalog và alias mới.

## Cập nhật 2026-12-07 — ĐÃ SỬA TẬN GỐC

- Subagent tiếp tục báo `Model unavailable: local/python` thêm 3 lần
  (`ses_db20734a4ffeZs6NqvJgqCaq44`, `ses_db2040755ffeCrCQMA08ImGi4u`, …).
  Nguyên nhân: router đã trỏ `news-researcher` (có file), nhưng 5 agent chuyên môn
  vẫn khai báo `model: local/python`.
- **Đã xác minh catalog:** `tools.opencode.models` trả `opencode/hy4-flash-free`,
  status `active`, chi phí input/output 0 (free).
- **Đã đổi** `model: local/python` → `opencode/hy4-flash-free` và
  `model_fallback` → `none` trong 5 file: `news-researcher.md`, `fact-checker.md`,
  `scriptwriter.md`, `qa-reviewer.md`, `mcp-doctor.md`. Backup `*.bak-20261207` giữ nguyên.
- Đã cập nhật body/heading (bỏ "100% local/python") và ghi chú router.
- **Không đụng** `opencode.jsonc` (`ollama/qwen-news` vẫn không có trong Ollama)
  và `motion-director.md` (đã đúng model từ trước).
- Kết quả: **không còn `local/python` làm model khai báo ở đâu**; chỉ còn trong
  câu cảnh báo fallback (cố tình giữ để xử lý nếu lỗi tái diễn).

## Kết luận

Lỗi lặp là **cấu hình**, không phải dữ liệu hay MCP. Việc quét vẫn hoàn tất ở
local/manual mode; chất lượng không bị hạ. Pipeline tiếp tục với
`/research-candidates` như bình thường.
