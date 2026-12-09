---
description: Investigation Desk — duyệt một ứng viên (chỉ khi người dùng xác nhận)
agent: fact-checker
---

argument: $ARGUMENTS (candidate_id, có thể kèm YYYY-MM-DD; mặc định ngày hiện tại).

**Quy tắc cứng:** chỉ đổi trạng thái sang `approved` khi người dùng đã xác nhận rõ ràng trong cuộc trò chuyện này. Không tự approve vì có đủ nguồn. Không tự tạo kịch bản hay video sau khi approve.

1. Đọc candidate, kiểm tra `verification_status`. Nếu `unverified` hoặc `disputed`, **dừng lại** và báo rõ lý do; chỉ approve khi người dùng vẫn muốn và ghi chú rủi ro.
2. Chạy: `python3 scripts/investigation_desk.py status <date> <candidate_id> approve --note "human approved: <tên người dùng/xác nhận>"`
3. Script tự ghi `status_history`. Báo cáo `approved`, kèm danh sách nguồn đã kiểm chứng và phần còn mở. Việc viết kịch bản vẫn là bước riêng do người dùng gọi `/write-news`.
