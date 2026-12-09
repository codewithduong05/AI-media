# /scan-news youtube — News Radar | 2026-12-07

- Chế độ: `youtube` · item thô: 24 · ứng viên: 24
- Script `social_scan.py` tự gom trùng/chấm điểm; **chỉ phát hiện**, chưa kiểm chứng cuối, chưa viết kịch bản, chưa đăng.
- Số tương tác: `null` nếu không có số thật; nếu có thì ghi rõ nguồn trong `trend_evidence`.

| Event | P | Viral | Cred | Status | Trùng research |
|---|---|---|---|---|---|
| Eisenkot thông báo lập chính phủ khẩn cấp tại Israel, Netany | 5 | 4 | 4 | attributed | — |
| IDF nói chỉ huy quân sự Hamas bị giết trong không kích đêm q | 4 | 3 | 3 | attributed | — |
| CENTCOM nghiêng về khả năng bắn nhầm trong vụ rơi F-16 gần e | 3 | 3 | 2 | unverified | — |
| Pakistan nói vụ tấn công chết người ở Balochistan dùng xe bo | 3 | 3 | 3 | attributed | — |
| Houthis tấn công tháp ở Riyadh một ngày sau cảnh báo | 3 | 3 | 3 | attributed | — |
| Điều gì xảy ra nếu đoạn chat AI riêng tư của bạn bị đem bán | 3 | 3 | 2 | unverified | — |
| Phóng sự: Tôi để một AI agent điều hành cuộc sống trong một  | 3 | 3 | 2 | unverified | — |
| Lãnh đạo phe Dân chủ Thượng viện Mỹ Chuck Schumer sẽ nghỉ nă | 3 | 2 | 3 | attributed | — |
| Marine Le Pen kêu gọi Pháp, Ý, Tây Ban Nha cải tổ châu Âu | 3 | 2 | 3 | attributed | — |
| Chiến tranh drone của Ukraine đang dạy gì cho NATO | 3 | 2 | 3 | unverified | — |
| Báo cáo Premier League: lãnh đạo Man City phê duyệt 'tài chí | 2 | 3 | 3 | attributed | — |
| Hổ ăn thịt người trốn khỏi sở thú Ấn Độ, triển khai tìm kiếm | 2 | 3 | 2 | unverified | — |
| Video dường như cho thấy con tin bị bắt trong vụ tấn công mỏ | 2 | 3 | 2 | unverified | — |
| Vì sao số người trẻ mắc ung thư ruột tăng — cần giải thích n | 2 | 2 | 3 | unverified | — |
| Pháp trả lại hài cốt 6 người bản địa sau 134 năm | 2 | 2 | 4 | confirmed | — |
| Giao tranh giữa các lực lượng đối lập bùng phát tại Somalia | 2 | 2 | 2 | unverified | — |
| Giao dịch 24/7 chính thức ra mắt, mang lại cả phiền toái lẫn | 2 | 2 | 3 | attributed | — |
| Thủ tướng Qatar: chấm dứt bạo lực với người Palestine là ưu  | 2 | 2 | 3 | attributed | — |
| Cáo buộc tra tấn và lạm dụng trong nhà tù Israel | 2 | 2 | 2 | attributed | — |
| Cựu ngoại trưởng Sudan: chiến tranh đe dọa 'sự tồn tại của c | 2 | 2 | 3 | attributed | — |
| Khủng hoảng nợ châu Phi: Senegal và Zimbabwe trả giá thế nào | 2 | 2 | 2 | unverified | — |
| Làm gì để tránh tấn công mạng — BBC Newscast giải thích | 2 | 2 | 3 | unverified | — |
| [LOẠI safety] Nidal Hasan bị hành quyết bằng xạ pháp tại For | 1 | 3 | 4 | attributed | — |
| BBC phân tích sự sụp đổ và phản ứng của cổ động viên Manches | 1 | 2 | 3 | unverified | — |

## Ghi chú

- Script chỉ đối chiếu trùng research trong `data/research/2026-12-07/candidates.json`, nên cột "Trùng research" hiện `—`. **Thủ công đối chiếu ngày 06/12**: "Vì sao số người trẻ mắc ung thư ruột tăng" và "Pháp trả lại hài cốt 6 người bản địa sau 134 năm" đã có hồ sơ tại `data/research/2026-12-06/candidates.json` — **không tạo candidate mới**, chỉ cập nhật nếu có diễn biến mới.
- Không có item `corrected` trong lượt này.
- Cụm trùng đã gom thành một `event_id` khi nhiều kênh đưa cùng sự kiện: Eisenkot (DW+BBC+Al Jazeera, 6 URL), Hamas chief (BBC+DW, 2 URL — cùng tuyên bố IDF nên **không tính 2 nguồn độc lập**), Fort Hood (DW+BBC+Reuters, 9 URL — đã `[LOẠI safety]` từ 06/12), Qatar PM (Al Jazeera, 2 URL).
- Các mục dạng phân tích/giả định/phóng sự cá nhân ("What if your private AI chats...", "I let an AI agent run my life...", "What Ukraine's drone war is teaching NATO", "Africa's debt crisis", "How Manchester United descended...") được chấm credibility thấp và đóng khung rõ trong `editorial_angle`; **không được viết thành tin đã xác nhận**.

## Nguồn không truy cập được / giới hạn lượt quét

- Chế độ chạy: **local/manual**. Subagent `/scan-news youtube` ban đầu chỉ trả 3 dòng lệnh, không có file đầu ra và không đúng cấu trúc báo cáo; không retry spawn, chuyển ngay sang local.
- MCP `rss-vietnam.get_youtube_channel_videos` dùng **RSS public của kênh**, không phải YouTube API. Không gọi `search_videos`/`get_video_info` (API chính thức disabled theo `reports/operations/mcp-health.md`). Vì vậy `engagement_metrics = null` ở mọi item — **không ước lượng lượt xem**.
- 4 channel ID đã đối chiếu qua `exa` ở lượt 06/12 và tiếp tục dùng: DW News `UCknLrEdhRCp1aegoMqRaCZg`, BBC News `UC16niRr50-MSBwiO3YDb3RA`, Al Jazeera English `UCNye-wNBqNL5ZzHSJj3l8Bg`, Reuters `UChqUTb7kYRX8-EiaN3XFrSQ`. Cả 4 trả đúng tên + dữ liệu mới 05–07/12 (40 item thô, đã gom còn 24 event).
- Không dùng VTV Go (`UCfxbE4_BAlry2GFoNLDXPRA`): lượt 06/12 toàn bộ item là phim/chương trình tâm lý có tiêu đề tự sát, đã loại theo news radar + safety.
- Không dùng các ID từng thử sai kênh/404 (DW Documentary, Kurzgesagt, Al Jazeera cũ, Reuters cũ, HTV). Không suy ra "không có tin" từ lỗi.
- Chưa đối chiếu bài báo độc lập ngoài RSS YouTube trong lượt này. Mọi status `attributed`/`unverified` ở trên là **trạng thái phát hiện**, chưa phải kiểm chứng cuối.

**Dừng đúng chỗ:** chờ `/research-candidates` + `/verify-candidate` trước khi đưa vào kịch bản. Không tự viết kịch bản, không render, không đăng.
