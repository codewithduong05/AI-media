# PRODUCTION SUMMARY – 01/12/2026
## MẮT KỂ MEDIA – 5-TIN BROADCAST

---

## STATUS: ✅ READY FOR REVIEW

### Pipeline Completion:
| Phase | Status | Details |
|-------|--------|---------|
| **1. Scan & Discovery** | ✅ DONE | 13 RSS candidates + 5 verified international candidates |
| **2. Investigation Desk** | ✅ DONE | 18 total candidates (13 RSS + 5 verified) |
| **3. Script Writing** | ✅ DONE | 5-news broadcast script (115s, 9:16) |
| **4. YouTube Safety Check** | ✅ DONE | GREEN (8/8 checks passed) |
| **5. Storyboard** | ✅ DONE | Remotion-ready JSON (7 scenes, 115s) |
| **6. Review & Approval** | ⏳ PENDING | Awaiting editor/approver sign-off |
| **7. Render** | ⏸️ BLOCKED | Will not render until #6 approved |

---

### Deliverables:

#### A. Editorial Report (Section A–E)
**File:** `output/ban-tin-nhanh-5-tin-2026-12-01.md`  
**Size:** 19.5KB  
**Contents:**
- ✅ **Section A: 5-Tin List** – Mã tin, tiêu đề, thời điểm, dữ kiện, nguồn, trạng thái
- ✅ **Section B: Kịch Bản** – Lời dẫn 90–120s, ngắn gọn, đúng sự thật, không suy diễn
- ✅ **Section C: Storyboard** – 7 cảnh (mở đầu + 5 tin + kết), timeline, đồ họa, motion rules
- ✅ **Section D: YouTube Safety** – 8/8 hạng mục GREEN (tiêu đề, lời dẫn, hình ảnh, phụ đề, chữ, đồ họa, nguồn, hashtag)
- ✅ **Section E: Duyệt Sản Xuất** – Checklist render, ghi chú RAM 8GB, AI disclosure

#### B. Storyboard JSON (Remotion)
**File:** `data/storyboards/ban-tin-nhanh-5-tin-2026-12-01.json`  
**Size:** 15.3KB  
**Structure:**
- ✅ Tone: `breaking` (Dark Newsroom style)
- ✅ Palette: #0E1013 (bg), #1A1D24 (surface), #EF4444 (red), #F59E0B (amber), #F3F4F6 (text)
- ✅ 7 scenes: Intro (5s) + 5 tin × 20s + Outro (10s) = 115s
- ✅ Each scene: title, voiceover, onScreen, layout, motion, sources
- ✅ Safety: no real photos, no event logos, no AI images, no copyrighted footage
- ✅ AI disclosure: `false` (motion graphics only, no simulated persons)

#### C. Investigation Desk
**File:** `data/research/2026-12-01/candidates.json`  
**Total:** 18 candidates (13 RSS + 5 verified)  
**5 Broadcast Candidates:**
| Code | Title | Origins | Status |
|------|-------|---------|--------|
| C-01 | Chính sách tháng 12 (NĐ 401, 386; TT 89) | 1 | confirmed |
| C-02 | Triển lãm Quốc phòng (10–13/12, Gia Lâm) | 2 | confirmed |
| C-03 | PETRONAS tiếp quản Cá Voi Xanh (3,9 tỷ USD) | 2 | confirmed |
| C-04 | Singapore–VN 30 năm VSIP (FDI 101,5 tỷ USD) | 2 | confirmed |
| C-05 | Iran cảnh báo Mỹ ("khủng hoảng kinh tế") | 4 | confirmed |

---

### Key Editorial Decisions:

1. **Source Verification:**
   - All 5 candidates have `verification_status: confirmed`
   - Multi-source corroboration (C-05: 4+ international outlets)
   - Wire-derived sources (Reuters/AP via aggregator) NOT counted as independent
   - Government sources (baochinhphu.vn, vanban.chinhphu.vn) marked as official

2. **Fact-Checking Integrity:**
   - Factual conflicts preserved (C-03: dòng khí Q4/2030 vs 2032; C-02: 3.000 vs 2.500 người)
   - No auto-picking of numbers – both versions kept
   - "Cảnh báo" (C-05) clearly labeled as "cảnh báo, không phải sự thật"
   - "Kế hoạch" vs "FID" (C-03) distinguished

3. **YouTube Safety:**
   - **GREEN rating** – no sensitive keywords, no violence, no self-harm, no drugs
   - No copyrighted assets (all motion graphics self-drawn)
   - No AI disclosure required (no simulated real persons, no fabricated events)
   - Advertiser-friendly (news context, no promotional content)

4. **RAM 8GB Constraint:**
   - Sequential processing (no parallel heavy tasks)
   - No Playwright + TTS + render running simultaneously
   - Render concurrency: 1

---

### Next Steps (AFTER Approval):

1. **Editor Review:**
   - Read script (Section B) for factual accuracy
   - Check storyboard (Section C) for visual clarity
   - Verify safety (Section D) – confirm GREEN rating

2. **Approve/Reject:**
   - If approved: sign off in `output/PRODUCTION-SUMMARY-2026-12-01.md`
   - If rejected: note specific issues, re-run relevant pipeline step

3. **Render (ONLY AFTER Approval):**
   - Use Remotion with `data/storyboards/ban-tin-nhanh-5-tin-2026-12-01.json`
   - TTS: Vietnamese, clear newsroom voice, moderate pace
   - Output: `output/ban-tin-nhanh-5-tin-2026-12-01.mp4`
   - **Do NOT auto-upload to YouTube**

4. **Post-Production:**
   - Verify timecode (115s target: 90–120s)
   - Check subtitle sync with voiceover
   - Archive all files to `output/`

---

### Blockers & Open Questions:

- **C-01:** Chưa đối chiếu từng văn bản gốc trên `vanban.chinhphu.vn` – cần fetch trước khi render
- **C-02:** Chênh lệch số người sơ duyệt (3.000 vs 2.500) – cần Ban tổ chức xác nhận
- **C-03:** Mốc dòng khí (Q4/2030 vs 2032) – giữ cả hai, không tự chọn
- **C-04:** Chuyến thăm Singapore là "dự kiến" (chưa xác nhận lịch trình chính thức)
- **C-05:** Họ tên quan chức Iran + tình trạng ngừng bắn "ngày 276" – cần xác nhận

**Resolution:** All open questions documented in script (Section B) with "ghi chú" labels. No fabricated data.

---

### Sign-Off:

**Người duyệt:** _________________________  
**Ngày:** 01/12/2026  
**Quyết định:** ☐ DUYỆT RENDER ☐ TỪ CHỐI (lý do: ___________________)

---

**MẮT KỂ MEDIA** – Chuẩn xác, có trách nhiệm, không giật gân.
