# Daily Pack — 08/12/2026 · MẮT KỂ MEDIA

**Pipeline:** scan (RSS + YouTube + TikTok) → daily-pack (bản này) → verify → write → youtube-safe-check → storyboard → review → render.
**Chế độ:** local/manual (dùng kết quả scan có sẵn + phân tích cục bộ; không spawn subagent do giới hạn RAM 8GB). Mọi giờ UTC, hiển thị thêm giờ VN (UTC+7).
**Đầu ra:** `data/research/daily-pack-2026-12-08.md` (không ghi đè `data/research/daily-pack.md` của ngày 02/12).
**Skill `youtube-editorial-safety` đã áp** khi chọn đề tài. **Không tự quyết định đăng.**

## Nguồn đầu vào

| Nguồn | File | Lượt quét gần nhất (UTC) |
|---|---|---|
| RSS (5 nhóm: VN, Intl Politics, Intl Technology, Intl Society, World Breaking) | `data/scans/2026-12-08/rss/candidates-2.json`, `scan-report-2.md` | 2026-12-07T21:29:13Z (08/12 04:29 VN) |
| YouTube (Global News Desk) | `data/scans/2026-12-08/youtube/candidates-3.json`, `trending-topics-3.json` | 2026-12-08T13:08:54Z (08/12 20:08 VN) |
| TikTok (social listening) | `data/scans/2026-12-08/tiktok/candidates-2.json`, `trending-topics-2.json` | 2026-12-07T21:56:56Z (08/12 04:56 VN) |

Đã đối chiếu trùng: `data/research/2026-12-07/candidates.json`, `data/scripts/`, `data/storyboards/`, `output/`, và 5 tin đã có trong bản tin 08/12 (Tesla–SpaceX, Cục Thuế "luồng xanh", 5G 93,4%, an ninh nguồn nước, thời tiết 08/12).

---

## Chọn 2 video cho hôm nay

### 1) NASA công bố ảnh đầu tiên từ kính viễn vọng Nancy Grace Roman

- **Lý do chọn:** Đề tài khoa học có mức xác nhận cao nhất trong ba lượt quét: `confirmed` ở YouTube (credibility 5/5), xuất hiện đồng thời ở RSS (`SN20261208-RS-NASA-TELESCOPE`), YouTube (`SN20261208-YO-nasa-roman-images`, top 3 trending) và TikTok (top 7). Freshness 5/5, explainer 5/5, visual 5/5. Chưa có kịch bản/storyboard nào về NASA hay kính Roman trong `data/scripts/`, `data/storyboards/`, `output/`.
- **Mức độ mới:** 5/5. NASA công bố chính thức lúc `2026-12-07T20:37Z` (08/12 03:37 VN) tại cuộc họp AGU ở San Francisco; BBC Science đăng `2026-12-07T20:47:19Z` (08/12 03:47 VN); bốn video từ ba kênh YouTube đăng trong khung `2026-12-08T12:45Z` (08/12 19:45 VN). **Lưu ý:** trước khi kể, phải phân biệt "7 ảnh công bố 07/12" với các short đăng lại 08/12 — không trình bày như tin vừa xảy ra trong ngày.
- **Tác động:** 2/5 (liên quan gián tiếp tới người Việt; mạnh về giá trị giáo dục, giải thích khoa học và hình ảnh dễ hiểu).
- **Số nguồn ban đầu:** 1 nguồn chính thức cần mở (thông cáo NASA/AGU) + BBC Science + cụm 4 video từ 3 kênh YouTube + tín hiệu TikTok. **Cảnh báo:** RSS gán `MULTI_SOURCE_UNVERIFIED` nhưng nguồn đối chiếu lại chính là BBC Science → thực tế chỉ tính **1 nguồn gốc**, chưa được cộng thành nhiều nguồn độc lập.
- **Phần chưa xác nhận:** tên đầy đủ "Nancy Grace Roman", số "300 triệu sao" và "10 gigapixel" phải giữ đúng ngữ cảnh mô tả của NASA cho ảnh mosaic vùng lõi Dải Ngân Hà; cần mở thông cáo NASA để xác nhận số lượng ảnh công bố, ngày và nội dung từng ảnh.
- **Góc kể riêng:** "Ảnh đầu tiên của kính Roman cho thấy gì?" — giải thích kính nhìn vào đâu, vì sao ảnh mosaic lõi Dải Ngân Hà lại có ý nghĩa, và phân biệt ảnh công bố 07/12 với short lan lại 08/12. Dùng đồ họa mô phỏng tự dựng theo số liệu, không đọc lại bài báo.
- **An toàn (skill):** **GREEN** — khoa học/giáo dục, ngữ cảnh báo chí rõ, không từ khóa nhạy cảm. **Copyright Guard (bắt buộc):** ảnh NASA/STScI/Caltech-IPAC **không copy trực tiếp** khi chưa kiểm điều kiện sử dụng; ưu tiên motion graphic tự dựng trên nền `#0E1013`. Nếu dùng đồ họa mô phỏng có yếu tố AI, điền `ai_disclosure_required`/`ai_generated_assets` ở bước `/youtube-safe-check`. Ticker giá vàng/thời tiết: **tắt** (đề tài không liên quan, không có snapshot verified).

### 2) AfD lần đầu lãnh đạo một bang Đức sau Thế chiến II (Saxony-Anhalt)

- **Lý do chọn:** priority 5/5, `confirmed`, published `2026-12-08T12:20:25Z` (08/12 19:20 VN) — tin mới nhất trong ngày. Có nhiều hãng tin độc lập cùng đưa tin trong vài giờ: DW (live 09:38Z & 12:20Z), FRANCE 24 (3 video), BBC (12:47Z), Guardian (13:03Z), NYT (13:03Z), Reuters và AP (12:20–12:29Z). Tác động chính trị lớn tới châu Âu; có bản đồ/sơ đồ tự dựng. Chưa từng sản xuất (đã đối chiếu `data/scripts/`, `data/storyboards/`, `output/`; hồ sơ 07/12 chỉ có Israel, Bali, Long Thành).
- **Mức độ mới:** 5/5 (kết quả và các bản tin chính trong ngày 08/12).
- **Tác động:** 3/5 (liên quan gián tiếp tới Việt Nam qua chính trị–thương mại EU; giá trị chính là giải thích một chuyển dịch chính trị lớn).
- **Số nguồn ban đầu:** 7 hãng tin độc lập nêu trên (cùng sự kiện bầu cử, nhưng khác phòng biên tập — không phải wire_derived). Cần đối chiếu thêm kết quả chính thức của ủy ban bầu cử bang trước khi nêu tỷ lệ phiếu cụ thể.
- **Phần chưa xác nhận:** (a) kết quả chính thức/tỷ lệ phiếu; (b) phân biệt "đứng đầu kết quả bầu cử" với "đã lập chính phủ/bổ nhiệm Thủ hiến" — quá trình lập cabinet có thể chưa xong; (c) **không đồng nhất AfD với Đảng Quốc xã** — dùng "cực hữu" và mốc "lần đầu từ sau Thế chiến II" theo cách các hãng tin ghi.
- **Góc kể riêng:** "Lần đầu sau 1945, AfD đứng đầu một bang Đức" — giải thích kết quả bầu cử Saxony-Anhalt, quy trình lập chính phủ bang và ý nghĩa với cán cân chính trị Đức/EU. Không gộp với tin Trump–Ukraine hay Zelensky–Phần Lan dù cùng nhóm chính trị.
- **An toàn (skill):** **YELLOW** — chủ đề chính trị/controversial issues, có từ "cực hữu" và mốc "Thế chiến II" (ngữ cảnh lịch sử được phép, nhưng cần marker báo chí ngay 5 giây đầu). Cấm dùng biểu tượng phát xít/quốc xã làm ảnh minh họa; cấm viết "AfD = phát xít/Quốc xã"; subtitle phải trung thực với lời đọc, không lược bỏ ngữ cảnh. **Copyright Guard:** không lấy footage DW/FRANCE 24/BBC rồi đổi nhạc đăng lại; dùng bản đồ và sơ đồ tự dựng. Preview bắt buộc watermark `REVIEW ONLY` cho tới khi biên tập duyệt. Ticker: **tắt**.

---

## Không chọn hôm nay (vẫn giữ trong ứng viên)

| Ứng viên | Lý do hoãn |
|---|---|
| Trump dọa rút viện trợ/quân Mỹ tại Ukraine nếu shutdown (RSS P4) | `unverified`, một nguồn gốc (Guardian, 4/5 nhóm cùng hãng); cần 2+ nguồn độc lập. Cùng cụm với Zelensky–Phần Lan. Ngữ cảnh chiến tranh → YELLOW, phải kiểm cả hình ảnh lẫn lời thuyết minh. |
| Iran đưa điều kiện mở lại eo Hormuz (YouTube P5, `attributed`) | Mới và có liên quan gián tiếp tới giá nhiên liệu ở VN, nhưng là tuyên bố một phía; danh sách "7 điều kiện" và mốc "2 ngày" khác nhau giữa các bài → giữ cả hai phiên bản, chờ đối chiếu. |
| Ảnh/video/âm thanh do AI tạo phải gắn nhãn + giả giọng nói lừa đảo qua Zalo (TikTok P5, relevance 5/5) | Rất phù hợp người Việt, nhưng chỉ 1 nguồn báo (Thanh Niên 07/12 14:55Z) + 1 clip TikTok chưa rõ ngày đăng; cần văn bản quy định và mốc hiệu lực. **Ưu tiên cho ngày kế tiếp sau `/verify-candidate`.** |
| Giá USD ngân hàng giảm sau hoán đổi ngoại tệ (RSS P4, `attributed_claim`) | Relevance 5/5, explainer 5/5, nhưng 1 nguồn Tuổi Trẻ qua link Google News trung gian; cần bài gốc + số liệu Ngân hàng Nhà nước/tỷ giá liên ngân hàng. |
| Sân bay Long Thành lùi khai thác, 3 hãng bay đề xuất dời mốc 24/12 (TikTok P5, `confirmed`) | Sự kiện khác với hồ sơ `VN5-01` (Khu kinh tế đặc biệt Long Thành, 07/12), nhưng **trùng chủ đề Long Thành** → tránh phát hai video liên tiếp cùng chủ đề. Giữ lại cho bản tin tổng hợp. |
| Nvidia thỏa thuận bí mật với cơ quan quản lý Bắc Kinh (TechCrunch, RSS P4) | `unverified`, một nguồn, dạng "thỏa thuận bí mật" dễ suy diễn; chờ xác nhận độc lập. |
| Clip "100 ngày tập bốc đầu", CSGT tịch thu xe máy điện (TikTok P5) | Tín hiệu gốc là clip mạng xã hội; có 2 báo đăng lại nhưng cần xác nhận đơn vị CSGT/căn cứ xử phạt; liên quan thiếu niên → YELLOW. |
| Tesla–SpaceX, Cục Thuế "luồng xanh", 5G 93,4%, an ninh nguồn nước, thời tiết 08/12 | Đã có trong bản tin 08/12 theo scan report → loại trùng. |

---

## Ghi chú vận hành & bước tiếp

- Router/chế độ: chạy local/manual, không gặp lỗi `local/python`; dữ liệu scan đã có sẵn nên không spawn subagent (RAM 8GB). Không retry model không khả dụng.
- Chất lượng không hạ để đủ số lượng: chọn 2 đề tài đạt chuẩn, không ép thêm.
- Pipeline tiếp: `/research-candidates` hoặc `/verify-news` cho 2 đề tài → `/youtube-safe-check` (bắt buộc, đặc biệt đề tài #2 YELLOW) → `/write-news` → `/make-storyboard` → `/review-video` → `/render-video` (chỉ production sau khi safety không còn RED). **Không tự đăng YouTube.**
- Mọi đầu ra nằm trong `output/` chờ người duyệt.
