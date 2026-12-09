---
description: Viết kịch bản theo tông breaking, explainer, data hoặc social
agent: scriptwriter
---
Gọi skill `youtube-editorial-safety` (viết trung tính, không giật tít, không mô tả chi tiết bạo lực/tự sát/phạm tội, không đổi từ khóa pháp lý, không lách kiểm duyệt bằng ký tự/dấu sao).

Viết kịch bản cho đề tài: $ARGUMENTS. Trước khi viết, đọc hồ sơ nguồn đã kiểm chứng trong cuộc trò chuyện hoặc `data/research/`. Nếu không có hồ sơ, dừng và yêu cầu chạy `/verify-news` thay vì bịa dữ kiện. Tạo lời dẫn 60–90 giây, hook trung thực, giải thích đơn giản, CTA nhẹ. Xuất thành Markdown có mục `FACTS`, `VOICEOVER`, `ON-SCREEN`, `VISUALS`, `SOURCES`, `OPEN QUESTIONS`. Lưu thành `data/scripts/<slug>.md`.

Sau khi có nháp, chạy `/youtube-safe-check` trước khi chốt. Nếu có đề xuất chỉnh, lưu bản sửa riêng `data/scripts/<slug>-safe.md`; **không ghi đè bản gốc**. Phải có originality: dẫn chuyện riêng, giải thích/bối cảnh, giá trị mới — không đọc lại bài báo dưới dạng synonym.
