# DAILY PACK — 09/12/2026 · MẮT KỂ MEDIA

**Chế độ:** `/daily-pack youtube-pack` — chu kỳ đầy đủ cho hôm nay: quét 5 nhóm → chọn 2 đề tài → đóng gói YouTube.
**Thời điểm chạy:** 09/12/2026 lúc 03:39 giờ VN (08/12/2026 20:39 UTC).
**Nguồn quét:** MCP `rss-vietnam` — `get_latest_news` (VN, 24h), `get_international_politics`, `get_international_technology`, `get_international_society`, `get_world_news` (24h mỗi nhóm). 5/5 nhóm thành công. Feed quốc tế có `dw_all` thiếu ngày (`has_dates: false`) → không dùng mốc giờ từ feed này.
**Kiểm chứng sơ bộ:** TinyFish Search + Fetch (bài gốc), `rss-vietnam.search_news` (đối chiếu). RSS chỉ dùng để phát hiện.
**Ghi đè:** Không. File này mới; `data/research/daily-pack.md` (bản 02/12) giữ nguyên. YouTube-pack xuất tại `output/2026-12-09/youtube-pack/`.
**Skill `youtube-editorial-safety`:** đã áp ở mức sàng lọc đề tài. Báo cáo chính thức vẫn chạy `/youtube-safe-check` khi có kịch bản.
**Không tự duyệt, không tự đăng.**

---

## C-01 — Mỹ truy tố bổ sung vụ chuyển server Nvidia sang Trung Quốc (Megaspeed)

| Trường | Giá trị |
|---|---|
| **Candidate ID** | C-01 |
| **Tiêu đề gốc** | Three Defendants Charged in Superseding Indictment with Conspiring to Divert U.S. Technology to China |
| **Tiêu đề Việt** | Mỹ truy tố bổ sung 3 người trong vụ chuyển server Nvidia sang Trung Quốc |
| **Nguồn gốc** | Bộ Tư pháp Mỹ (DOJ) — thông cáo 26-1450, đăng 08/12/2026 (trang ghi Tuesday, December 8, 2026; metadata 2026-12-08T11:04:15-05:00 = 16:04Z = 23:04 giờ VN 08/12) |
| **Quốc gia** | Mỹ / Trung Quốc / Singapore / Nhật (theo cáo buộc) |
| **Lĩnh vực** | International Technology × International Politics (kiểm soát xuất khẩu chip AI) |
| **Thời gian đăng** | 2026-12-08 (ngày); giờ chỉ có theo metadata, không khẳng định giờ đăng chính xác |
| **URL nguồn gốc** | https://www.justice.gov/opa/pr/three-defendants-charged-superseding-indictment-conspiring-divert-us-technology-china |
| **Nguồn đối chiếu** | NYT — https://www.nytimes.com/2026/12/08/us/politics/megaspeed-nvidia-ai-chips-servers-china.html (mở bị 403, chỉ ghi nhận tiêu đề/URL từ RSS) · Reuters/AP qua Google News aggregator → `wire_derived`, **không tính nguồn gốc độc lập riêng** |
| **Số nguồn gốc độc lập** | **2**: (1) văn bản/cáo buộc chính thức của DOJ; (2) phòng tin báo NYT. Các bài đăng lại thông cáo và hãng thông tấn không cộng thêm |
| **Độ mới** | 5/5 — RSS 08/12 20:32Z ≈ 09/12 03:32 giờ VN; DOJ cùng ngày |
| **Tác động tới VN** | Gián tiếp, nhưng rõ: chuỗi kiểm soát xuất khẩu chip AI ảnh hưởng thị trường thiết bị và chuỗi cung ứng；cáo buộc có nhắc đến "công ty đặt tại Đông Nam Á" và Megaspeed (Singapore) — **DOJ không nêu Việt Nam, không được gán tên Việt Nam vào vụ việc** |
| **Phần chưa xác nhận** | Mọi điều khoản trên vẫn là **cáo buộc**; ba bị cáo chưa bị kết tội. Liaw chờ xét xử; Chang và Shao đang trốn truy nã theo DOJ. Chưa có bằng chứng về tổ chức/cá nhân Việt Nam liên quan. Ngoài các con số "~2,5 tỷ USD" (từ cáo buộc tháng 3) và "hơn 1.000 server" (một đơn đặt hàng) thì không suy rộng thành tổng số server hay tỷ lệ phân bổ |
| **Góc kể chuyện riêng** | Vẽ **sơ đồ đường đi của lô server**: nhà sản xuất Mỹ → công ty Nhật đặt hàng → công ty Đông Nam Á → middleware/broker → khách tại Trung Quốc; chèn cơ chế "server mẫu giả" để qua kiểm tra. Giải thích "kiểm soát xuất khẩu" bằng ngôn ngữ dễ hiểu |
| **Khả năng đồ họa** | 5/5 — sơ đồ chuỗi chuyển hàng, bản đồ tuyến đường, bảng 3 tội danh + mức hình phạt tối đa |
| **Trạng thái biên tập** | Chọn cho `/verify-candidate C-01` → `/write-news`. Chưa approve, chưa kịch bản |

**Dữ kiện đã mở bài gốc (dùng được, ghi rõ "theo DOJ"):**
- Superseding indictment được mở niêm phong 08/12/2026; truy tố bổ sung Shuwei "Sam" Shao (52, quốc tịch Trung Quốc), cùng Yih-Shyan "Wally" Liaw (71, công dân Mỹ) và Ruei-Tsang "Steven" Chang (53, công dân Đài Loan). Hai người sau bị truy tố từ tháng 3/2026 trong vụ *United States v. Liaw, et al.*
- Cáo buộc: chuyển khoảng **2,5 tỷ USD** server tích hợp GPU Nvidia sang Trung Quốc (đợt tháng 3); một đơn đặt hàng **hơn 1.000 server** qua công ty Nhật; dùng "công ty trung chuyển", công ty Đông Nam Á và **"server mẫu giả" (dummy servers)** để qua kiểm tra; liên quan tới Megaspeed International Pte. Ltd. (Singapore) và một tập đoàn được cáo buộc có liên hệ quân sự Trung Quốc ("Conglomerate-1").
- Ba tội danh bị cáo buộc: thông mưu vi phạm Đạo luật Cải cách Kiểm soát Xuất khẩu (tối đa 20 năm), thông mưu buôn lậu hàng hóa (tối đa 5 năm), thông mưu lừa gạt chính phủ Mỹ (tối đa 5 năm). DOJ ghi rõ mức án chỉ mang tính thông tin, tòa án sẽ quyết.
- DOJ có câu chốt bắt buộc phải đưa vào video: *"A superseding indictment is merely an accusation. All defendants are presumed innocent until proven guilty beyond a reasonable doubt in a court of law."*
- Điều tra: FBI chi nhánh New York (phản gián) + Cục Công nghiệp và An ninh (BIS) thuộc Bộ Thương mại Mỹ. Thẩm phán Edgardo Ramos.

**Dedup:** Có liên quan chủ đề với C-07 (08/12) — "thỏa thuận không công bố Nvidia–Bắc Kinh" (TechCrunch, `unverified/on_hold`, **chưa sản xuất video**). Đây là **sự kiện khác**: cáo buộc hình sự/truy tố bổ sung, không phải thỏa thuận thương mại. **Không gộp hai tin**; nếu dùng, phải đặt rõ mốc "08/12: truy tố bổ sung" và không kéo lại diễn giải C-07.

**Sàng lọc an toàn:** **YELLOW**. Ngữ cảnh pháp lý/phóng sự rõ. Bắt buộc dùng "bị cáo buộc / bị truy tố / theo cáo buộc của Bộ Tư pháp Mỹ"; không viết "Nvidia phạm pháp" (Nvidia không bị truy tố trong thông cáo này); không dùng "gián điệp", không gán quốc tịch/VN cho bên chưa được nêu tên; đưa nguyên tắc suy đoán vô tội vào video, không chỉ để trong mô tả.

---

## C-02 — Công an Hưng Yên cảnh báo 4 chiêu lừa trong nhóm "săn mã giảm giá"

| Trường | Giá trị |
|---|---|
| **Candidate ID** | C-02 |
| **Tiêu đề gốc** | Cảnh báo nguy cơ lừa đảo khi tham gia các hội nhóm "săn mã giảm giá" trên không gian mạng |
| **Tiêu đề Việt** | Săn mã giảm giá: 4 chiêu lừa công an vừa cảnh báo, đúng mùa mua sắm cuối năm |
| **Nguồn gốc** | Công an tỉnh Hưng Yên — bản tin chính thức, tác giả Nguyễn Nhật Anh (Phòng An ninh đối ngoại) |
| **Quốc gia** | Việt Nam |
| **Lĩnh vực** | Xã hội / tiêu dùng / an ninh mạng |
| **Thời gian đăng** | Trên trang ghi **07/12/2026**; metadata TinyFish ghi `2026-12-05T09:46:27+07:00` → **mâu thuẫn mốc đăng, giữ cả hai**, video chỉ dùng "đầu tháng 12/2026" |
| **URL nguồn gốc** | https://congan.hungyen.gov.vn/canh-bao-nguy-co-lua-dao-khi-tham-gia-cac-hoi-nhom-san-ma-giam-gia-tren-khong-gian-mang-c243331.html |
| **Nguồn đối chiếu** | VnExpress — https://vnexpress.net/bon-kieu-giang-bay-trong-cac-nhom-san-ma-giam-gia-5153901.html (RSS 08/12 17:00Z = 09/12 00:00 giờ VN; bài ghi 4 chiêu trùng khớp) · CafeF, Kenh14 cùng đưa lại cảnh báo |
| **Số nguồn gốc độc lập** | **1** (cảnh báo của Công an Hưng Yên). VnExpress/CafeF/Kenh14 là các bài đưa lại cùng một nguồn → **không cộng thành nhiều nguồn độc lập** |
| **Độ mới** | 5/5 cho bài VnExpress (09/12 00:00 giờ VN); bản tin công an 07/12 (2 ngày trước) |
| **Tác động tới VN** | Trực tiếp, cao — người mua sắm online; mùa sale cuối năm/Tết |
| **Phần chưa xác nhận** | Không có số liệu nạn nhân hay thiệt hại cụ thể trong cảnh báo → **không bịa số lượng, không nói "bùng phát" khi chưa có số liệu**. Không trích ảnh chụp nhóm/Facebook khi chưa rõ quyền |
| **Góc kể chuyện riêng** | **4 thẻ sơ đồ, mỗi thẻ một chiêu**, chốt bằng một cú "chạm cuối cùng" (link lạ / OTP / đặt cọc). Kết bằng 5 việc phải làm ngay và trình báo công an. Không viết dạng hướng dẫn lừa đảo |
| **Khả năng đồ họa** | 5/5 — 4 card dạng checklist, mô phỏng luồng nhấp link trên nền `#0E1013`, không dùng ảnh thật |
| **Trạng thái biên tập** | Chọn cho `/verify-candidate C-02` → `/write-news`. Chưa approve, chưa kịch bản |

**4 thủ đoạn (theo bản tin công an, đã đối chiếu VnExpress):**
1. Link giả mạo giao diện sàn thương mại điện tử / trang thanh toán ngân hàng → lấy tài khoản, số thẻ, OTP.
2. App "săn mã tự động" cài từ APK ngoài kho → mã độc đọc tin nhắn OTP, theo dõi màn hình, điều khiển từ xa.
3. Bán mã giảm giá trị cao với giá rẻ bất thường / gom đơn đặt cọc → nhận tiền rồi chặn liên lạc.
4. Dẫn từ nhóm công khai sang nhóm kín "làm nhiệm vụ nhận thưởng"/"cộng tác viên tăng đơn" → trả thưởng nhỏ, rồi yêu cầu nạp tiền lớn hơn.

**Khuyến cáo (nguyên vẹn ý, nói lại bằng lời kênh):** chỉ săn ưu đãi trên app/web chính thức; không bấm link lạ, kiểm tra tên miền; không cài APK/phần mềm "hỗ trợ săn mã" từ mạng xã hội; không đưa mật khẩu/OTP/thông tin thẻ/ảnh CCCD cho ai tự xưng "xác minh nhận ưu đãi"; không chuyển khoản đặt cọc cho tài khoản ẩn danh; khi bị lừa, lưu tin nhắn/lịch sử giao dịch/link/thông tin tài khoản rồi trình báo công an gần nhất.

**Dedup:** Đã kiểm tra `data/research/`, `data/storyboards/`, `output/`, `reports/` — chưa có video hay storyboard về cụm "săn mã giảm giá / coupon scam". Có bài cũ 07/07/2026 "4 bẫy tiêu dùng" (khác sự kiện, khác nguồn) → không gộp.

**Sàng lọc an toàn:** **GREEN** (ngữ cảnh giáo dục/phòng tránh, có nguồn công an). Điều kiện: trình bày 4 chiêu dưới dạng **cảnh báo**, không phải hướng dẫn từng bước; không mô tả chi tiết kỹ thuật mã độc; không dùng ảnh nhóm/avatar thật khi chưa rõ quyền.

---

## Bảng ưu tiên (theo tiêu chí AGENTS.md)

| Tiêu chí | C-01 (Megaspeed/Nvidia) | C-02 (Săn mã giảm giá) |
|---|---|---|
| Mới (freshness 5/5) | ✅ Cùng ngày chạy | ✅ Bài báo 00:00 hôm nay; cảnh báo 07/12 |
| Tác động lớn tới người Việt | ⚠️ Gián tiếp (chuỗi chip AI, Đông Nam Á) | ✅ Trực tiếp (mua sắm online) |
| Nguồn đối chiếu độc lập | ✅ 2 (DOJ + NYT) | ⚠️ 1 gốc (công an) + 3 bài đăng lại |
| Có dữ liệu giải thích bằng đồ họa | ✅ Sơ đồ chuỗi chuyển server, bảng tội danh | ✅ 4 card chiêu lừa + checklist |
| Không trùng chủ đề đã sản xuất | ⚠️ Kề C-07 08/12 nhưng **sự kiện khác**, chưa có video | ✅ Chưa có |
| Góc kể chuyện riêng | ✅ "Đường đi của một lô server" | ✅ "Cú chạm cuối cùng" |
| Nguy cơ nhạy cảm | YELLOW (hình sự + địa chính trị) | GREEN (giáo dục) |

## Những đề tài bị loại ở bước chọn

- AfD/Saxony-Anhalt — **đã đóng gói youtube-pack 08/12**, trùng chủ đề.
- "Viet Nam muốn thúc đẩy hợp tác AI với Kazakhstan", "Techfest 2026", "Thủ tướng Séc kết thúc thăm VN" — mới nhưng 1 nguồn, ít dữ liệu giải thích, thiên thông cáo.
- "Thức khuya, uống trà sữa có gây ung thư?", "Hai thói quen giúp người làm ca đêm sống thọ hơn" — có giá trị nhưng evergreen, chưa đủ độ mới/khác biệt cho lịch hôm nay.
- Nợ toàn cầu 372.000 tỷ USD (CNA + Reuters wire) — 1 gốc độc lập, ít liên quan trực tiếp VN.
- Nga tăng hạ tầng quân sự biên giới Phần Lan, Zelenskyy–Trump, NYPD, sởi CDC — chiến tranh/tội phạm/y tế với 1 nguồn, rủi ro safety cao hơn giá trị giải thích trong ngày hôm nay.
- "Hải quan Singapore phạt gần 35.000 khách nhập cảnh" — 1 nguồn, để lại làm ứng viên dự phòng.

## Bước tiếp

1. `/verify-candidate C-01` và `/verify-candidate C-02` (không tự approve).
2. `/write-news` — 2 đề tài, 2 góc riêng, không gộp với C-07 08/12.
3. `/youtube-safe-check` → `/make-storyboard` → `/review-video` → `/render-video` (concurrency 1, RAM 8GB).
4. Mọi đầu ra nằm trong `output/` chờ người duyệt; **không tự đăng YouTube**.
