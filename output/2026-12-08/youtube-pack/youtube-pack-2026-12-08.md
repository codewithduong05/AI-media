# YouTube Pack — 08/12/2026 · MẮT KỂ MEDIA

**Kênh:** YouTube · **Định dạng:** ngang 16:9 (Dark Newsroom) · **Chế độ:** local/manual
**Giả định lệnh:** `/daily-pack youtube-pack` = đóng gói nội dung chuẩn YouTube cho **2 đề tài đã được chọn** trong `data/research/daily-pack-2026-12-08.md` (C-01 NASA Roman, C-02 AfD Saxony-Anhalt). Không chọn lại đề tài, không ghi đè daily-pack cũ. Nếu bạn muốn chạy lại lựa chọn đề tài, nói rõ để tách file mới.
**Nguồn nội dung:** `data/research/daily-pack-2026-12-08.md` · `data/research/research-report-2026-12-08.md` · `data/research/2026-12-08/candidates.json`.
**Trạng thái:** **PRE-PRODUCTION** — chưa có kịch bản, storyboard, voice-over hay file MP4 cho 2 đề tài này. Các mốc chapter và hook bên dưới là bản dự kiến, phải khớp lại sau khi render.
**Skill `youtube-editorial-safety` đã áp** ở mức sàng lọc đề tài. Báo cáo safety chính thức vẫn phải chạy `/youtube-safe-check` khi có script. **Không tự đăng YouTube.**

| ID | Đề tài | Mức an toàn | File video | Gate |
|---|---|---|---|---|
| C-01 | NASA công bố 7 ảnh đầu tiên từ kính Nancy Grace Roman | **GREEN** | Chưa render | Tiếp pipeline, vẫn cần duyệt người |
| C-02 | AfD lần đầu giữ Thủ hiến bang Saxony-Anhalt | **YELLOW** | Chưa render | Preview bắt buộc watermark `REVIEW ONLY`; RED → dừng production |

---

## Video 1 — C-01 · NASA / kính Roman

### 1. Tiêu đề YouTube (≤100 ký tự)

**Chính:** `Kính Roman chụp ảnh đầu tiên: 7 cái nhìn vào Dải Ngân Hà` *(55 ký tự)*
**Phương án khác:** `Ảnh đầu tiên từ kính Roman: vì sao mosaic 300 triệu sao đáng chú ý?` *(69 ký tự)*

Không dùng "kinh hoàng", "sốc", "vũ trụ bí ẩn", không gợi ý phát hiện ngoài hành tinh. Không ghi "vừa xảy ra hôm nay".

### 2. Chữ thumbnail (tối đa 2 dòng, chữ lớn)

```
7 ẢNH ĐẦU TIÊN
KÍNH ROMAN · 07/12
```

Nền `#0E1013`, chữ `#F3F4F6`, nhấn `#EF4444` cho số "7". Không dùng ảnh NASA/STScI/Caltech-IPAC làm nền thumbnail khi chưa có giấy phép.

### 3. Hook dự kiến (0–5 giây)

> 07/12, NASA công bố bảy ảnh đầu tiên từ kính Nancy Grace Roman. Các short lan lại ngày 08/12 không phải tin mới — xem lại đúng mốc công bố.

### 4. Mô tả (Description)

> Bảy ảnh đầu tiên của kính viễn vọng Nancy Grace Roman được NASA công bố ngày 07/12/2026 tại cuộc họp AGU ở San Francisco. MẮT KỂ giải thích kính nhìn vào đâu, vì sao ảnh mosaic vùng lõi Dải Ngân Hà có ý nghĩa, và phân biệt ảnh công bố 07/12 với các short đăng lại 08/12.
>
> **Số liệu theo NASA:** 7 ảnh; mosaic lõi Dải Ngân Hà gồm 28 field, khoảng 300 triệu sao; ảnh lớn nhất "hơn 10 tỷ pixel" (NASA Science ghi "10 gigapixel" — cùng ý, không phải mâu thuẫn); kính phóng 30/08; science operations dự kiến từ 01/01/2027.
>
> **Số liệu hai nguồn khác nhau (giữ cả hai, không tự chọn):** Fornax A — NASA ghi khoảng 65 triệu năm ánh sáng, BBC ghi 60 triệu; Orion — NASA 10 giờ, BBC 11 giờ; lõi Đám Mây Magellan Lớn — NASA khoảng 28 giờ (2,5 TB, 10–15 triệu sao), BBC khoảng 24 giờ.
>
> **Nguồn (truy cập 08/12/2026 lúc 20:55 giờ VN):**
> - NASA — RELEASE26-101, 07/12/2026: https://www.nasa.gov/news-release/nasa-releases-first-images-from-nancy-grace-roman-space-telescope/
> - NASA Science — Roman's First Images: https://science.nasa.gov/mission/roman-space-telescope/first-images/
> - BBC News — "Nasa publishes first images of the Universe from new space telescope", 07/12/2026: https://www.bbc.co.uk/news/articles/cq782zn2p104o
>
> **Trạng thái xác minh:** confirmed, nhưng chỉ **1 nguồn báo độc lập** (BBC) cộng thông cáo NASA. Các video short của Al Jazeera/Reuters đăng lại cùng đợt công bố → không tính thành nhiều nguồn. Giờ 20:37Z/20:30Z lấy từ scan; trang NASA chỉ ghi ngày 07/12 → video dùng ngày, không khẳng định giờ.
>
> Đăng ký kênh MẮT KỂ MEDIA và bình luận: bạn muốn MẮT KỂ giải thích kỹ hơn ảnh nào trong 7 ảnh này?

### 5. Hashtags

`#MắtKể` `#KínhRoman` `#NASA` `#DảiNgânHà` `#TinKhoaHọc`

### 6. Chapters dự kiến (khớp lại sau render)

```
00:00  Mốc công bố 07/12 — không phải tin mới 08/12
00:18  Kính Roman là gì, nhìn vào đâu
01:05  7 ảnh đầu tiên: Carina, LMC, Fornax A, Orion...
02:20  Mosaic lõi Dải Ngân Hà: 28 field, ~300 triệu sao
03:10  NASA và BBC khác nhau ở đâu (Fornax A, Orion, LMC)
03:50  Science operations dự kiến 01/01/2027
04:15  Nguồn & trạng thái xác minh
```

### 7. Check an toàn 10 vị trí

| Vị trí | Kết quả |
|---|---|
| YouTube title | GREEN — đúng sự kiện, không giật tít, không gán "hôm nay" |
| Thumbnail text | "7 ẢNH ĐẦU TIÊN / KÍNH ROMAN · 07/12" — trung tính, có mốc ngày |
| Hook 0–5s | Phân biệt rõ ảnh công bố 07/12 và short lan lại 08/12 |
| Voice-over | Chưa có; khi viết phải giữ ngữ cảnh "theo NASA / theo BBC", không lược bỏ mâu thuẫn số liệu |
| Subtitle | Bám lời đọc; giữ "28 field", "300 triệu sao", "10 gigapixel" đúng ngữ cảnh |
| Text overlay | Nhãn nguồn `#9CA3AF`; số thứ tự `#EF4444`; nhãn `đã kiểm chứng` `#10B981` chỉ ở thẻ tổng kết cuối |
| Infographic | Tự dựng trên `#0E1013`: sơ đồ các field mosaic, bảng đối chiếu NASA/BBC; không copy ảnh gốc |
| Hình ảnh/footage | Không dùng ảnh NASA/STScI/Caltech-IPAC khi chưa rõ điều kiện sử dụng lại; không footage báo |
| Description | Có URL, ngày truy cập, trạng thái 1 nguồn báo + conflicts; không khẳng định quá mức |
| Hashtag/tags | 5 tag theo chủ đề, không cổ súy, không lách kiểm duyệt |

**Copyright Guard:** logo gốc `assets/logo/logo.png` (không vẽ lại, không sửa); font hệ thống; không nhạc/SFX bên thứ ba. Ghi nguồn ≠ có quyền dùng ảnh.
**AI disclosure:** chưa có asset AI. Nếu dùng motion graphic mô phỏng có yếu tố AI khi render → điền `ai_disclosure_required`, `ai_disclosure_reason`, `ai_generated_assets`; không dựng cảnh sự kiện giả.
**Ticker:** **tắt** (đề tài không liên quan giá vàng/thời tiết/xăng; không có snapshot verified).

---

## Video 2 — C-02 · AfD / Saxony-Anhalt

### 1. Tiêu đề YouTube (≤100 ký tự)

**Chính:** `AfD lần đầu giữ Thủ hiến bang Đức sau 1945: 44 phiếu ở Saxony-Anhalt` *(68 ký tự)*
**Phương án khác:** `Sau Thế chiến II, AfD lần đầu dẫn dắt một bang Đức` *(48 ký tự)*

Có ngữ cảnh lịch sử/ngay trong tựa đề → không giật tít. Không viết "phát xít trở lại", "Đức thành Đức Quốc xã".

### 2. Chữ thumbnail (tối đa 2 dòng)

```
AFD · 44 PHIẾU
LẦN ĐẦU SAU 1945
```

Cấm dùng biểu tượng phát xít/Quốc xã, cờ có biểu tượng đó, hoặc ảnh đám đông cổ súy. Dùng typography + bản đồ bang tự dựng.

### 3. Hook dự kiến (0–5 giây) — bắt buộc có marker báo chí

> Tin quốc tế 08/12: AfD lần đầu giữ chức Thủ hiến một bang Đức sau Thế chiến II. BBC ghi ông Ulrich Siegmund trúng cử với 44 phiếu.

### 4. Mô tả (Description)

> Ngày 08/12/2026, ông Ulrich Siegmund trúng cử Thủ hiến bang Saxony-Anhalt với 44 phiếu, trong đó có 5 phiếu từ ngoài đảng AfD, theo BBC. Ở cuộc bầu cử tháng 9, AfD về gần 44% nhưng thiếu 3 ghế để chiếm đa số trong hội đồng 83 ghế. Chưa có danh sách nội các đầy đủ → chưa nói "đã lập chính phủ". Hơn 1.000 người đã biểu tình ở Magdeburg.
>
> Cơ quan tình báo nội địa Đức (BfV) xếp AfD là cực đoan hữu tại bang này; AfD phản đối nhãn và gọi đây là chiến dịch bôi nhọ. **MẮT KỂ dùng "cực hữu" theo cách các hãng tin ghi; không đồng nhất AfD với Đảng Quốc xã/phát xít.**
>
> **Nguồn (truy cập 08/12/2026):**
> - BBC News — "Far right takes power in German state for first time since World War Two": https://www.bbc.co.uk/news/articles/cj5y177legd0o — nguồn duy nhất đọc trực tiếp được; trang hiển thị 08/12/2026.
> - DW News (YouTube, live 09:38Z và 12:20Z): https://www.youtube.com/watch?v=Q6uhZSfDDkc
> - FRANCE 24 (YouTube): https://www.youtube.com/watch?v=IDD0uQvwtOM
> - The Guardian live blog: https://www.theguardian.com/world/live/2026/dec/08/saxony-anhalt-germany-afd-far-right-state-government-premier-sweden-zelenskyy-ukraine-finland-europe-latest-news-updates — mở bị HTTP 403; chỉ ghi nhận URL/tiêu đề/giờ từ scan, **không trích nội dung**.
> - The New York Times: https://www.nytimes.com/2026/12/08/world/europe/afd-saxony-anhalt-far-right-germany.html — mở bị HTTP 403, xử lý như trên.
> - Reuters qua Google News aggregator: link trung gian, wire-derived → **không tính nguồn độc lập riêng**.
>
> **Trạng thái xác minh:** confirmed; 5 nguồn gốc từ scan nhưng BBC là nguồn duy nhất mở trực tiếp được. Giờ đăng trên trang BBC (00:18 GMT) khác giờ scan (12:47Z) → video chỉ dùng **ngày 08/12**, không khẳng định giờ. Chưa có kết quả chính thức của ủy ban bầu cử bang → không nêu tỷ lệ phiếu cụ thể ngoài các con số đã trích dẫn ở trên.
>
> Đăng ký kênh MẮT KỂ MEDIA và bình luận: bạn muốn MẮT KỂ giải thích thêm cơ chế bầu cử bang Đức hay cán cân chính trị châu Âu?

### 5. Hashtags

`#MắtKể` `#Đức` `#AfD` `#ChâuÂu` `#TinQuốcTế`

### 6. Chapters dự kiến (khớp lại sau render)

```
00:00  Marker báo chí + kết quả 44 phiếu (08/12)
00:25  Saxony-Anhalt ở đâu, vì sao bang này quan trọng
01:10  Từ bầu cử tháng 9 đến phiếu bầu Thủ hiến
02:05  Hội đồng 83 ghế: thiếu 3 ghế để đa số là gì
02:50  Xếp loại của BfV và phản hồi của AfD
03:35  Ý nghĩa với cán cân chính trị Đức/EU
04:10  Nguồn, mâu thuẫn giờ đăng & trạng thái xác minh
```

### 7. Check an toàn 10 vị trí

| Vị trí | Kết quả |
|---|---|
| YouTube title | **YELLOW** — chủ đề chính trị/controversial issues; đã có "sau 1945" làm ngữ cảnh, không giật tít |
| Thumbnail text | Chỉ chữ + bản đồ tự dựng; cấm biểu tượng phát xít/quốc xã, cấm ảnh đám đông cổ súy |
| Hook 0–5s | Có marker báo chí ngay đầu; đúng sự kiện 44 phiếu, không phóng đại thành "cầm quyền toàn nước Đức" |
| Voice-over | Dùng "cực hữu" theo hãng tin; nêu đánh giá của BfV **kèm** phản hồi của AfD; không viết "AfD = phát xít/Quốc xã"; không nói "đã lập chính phủ" khi chưa có nội các |
| Subtitle | Trung thực với lời đọc; **không lược bỏ** "cực hữu", "BfV", "AfD phản đối" để làm sạch phụ đề |
| Text overlay | Tiêu đề mục tin `#EF4444`; nhãn `chưa kiểm chứng` `#F59E0B` cho phần nội các/phút đăng; `đã kiểm chứng` `#10B981` chỉ ở end card |
| Infographic | Bản đồ Saxony-Anhalt + sơ đồ 83 ghế tự dựng trên `#0E1013`; không flag cực đoan làm hình minh họa |
| Hình ảnh/footage | **Không** lấy footage DW/FRANCE 24/BBC rồi đổi nhạc đăng lại; motion graphic + typography |
| Description | Có URL, nêu rõ 403 và link trung gian, giữ cả hai mốc giờ, trạng thái confirmed/YELLOW |
| Hashtag/tags | Theo chủ đề, không cổ súy, không dùng ký tự lách kiểm duyệt |

**Copyright Guard:** logo gốc `assets/logo/logo.png`; không nhạc/SFX/footage bên thứ ba; ghi nguồn không đồng nghĩa có quyền dùng video hãng tin.
**AI disclosure:** không dùng AI để dựng cảnh sự kiện hoặc giả lập người thật phát ngôn. Nếu có graphic do AI hỗ trợ ở bước storyboard, khai `ai_generated_assets` tương ứng.
**Ticker:** **tắt** (chính trị quốc tế; không có snapshot verified liên quan).

---

## Tổng hợp gate & bước tiếp

- **C-01 GREEN**, **C-02 YELLOW** → theo skill, C-02 chỉ render preview có watermark `REVIEW ONLY` cho tới khi biên tập duyệt rõ ràng; **RED thì dừng render bản xuất bản**. GREEN không cam kết chắc chắn kiếm tiền.
- Đây là sàng lọc ở bước daily-pack, **chưa phải báo cáo `/youtube-safe-check` chính thức** (chưa có script/storyboard). Phải chạy lại check khi có kịch bản; báo cáo lưu `reports/youtube-safety/2026-12-08/<video-id>.md`.
- Chưa có approval nào ghi trong hệ thống (`publication_status` của cả C-01/C-02 vẫn là `researching`) → **không tự approve, không tự viết kịch bản thành bản công bố, không tự đăng**.
- Pipeline tiếp: `/verify-candidate C-01` và `/verify-candidate C-02` → `/write-news` (2 đề tài, góc kể riêng, không gộp với cụm Trump–Ukraine/Zelensky–Phần Lan) → `/youtube-safe-check` → `/make-storyboard` → `/review-video` → `/render-video` (concurrency 1, RAM 8GB).
- Mọi file nằm trong `output/` chờ người duyệt; người dùng tự đăng thủ công.
