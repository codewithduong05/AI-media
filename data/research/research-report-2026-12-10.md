# Investigation Desk — Báo cáo research candidates 10/12/2026

**TASK:** `/research-candidates` · **AGENT:** mat-ke-media (local/manual) · **MODEL:** opencode/hy4-flash-free (router); không spawn subagent theo ghi chú vận hành (RAM 8GB).
**INPUT:** `data/research/daily-pack-2026-12-10.md` (2 đề tài được chọn) + `data/scans/2026-12-10/youtube/` (`candidates.json`, `sources.json`, 10 ứng viên).
**OUTPUT:** `data/research/2026-12-10/candidates.json` — **file mới**, tạo bằng `init` + `add`; không ghi đè `2026-12-08/candidates.json` hay các daily-pack cũ.
**TOOLS USED:** `tinyfish.fetch_content` (VietnamPlus, VOV); `exa.web_search_exa` (GOV.UK, IT Pro, BBC, EC); `scripts/investigation_desk.py` (init/add/list). Không dùng `fetch` MCP trực tiếp trong lượt này.
**COMPLETED:** 9 ứng viên, đủ 13 trường bắt buộc + `independent_origin_count` + `status_history` (1 entry `created` mỗi ứng viên). 2 ứng viên được chọn đã mở bài gốc; 7 ứng viên dự phòng giữ nguyên mức `on_hold`, ghi rõ "chưa mở bài gốc".
**BLOCKED:** Không mở được video YouTube ở bước research (chỉ lưu URL/tiêu đề/giờ từ scan). Không có `data/research/2026-12-07/candidates.json` để đối chiếu `C-04` Eisenkot cũ → **không tạo hồ sơ trùng**, chờ người dùng xác nhận.
**NEXT ACTION:** `/verify-candidate SN20261210-YO-vn-tajikistan`, `/verify-candidate SN20261210-YO-uk-cyber-plan`; sau đó `/youtube-safe-check` (C-02 đang YELLOW → preview `REVIEW ONLY`). **Không tự approve, không tự viết kịch bản, không tự đăng.**

Thời điểm chạy: 09/12/2026 20:02Z = 10/12/2026 03:02 giờ VN.

---

## 1. Bảng ứng viên

| ID (rút gọn) | Sự kiện | P | verification_status | publication_status | origins | Ghi chú |
|---|---|---|---|---|---|---|
| `...vn-tajikistan` | Việt Nam–Tajikistan ký tuyên bố chung 09/12 | 5 | `confirmed` | `researching` | 0 | Đã đọc toàn văn 10 mục; 1 nguồn gốc (VNA), VOV/VTV24 không cộng; **không** gọi là nâng cấp đối tác chiến lược |
| `...uk-cyber-plan` | Anh công bố National Cyber Action Plan | 4 | `confirmed` | `researching` | 2 | BBC + IT Pro độc lập; 3 URL GOV.UK chuẩn thay aggregator; biện pháp **chưa có hiệu lực** |
| `...eu-giam-phu-thuoc-trung-quoc` | EC thông qua gói DiversifyEU | 4 | `confirmed` | `on_hold` | 2 | Đã mở 2 thông cáo EC; tách mốc 08/12 (19 dự án) và 09/12 (đề xuất) |
| `...houthi-riyadh` | Bắn trúng gần Kingdom Tower, Riyadh | 5 | `attributed_claim` | `on_hold` | 2 | 13 người bị thương là lời giới chức Saudi; chưa mở bài gốc |
| `...pak-afghan-mine` | Đụng độ sau vụ mỏ Reko Diq | 4 | `attributed_claim` | `on_hold` | 2 | Thương vong và cáo buộc hai bên tranh cãi |
| `...iran-nghi-mot-ngay` | Iran nghỉ một ngày tiết kiệm nhiên liệu | 4 | `attributed_claim` | `on_hold` | 1 | Lý do là giải thích của giới chức; relevance 1/5 |
| `...rubio-ukraine-venezuela` | Rubio họp báo cuối năm | 4 | `attributed_claim` | `on_hold` | 2 | Chỉ phát ngôn, không phải quyết định; cùng sự kiện không cộng nguồn |
| `...cyclone-kaani-sri-lanka` | Bão Kaani / 23.000 người ảnh hưởng | 3 | `attributed_claim` | `on_hold` | 1 | Số liệu giới chức; còn tranh cãi bão ngoài khơi hay đã đổ bộ |
| `...vn-trien-lam-quoc-phong` | Triển lãm Quốc phòng 2026 | 3 | `attributed_claim` | `on_hold` | 2 | Số liệu ban tổ chức; trùng cụm script cũ |

**Ghi chú về `origins`:** script tính số nguồn báo độc lập; thông cáo/nguồn chính thức không cộng, wire/aggregator/dẫn lại cùng một nguồn chỉ tính một. VN–Tajikistan có `origins=0` vì cả VOV lẫn VTV24 đều dẫn cùng một văn bản tuyên bố chung của VNA — đây là hệ quả đúng của quy tắc "không tính bản đăng lại thông cáo là nguồn độc lập", không phải thiếu dữ liệu.

## 2. Nguồn đã mở trực tiếp

**VN–Tajikistan**
- **VietnamPlus/VNA** `post356909` — toàn văn tuyên bố chung (published 20:49:17+07:00, modified 21:05:46+07:00). Xác nhận chuyến thăm 08–10/12, hội đàm và lễ ký 09/12 tại Hà Nội, tuyên bố lập tại Hà Nội ngày 09/12/2026 bằng ba ngôn ngữ Việt–Tajik–Nga. Cấu trúc **9 nhóm hợp tác + kết luận**: chính trị; quốc phòng/an ninh; kinh tế–thương mại–đầu tư; nông nghiệp/an ninh lương thực; vận tải/logistics/kết nối; năng lượng/nước/khí hậu; khoa học–công nghệ–chuyển đổi số; văn hóa/giáo dục/du lịch; hợp tác quốc tế/khu vực. Có Ủy ban chung theo Điều 7 Thỏa thuận 19/01/1999, lộ trình hợp tác, ưu tiên SMEs và chế biến nông sản. Nhắc Hồi nghị Hà Nội (chống tội phạm mạng), tiến trình Dushanbe chống khủng bố, và Dushanbe Water Process.
- **VOV** `post1357076` — 17:40 09/12 giờ VN. Xác nhận lễ ký; thêm mốc "trước thềm kỷ niệm 35 năm quan hệ ngoại giao năm 2027" và cách gọi "Intergovernmental Commission".

**Anh / an ninh mạng**
- **BBC News** `c962prvj77pmo` (08:31:36Z) — Cyber Risk Orders, cải cách Computer Misuse Act, cấm trả chuộc có mục tiêu; kế hoạch "40 điểm"; ước tính chính phủ ~15 tỷ bảng/năm và 43% doanh nghiệp bị ảnh hưởng năm 2025; cáo buộc Iran của Bộ trưởng Jarvis.
- **IT Pro** `itpro.com/cybersecurity/everything-you-need-to-know...` (11:20:57Z) — xác nhận phạm vi cấm (khu vực công + CNI), báo cáo bắt buộc với doanh nghiệp vừa/lớn, "Asbo cho tin tặc", 2,5 tỷ bảng cho Bộ Quốc phòng, 194 triệu bảng (gồm 60 triệu Cyber Shield), trung tâm Manchester, Cyber Growth Leader.
- **GOV.UK** — thông cáo `...call-to-action-at-a-moment-of-national-reckoning...` (06:00:08Z), bài phát biểu `...security-minister-launches-national-cyber-action-plan` (10:46:26Z), trang ấn phẩm `.../publications/national-cyber-action-plan` (09:17Z). Xác nhận hơn 40 biện pháp; ngôn ngữ lập pháp "in the forthcoming National Security Bill" → **chưa có hiệu lực**; NCSC Early Warning Service và diễn tập phục hồi.

**EU (dự phòng 11/12)**
- **EC** `ip_26_2720` (09/12) — gói DiversifyEU: Diversification Instrument, Trade defence, ReadyEU; là đề xuất.
- **EC** `ip_26_2712` (08/12) — 19 dự án nguyên liệu chiến lược từ 68 hồ sơ; mục tiêu 2030 không quá 65% từ một nước thứ ba. **Con số 19 thuộc quyết định 08/12, không phải gói 09/12.**

## 3. Mâu thuẫn đã lưu trong `factual_conflicts` (giữ cả hai, không tự chọn)

1. **VN–Tajikistan · cấp bậc:** tiêu đề scan "nâng cấp hợp tác toàn diện" ↔ VNA "tiếp tục phát triển... trong kỷ nguyên mới" ↔ VOV "giai đoạn mới, trước thềm 35 năm 2027". Cấm viết "đối tác chiến lược".
2. **VN–Tajikistan · tên cơ chế kinh tế:** "Joint Commission" (VNA) ↔ "Intergovernmental Commission" (VOV) — dùng tên chung.
3. **VN–Tajikistan · số trụ:** 4 nhóm gợi ý của biên tập ↔ 9 nhóm trong toàn văn — 4 nhóm là góc kể, không phải cấu trúc chính thức.
4. **Anh · số biện pháp:** "hơn 40" (GOV.UK) ↔ "40-point plan" (BBC) ↔ "40 measures" (IT Pro) — dùng "hơn 40".
5. **Anh · giờ công bố:** 07:00Z (aggregator) ↔ 06:00:08Z / 09:17Z / 10:46:26Z (GOV.UK) ↔ 08:31Z / 11:20Z (báo) — dùng ngày 09/12.
6. **Anh · phạm vi cấm trả chuộc:** công quyền + CNI (GOV.UK/IT Pro) ↔ liệt kê bệnh viện, trường học, nhà máy điện (BBC) — không mở rộng sang mọi doanh nghiệp tư nhân.
7. **Anh · hiệu lực:** "đang lập pháp, dự luật sắp tới" (GOV.UK) ↔ tiêu đề scan "siết với tin tặc" — không viết như luật đã có hiệu lực.
8. **EU · mốc 19 dự án:** quyết định 08/12 (CRMA) ↔ gói đề xuất 09/12 (DiversifyEU) — tách mốc, không gộp.
9. **EU · cách gọi:** "giảm phụ thuộc Trung Quốc" (scan) ↔ "đa dạng hóa chuỗi cung ứng rủi ro cao" (EC) — dùng ngôn ngữ EC.
10. **Houthi / Reko Diq / bão Kaani / triển lãm:** giữ cả hai phiên bản về cơ chế trúng đạn, thương vong hai bên, vị trí bão và số liệu ban tổ chức.

## 4. Kiểm soát chất lượng / an toàn

- `independent_origin_count` do script tính; đã hiệu chỉnh 2 URL chuẩn (IT Pro, GOV.UK) bị normalizer gán nhầm là wire-derived do cụm từ mô tả "Google News aggregator" — sau sửa: Anh = 2, VN–Tajikistan = 0, EU = 2. Không sửa nội dung nguồn, chỉ sửa `source_type` và gán video BBC cùng nhà xuất bản với bài BBC.
- Mọi nguồn đều có `url` + `accessed_at`; nguồn chưa mở được ghi rõ "KHÔNG mở lại nội dung ở bước research" trong `source_type`.
- Không tự nâng `attributed_claim` → `confirmed`; không tự `approve`; không ghi đè dữ liệu 08/12; thử `add` lần hai → toàn bộ `candidate_id` bị `SKIP` (idempotent).
- VN–Tajikistan: GREEN nhưng Copyright Guard cấm copy ảnh lãnh đạo/cờ; dùng bản đồ tự dựng. Anh: YELLOW — preview `REVIEW ONLY`, cấm hướng dẫn kỹ thuật tấn công, tách cáo buộc Iran nếu nhắc. Cả hai giữ ticker tắt.

## 5. Không tạo hồ sơ ở lượt này

- **Eisenkot / Knesset bỏ phiếu tín nhiệm** (`SN20261210-YO-eisenkot-ke hoach`, priority 5): daily-pack ghi đã có kịch bản + storyboard ngày 07/12 và yêu cầu **đối chiếu `C-04` cũ trước khi tạo hồ sơ mới**. Trong kho hiện chỉ có `data/research/2026-12-08/candidates.json`; không tìm thấy `data/research/2026-12-07/candidates.json`. Vì vậy không tạo hồ sơ trùng — cần người dùng xác nhận có giữ `C-04` ở nơi khác hay muốn mở hồ sơ mới cho diễn biến 09/12.

## 6. Đề xuất lệnh tiếp

```
/verify-candidate SN20261210-YO-vn-tajikistan --note "VNA toàn văn + VOV; giữ 3 conflict, cấm gọi đối tác chiến lược"
/verify-candidate SN20261210-YO-uk-cyber-plan --note "GOV.UK + BBC + IT Pro; giữ YELLOW, biện pháp chưa có hiệu lực"
/youtube-safe-check SN20261210-YO-vn-tajikistan
/youtube-safe-check SN20261210-YO-uk-cyber-plan
```

Chỉ sau safety không còn RED mới `/write-news` → `/make-storyboard` → `/review-video` → `/render-video` (concurrency 1). Mọi đầu ra nằm trong `output/` chờ người duyệt; **không tự đăng YouTube**.
