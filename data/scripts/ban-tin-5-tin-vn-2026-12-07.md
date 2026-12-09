# Bản tin Nóng 5 Tin – MẮT KỂ MEDIA — Việt Nam 07/12/2026

**Mã tin:** BN5VN-20261207 · **Trạng thái:** Bản gốc + sau `/youtube-safe-check` (báo cáo `reports/youtube-safety/2026-12-07/ban-tin-5-tin-vn-2026-12-07.md`). **YELLOW** (chỉ vị trí hook_0_5s thiếu marker ngữ cảnh — không phải nội dung vi phạm; 9/10 vị trí GREEN, 0 asset rủi). Render **preview có watermark `REVIEW ONLY`** cho đến khi biên tập duyệt. Chờ duyệt. Không tự đăng. Mọi đầu ra đặt trong `output/` sau khi duyệt.
**Tông:** `breaking` (bản tin 5 tin) · **Thời lượng dự kiến:** 110–125 giây · **Khung hình:** 9:16 (1080×1920) | 30 FPS
**Giọng đọc:** "Hải Đăng" (nam miền Bắc), `scripts/tts-nam.sh`, `TTS_SPEED=1.05`. Không clone giọng.

> Quy tắc đặc biệt: **5 tin, phân loại trạng thái trung thực.**
> - Tin #1 Long Thành, #2 VN–Séc, #3 giải ngân, #5 TP.HCM: nhãn xanh `#10B981` "đã kiểm chứng" (có nguồn chính thức + nhiều báo).
> - Tin #4 (lao động Séc): nhãn vàng `#F59E0B` "cáo buộc / chưa ký kết" (chỉ phát ngôn Thủ tướng Séc).
> Không nâng cấp trạng thái bất kỳ tin nào. Số 9 tỷ USD (VOV) và mốc kết thúc thí điểm (2027–28/29) giữ trong `factual_conflicts`, **không đưa vào lời dẫn**.

**Hồ sơ nguồn:** `data/research/2026-12-07/candidates.json` — VN5-01..05 (4 confirmed, 1 attributed_claim).

---

## DANH SÁCH 5 TIN

### Tin #1 — KKT đặc biệt Long Thành (VN5-01) | ✅ ĐÃ KIỂM CHỨNG
Bộ Chính trị **đồng ý chủ trương** thành lập Khu kinh tế đặc biệt Long Thành, TP Đồng Nai (Kết luận **138-KL/TW** ngày 05/12/2026, người ký Trần Cẩm Tú). Sân bay Long Thành là hạt nhân; 6 trụ cột (KH-CN/đổi mới sáng tạo, công nghiệp hàng không–bán dẫn–AI, logistics hàng không, đô thị + mua sắm miễn thuế, trung tâm tài chính hàng không, y tế–giáo dục chất lượng cao). Lộ trình: UBTVQH dự kiến thành lập phường Long Thành trước 25/12; Chính phủ dự kiến công nhận KKT trước 31/12/2026. **Mới là "đồng ý chủ trương", chưa phải "đã thành lập".**

### Tin #2 — VN–Séc 5 tỷ USD (VN5-02) | ✅ ĐÃ KIỂM CHỨNG
Hai Thủ tướng Lê Minh Hưng và Andrej Babiš hội đàm sáng 07/12, dự Diễn đàn Doanh nghiệp VN–Séc chiều cùng ngày. Nhất trí **phấn đấu** kim ngạch hai chiều đạt **5 tỷ USD vào năm 2030**. Kim ngạch hiện tại đã kiểm chứng: **2,3 tỷ USD (2025)**, **2,4 tỷ USD (9 tháng 2026)**. `factual_conflict`: VOV dẫn phát ngôn riêng "hơn 5 tỷ (2025), tiến sát 9 tỷ (2026)" — **không dùng** khi chưa kiểm chứng.

### Tin #3 — Giải ngân 100% vốn đầu tư công (VN5-03) | ✅ ĐÃ KIỂM CHỨNG
Nghị quyết **418/NQ-CP** (Phiên họp Chính phủ thường kỳ 11/2026, ký Thủ tướng Lê Minh Hưng): **phấn đấu giải ngân 100% kế hoạch vốn đầu tư công năm 2026**, gắn với bảo đảm chất lượng. Thực tế đến hết tháng 11/2026: **809,39 nghìn tỷ đồng = 83,5% kế hoạch** (cao hơn cùng kỳ 22,9 điểm %). Mục tiêu ≠ đã đạt.

### Tin #4 — Séc nhận lao động VN từ 2027 (VN5-04) | ⚠️ CÁO BUỘC (chưa ký kết)
Thủ tướng Séc Babiš **nêu ý tưởng** thí điểm tiếp nhận lao động **có tay nghề** Việt Nam, trước mắt ngành **an sinh/chăm sóc xã hội**, dự kiến từ 2027. Chỉ là phát ngôn tại Diễn đàn; **chưa có văn bản/thỏa thuận chính thức, chưa có số lượng**. `factual_conflict` mốc kết thúc (2027–2028 vs 2027–2029) → **không nêu mốc kết thúc**. Không gộp với con số 200 điều dưỡng hay 20–30 học viên đào tạo bay (RIÊNG).

### Tin #5 — TP.HCM xử lý dân sinh, đô thị (VN5-05) | ✅ ĐÃ KIỂM CHỨNG
Dựa trên báo cáo dư luận xã hội tháng 11/2026, TP.HCM chỉ đạo xử lý: công khai Quy hoạch tổng thể 2025–2050 (tầm nhìn 100 năm); bồi thường–tái định cư bờ Nam Kênh Đôi; xử lý ngập (Linh Xuân, Thủ Đức); rà soát nhà đất công dôi dư ưu tiên trường học/y tế/nhà ở xã hội; công bố lịch thi lớp 10; khám sức khỏe miễn phí; rà soát giá/tần suất rác; tổng kiểm tra PCCC cơ sở chiết nạp gas. Hạn báo cáo trước ngày 25 hằng tháng. (Tuổi Trẻ + VietNamNet; bối cảnh: 4 tổ công tác 26/11.)

---

## KỊCH BẢN LỜI DẪN

### MỞ ĐẦU (0–7s)
`5 TIN NÓNG · VIỆT NAM 07/12 · 4 ĐÃ KIỂM CHỨNG / 1 CÁO BUỘC`
"Năm tin nóng Việt Nam hôm nay. Bốn tin đã kiểm chứng, một tin chúng tôi ghi rõ là mới chỉ là phát ngôn."

### TIN #1 — LONG THÀNH (7–30s) — ĐÃ KIỂM CHỨNG
"Tin một, chính sách lớn. Bộ Chính trị đồng ý chủ trương thành lập Khu kinh tế đặc biệt Long Thành, Đồng Nai, theo Kết luận 138-KL/TW. Sân bay Long Thành là hạt nhân, với sáu trụ cột từ bán dẫn, trí tuệ nhân tạo đến logistics hàng không. Nhưng mới chỉ là đồng ý chủ trương — Chính phủ dự kiến công nhận khu kinh tế này trước cuối năm nay."

### TIN #2 — VN–SÉC 5 TỶ USD (30–52s) — ĐÃ KIỂM CHỨNG
"Tin hai, kinh tế. Hai Thủ tướng Việt Nam và Séc nhất trí phấn đấu đưa kim ngạch thương mại hai chiều lên năm tỷ đô la vào năm hai nghìn không ba mươi. Con số hiện tại đã kiểm chứng: hai tỷ ba vào hai nghìn không hai mươi lăm, hai tỷ bốn trong chín tháng đầu năm nay. Năm tỷ là mục tiêu, chưa phải thực tế."

### TIN #3 — GIẢI NGÂN 100% (52–74s) — ĐÃ KIỂM CHỨNG
"Tin ba, ngân sách. Chính phủ yêu cầu phấn đấu giải ngân một trăm phần trăm vốn đầu tư công năm nay, theo Nghị quyết bốn một tám. Đến hết tháng mười một, đã giải ngân tám trăm lẻ chín nghìn tỷ, bằng tám mươi ba phẩy năm phần trăm kế hoạch. Mục tiêu là một trăm, thực tế mới tám mươi ba phẩy năm."

### TIN #4 — SÉC NHẬN LAO ĐỘNG VN (74–94s) — CÁO BUỘC
"Tin bốn, lao động. Thủ tướng Séc nêu ý tưởng thí điểm nhận lao động có tay nghề từ Việt Nam, trước mắt trong ngành chăm sóc xã hội, dự kiến từ hai nghìn không hai mươi bảy. Lưu ý: đây mới là phát ngôn, chưa có văn bản ký kết, chưa có con số cụ thể — chúng tôi giữ đúng trạng thái cáo buộc, không biến thành chính sách đã có."

### TIN #5 — TP.HCM DÂN SINH (94–114s) — ĐÃ KIỂM CHỨNG
"Tin cuối, đời sống. Thành phố Hồ Chí Minh chỉ đạo xử lý một loạt vấn đề dân sinh từ dư luận tháng trước: công khai quy hoạch tổng thể, bồi thường dự án Kênh Đôi, xử lý ngập, rà soát nhà đất công dôi dư, lịch thi lớp mười và kiểm tra an toàn phòng cháy cơ sở chiết nạp gas. Hạn báo cáo trước ngày hai lăm hằng tháng."

### KẾT (114–126s)
"Bốn tin đã kiểm chứng, một tin là phát ngôn chưa ký kết — đó là năm tin nóng Việt Nam hôm nay. Nguồn đầy đủ ở phần mô tả. Đăng ký kênh hoặc bình luận: bạn muốn Mắt Kể đào sâu tin nào?"

> Ghi chú biên tập: ~280 từ ≈ 110–125 giây ở tốc độ 1.05. Câu ngắn.
> Cách đọc TTS: "138-KL/TW" đọc "một ba tám, Kê, E-lơ, Ti, ăng-giê"; "418/NQ-CP" đọc "bốn một tám, Nghị quyết Chính phủ"; "809,39 nghìn tỷ" đọc "tám trăm lẻ chín nghìn ba trăm chín mươi chín tỷ đồng"; "83,5%" đọc "tám mươi ba phẩy năm phần trăm"; "Babiš" đọc "Ba-bích"; "Long Thành" đọc nguyên; "Kênh Đôi" đọc nguyên. Không đọc ký hiệu ngoặc.

---

## CẢNH (scene list — cho /make-storyboard, template number-boxes 7 cảnh)

| # | duration | voiceover (rút) | onscreen_text | visual | statusBadge |
|---|---|---|---|---|---|
| 1 (intro) | 7 | Mở đầu | `5 TIN NÓNG · VIỆT NAM 07/12` / `4 ĐÃ KIỂM CHỨNG · 1 CÁO BUỘC` / `MẮT KỂ MEDIA` | 5 ô số 1–5, sticker ⚖️💰🏦👷🏙️, nền `#0E1013` | — (intro) |
| 2 | 23 | Tin #1 Long Thành | `1 · KKT ĐẶC BIỆT LONG THÀNH` / `Kết luận 138-KL/TW · 6 trụ cột` / `CHƯA thành lập · đồng ý chủ trương` | Số lớn `1` + sticker ⚖️; dòng nguồn | xanh `đã kiểm chứng` |
| 3 | 22 | Tin #2 VN–Séc | `2 · VN–SÉC 5 TỶ USD / 2030` / `Hiện: 2,3 (2025) · 2,4 (9T/2026)` / `MỤC TIÊU, chưa phải thực tế` | Số `2` + sticker 💰; biểu 3 cột mini | xanh `đã kiểm chứng` |
| 4 | 22 | Tin #3 Giải ngân | `3 · GIẢI NGÂN 100% VỐN ĐẦU TƯ CÔNG` / `Thực tế: 83,5% (hết T11)` / `Mục tiêu 100%` | Số `3` + sticker 🏦; vạch 83,5% vs 100% | xanh `đã kiểm chứng` |
| 5 | 20 | Tin #4 Lao động Séc | `4 · SÉC NHẬN LAO ĐỘNG VN TỪ 2027` / `Phát ngôn Thủ tướng Séc` / `CHưa ký kết · chưa có con số` | Số `4` + sticker 👷; nhãn vàng | vàng `cáo buộc` |
| 6 | 20 | Tin #5 TP.HCM | `5 · TP.HCM XỬ LÝ DÂN SINH` / `Quy hoạch · Kênh Đôi · Ngập · Thi lớp 10 · PCCC gas` / `Hạn báo cáo: 25 hằng tháng` | Số `5` + sticker 🏙️; danh sách ngắn | xanh `đã kiểm chứng` |
| 7 (end) | 12 | Kết + CTA | `4 ĐÃ KIỂM CHỨNG · 1 CÁO BUỘC` / `Nguồn: dangcongsan.vn · TTXVN · chinhphu.vn · Tuổi Trẻ · VietNamNet` / `Đăng ký kênh · Bình luận: đào sâu tin nào?` | End card, huy hiệu xanh + logo MẮT KỂ góc phải | — |

---

## GHI CHÚ AN TOÀN (sẵn cho /youtube-safe-check)

- Từ nhạy: "phòng cháy" (PCCC — không phải "cháy nổ" giật tít), "bồi thường", "dân sinh" — đều trong ngữ cảnh chính sách, có mitigating ("theo Nghị quyết", "chỉ đạo", "dự kiến").
- Tin #4: không dùng "visa hàng loạt", không con số lao động, không mốc kết thúc (conflict). Giữ "cáo buộc/phát ngôn".
- Tin #2: không dùng 9 tỷ USD (VOV conflict); chỉ 5 tỷ (2030, mục tiêu).
- Hook 0–7s trung tính, không giật tít. Footage: **none** (motion graphic + typography + biểu đồ tự dựng, không ảnh thật, không cờ, không người thật).
- Ticker bối cảnh: **TẮT** (không snapshot verified 07/12 cho bản tin này).
