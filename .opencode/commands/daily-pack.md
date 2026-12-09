---
description: Chọn hai đề tài cho lịch video hôm nay (Việt Nam hoặc quốc tế)
agent: news-researcher
---

Dựa trên kết quả `/scan-news` (đủ 5 nhóm: Việt Nam, International Politics, International Technology, International Society, World Breaking), đề xuất **hai video cho hôm nay**. Không bắt buộc cả hai đều là tin Việt Nam; có thể chọn:

- Tin Việt Nam.
- Tin quốc tế (chính trị, công nghệ hoặc xã hội).
- Câu chuyện xã hội có ý nghĩa với người Việt.

## Tiêu chí ưu tiên
- Mới (`freshness_score` cao, thời gian UTC + giờ Việt Nam rõ).
- Tác động lớn tới người Việt (`vietnam_relevance` direct/indirect).
- Có nhiều nguồn đối chiếu **độc lập** (không tính wire_derived).
- Có hình ảnh hoặc dữ liệu để giải thích bằng motion graphic/sơ đồ tự dựng.
- Không trùng chủ đề đã sản xuất (đối chiếu `data/research/`, `data/storyboards/` và các video trong `output/`).
- Mỗi chủ đề phải có **góc kể chuyện riêng**, không gộp hai tin khác nhau thành một.

## Tư duy tăng trưởng YouTube (tách khỏi độ tin cậy)

Gọi skill `youtube-growth-intelligence`. Với mỗi đề tài, bổ sung các trường riêng: `evergreen_potential`, `search_intent_strength`, `watch_page_depth`, `advertiser_suitability`, `commercial_relevance` (1–5) và `format_recommendation` (`shorts_only`, `watch_page_candidate`, `both`). Không gộp những điểm này vào `credibility_score`; không dự đoán CPM/RPM/doanh thu từ điểm số. Tin công ích/Breaking vẫn được chọn dù `commercial_relevance` thấp. Không ép đề tài vào video dài nếu hồ sơ không đủ chiều sâu.

Lưu ý kỹ thuật hiện tại: các composition sản xuất hiện hữu là 9:16; composition ngang `YouTubeLongformLandscapeDemo` mới ở mức experimental. Chỉ đánh dấu `watch_page_candidate` là định hướng kịch bản; chưa được ghi “production-ready 16:9” cho đến khi renderer ngang qua preview/visual QA.

## Quy tắc biên tập
- Gọi skill `youtube-editorial-safety` khi chọn đề tài: ưu tiên chủ đề có ngữ cảnh báo chí rõ; nếu là chiến tranh/tội phạm/tự sát/khủng bố/xâm hại, đánh dấu sớm để `/youtube-safe-check` kiểm cả hình ảnh lẫn lời thuyết minh. Không loại bỏ tin quan trọng chỉ vì từ khóa nhạy cảm.
- Giữ chính xác tên tổ chức, nhân vật, quốc gia, ngày tháng, đơn vị, số liệu, trích dẫn.
- Nếu các báo khác nhau: trình bày điểm khác biệt, chỉ rõ nguồn nào nói gì; không tự chọn kết luận khi chưa có căn cứ.
- Tin chiến tranh/địa chính trị: phân biệt số liệu các bên với số liệu bên thứ ba xác nhận.
- Tin AI: phân biệt marketing, benchmark, nghiên cứu và kiểm chứng độc lập.
- RSS chỉ để phát hiện tin; không copy tiêu đề dài, ảnh, video hay nội dung có bản quyền vào video.

## Đầu ra
Mỗi đề tài gồm: lý do chọn, mức độ mới, tác động, số nguồn ban đầu, phần chưa được xác nhận, góc kể chuyện. Xuất lịch đề xuất vào `data/research/daily-pack.md`. **Không tự quyết định đăng.**
