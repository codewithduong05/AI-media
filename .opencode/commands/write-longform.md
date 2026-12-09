---
description: Soạn kịch bản giải thích dài cho YouTube Watch Page; không tự render
agent: scriptwriter
---

Gọi skills `youtube-editorial-safety` và `youtube-growth-intelligence`.

Viết kịch bản Watch Page ngang 16:9 cho MẮT KỂ từ hồ sơ kiểm chứng đã được duyệt: `$ARGUMENTS`.

## Điều kiện đầu vào
- Phải có candidate đã được duyệt và hồ sơ nguồn/claim trong `data/research/`.
- Không có ít nhất hai nguồn độc lập cho claim trọng yếu thì phải ghi rõ giới hạn, không thêm kết luận.
- Không tự bịa số liệu tìm kiếm, CPM, RPM, doanh thu hoặc quy mô thị trường.

## Cấu trúc gợi ý
- Mở đầu: câu hỏi trung tâm và lý do người xem nên quan tâm.
- Bối cảnh: điều gì đã xảy ra, khi nào, ai bị ảnh hưởng.
- Cơ chế: giải thích cách hệ thống/chính sách/thị trường hoạt động.
- Tác động: ví dụ, dữ liệu, nhóm chịu ảnh hưởng, điều đã biết và chưa biết.
- Phần phản biện/giới hạn: góc nhìn khác, số liệu thiếu, điều chưa thể kết luận.
- Kết: điều cần theo dõi tiếp theo; CTA nhẹ.

Thời lượng là kết quả của lượng thông tin có giá trị, không phải quota. Có thể đề xuất 8–12 phút khi hồ sơ nguồn đủ sâu; tuyệt đối không kéo dài nội dung chỉ để chạm mốc mid-roll.

## Đầu ra
Lưu `data/scripts/longform/<slug>.md` với các mục `EDITORIAL_BRIEF`, `FACTS`, `CLAIM_SOURCE_MATRIX`, `VOICEOVER`, `CHAPTERS`, `VISUAL_PLAN`, `TITLE_OPTIONS`, `THUMBNAIL_BRIEF`, `SOURCES`, `OPEN_QUESTIONS`, `SAFETY_REVIEW`.

Gắn trạng thái đầu file: `DRAFT_LONGFORM_PREVIEW_REQUIRED`. Project đã có composition experimental `YouTubeLongformLandscapeDemo` (1920×1080); QA preview tĩnh ngày 2026-12-10 đã chạy (xem `reports/youtube-qa/2026-12-10/landscape-preview-qa.md`) và đã sửa lỗi nguồn `[object Object]`, rail lặp nội dung, watermark đè card. **Chưa QA audio, phụ đề karaoke và render MP4 đầy đủ** → vẫn chỉ tạo preview thủ công ở concurrency=1; tuyệt đối không render production hoặc đăng trước khi review khung hình, subtitle, audio và nguồn.
