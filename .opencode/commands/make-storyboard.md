---
description: Chuyển kịch bản thành storyboard JSON cho Remotion
agent: motion-director
---
Gọi skill `youtube-editorial-safety` trước khi map `visualType` — đặc biệt với cảnh có chiến tranh, tội phạm, thương vong, tự sát, xâm hại: bổ sung ngữ cảnh báo chí ngay trong khung hình/audio, không dùng hình ảnh quá đồ họa, không dùng ảnh hiện trường chưa rõ quyền.

Đây là storyboard cho nhánh Shorts 9:16. Tạo storyboard từ file/kịch bản đã qua `/youtube-safe-check`: $ARGUMENTS. Xuất JSON hợp lệ mới tại `data/storyboards/` (không ghi đè storyboard cũ). Mỗi cảnh có `scene`, `durationSeconds`, `title`, `body`, `visualType`, `sourceLabel`, `voiceover`. Tổng thời lượng mục tiêu 60–90 giây. Chọn tông riêng biệt, không để toàn video chỉ là ảnh tĩnh + chữ. Nếu báo cáo safety là YELLOW, thêm nhãn `REVIEW ONLY`; nếu RED, dừng và yêu cầu duyệt.
