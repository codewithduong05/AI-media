# /scan-news rss — RSS legacy | 2026-12-08

- Chế độ: `rss` · item thô: 5 · ứng viên: 5
- Script `social_scan.py` tự gom trùng/chấm điểm; **chỉ phát hiện**, chưa kiểm chứng cuối, chưa viết kịch bản, chưa đăng.
- Số tương tác: `null` nếu không có số thật; nếu có thì ghi rõ nguồn trong `trend_evidence`.

| Event | P | Viral | Cred | Status | Trùng research |
|---|---|---|---|---|---|
| Trump dọa rút viện trợ và quân Mỹ tại Ukraine nếu Quốc hội k | 4 | 5 | 3 | unverified | — |
| NASA công bố những hình ảnh đầu tiên của vũ trụ từ kính thiê | 4 | 4 | 3 | unverified | — |
| Giá USD ngân hàng liên tục đi xuống sau các đợt hoán đổi ngo | 4 | 3 | 3 | attributed_claim | — |
| Việt Nam – Singapore thúc đẩy hợp tác Quốc hội, tạo khuôn kh | 4 | 3 | 3 | attributed_claim | — |
| Hà Nội phân luồng giao thông 7 vị trí dịp Triển lãm Quốc phò | 3 | 4 | 4 | attributed_claim | — |

## Ghi chú

- Không phát hiện trùng research nào; không có item `corrected`.

## Nguồn không truy cập được

- Không có nhóm nào bị chặn: cả 5 nhóm RSS đều trả dữ liệu. Các feed quốc tế (BBC/Guardian/NPR/NYT/France24/CNA/Politico/Ars/Wired/Verge/TechCrunch/MIT/AP/Reuters qua Google News) đều HTTP 200; riêng `dw_all` HTTP 200 nhưng `has_dates: false` (không dùng để xếp hạng độ mới).
- Link Google News RSS là link trung gian; phải mở bài gốc trước khi dùng. Tin quốc tế đa số `SINGLE_SOURCE`; NASA được MCP gán `MULTI_SOURCE_UNVERIFIED` nhưng nguồn đối chiếu trùng chính BBC Science → vẫn tính 1 nguồn gốc.

## Loại trùng / loại trừ (không tạo candidate mới)

- Đã có trong `data/scripts/ban-tin-5-tin-2026-12-08.md`: Tesla–SpaceX dừng đàm phán sáp nhập; Cục Thuế "luồng xanh" kiều bào; 5G phủ 93,4%; Đề án an ninh nguồn nước; dự báo thời tiết 08/12.
- Đã có hồ sơ research 12/07: Việt Nam–Séc 5 tỷ USD (VN5-02), ý tưởng nhận lao động Séc (VN5-04), giải ngân 100% (VN5-03), Long Thành (VN5-01), TP.HCM dân sinh (VN5-05). Bài "Tổng Bí thư Tô Lâm: Việt Nam và Czech cần tạo chuyển biến..." và "Đưa quan hệ Việt Nam - Czech đi vào chiều sâu" thuộc cùng chuyến công tác → gom chung, không tạo candidate.
- Tin cũ/resurfaced: "Ngày Văn hóa Việt Nam 24/11, người lao động được nghỉ" (đăng lại 07/12 nhưng mốc 24/11 đã qua) → đánh dấu `corrected`, không đưa vào 5 ứng viên.
- Rác/clickbait không đạt chuẩn phát hiện: "tỷ lệ kèo trung quốc vs việt nam", "Ba con giáp...", "Bảo Tín Mạnh Hải...", "48 tiếng nữa, chứng khoán...", "Điểm tin kinh tế 7/12" (dạng tổng hợp).

## Brief phát hiện (rút gọn, tối đa 10 tin mỗi nhóm)

**Việt Nam (đã gom trùng):** ① Tô Lâm–Czech thúc đẩy hợp tác kinh tế (đã có research) · ② Hợp tác Quốc hội VN–Singapore/khung pháp lý (3 bài, 1 thông cáo) · ③ Vừa chạy xe vừa đánh con, cha bị mời làm việc · ④ Giá USD giảm sau hoán đổi ngoại tệ · ⑤ AI học cách phá khóa (feature) · ⑥ Hà Nội phân luồng 7 vị trí dịp Triển lãm Quốc phòng 2026 · ⑦ Tù nhân tráo quần áo với con gái vượt ngục · ⑧ Thận và nước chanh (sức khỏe) · ⑨ Nhà ngõ nhỏ lấy sáng mái ngói kính · ⑩ Châu Á sạch bóng bán kết World Cup U17.

**Quốc tế (đã gom trùng):** ① Trump dọa rút viện trợ/quân ở Ukraine nếu shutdown · ② Nvidia cổ phiếu giảm, chậm nộp báo cáo tài chính (BBC) · ③ NASA công bố ảnh đầu tiên từ kính thiên văn mới · ④ 3 thanh thiếu niên bị truy tố vụ đầu bếp Trung Quốc ở New York (Guardian+France24, đang kiểm tra wire) · ⑤ Phụ nữ tráo quần áo với con gái vượt ngục ở Bỉ (NYT) · ⑥ Pháp: David Lisnard tăng mạnh trong thăm dò tổng thống · ⑦ White House dùng 300 triệu USD cho dự án DC · ⑧ Tòa án đảo phán quyết tra tấn vụ 11/9 · ⑨ Wall Street giảm vì lo ngại tăng trưởng AI · ⑩ Xe lao xuống vực Blue Mountains (Úc).

**Dừng đúng chỗ:** chờ `/research-candidates` + `/verify-candidate` trước khi đưa vào kịch bản.
