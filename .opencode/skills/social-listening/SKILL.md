---
name: social-listening
description: Phát hiện xu hướng tin tức từ TikTok, YouTube và nguồn công khai cho MẮT KỂ MEDIA. Dùng trong /scan-news tiktok và /scan-news youtube. Không thay thế quy tắc báo chí trong AGENTS.md.
---

# Social Listening — MẮT KỂ MEDIA

Skill này **không thay thế** `AGENTS.md`. Nó chỉ phát hiện **tín hiệu xu hướng**; mọi tin muốn đưa vào kịch bản phải đi qua `/verify-news` và Investigation Desk như thường.

## Nguyên tắc cứng

- Chỉ dùng nguồn **công khai, hợp pháp**: API chính thức free-tier hoặc công cụ tìm kiếm/đọc trang công khai. **Không** vượt đăng nhập, **không** giải CAPTCHA, **không** lấy dữ liệu cá nhân/riêng tư, **không** giả lượt xem/like/share.
- Nếu nền tảng chặn (TikTok Creative Center, Facebook, Threads…): ghi rõ "nguồn không truy cập được", chuyển sang nguồn công khai khác. **Không tự suy ra "không có trend"**.
- `engagement_metrics` để `null` nếu không đọc được số thật. Không ước lượng, không copy số từ nơi khác gán sang.
- Dữ liệu mạng xã hội là **tín hiệu**, không phải bằng chứng. Không biến suy đoán TikTok/Facebook/Threads thành sự thật (AGENTS.md).
- Không dùng ảnh/video/nhạc từ mạng xã hội làm assets khi chưa rõ quyền; ưu tiên motion graphic trên nền `#0E1013`.

## Tool được phép (catalog hiện tại)

- `youtube.*`: `search_videos`, `get_video_info`, `get_channel_videos`, `get_channel_info`, `get_transcript`, `get_comments` — API chính thức, ưu tiên cho YouTube mode.
- `rss-vietnam.get_youtube_channel_videos`: RSS công khai, không cần API key — dùng cho kênh báo lớn.
- `rss-vietnam.*` (các tool Global News Desk): đối chiếu báo chí, giữ nguyên.
- `exa`, `ddg-search`, `fetch`/`webfetch`: tìm & đọc trang công khai. Dùng `site:tiktok.com`, `site:facebook.com`, `site:reddit.com`, `site:threads.net` khi cần.
- `firecrawl`, `context7`, `openverse`: chỉ khi phù hợp; Openverse cho ảnh có license rõ.

**Không dùng**: `playwright` (đã disabled), `tinyfish` (đã gỡ khỏi catalog trong phiên này).

### Checklist fallback TikTok (theo thứ tự, ghi rõ nguồn bị chặn)
1. `ddg-search` với `site:tiktok.com` + từ khóa → nếu bot-blocked, **ghi rõ**, chuyển bước 2.
2. `exa.web_search_exa` với tracker công khai (`endless.app/radar/tiktok/vietnam`, `tokconnect.com/trends/vietnam`, `socialvoice.buzz`, `sourcevine.io`) — **nhận diện đây là dữ liệu tracker bên thứ 3**, không phải TikTok chính thức; ghi nguồn vào `trend_evidence`.
3. `exa` tìm Google Trends/Reddit公 khai (`submouse.com/trending`) để đối chiếu chéo.
4. Nếu tất cả fail → báo "không truy cập được nguồn X", **không** suy ra "không có trend", **không** bịa số tương tác.

## Chế độ

### `/scan-news tiktok` — Trend Radar (quét rộng)
Phạm vi: A. Tin tức (chính trị, kinh tế, xã hội, thế giới, pháp luật, giáo dục, giao thông, thiên tai) · B. Đời sống (câu chuyện người thật, hiện tượng cộng đồng, tiêu dùng, sức khỏe, văn hóa, du lịch) · C. Công nghệ (AI, thiết bị, startup, sản phẩm mới) · D. Viral (hashtag tăng, video được thảo luận, tranh luận, hiện tượng mạng, giải trí, người nổi tiếng, thể thao) · E. Quốc tế (sự kiện nóng, công nghệ, chính trị, kinh tế, xung đột, câu chuyện liên quan VN).

Ưu tiên phát hiện: chủ đề **mới xuất hiện**, **đang tăng**, **nhiều người bàn**, **có tác động xã hội**, **chưa được báo chí giải thích rõ**.

### `/scan-news youtube` — News Radar (quét hẹp)
**Chỉ lấy**: tin xã hội VN, đời sống VN, câu chuyện cộng đồng, sự kiện trong nước đáng chú ý, tin quốc tế, chính trị/kinh tế quốc tế, công nghệ quốc tế có ảnh hưởng đáng kể, thiên tai/sự kiện thế giới.

**Loại**: trend hashtag, drama người nổi tiếng, meme, video giải trí thông thường, challenge, xu hướng tiêu dùng không giá trị tin tức.

 Ưu tiên nguồn: Reuters, AP, BBC, AFP, DW, Al Jazeera, báo chính thống VN, nguồn chính phủ/tổ chức quốc tế. **Phân biệt** video gốc / video bình luận / video đăng lại.

### `/scan-news rss` (legacy)
Giữ nguyên quy trình Global News Desk 5 nhóm như command cũ — để tương thích dữ liệu cũ. Không tự chạy khi người dùng gọi `tiktok` hoặc `youtube`.

## Quy trình (tuần tự, RAM 8GB)

1. **Thu thập thô**: tối đa ~20 item/mode. TikTok mode: ddg/exa `site:tiktok.com` + Creative Center nếu truy cập được + bổ trợ Reddit/Google Trends qua search. YouTube mode: `youtube.search_videos` + `get_video_info` + RSS kênh báo.
2. **Gom trùng theo `event_id`** (không theo tiêu đề): cùng sự kiện ở nhiều nền tảng → merge, giữ **mọi** `source_urls` + `discovered_at` riêng. Bài sao chép cùng một nguồn → **không** tính nhiều nguồn độc lập.
3. **Đối chiếu**: exa/ddg/rss-vietnam tìm bài báo chính thống cho mỗi trend. Ghi `corroboration.status`: `unverified | attributed | confirmed` kèm `official_sources` (URL + tên nguồn + thời gian).
4. **Chấm điểm 1–5** (xem bảng dưới). **Không dùng điểm viral thay điểm credibility.**
5. **Ghi output** theo cấu trúc bên dưới, rồi in `scan-report.md` ngắn (tối đa 10 ứng viên/ mode).

## Chấm điểm

| Trường | Ý nghĩa |
|---|---|
| `relevance_score` | Mức liên quan Việt Nam (1–5) |
| `virality_score` | Tốc độ lan/tương tác **thật** (1–5); null nếu không có số liệu |
| `recency_score` | Độ mới (1–5) |
| `credibility_score` | Độ tin cậy nguồn + đối chiếu (1–5) |
| `explainer_score` | Khả năng giải thích bằng kịch bản MẮT KỂ (1–5) |
| `visual_score` | Khả năng dựng đồ họa Remotion (1–5) |

- TikTok: ưu tiên `virality_score` + `explainer_score`, nhưng `credibility_score` vẫn là ngưỡng loại.
- YouTube: ưu tiên `credibility_score` + `recency_score` + tác động xã hội.
- Ghi rõ `trend_evidence` (từ khóa/hashtag/video nào, thời điểm phát hiện) để biên tập kiểm lại.
- **Quy ước `corrected`**: item tin cũ/search trả sai mốc (ví dụ video BBC 2025 bị xếp đầu) gắn `verification_status: "corrected"`, `recency_error: true`, và `credibility_score` bị hạ tối đa 2 — dù nguồn gốc đáng tin. Không giữ điểm cao gây hiểu nhầm là tin mới.
- Script tự đối chiếu `data/research/YYYY-MM-DD/candidates.json` (chỉ đọc) qua 4-gram + alias tay; gắn `already_in_research: "C-xx"` cho event trùng. **Không tạo candidate mới cho event đã có hồ sơ** — gom chung.

## Output

```
data/scans/YYYY-MM-DD/tiktok/
  candidates.json
  scan-report.md
  trending-topics.json
  sources.json
data/scans/YYYY-MM-DD/youtube/
  ...
```

Mỗi candidate có đủ các trường trong đặc tả: `event_id`, `title`, `category`, `platform`, `permalink`, `original_source`, `discovered_at`, `published_at`, `engagement_metrics`, `trend_evidence`, `credibility_score`, `virality_score`, `verification_status`, `editorial_angle`, `recommended_video_style`, `unresolved_questions` (cộng 4 điểm còn lại).

Script hỗ trợ: `python3 scripts/social_scan.py --mode tiktok|youtube|rss --date YYYY-MM-DD --input <raw.json>` — chuẩn hóa/gom trùng/chấm điểm, đối chiếu research cũ, tự render `scan-report.md`, ghi file **mới** (không ghi đè; nếu tồn tại tự thêm hậu tố `-2`, `-3`…). Không gọi MCP trong script; model gọi tool rồi đưa JSON đầu vào. Model vẫn bổ sung phần "Nguồn không truy cập được" vào report nếu có (script chỉ để placeholder).

## Editorial routing

- TikTok: Tin nóng 60s / Giải thích hiện tượng / Câu chuyện cộng đồng / Góc nhìn hai chiều / Điều ít người biết / Công nghệ dễ hiểu.
- YouTube: Tin xã hội / Phóng sự giải thích / Tin quốc tế / Phân tích sự kiện / Bản tin tổng hợp.
- Nhận diện MẮT KỂ: kể bằng dữ kiện, hook đúng sự thật, giải thích dễ hiểu, đồ họa Remotion, subtitle đồng bộ, context ticker riêng (skill 3b), nguồn minh bạch. **Không sao chép** kịch bản/hình ảnh/template của kênh khác.

## Dừng đúng chỗ

Sau scan: **chỉ tạo ứng viên chờ biên tập**. Không tự viết kịch bản, không auto-render, không đăng, không xóa dữ liệu cũ. Muốn đưa vào `data/research/YYYY-MM-DD/candidates.json` thì chạy `/research-candidates` + `/verify-candidate` như thường.
