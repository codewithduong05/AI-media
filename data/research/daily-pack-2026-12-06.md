# Daily Pack — 2026-12-06

Nguồn: kết quả `/scan-news youtube` (2 lượt, `data/scans/2026-12-06/youtube/`).
Chế độ: local/manual (router model local/python không khả dụng). Skill `youtube-editorial-safety` đã áp khi chọn.
Không tự quyết định đăng. Xuất chờ biên tập.

## Chọn 2 đề tài hôm nay

### 1) VNEU / Pháp trả lại hài cốt 6 người bản địa sau 134 năm — "vườn thú người"
- **Lý do chọn:** ứng viên priority 5, duy nhất đạt `confirmed` có 3 nguồn độc lập thật (DW News + The Guardian + AP). Giá trị giải thích lịch sử–nhân quyền cao, có góc kể chuyện riêng, chưa từng sản xuất (đã đối chiếu `data/scripts/`, `data/storyboards/`).
- **Mức mới:** 5/5 (video DW 06/12 13:45Z; Guardian/AP 04–05/12).
- **Tác động:** 2/5 (liên quan gián tiếp VN); mạnh về chiều sâu giáo dục.
- **Số nguồn ban đầu:** 3 độc lập + 1 video nguồn.
- **Chưa xác nhận:** danh tính 6 người (4 nam 2 nữ), số 23.000 hài cốt còn lưu giữ — cần mở bài AP/Guardian (bước `/verify-news`).
- **Góc kể riêng:** "Vườn thú người" là gì, vì sao hài cốt bị giữ 134 năm, ý nghĩa của việc trả lại — kể bằng dữ kiện lịch sử.
- **An toàn (skill):** YELLOW. Chủ đề gây sốc nhẹ + "vườn thú người" (từ ngữ nhạy cảm, bối cảnh lịch sử). Bắt buộc: marker ngữ cảnh báo chí ngay 5s đầu; không dùng ảnh hài cốt/hiện trường; không mô tả chi tiết gây sốc. Preview `REVIEW ONLY` đến khi biên tập duyệt.

### 2) Kính AI và quyền riêng tư — Anh cấm tại Nghị viện, EU cảnh báo nhận dạng sinh học
- **Lý do chọn:** priority 4, thuộc nhóm công nghệ (Global News Desk) — có ảnh hưởng đáng kể; chưa từng sản xuất. Có góc giải thích "đồ dễ hiểu" phù hợp MẮT KỂ.
- **Mức mới:** 5/5 (DW 06/12 07:00Z; Guardian + Biometric Update 02/12).
- **Tác động:** 3/5 (người dùng công nghệ nói chung, liên quan VN qua thiết bị phổ biến).
- **Số nguồn ban đầu:** 3 (DW + Guardian + Biometric Update) — nhưng đây là **cụm diễn biến**, không phải một sự kiện.
- **Chưa xác nhận:** phạm vi cấm cụ thể, thời điểm "tuần tới" (Anh), các điều khoản EU AI Act áp dụng cho nhận dạng — cần mở 2 bài báo (bước `/verify-news`).
- **Góc kể riêng:** vì sao kính có camera gây tranh cãi: quay lén, nhận dạng khuôn mặt, cách luật Anh/EU xử lý. Không khẳng định mọi thiết bị đều vi phạm.
- **An toàn (skill):** GREEN–YELLOW. Trung tính, công nghệ/giáo dục; phải ghi rõ "cụm diễn biến" để không gộp mốc thời gian, không biến cáo buộc/benchmark thành kết luận.

## Không chọn hôm nay (vẫn giữ trong ứng viên)
- **Nợ Pháp (OECD 5,6% GDP)** — priority 4, confirmed, GREEN; có số liệu rõ. *Còn lại, ưu tiên cho ngày kế tiếp hoặc bản tin tổng hợp.*
- **Xe điện Lahore** — priority 3, attributed (giá là phát ngôn chưa chứng từ); cần thêm nguồn độc lập trước khi cân nhắc.

## Ghi chú vận hành
- Router model `local/python` bị lỗi (xem `reports/operations/model-router-fix-2026-12-06.md`); daily-pack chạy local/manual.
- Pipeline tiếp: `/verify-news` (2 đề tài đã chọn) → `/write-news` → `/youtube-safe-check` → `/make-storyboard` → `/review-video` → `/render-video`. Không tự đăng.
