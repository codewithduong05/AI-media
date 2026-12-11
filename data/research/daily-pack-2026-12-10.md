# DAILY PACK — 10/12/2026 · MẮT KỂ MEDIA

**Lệnh:** `/daily-pack` · **Thực hiện:** news-researcher spec, chế độ local/manual (không cần 302.AI).
**Thời điểm chạy:** 10/12/2026 lúc 02:52 giờ VN (09/12/2026 19:52 UTC).
**Nguồn quét:** `data/scans/2026-12-10/youtube/` — News Radar mode (`candidates.json`, `scan-report.md`, `sources.json`), 10 ứng viên, thu thập lúc 09/12 19:46Z. **Không có lượt quét 5 nhóm RSS legacy cho ngày 10/12**; lựa chọn dưới đây dựa trên lượt quét YouTube có sẵn + đối chiếu thủ công research/storyboard/scripts/output. RSS/social chỉ dùng để phát hiện.
**Skills đã áp:** `youtube-editorial-safety` (sàng lọc đề tài) · `youtube-growth-intelligence` (5 trường điểm riêng + `format_recommendation`, tách khỏi `credibility_score`). **Không dự đoán CPM/RPM/doanh thu từ điểm số.**
**Ghi đè:** Không. File này **mới**; `data/research/daily-pack.md` (bản 02/12), `daily-pack-2026-12-08.md` và `daily-pack-2026-12-09.md` giữ nguyên. Theo quy tắc "không xóa dữ liệu nghiên cứu cũ", ngày này dùng file có nhãn ngày như các pack trước.
**Không tự duyệt, không tự tạo hồ sơ research, không tự đăng YouTube.**

---

## Đề tài 1 — Việt Nam và Tajikistan ký tuyên bố chung, nâng cấp hợp tác toàn diện

| Trường | Giá trị |
|---|---|
| **Candidate ID** | `SN20261210-YO-vn-tajikistan` (nhãn `C-01` chỉ trong pack này) |
| **Tiêu đề VN** | Việt Nam và Tajikistan ký tuyên bố chung, nâng cấp hợp tác toàn diện |
| **Lĩnh vực** | Việt Nam / Đối ngoại (`relevance_score` 5/5) |
| **Trạng thái quét** | `confirmed` · credibility 5/5 · recency 5/5 · explainer 4/5 · visual 4/5 · priority 5 |
| **Thời gian đăng** | VTV24 2026-12-09T13:36:08Z = **20:36 09/12 giờ VN**; VNA/VietnamPlus 13:49Z = 20:49 giờ VN; VOV 10:40Z = 17:40 giờ VN |
| **URL nguồn** | YouTube VTV24 https://www.youtube.com/watch?v=9KAyA64UJ8Q9 · VietnamPlus/VNA (văn bản tuyên bố chung) https://en.vietnamplus.vn/vietnam-tajikistan-issue-joint-statement-on-continued-development-of-friendly-relations-cooperation-post356909.vnp · VOV https://english.vov.vn/en/politics/diplomacy/vietnam-tajikistan-sign-joint-statement-to-advance-bilateral-relations-post1357076.vov |
| **Số nguồn ban đầu** | 4 publisher/URL, nhưng chỉ **1 nguồn gốc** là văn bản tuyên bố chung do VNA đăng; VTV24 đưa tin, VOV/Vietnam News đăng lại → **không cộng thành 4 nguồn độc lập**. Đây là văn bản chính thức nên vẫn xếp `confirmed`. |

**Lý do chọn:** Đề tài Việt Nam duy nhất trong lượt quét có đủ 3 điều: (1) **tác động trực tiếp** tới người Việt theo thang đo `vietnam_relevance = direct`; (2) **nguồn chính thức** (văn bản tuyên bố chung) thay vì suy đoán mạng xã hội; (3) có dữ liệu để giải thích bằng bản đồ thay vì đọc lại thông cáo. Không trùng chủ đề đã sản xuất.

**Mức độ mới:** 5/5 — bản tin VTV24 và văn bản VNA cùng đăng 09/12; tại thời điểm chạy (10/12 02:52 giờ VN) tin mới khoảng 6 giờ.

**Tác động:** Trực tiếp, nhưng không phải tin đời sống cấp bách. Phù hợp định vị "tin đối ngoại dễ hiểu": giải thích vị trí của Tajikistan và ý nghĩa các trụ hợp tác, không thổi phồng thành thay đổi cán bộ hay hiệp định mới.

**Phần chưa xác nhận (bắt buộc giữ nguyên khi viết kịch bản):**
- Chưa đọc toàn văn tuyên bố chung **tiếng Việt** để trích từng cam kết cụ thể; hiện chỉ dùng được nội dung đã thấy trong tiêu đề/bài chính thống.
- **Không** gọi đây là "nâng cấp quan hệ lên đối tác chiến lược" khi chưa có văn bản xác nhận cấp bậc mới — dù tiêu đề ứng viên có cụm "nâng cấp hợp tác toàn diện".
- Không tự thêm số liệu thương mại/đầu tư khi chưa có nguồn; không dùng ảnh lãnh đạo/cờ khi chưa rõ quyền.

**Góc kể chuyện riêng:** Bản đồ tự dựng đặt Việt Nam và Tajikistan trên trục Trung Á → 4 nhóm nội dung đề xuất: thương mại, đầu tư, kết nối vận tải, nông nghiệp. Nhóm này là **gợi ý góc kể**, phải đối chiếu văn bản tuyên bố chung trước khi nêu cam kết hay con số. Không đọc lại thông cáo; không gộp với bất kỳ tin đối ngoại khác cùng ngày.

**Điểm tăng trưởng (riêng, không nhập vào credibility_score):**
| Trường | Giá trị | Ghi chú |
|---|---|---|
| `evergreen_potential` | 2/5 | Sự kiện đối ngoại đơn lẻ; bản đồ có thể tái dùng nhưng tin nhanh sẽ cũ. |
| `search_intent_strength` | 2/5 | Không có bằng chứng query trong dữ liệu quét. Chỉ ghi giả thuyết "quan hệ Việt Nam–Tajikistan"; **không ước lượng volume**. |
| `watch_page_depth` | 2/5 | Hồ sơ mỏng, chưa có toàn văn → **không ép video dài**. |
| `advertiser_suitability` | 4/5 | Đối ngoại, trung tính, ngữ cảnh báo chí rõ. |
| `commercial_relevance` | 2/5 | Không trực tiếp ảnh hưởng quyết định tiêu dùng; không suy rộng từ "hợp tác". |
| `format_recommendation` | `shorts_only` | Tin ngắn 45–60 giây + bản đồ. Không đẩy lên watch page. |

**Sàng lọc an toàn:** **GREEN** (đối ngoại, ngữ cảnh báo chí rõ). Điều kiện: dùng bản đồ/sơ đồ tự dựng, không ảnh người thật khi chưa rõ quyền; **giữ ticker tắt** (không liên quan giá vàng/thời tiết/xăng); subtitle bám sát lời đọc.

---

## Đề tài 2 — Anh công bố Kế hoạch hành động an ninh mạng quốc gia, siết với tin tặc

| Trường | Giá trị |
|---|---|
| **Candidate ID** | `SN20261210-YO-uk-cyber-plan` (nhãn `C-02` chỉ trong pack này) |
| **Tiêu đề VN** | Anh công bố Kế hoạch hành động an ninh mạng quốc gia, siết với tin tặc |
| **Lĩnh vực** | Công nghệ quốc tế / An ninh mạng (`relevance_score` 2/5, gián tiếp nhưng phổ quát) |
| **Trạng thái quét** | `confirmed` · credibility 5/5 · recency 5/5 · explainer 5/5 · visual 4/5 · priority 4 |
| **Thời gian đăng** | BBC 2026-12-09T19:27:37Z = **02:27 10/12 giờ VN** (video mới nhất trong feed); GOV.UK 07:00Z = 14:00 09/12 giờ VN; IT Pro 11:00Z = 18:00 09/12 giờ VN |
| **URL nguồn** | BBC News (YouTube) https://www.youtube.com/watch?v=6BlugVgqUOM · GOV.UK (thông cáo, qua Google News aggregator — phải mở bài gốc) · IT Pro (Google News aggregator) — URL đầy đủ trong `sources.json` của lượt quét |
| **Số nguồn ban đầu** | 3 URL / **2 nguồn gốc độc lập**: (1) BBC News; (2) thông cáo chính thức GOV.UK. IT Pro là bài giải thích lại → **không cộng thêm**. |

**Lý do chọn:** Đây là đề tài công nghệ có **nguồn chính thức + báo độc lập cùng xác nhận**, có chiều sâu để giải thích mà không cần footage (dùng card/sơ đồ), và có giá trị dùng được sau 30–90 ngày. Bù lại phần `vietnam_relevance` thấp bằng `evergreen_potential`/`search_intent_strength` cao. Không trùng chủ đề đã sản xuất (pack 09/12 có "an ninh mạng" nhưng là cảnh báo lừa săn mã giảm giá — sự kiện khác).

**Mức độ mới:** 5/5 — video BBC đăng 19:27Z 09/12, tức 25 phút trước lượt quét 19:46Z; thông cáo GOV.UK cùng ngày.

**Tác động:** Gián tiếp tới người Việt nhưng trực tiếp tới cách hiểu về an ninh mạng: ba lớp phòng vệ (doanh nghiệp tự phòng, cảnh sát có thêm quyền, và lý do AI làm tấn công tăng) — **đây là gợi ý cấu trúc từ lượt quét, phải mở GOV.UK để xác nhận tên biện pháp trước khi viết**.

**Phần chưa xác nhận:**
- Chưa mở thông cáo GOV.UK để trích đúng tên từng biện pháp. **Không** tự nói "cấm ransomware" hay "phạt doanh nghiệp" khi chưa đọc văn bản.
- Video BBC có đoạn về Woolworths (Úc) bị tấn công — **không gộp thành sự kiện Anh**.
- Không dùng footage clip BBC/doanh nghiệp khi chưa rõ quyền; dùng card tự dựng.

**Góc kể chuyện riêng:** Ba card xếp tầng — "doanh nghiệp tự phòng" → "cảnh sát có thêm quyền" → "vì sao AI làm tấn công tăng" — chốt bằng 3 việc người xem/doanh nghiệp nhỏ nên kiểm tra. Không đưa chi tiết kỹ thuật kiểu hướng dẫn tấn công.

**Điểm tăng trưởng (riêng, không nhập vào credibility_score):**
| Trường | Giá trị | Ghi chú |
|---|---|---|
| `evergreen_potential` | 5/5 | Chủ đề phòng tránh tin tặc hữu ích lâu dài. |
| `search_intent_strength` | 4/5 | Giả thuyết query: "ransomware là gì", "cách bảo vệ dữ liệu", "an ninh mạng cho doanh nghiệp nhỏ". **Không có số liệu volume trong dữ liệu quét — không bịa.** |
| `watch_page_depth` | 4/5 | Đủ 3 lớp + bối cảnh AI; chỉ viết dài sau khi mở GOV.UK. |
| `advertiser_suitability` | 4/5 | Công nghệ/chính sách, trung tính nếu tránh mô tả cách tấn công. |
| `commercial_relevance` | 3/5 | Liên quan quyết định IT/chi phí của doanh nghiệp nhỏ; **không** đưa lời khuyên đầu tư hay cam kết tiết kiệm. |
| `format_recommendation` | `both` | Shorts discovery + `watch_page_candidate` **chỉ là định hướng kịch bản**. Composition sản xuất hiện hữu là 9:16; `YouTubeLongformLandscapeDemo` (16:9) mới experimental — **chưa được ghi "production-ready 16:9"** cho đến khi renderer ngang qua preview/visual QA. |

**Sàng lọc an toàn:** **YELLOW** — từ khóa thuộc nhóm "tội phạm mạng / nội dung nguy hiểm", nhưng ngữ cảnh là **tin tức + giáo dục phòng tránh** nên không loại. Điều kiện: diễn đạt trung tính, không hướng dẫn kỹ thuật tấn công, không phóng đại "khủng bố mạng"; preview bắt buộc watermark `REVIEW ONLY`; nếu `/youtube-safe-check` trả RED thì dừng render bản xuất bản. **Giữ ticker tắt** (không liên quan giá vàng/thời tiết/xăng).

---

## Bảng ưu tiên (đối chiếu tiêu chí AGENTS.md)

| Tiêu chí | C-01 · VN–Tajikistan | C-02 · Anh/an ninh mạng |
|---|---|---|
| Mới (freshness 5/5, UTC + giờ VN rõ) | ✅ Cùng đăng 09/12 | ✅ 19:27Z 09/12 = 02:27 hôm nay |
| Tác động lớn tới người Việt | ✅ Trực tiếp (`direct`) | ⚠️ Gián tiếp, nhưng phổ quát |
| Nguồn đối chiếu độc lập | ⚠️ 1 văn bản gốc + bản đăng lại (đã `confirmed`) | ✅ 2 gốc (BBC + GOV.UK), đã `confirmed` |
| Có dữ liệu giải thích bằng motion graphic | ✅ Bản đồ + 4 nhóm hợp tác | ✅ 3 card thay footage |
| Không trùng chủ đề đã sản xuất | ✅ Chưa có storyboard/script | ✅ Khác pack 09/12 (coupon scam) |
| Góc kể chuyện riêng | ✅ "Bản đồ 4 trụ hợp tác" | ✅ "Ba lớp phòng vệ" |
| Nguy cơ nhạy cảm | GREEN | YELLOW (c tin tức/giáo dục) |
| `format_recommendation` | `shorts_only` | `both` (watch page = định hướng, chưa production-ready) |

**Không dự đoán CPM/RPM/doanh thu** từ bảng điểm trên; đây chỉ là thứ tự thử nghiệm nội dung.

---

## Đề tài bị loại ở bước chọn (kèm lý do, không phải do từ khóa nhạy cảm)

- **Eisenkot / Knesset bỏ phiếu tín nhiệm** (`SN20261210-YO-eisenkot-ke hoach`, priority 5): **đã có kịch bản + storyboard ngày 07/12** (`data/scripts/eisenkot-israel-2026-12-07.md`, `data/storyboards/eisenkot-israel-2026-12-07.json`, từng bị chặn render do RAM). Đây là diễn biến mới (thỏa thuận UTJ + phiếu tín nhiệm) nhưng **không tạo hồ sơ trùng**; nếu muốn đưa lại, phải mở `/research-candidates` đối chiếu `C-04` cũ trước.
- **Houthi bắn trúng Kingdom Tower, Riyadh** (priority 5, `confirmed`): **giữ làm ứng viên dự phòng, không loại vì nhạy cảm.** Lý do: thương vong 13 người mới chỉ là thông báo của giới chức Saudi, chưa kiểm chứng hiện trường; không rõ trúng trực tiếp hay mảnh vỡ; không có footage rõ quyền. Có thể đưa vào lịch sau `/verify-candidate` nếu xác nhận được số liệu.
- **Triển lãm Quốc phòng 2026 khai mạc 10/12** (priority 3, `attributed`): mọi con số (124.000 m², 80 đoàn, 44 quốc gia, 48 chủng loại) đều từ ban tổ chức qua VTV24, chưa có VNA/Bộ Quốc phòng xác nhận; **đã có script hướng dẫn đăng ký tham quan** (`data/scripts/hong-dang-ky-tham-quan-tri-thao-quoc-phong.md`) → trùng cụm. Cập nhật sau khai mạc nếu có số liệu mới.
- **EU giảm phụ thuộc Trung Quốc** (priority 4, explainer 5/5, commercial 5/5): rất đáng làm nhưng **chỉ là đề xuất, chưa có hiệu lực**; cần mở văn bản EC để đối chiếu con số "19 dự án khoáng sản" trước khi chọn. Để lại làm ứng viên kế tiếp cho lịch 11/12 — **không gộp** với đề tài 2.
- **Pakistan–Afghanistan / Reko Diq** (priority 4): thương vong hai bên đang tranh cãi, cáo buộc "Taliban hỗ trợ" chưa kiểm chứng; 08/12 đã có scan cùng cụm, chưa có sản phẩm → dự phòng.
- **Iran nghỉ một ngày** (relevance 1/5), **Rubio/Ukraine–Venezuela** (chỉ là phát ngôn họp báo), **Bão Kaani/Sri Lanka** (relevance 1/5, số 23.000 từ giới chức): ít liên quan VN hoặc hồ sơ mỏng hơn hai đề tài đã chọn.

---

## Bước tiếp (tuần tự, RAM 8GB — không chạy đồng thời tác vụ nặng)

1. `/research-candidates` — tạo hồ sơ research cho 2 `event_id` ở trên (**không tự tạo ở bước daily-pack**); giữ nguyên trạng thái `attributed/unverified` cho tới khi có 2+ nguồn độc lập.
2. `/verify-candidate <candidate_id>` cho từng đề tài; mở bài gốc GOV.UK và toàn văn tuyên bố chung trước khi nâng mức khẳng định.
3. `/write-news` — 2 đề tài, 2 góc riêng, không gộp; giữ ticker tắt cho cả hai.
4. `/youtube-safe-check` — báo cáo riêng `reports/youtube-safety/2026-12-10/<video-id>.md`; C-02 đang YELLOW → preview `REVIEW ONLY`.
5. `/make-storyboard` → `/review-video` → `/render-video` (concurrency 1).
6. Mọi đầu ra nằm trong `output/` **chờ người duyệt. Không tự đăng YouTube.**

**DAILY PACK GENERATED:** 10/12/2026 02:52 giờ VN · **2 đề tài** · nguồn: `data/scans/2026-12-10/youtube/` · **chưa approve, chưa kịch bản, chưa đăng.**
