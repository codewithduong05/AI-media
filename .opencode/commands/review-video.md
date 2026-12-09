---
description: Kiểm tra nội dung và bản dựng trước khi đăng
---
Gọi skill `youtube-editorial-safety`. Trước khi rà soát, đọc báo cáo `reports/youtube-safety/YYYY-MM-DD/<video-id>.md`; nếu thiếu, chạy `/youtube-safe-check`. Kiểm tra riêng 10 vị trí: title, thumbnail, hook 0–5s, voice-over, subtitle, text overlay, infographic, footage, description, hashtag/tags — **không chỉ file kịch bản**. Subtitle phải trung thực với lời đọc.

Rà soát file/video: $ARGUMENTS theo checklist: độ chính xác claim; nguồn hiển thị; phát âm tên người/địa danh; phụ đề; nhịp dựng; chữ đủ tương phản; không che vùng giao diện nền tảng; ảnh/nhạc có quyền sử dụng + license/URL/thời lượng; không dùng ảnh giả làm ảnh thật; hook không gây hiểu lầm; AI disclosure; originality; phân loại GREEN/YELLOW/RED. Trả lỗi dạng BLOCKER / FIX / NICE-TO-HAVE. RED = BLOCKER, dừng render production. Không tự đăng video.
