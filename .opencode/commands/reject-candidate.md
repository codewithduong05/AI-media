---
description: Investigation Desk — từ chối một ứng viên, giữ lại hồ sơ và lịch sử
agent: fact-checker
---

argument: $ARGUMENTS (candidate_id, có thể kèm YYYY-MM-DD; mặc định ngày hiện tại).

Đọc candidate, xác nhận tồn tại. Chạy:

`python3 scripts/investigation_desk.py status <date> <candidate_id> reject --note "<lý do từ chối>"`

**Không xóa file hay dữ liệu nghiên cứu cũ.** Hồ sơ vẫn nằm trong `candidates.json` với `publication_status = rejected` và đầy đủ `status_history`. Báo cáo lý do và trạng thái mới. Không tự viết kịch bản, không công bố.
