---
description: Kiểm tra an toàn biên tập YouTube, advertiser-friendly, bản quyền, AI disclosure và originality trước khi render
agent: fact-checker
---

Gọi skill `youtube-editorial-safety`. argument: `$ARGUMENTS` bắt buộc là slug hoặc đường dẫn chính xác tới kịch bản. Nếu trống, dừng và yêu cầu chỉ rõ artifact; **không tự chọn file gần nhất** trong `data/scripts/` hoặc `data/storyboards/`.

## Phạm vi kiểm tra (không chỉ file kịch bản)
Kiểm tra riêng 10 vị trí: YouTube title · Thumbnail text · Hook 0–5 giây · Voice-over · Subtitle · Text overlay · Infographic · Hình ảnh/footage · Description · Hashtag/tags. Nếu vị trí nào chưa có, ghi `NOT_PROVIDED` và yêu cầu bổ sung — không tự bịa.

## Cách làm
1. Đọc AGENTS.md, skill, kịch bản, storyboard, `voice.json` (nếu có), danh sách asset trong hồ sơ nghiên cứu.
2. Chạy module: `python3 scripts/youtube_safety.py check --script <file> --video-id <slug> --date YYYY-MM-DD`. Nếu có payload đầy đủ (title/thumbnail/description/assets/AI/originality), truyền thêm `--payload <json>`. Script có `--force` chỉ khi được duyệt ghi đè.
3. Với từng từ nhạy cảm: **xem ngữ cảnh** (news / explain / documentary / commentary / promotional); không cấm từ khóa. Đề xuất viết lại trung tính, giữ từ khóa pháp lý, không giật tít, không lách kiểm duyệt bằng ký tự/dấu sao.
4. Copyright Guard độc lập: ảnh/footage/nhạc/SFX/clip YouTube/video mạng xã hội/trích dẫn/logo/font/voice-over. Ghi r rights/license/URL/thời lượng; báo asset chưa rõ quyền. Phân biệt infringement / Content ID / strike / reused / mass-produced.
5. AI disclosure: điền `ai_disclosure_required`, `ai_disclosure_reason`, `ai_generated_assets`. Người thật giả lập hoặc cảnh sự kiện không có thật → bắt buộc disclosure; AI hỗ trợ outline/subtitle/infographic không chân thực → không mặc định yêu cầu. Khai báo AI không phải giấy phép.
6. Originality Guard: có dẫn chuyện riêng, phân tích, so sánh/bối cảnh, giá trị mới, storyboard riêng, bình luận có bằng chứng; không synonym-rewrite, không copy nguyên văn, không sản xuất hàng loạt.

## Báo cáo & chốt
- Lưu `reports/youtube-safety/YYYY-MM-DD/<video-id>.md`. **Không xóa/sửa kịch bản gốc.** Bản chỉnh nếu có lưu riêng `data/scripts/<slug>-safe.md`.
- **RED** → dừng render bản xuất bản, yêu cầu biên tập viên duyệt. **YELLOW** → có thể render preview với watermark `REVIEW ONLY`. **GREEN** → tiếp tục pipeline, vẫn do người duyệt cuối.
- Không cam kết GREEN = chắc chắn kiếm tiền. Không loại bỏ tin quan trọng chỉ vì từ khóa nhạy cảm. Không tự đăng YouTube.
