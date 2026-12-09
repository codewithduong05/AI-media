# MẮT KỂ MEDIA — kế hoạch tăng trưởng YouTube & kiểm soát RPM

**Phiên bản:** 1.0 · **Ngày kiểm toán:** 2026-12-10 · **Phạm vi:** dữ liệu Analytics người dùng gửi (2026-11-29 đến 2026-12-09) và source code trong `vietnam-news-starter`.

## 1. Kết luận điều hành

MẮT KỂ hiện đang vận hành một dây chuyền Shorts dọc là chính. Trong tệp nguồn lưu lượng của kỳ kiểm toán, 5.650/5.734 lượt xem đến từ Shorts Feed (98,54%). Các composition sản xuất hiện có chủ yếu là 1080×1920. Trong đợt nâng cấp này đã thêm `YouTubeLongformLandscapeDemo` 1920×1080 experimental để mở đường Watch Page; composition mới chưa được render/visual QA trên máy đích. Một gói YouTube và dashboard cũ ghi “ngang 16:9” dù trước đó chỉ có template dọc, vì vậy metadata đã được sửa và renderer ngang mới được đánh dấu experimental.

Tệp Analytics không chứa doanh thu ước tính, RPM, CPM, monetized playbacks, engaged views, stayed-to-watch hoặc geography. Vì thế chưa thể xác minh con số RPM người dùng nhắc tới, xác định nguyên nhân theo quốc gia, hay định lượng mức tăng doanh thu. “1k2” cũng cần xác nhận đơn vị (VND/1.000 views hay USD/1.000 views). Trang kênh công khai không tải được trong phiên này; không có cơ sở để kết luận về subscriber count hoặc danh sách video công khai.

**Ưu tiên:** sửa sự thật kỹ thuật, xây đường Watch Page ngang riêng, giữ Shorts làm kênh discovery, và đưa doanh thu thực vào vòng phân tích. Không hứa một mức RPM cố định.

## 2. Số liệu đã đọc

| Metric | Kết quả |
|---|---:|
| Views | 5.734 |
| Shorts Feed views | 5.650 |
| Shorts Feed share | 98,54% |
| Watch time | 52,3414 giờ |
| Average view duration | 1:02 |
| Average percentage viewed | 68,15% |
| Thumbnail impressions | 243 |
| Thumbnail CTR | 2,88% |

Ghi chú:
- Shorts Feed share được tính bằng 5.650 / 5.734.
- Thumbnail CTR chỉ phản ánh thumbnail impressions có đủ điều kiện ghi nhận; không thể thay thế Stayed to watch/Viewed vs swiped away của Shorts.
- Co-view rate trong file thứ hai không đủ để suy ra RPM hoặc engaged views.

## 3. Kiểm toán source code

### Đã xác nhận
- `remotion/src/Root.tsx`: composition hiện tại dùng 1080×1920.
- `remotion/src/StoryboardVideo.tsx`: bố cục, ticker và subtitle đang được thiết kế cho vertical canvas.
- `web/lib/allowlist.ts`, `web/app/(dashboard)/channels/page.tsx` và YouTube Pack trước đó ghi 16:9 không đúng với renderer lúc đó; đã cập nhật metadata thành 9:16 Shorts + 16:9 experimental.
- `web/app/api/pipeline/route.ts`: pipeline V1 gọi `/verify-news daily-pack`, chạy child command với args rỗng ở các bước khác, và cho phép tiếp tục từ `waiting_approval` chỉ dựa trên trạng thái; không xác minh approval của đúng candidate/script/storyboard. Đường route này cũng gọi thẳng runner thay vì đi qua guard của `/api/jobs`.
- API jobs riêng lẻ có kiểm tra allowlist/approval và render mode rõ ràng hơn. Do đó pipeline V1 đã được khóa POST; GET vẫn đọc lịch sử. Dashboard chuyển thành read-only và hướng dẫn chạy từng bước.
- Chưa có integration test cho checkpoint của Pipeline V1 (route đã bị khóa); đã thêm `web/tests/pipeline-route.test.ts` để khóa hành vi 503 + audit, ngăn bật lại V1 mà không có Pipeline V2.

### Chưa hoàn thành
- Đã thêm composition thử nghiệm `YouTubeLongformLandscapeDemo` 1920×1080; QA preview tĩnh chạy trên Mac đích ngày 2026-12-10 đã sửa 4 lỗi hiển thị (nguồn `[object Object]`, rail lặp nội dung, watermark đè card, tiêu đề 9:16 bị logo che) — xem `reports/youtube-qa/2026-12-10/landscape-preview-qa.md`. Audio, phụ đề karaoke và render MP4 đầy đủ chưa kiểm chứng → vẫn chưa production-ready.
- `write-longform` tạo kịch bản ở trạng thái `DRAFT_LONGFORM_PREVIEW_REQUIRED`; composition ngang đang ở mức experimental và cần preview/visual QA trước khi sản xuất.
- Chưa có dữ liệu doanh thu và audience geography để tối ưu RPM theo thực tế.

## 4. Kiến trúc nội dung mục tiêu

### Shorts 9:16 — Discovery
- Mỗi video một câu hỏi/một ý chính; hook trung thực, giữ tỷ lệ xem và tỷ lệ ở lại.
- Vai trò: tiếp cận người xem mới, thử góc kể, dẫn người xem sang nội dung dài phù hợp.
- Đo: Engaged views, Stayed to watch, Viewed vs swiped away, AVD, average percentage viewed, subscribers gained, Shorts Feed revenue.

### Watch Page 16:9 — Depth & monetization
- Video giải thích nguyên nhân–cơ chế–tác động, có nguồn và chương rõ.
- Chỉ dùng 8+ phút khi câu chuyện thực sự cần chiều sâu; mid-roll eligibility không đồng nghĩa có quảng cáo ở mọi vị trí.
- Đã có composition 1920×1080 độc lập ở trạng thái experimental; không dùng làm production nếu chưa qua visual QA.
- Đo: impressions, CTR, retention 30 giây đầu, AVD, APV, watch time, returning viewers, estimated revenue, RPM, playback-based CPM, monetized playbacks.

### Nhánh chủ đề thử nghiệm

| Pillar | Ví dụ góc kể | Giá trị cho người xem |
|---|---|---|
| Tài chính đời sống | Lãi vay, phí ngân hàng, bảo hiểm, thuế, tín dụng, quyền lợi người tiêu dùng | Hiểu chi phí/rủi ro/quyền lợi, không đưa lời khuyên đầu tư cá nhân |
| Kinh tế hộ gia đình | Giá năng lượng, giá cả, nhà ở, việc làm, chi phí sinh hoạt | Hiểu tác động lên ngân sách hộ gia đình |
| Công nghệ ứng dụng | AI ở nơi làm việc, quyền riêng tư, lừa đảo số, nền tảng và chi phí | Ứng dụng thực tế và tự bảo vệ |
| Nghề nghiệp/giáo dục | Kỹ năng, tuyển dụng, đào tạo và thị trường lao động | Quyết định học tập và công việc có bối cảnh |
| Kinh doanh/chính sách | Quy định mới, doanh nghiệp nhỏ, chuỗi cung ứng | Hiểu cơ chế và tác động xã hội |

Đây là giả thuyết biên tập cần A/B test, không phải cam kết RPM cao. Không bỏ tin công ích chỉ vì điểm thương mại thấp.

## 5. Kế hoạch 30 ngày

### Ngày 1–3: Baseline & dữ liệu
- Xuất Analytics theo cùng kỳ 28 ngày, tách Shorts/Video dài.
- Có revenue, RPM, playback-based CPM, monetized playbacks, geography, engaged views và stayed-to-watch.
- Ghi tiền tệ và múi giờ. Chạy `youtube_analytics_audit.py`.
- Đối chiếu mỗi video: format, ngày đăng, thời lượng, topic, nguồn views, returning viewers, revenue.

### Ngày 4–7: Sửa công cụ
- Giữ Pipeline V1 ở trạng thái khóa.
- Triển khai state machine theo session và artifact IDs, approval records cho đúng candidate/script/storyboard/render, idempotency và test integration trước khi mở lại.
- QA composition 1920×1080 experimental: typography, scene overflow, subtitle safe area, audio sync, source footer, preview watermark và toàn bộ đoạn chuyển cảnh; sửa lỗi trước khi mở production.

### Ngày 8–14: Pilot nội dung
- Chọn 2 chủ đề Watch Page có hồ sơ nguồn sâu, evergreen và hữu ích; không ép đề tài chỉ vì RPM.
- Làm 2 video ngang đầu tiên sau khi renderer qua test; thời lượng theo câu chuyện.
- Mỗi video dài có 2–3 Shorts companion, mỗi clip giải quyết một insight độc lập và liên kết nội dung dài.

### Ngày 15–30: Thí nghiệm và quyết định
- Theo dõi từng video sau 24 giờ, 7 ngày, 28 ngày.
- Test một biến mỗi lần: chủ đề, title/thumbnail, 30 giây đầu, cấu trúc hoặc runtime.
- So sánh median và phân phối, không chỉ nhìn video thắng lớn nhất.
- Dừng nhánh nếu retention, source quality, advertiser suitability hoặc audience satisfaction suy giảm.

## 6. Định nghĩa dashboard KPI

**RPM:** dùng đúng trường RPM/estimated revenue và đơn vị của YouTube Studio; không tự tính từ lượt xem khi chưa có revenue. Nếu tự tính từ Estimated revenue / views × 1.000, ghi rõ đây là phép tính từ cùng một aggregate row và cùng currency.

**Shorts:** không lấy thumbnail CTR làm KPI hook. Ưu tiên Stayed to watch, Engaged views và Shorts revenue.

**Watch Page:** CTR chỉ có ý nghĩa cùng impressions; đọc cùng retention 30 giây đầu, average view duration, watch time và revenue.

**Audience:** geography có thể giải thích khác biệt giá trị quảng cáo, nhưng phải dùng số liệu thật và đủ lượng quan sát. Không suy quốc gia từ ngôn ngữ hoặc tên kênh.

## 7. Điều kiện mở lại Pipeline V2

Chỉ mở khi tất cả mục sau có test tự động:
- Mỗi run có `session_id`, `work_date`, `channel`, `scan_mode` và artifact manifest.
- `verify-news` nhận candidate ID cụ thể; không dùng chuỗi chung `daily-pack`.
- Mỗi checkpoint lưu `artifact_id`, `artifact_version`, checksum và quyết định/actor/timestamp.
- Candidate approval gắn candidate ID; script approval gắn script ID/version; storyboard approval gắn storyboard ID/version.
- Render chỉ chạy với composition slug cụ thể, `preview|production` rõ ràng. Production cần render approval cho đúng artifact và file checksum.
- API pipeline gọi chung workflow guard như `/api/jobs`, không gọi runner bypass.
- Chặn retry nếu artifact/version thay đổi sau approval; cần duyệt lại.
- Test concurrency 1, idempotency, double-click, timeout, job failure/retry và permission.

## 8. Các dữ liệu còn cần để xác minh mục tiêu RPM

1. RPM hiện tại và tiền tệ (VND hay USD).
2. Estimated revenue cùng kỳ với views; có tách Shorts Feed và Watch Page hay không.
3. Geography/top countries.
4. Engaged views, Stayed to watch, Viewed vs swiped away.
5. Monetized playbacks và playback-based CPM.
6. Subscriber count và trạng thái YPP/Shorts monetization module, nếu cần đánh giá điều kiện kiếm tiền.

Không dùng một con số RPM mục tiêu chung cho mọi video. Thiết lập baseline theo content type, audience geography và thời gian quan sát trước khi đặt target.
