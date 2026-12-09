---
name: youtube-editorial-safety
description: Kiểm tra an toàn biên tập YouTube, advertiser-friendly, bản quyền, AI disclosure và originality cho MẮT KỂ MEDIA. Gọi trong /write-news, /make-storyboard, /review-video, /render-video, /daily-pack và khi chạy /youtube-safe-check.
---

# YouTube Editorial Safety & Copyright Guard — MẮT KỂ MEDIA

Skill này **không thay thế** AGENTS.md. Nó bổ sung lớp kiểm tra trước khi render bản xuất bản. Nguyên tắc cao nhất: **không tự động đăng, không tự động xóa/sửa kịch bản gốc, không làm sai lệch sự kiện.**

## Khi nào gọi
- Trong `/write-news`: sau khi có nháp, trước khi lưu cuối.
- Trong `/daily-pack`: khi chọn đề tài có nguy cơ nhạy cảm.
- Trong `/make-storyboard`: trước khi map `visualType`, especially scenes có bạo lực/chiến tranh/thương vong.
- Trong `/review-video`: trước checklist duyệt.
- Trong `/render-video`: **bắt buộc** — chỉ render production sau khi báo cáo safety không còn RED.
- Hoặc trực tiếp `/youtube-safe-check`.

## 1. Từ ngữ nhạy cảm — 10 nhóm
1. Bạo lực, án mạng, thương tích.
2. Tự sát và tự gây thương tích.
3. Tình dục và xâm hại tình dục.
4. Ma túy và chất gây nghiện.
5. Khủng bố và tổ chức cực đoan.
6. Chiến tranh và xung đột.
7. Ngôn từ tục tĩu.
8. Nội dung gây sốc.
9. Thù ghét và miệt thị.
10. Nội dung nguy hiểm, lừa đảo, thông tin sai lệch.

**Không cấm từ khóa.** Luôn đọc ngữ cảnh: `tin tức | phóng sự | giải thích | giáo dục | tài liệu | bình luận | quảng bá/cổ súy`. Cùng một từ trong tin tức tài liệu được phép; trong bình luận cổ súy thì RED.

## 2. Viết lại (rewrite)
- Trung tính, chính xác; bỏ giật gân và mô tả bạo lực không cần thiết.
- Không mô tả chi tiết hành vi tự sát, thương tích, cách thức phạm tội.
- Không dùng từ xúc phạm/kích động; không cổ súy hành vi nguy hiểm.
- Không đổi bản chất sự kiện, không làm nhẹ đi sự thật, không biến cáo buộc thành kết luận.
- **Không tự thay từ khóa pháp lý quan trọng** (khởi tố, bị can, bị cáo, truy tố, phê chuẩn…).
- Không dùng ký tự/dấu chấm/dấu sao để lách kiểm duyệt.

Ví dụ:
- ❌ "Sự thật kinh hoàng khiến ai cũng sốc!" → ✅ "Diễn biến vụ việc đang được cơ quan chức năng điều tra."
- ❌ "Hiện trường máu me ghê rợn!" → ✅ "Nhiều người bị thương sau sự cố."
- ❌ "Tên tội phạm máu lạnh đã bị bắt!" → ✅ "Nghi phạm đã bị bắt giữ để phục vụ điều tra."

## 3. Kiểm tra 10 vị trí (riêng biệt, không chỉ file kịch bản)
1. YouTube title. 2. Thumbnail text. 3. Hook 0–5 giây. 4. Voice-over. 5. Subtitle. 6. Text overlay. 7. Infographic. 8. Hình ảnh/footage. 9. Description. 10. Hashtag/tags.

Subtitle phải trung thực với lời đọc — **không bỏ từ nhạy cảm quan trọng** để làm "sạch" phụ đề.

### 3b. Context ticker ≠ subtitle (MẮT KỂ MEDIA)
- Giá vàng, thời tiết, giá xăng/tỷ giá là **visual ticker** — dải thông tin riêng nằm phía trên phụ đề karaoke (≈69,5% chiều cao canvas), **không được nhập vào subtitle/text overlay** dưới dạng lời đọc hay phụ đề. Xem `README.md` mục 11 và `data/ticker/README.md`.
- Ticker chỉ đọc snapshot `data/ticker/YYYY-MM-DD/<story-id>.json` tạo bởi `news_engine/ticker_builder.py` **trước khi render**; Remotion không gọi API/MCP/network lúc render. Chỉ item `status: "verified"` và chưa quá `validUntil` mới hiển thị; dữ liệu stale/thiếu nguồn/mâu thuẫn → tắt ticker.
- Khi review: kiểm ticker **riêng** với 10 vị trí ở mục 3. Đối chiếu từng item với nguồn + timestamp; không dùng ticker để "bù" thông tin mà kịch bản chưa có nguồn. Với đề tài không liên quan (ví dụ APEC/đối ngoại) và không có snapshot verified → mặc định **giữ ticker tắt**, không tự thêm giá vàng/thời tiết/xăng vào video.
- Phụ đề vẫn bám sát `subtitleSegments` từ aligner giọng nói; không chèn số liệu ticker vào phụ đề để hợp lý hóa sai lệch thời gian.

## 4. Advertiser-friendly
Nhóm rủi ro: inappropriate language, violence, adult content, shocking content, harmful acts, hateful/derogatory, drugs, firearms, controversial issues, sensitive events.

- **GREEN**: trung tính, ngữ cảnh báo chí rõ. **Không cam kết chắc chắn kiếm tiền.**
- **YELLOW**: chủ đề nhạy cảm, cần chỉnh ngôn ngữ/hình ảnh/bổ sung ngữ cảnh → render preview có watermark `REVIEW ONLY`.
- **RED**: vi phạm nguyên tắc cộng đồng / quá đồ họa / kích động / cổ súy → **dừng render bản xuất bản**, chờ biên tập duyệt.

Không loại bỏ tin quan trọng chỉ vì có từ khóa nhạy cảm. Với chiến tranh/tội phạm/tự sát/khủng bố/xâm hại: kiểm **cả hình ảnh lẫn lời thuyết minh**, và đưa bối cảnh tài liệu/báo chí **ngay trong video/audio**, không chỉ trong mô tả.

## 5. Copyright Guard (module độc lập)
Kiểm: ảnh, footage, nhạc, SFX, clip YouTube, video mạng xã hội, trích dẫn, logo/thương hiệu, font, file voice-over.
- Không lấy video báo chí rồi đổi nhạc/tốc độ đăng lại.
- Không dùng nhạc có bản quyền làm nền. Ghi nguồn **không đồng nghĩa có quyền**.
- Ưu tiên asset tự tạo, CC phù hợp, Public Domain, được cấp phép.
- Lưu license + URL + thời lượng clip cho từng asset; báo khi không rõ quyền.
- Phân biệt: copyright infringement / Content ID claim / copyright strike / reused content / inauthentic mass-produced — **không nhầm với từ khóa nhạy cảm**.

## 6. AI Disclosure
Kiểm: AI voice, AI images, AI video, AI background, AI music, AI script, AI subtitles, AI graphics. Trường bắt buộc: `ai_disclosure_required`, `ai_disclosure_reason`, `ai_generated_assets`.
- Người thật giả lập đang nói/làm việc chưa từng xảy ra → **bắt buộc disclosure**.
- Cảnh chân thực về sự kiện không có thật → cảnh báo.
- AI hỗ trợ outline/script/subtitle/infographic không chân thực → **không mặc định yêu cầu disclosure**.
- Không tự đánh `No` khi thực tế cần. Khai báo AI **không phải giấy phép** dùng hình ảnh/giọng người khác.

## 7. Originality Guard
Không đọc lại bài báo. Mỗi kịch bản cần: cách dẫn riêng, phân tích/giải thích của biên tập, so sánh/đặt bối cảnh, giá trị mới, storyboard + đồ họa riêng, bình luận có bằng chứng. Không synonym-rewrite, không copy nguyên văn, không sản xuất hàng loạt chỉ thay ảnh/tiêu đề vào cùng mẫu vô hồn.

## 8. Báo cáo & chốt
Đường dẫn: `reports/youtube-safety/YYYY-MM-DD/<video-id>.md`. Không ghi đè kịch bản gốc; bản chỉnh lưu riêng (`data/scripts/<slug>-safe.md`). RED → dừng production render; YELLOW → preview `REVIEW ONLY`; GREEN → tiếp tục pipeline nhưng vẫn duyệt người.

Công cụ: `python3 scripts/youtube_safety.py check --script ... --storyboard ... --out ...` (xem `--help`). Script là trợ lý gợi ý; biên tập viên là người quyết cuối.
