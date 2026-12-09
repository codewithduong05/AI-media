---
description: Investigation Desk — tạm dừng một ứng viên, ghi lý do vào lịch sử
agent: fact-checker
---

argument: $ARGUMENTS (candidate_id, có thể kèm YYYY-MM-DD; mặc định ngày hiện tại).

Đọc `data/research/YYYY-MM-DD/candidates.json`, xác nhận `candidate_id` tồn tại. Chạy:

`python3 scripts/investigation_desk.py status <date> <candidate_id> hold --note "<lý do tạm dừng>"`

Không xóa dữ liệu nghiên cứu, không ghi đè file cũ (script chỉ cập nhật có kiểm soát và ghi `status_history`). Báo cáo trạng thái mới `on_hold` và lý do. Không tự chuyển sang kịch bản hay công bố.
