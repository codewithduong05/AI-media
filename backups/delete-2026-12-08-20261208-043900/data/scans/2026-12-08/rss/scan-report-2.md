# /scan-news rss — RSS legacy | 2026-12-08

- Chế độ: `rss` · item thô: 5 · ứng viên: 5
- Script `social_scan.py` tự gom trùng/chấm điểm; **chỉ phát hiện**, chưa kiểm chứng cuối, chưa viết kịch bản, chưa đăng.
- Số tương tác: `null` nếu không có số thật; nếu có thì ghi rõ nguồn trong `trend_evidence`.

| Event | P | Viral | Cred | Status | Trùng research |
|---|---|---|---|---|---|
| Trump dọa rút viện trợ và quân Mỹ tại Ukraine nếu Quốc hội k | 4 | 5 | 3 | unverified | — |
| TechCrunch: thỏa thuận bí mật giữa Nvidia và cơ quan quản lý | 4 | 4 | 3 | unverified | — |
| NASA công bố những hình ảnh đầu tiên của vũ trụ từ kính thiê | 4 | 4 | 3 | unverified | — |
| Giá USD tại ngân hàng liên tục đi xuống sau các đợt hoán đổi | 4 | 3 | 3 | attributed_claim | — |
| Việt Nam – Singapore thúc đẩy hợp tác Quốc hội, tạo khuôn kh | 4 | 3 | 3 | attributed_claim | — |

## Ghi chú

- Không phát hiện trùng research nào; không có item `corrected`.

## Nguồn không truy cập được

- Không có nhóm nào bị chặn: cả 5 nhóm RSS đều trả dữ liệu. Các feed quốc tế (BBC/Guardian/NYT/France24/NPR/CNA/Politico/Ars/Wired/Verge/TechCrunch/MIT/AP/Reuters qua Google News) đều HTTP 200; riêng `dw_all` HTTP 200 nhưng `has_dates: false` → không dùng để xếp hạng độ mới.
- Link Google News RSS là link trung gian; phải mở bài gốc trước khi dùng. Tin quốc tế hầu hết `SINGLE_SOURCE`; NASA được MCP gán `MULTI_SOURCE_UNVERIFIED` nhưng nguồn đối chiếu trùng chính BBC Science → vẫn tính 1 nguồn gốc.
- Lượt quét này chạy lúc 2026-12-07T21:27:46Z (08/12 04:27 giờ VN), cách lượt quét trước 3 phút → phần lớn feed trùng. Điểm mới duy nhất so với `scan-report.md`: TechCrunch đăng 21:23:35Z về thỏa thuận Nvidia–Bắc Kinh, đã đưa vào 5 ứng viên.

## Brief phát hiện (rút gọn, tối đa 10 tin mỗi nhóm)

**Việt Nam (đã gom trùng):** ① Tiền vệ Việt kiều Pháp báo tin vui (Thể Thao 247, thể thao/clickbait) · ② Hợp tác Quốc hội VN–Singapore (3 bài, 1 thông cáo → 1 nguồn) · ③ Uống nước chanh và thận (VnExpress, sức khỏe) · ④ "tỷ lệ kèo Trung Quốc vs Việt Nam" (rác) · ⑤ Vừa chạy xe vừa đánh con, cha bị mời làm việc · ⑥ Ba con giáp tuổi già bình yên (rác) · ⑦ "48 tiếng nữa, chứng khoán đón thông tin cực quan trọng" (clickbait) · ⑧ Nhà ngõ nhỏ lấy sáng mái ngói kính · ⑨ Khi AI học cách phá khóa (feature) · ⑩ Giá USD ngân hàng giảm sau hoán đổi ngoại tệ.

**Quốc tế (đã gom trùng):** ① Trump dọa rút viện trợ/quân Ukraine nếu shutdown · ② Nvidia cổ phiếu giảm, chậm nộp báo cáo tài chính (BBC) · ③ **Nvidia thỏa thuận bí mật với cơ quan quản lý Bắc Kinh (TechCrunch — mới trong lượt này)** · ④ NASA công bố ảnh đầu tiên từ kính thiên văn mới · ⑤ 3 thanh thiếu niên bị truy tố vụ đầu bếp Trung Quốc ở New York (Guardian + France24, cần kiểm tra wire) · ⑥ Phụ nữ tráo quần áo với con gái vượt ngục ở Bỉ (NYT) · ⑦ David Lisnard tăng mạnh trong thăm dò tổng thống Pháp · ⑧ Tòa án đảo phán quyết tra tấn vụ 11/9 (NYT) · ⑨ Wall Street giảm vì lo ngại tăng trưởng AI (Reuters) · ⑩ Xe lao xuống vực Blue Mountains, Úc (Guardian).

## Loại trùng / loại trừ (không tạo candidate mới)

- Đã có trong `data/scripts/ban-tin-5-tin-2026-12-08.md`: Tesla–SpaceX dừng đàm phán sáp nhập; Cục Thuế "luồng xanh" kiều bào; 5G phủ 93,4%; Đề án an ninh nguồn nước (QĐ 2388/QĐ-TTg); dự báo thời tiết 08/12.
- Đã có hồ sơ research 12/07: Việt Nam–Séc 5 tỷ USD, ý tưởng nhận lao động Séc, giải ngân 100%, Long Thành, TP.HCM dân sinh. Bài "Tổng Bí thư Tô Lâm: Việt Nam và Czech cần tạo chuyển biến..." và "Đưa quan hệ Việt Nam - Czech đi vào chiều sâu" thuộc cùng chuyến công tác → gom chung.
- Tin cũ/resurfaced: "Ngày Văn hóa Việt Nam 24/11, người lao động được nghỉ" (đăng lại 07/12 nhưng mốc 24/11 đã qua) → không đưa vào 5 ứng viên.
- Rác/clickbait không đạt chuẩn phát hiện: "tỷ lệ kèo trung quốc vs việt nam", "Ba con giáp...", "Bảo Tín Mạnh Hải...", "48 tiếng nữa, chứng khoán...", "Điểm tin kinh tế 7/12" (dạng tổng hợp), Pearl Harbor 85 năm, Golden Globes, NFL scores (không phải tin).
- Hà Nội phân luồng 7 vị trí dịp Triển lãm Quốc phòng 2026: tin dịch vụ đô thị, credibility cao nhưng giá trị nghiên cứu/kịch bản thấp → giữ ở brief, không đưa vào 5 ứng viên.

**Dừng đúng chỗ:** chờ `/research-candidates` + `/verify-candidate` trước khi đưa vào kịch bản.
