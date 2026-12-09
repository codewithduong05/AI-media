# Investigation Desk — Báo cáo research candidates 08/12/2026

**TASK:** `/research-candidates` · **AGENT:** mat-ke-media (local/manual) · **MODEL:** opencode/hy4-flash-free (router); không spawn subagent theo ghi chú vận hành của daily-pack (RAM 8GB).
**INPUT:** `data/research/daily-pack-2026-12-08.md` + scan RSS/YouTube/TikTok 2026-12-08.
**OUTPUT:** `data/research/2026-12-08/candidates.json` (mới tạo; script `init` + `add`, không ghi đè ngày cũ).
**TOOLS USED:** Fetch trực tiếp 8 URL; `scripts/investigation_desk.py` (init/add/list).
**COMPLETED:** 7 ứng viên, 13 trường bắt buộc + `independent_origin_count` + `status_history` (1 entry `created` mỗi ứng viên).
**BLOCKED:** Guardian live + NYT (AfD) HTTP 403; 2 link Google News (AI/Zalo, USD) không trích được nội dung → ghi rõ trong hồ sơ, không dùng làm bằng chứng.
**NEXT ACTION:** `/verify-candidate C-01` và `/verify-candidate C-02` (chuyển `researching` → `verified`) rồi `/youtube-safe-check`. C-03..C-07 giữ `on_hold`. **Không tự approve, không tự viết kịch bản, không tự đăng.**

---

## 1. Bảng ứng viên

| ID | Sự kiện | P | verification_status | publication_status | origins | Ghi chú |
|---|---|---|---|---|---|---|
| C-01 | NASA công bố 7 ảnh đầu tiên từ kính Roman (AGU 07/12) | 4 | `confirmed` | `researching` | 1 | Chỉ 1 báo độc lập (BBC) + thông cáo NASA; 4 conflict số liệu |
| C-02 | AfD lần đầu giữ Thủ hiến bang (Saxony-Anhalt) | 5 | `confirmed` | `researching` | 5 | BBC đọc được; Guardian/NYT 403; YELLOW |
| C-03 | Iran đề xuất mở lại Hormuz sau 2 ngày / 7 yêu cầu | 5 | `attributed_claim` | `on_hold` | 3 | Tuyên bố một phía, toàn văn chưa công bố |
| C-04 | Gắn nhãn nội dung AI + giả giọng nói qua Zalo | 5 | `unverified` | `on_hold` | 2 | Chưa mở được bài gốc; ưu tiên ngày kế tiếp |
| C-05 | Giá USD giảm sau hoán đổi ngoại tệ | 4 | `attributed_claim` | `on_hold` | 1 | Link Google News trung gian; thiếu số liệu SBV |
| C-06 | Trump dọa rút viện trợ/quân nếu shutdown | 4 | `attributed_claim` | `on_hold` | 2 | Guardian đọc được; mới 1 nguồn đã mở |
| C-07 | Thỏa thuận không công bố Nvidia–Bắc Kinh | 4 | `unverified` | `on_hold` | 3 | TechCrunch đọc được; Reuters/CBS chưa mở |

## 2. Nguồn đã mở trực tiếp (Fetch)

- NASA — `RELEASE26-101` (07/12/2026): 7 ảnh; công bố tại AGU San Francisco; ảnh lớn nhất "more than 10 billion pixels"; mosaic lõi Dải Ngân Hà 300 triệu sao/28 field; phóng 30/08; science operations dự kiến 01/01/2027.
- NASA Science — `Roman's First Images`: 7 ảnh, "10 gigapixel"; xác nhận các thông số Carina (9h), LMC (28h, 2,5 TB, 10–15 triệu sao), Fornax A (65 triệu ly), Orion (10h).
- BBC Science — `cq782zn2p104o` (07/12): Fornax A **60** triệu ly; Orion **11h**; LMC **~24h**; field of view gấp 100× JWST/Hubble.
- BBC News — `cj5y177legd0o`: Ulrich Siegmund trúng cử **44 phiếu**, có 5 phiếu ngoài đảng; AfD gần **44%** ở bầu cử tháng 9, thiếu 3 ghế/83; >1.000 người biểu tình ở Magdeburg; BfV xếp cực đoan hữu tại bang.
- Economic Times — `articleshow/136546080` (08/12 02:50Z): đề xuất mở Hormuz ngay nếu Mỹ thực hiện; IRGC nói 3 tàu trúng mìn, UKMTO nói 2 tàu — ET ghi không kiểm chứng được.
- Hindustan Times — `101796621226730` (07/12): 7 yêu cầu ngày 1, mở lại ngày 2, rút từ 7 ngày xuống 2 ngày; **toàn văn đề xuất chưa công bố**.
- The Guardian — `trump-ukraine-troops-government-funding` (07/12 21:01 GMT, modified 08/12 04:46 GMT): trích Truth Social của Trump; Hegseth draft memo (Reuters dẫn, WSJ đưa đầu); ~80.000 quân Mỹ ở châu Âu; hạn ngân sách 11/12.
- TechCrunch — `nvidias-secret-deal...` (07/12 21:23Z): Huang gọi "non-public agreement"; Mellanox 6,9 tỷ USD (2019); DeepSeek V3 dùng H800 + InfiniBand; Nvidia chưa phản hồi.

## 3. Mâu thuẫn số liệu đã lưu trong `factual_conflicts` (giữ cả hai, không tự chọn)

1. **C-01 Fornax A:** NASA 65 triệu ly ↔ BBC 60 triệu ly.
2. **C-01 Orion:** NASA 10 giờ ↔ BBC 11 giờ.
3. **C-01 LMC:** NASA ~28 giờ ↔ BBC ~24 giờ.
4. **C-01 Ảnh lớn nhất:** NASA release "hơn 10 tỷ pixel" ↔ NASA Science "10 gigapixel" — tương đương, không phải mâu thuẫn.
5. **C-02 Giờ đăng BBC:** scan 12:47Z ↔ trang "00:18 GMT" — không trích giờ, dùng ngày 08/12.
6. **C-02 Cách gọi AfD:** "cực hữu/BfV xếp cực đoan hữu" ↔ AfD từ chối nhãn; cấm viết "AfD = phát xít/Quốc xã".
7. **C-03 Mốc Hormuz:** HT 7 yêu cầu/2 ngày ↔ ET "mở ngay" ↔ AJ video 08/12.
8. **C-03 Số tàu:** IRGC 3 ↔ UKMTO 2 (ET ghi unverified).
9. **C-03 Giờ đăng HT:** scan 06:04Z ↔ trang 14:17:13 IST (08:47Z).

## 4. Kiểm soát chất lượng / an toàn

- `independent_origin_count` do script tính: wire/aggregator/republished collapse thành 1 origin; nguồn chính thức không cộng vào báo độc lập. Với C-01 kết quả **1**, đúng cảnh báo của daily-pack (`MULTI_SOURCE_UNVERIFIED` nhưng trùng BBC).
- Mọi nguồn đều có `url` + `accessed_at`; nguồn không mở được có `note` ghi rõ "403 / link trung gian / chưa mở".
- Không tự nâng `attributed_claim` → `confirmed`; không tự `approve`; không ghi đè dữ liệu ngày 06–07/12.
- C-01 GREEN nhưng Copyright Guard: không copy ảnh NASA/STScI/Caltech-IPAC. C-02 YELLOW: marker báo chí 5s đầu, cấm biểu tượng phát xít, watermark `REVIEW ONLY`.

## 5. Đề xuất lệnh tiếp

```
/verify-candidate C-01 --note "NASA official + BBC đối chiếu; giữ 4 conflict số liệu"
/verify-candidate C-02 --note "BBC confirmed; Guardian/NYT 403; giữ YELLOW"
/youtube-safe-check C-01
/youtube-safe-check C-02
```

Chỉ sau safety không còn RED mới `/write-news` → `/make-storyboard` → `/review-video` → `/render-video`. Mọi đầu ra chờ người duyệt; **không tự đăng YouTube**.
