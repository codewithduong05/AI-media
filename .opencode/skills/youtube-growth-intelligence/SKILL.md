# YouTube Growth & Monetization Intelligence — MẮT KỂ MEDIA

## Mục tiêu
Tăng doanh thu bền vững trên mỗi 1.000 lượt xem mà không hy sinh độ chính xác, tính độc lập biên tập, an toàn nhà quảng cáo hoặc uy tín MẮT KỂ. RPM là kết quả đo được, không phải điểm số có thể dự đoán chỉ bằng cách chọn chủ đề.

## Bắt buộc trước mọi kết luận về RPM
1. Mở đúng CSV/ảnh/báo cáo Analytics người dùng cung cấp; ghi rõ kỳ ngày, đơn vị tiền và loại nội dung.
2. Phân biệt RPM, CPM, playback-based CPM, estimated revenue, monetized playbacks, engaged views và views. Không dùng chúng thay thế cho nhau.
3. Không suy RPM từ lượt xem, watch time, thumbnail CTR hoặc CPM nếu không có dữ liệu doanh thu phù hợp.
4. Tách Shorts Feed revenue và Watch Page revenue. Không cộng/so sánh hai loại nếu khác mẫu số, ngày hoặc tiền tệ.
5. Nêu rõ các phần thiếu: quốc gia người xem, content type, revenue, RPM, monetized playbacks, engaged views, stayed-to-watch, video-level retention.
6. Mọi mục tiêu RPM phải ghi đơn vị (ví dụ VND/1.000 views hay USD/1.000 views). Không mặc định "1k2" là một đơn vị tiền cụ thể.

## Kiến trúc nội dung đề xuất
- **Shorts 9:16:** discovery, một ý chính, hook trung thực, 30–60 giây là mốc thử nghiệm ban đầu chứ không phải luật; dẫn sang video dài liên quan khi có video dài thật.
- **Watch Page 16:9:** giải thích/phân tích có chiều sâu. Project vừa thêm composition experimental `YouTubeLongformLandscapeDemo` 1920×1080; chỉ gắn nhãn "production-ready" sau preview/visual QA trên máy đích. Kịch bản dài mới ở trạng thái `DRAFT_LONGFORM_PREVIEW_REQUIRED`.
- Không kéo dài câu chuyện để đạt mốc 8 phút. Chỉ dùng 8+ phút khi chủ đề có đủ dữ kiện, bối cảnh, tác động và góc nhìn độc lập; mid-roll eligibility không bảo đảm quảng cáo thực tế được phân phối.
- Mỗi video dài cần một Shorts companion có nội dung bổ sung, không cắt lại máy móc.

## Định hướng chủ đề cần thử nghiệm
Ưu tiên đề tài có ích lâu dài và có nhu cầu tìm kiếm rõ, đồng thời vẫn là báo chí giải thích:
- Tài chính đời sống: lãi vay, phí ngân hàng, tiết kiệm, tín dụng, bảo hiểm, thuế, hóa đơn và quyền lợi người tiêu dùng.
- Kinh tế hộ gia đình: giá cả, năng lượng, nhà ở, việc làm, chi phí sinh hoạt và tác động chính sách.
- Công nghệ ứng dụng: AI trong công việc, an toàn dữ liệu, thiết bị, nền tảng số và chi phí sử dụng.
- Kỹ năng nghề nghiệp/giáo dục: thay đổi thị trường lao động, kỹ năng, đào tạo và lựa chọn học tập.
- Kinh doanh/chính sách: mô hình kinh doanh, chuỗi cung ứng, quy định mới, tác động đến doanh nghiệp nhỏ và người lao động.

Đây là giả thuyết biên tập để thử nghiệm, không phải tuyên bố rằng mọi video thuộc nhóm này có RPM cao. Mọi chủ đề vẫn phải vượt fact-check và có tác động thực tế.

## Scoring khi chọn đề tài
Giữ điểm tin tức hiện có. Bổ sung các trường riêng, không nhập chung vào credibility:
- `evergreen_potential` (1–5): mức độ hữu ích sau 30–90 ngày.
- `search_intent_strength` (1–5): có câu hỏi người xem chủ động tìm hay không; ghi query/evidence, không giả volume.
- `watch_page_depth` (1–5): chủ đề có đủ tài liệu và cấu trúc để giải thích dài mà không lặp.
- `advertiser_suitability` (1–5): mức độ an toàn quảng cáo theo ngữ cảnh; không né sự kiện quan trọng chỉ vì từ khóa.
- `commercial_relevance` (1–5): mức độ liên quan đến quyết định tiêu dùng/kinh tế/hiệu quả công việc; không dùng làm thước đo sự thật hay giá trị xã hội.
- `format_recommendation`: `shorts_only`, `watch_page_candidate`, hoặc `both`.

Không suy ra CPM, RPM hay doanh thu dự kiến từ các điểm này. Chỉ dùng để sắp xếp thí nghiệm nội dung; breaking news và vấn đề công ích vẫn có thể được ưu tiên dù commercial relevance thấp.

## Đo lường thử nghiệm
- Tạo baseline 28 ngày và so sánh cùng độ dài kỳ, cùng loại nội dung, cùng đơn vị tiền tệ.
- Nhóm chỉ số Shorts: engaged views, stayed to watch, average percentage viewed, average view duration, subscribers gained, Shorts Feed revenue, RPM theo báo cáo phù hợp.
- Nhóm Watch Page: impressions, CTR, first 30-second retention, average view duration, average percentage viewed, watch time, returning viewers, estimated revenue, RPM, playback-based CPM, monetized playbacks.
- Audience: geography, language, new/returning viewers, device. Không kết luận từ một video đơn lẻ.
- Thử mỗi lần 1–2 biến: chủ đề, hook, packaging/title-thumbnail, độ dài hoặc định dạng. Ghi giả thuyết, thời gian, kết quả, quyết định.
- Mốc đánh giá nội bộ sau 10 video mỗi nhánh, không phải cam kết thuật toán.

## Editorial & monetization safeguards
- Không hứa RPM, không mua view, không dùng traffic giả, không nhồi keyword, không câu kéo bằng thumbnail sai sự thật.
- Không sao chép clip/kịch bản/hình ảnh. Dùng bản đồ, biểu đồ, sơ đồ và hình tự tạo hoặc tài nguyên có license.
- Tài chính chỉ là nội dung giải thích, không đưa lời khuyên đầu tư cá nhân. Ghi rõ phạm vi, nguồn và ngày dữ liệu.
- Đối với tin chính sách/kinh tế: phân biệt dữ kiện, cáo buộc, dự báo và ý kiến; giữ nguồn gốc của số liệu.
- Nội dung advertiser-friendly không đồng nghĩa loại bỏ chiến tranh, tội phạm, thiên tai hoặc vấn đề xã hội quan trọng; đánh giá trong ngữ cảnh đầy đủ.
- Human approval bắt buộc trước khi render production và đăng tải.
