# VIETNAM-NEWS — OpenCode-first starter

Bộ khung dành cho macOS Apple Silicon RAM 8 GB. OpenCode điều phối; Ollama chạy model local; MCP cung cấp công cụ; Remotion dựng video local. Luồng mặc định không cần API/model trả phí.

## Kiến trúc
- OpenCode + Ollama `qwen3.5:2b`: agent local, không API key.
- RSS News MCP tự viết: tìm tin Việt Nam từ Google News RSS, không API key.
- Fetch MCP: đọc URL công khai để kiểm tra bài nguồn.
- Playwright MCP: đã cấu hình nhưng tắt mặc định để tiết kiệm RAM.
- Context7: tra tài liệu lập trình khi làm việc với Remotion/OpenCode; có OAuth và hạn mức miễn phí.
- Remotion: 4 tông dựng: `breaking`, `explainer`, `data`, `social`.
- TTS: adapter gọi engine local bạn đã có; cần nối wrapper vì chưa biết CLI/API của engine.

## 1. Cài công cụ cơ bản

Cài Homebrew nếu chưa có: https://brew.sh/

```bash
brew install node python@3.12 uv ollama ffmpeg
curl -fsSL https://opencode.ai/install | bash
```

Mở một terminal và chạy:

```bash
ollama serve
```

Mở terminal khác, tải model khởi đầu phù hợp RAM 8 GB:

```bash
ollama pull qwen3.5:2b
```

Model 2B tải khoảng 2.7–3.1 GB. OpenCode cần context đủ lớn để làm việc với tool-calling. Tạo biến thể 64K dùng trong OpenCode:

```bash
cat > Modelfile <<'MODELEND'
FROM qwen3.5:2b
PARAMETER num_ctx 65536
MODELEND
ollama create qwen-news -f Modelfile
```

Cấu hình `opencode.jsonc` trong gói đã trỏ sẵn tới `ollama/qwen-news`. Trên Mac 8 GB, chỉ chạy model khi cần; đừng mở Playwright cùng lúc với Remotion/TTS.

## 2. Cài RSS MCP local

Tại thư mục dự án:

```bash
cd mcp/rss
uv sync
cd ../..
```

MCP đọc tin qua Google News RSS, lọc theo chủ đề và giờ đăng. RSS chỉ để phát hiện đề tài; phải mở bài nguồn gốc và kiểm chứng trước khi xuất bản.

## 3. Cài Remotion

```bash
cd remotion
npm install
cd ..
```

Mở preview:

```bash
cd remotion
npm run studio
```

Dựng video demo:

```bash
npm run render:demo
```

Video đầu ra: `output/demo-explainer.mp4`. Render đặt concurrency 1 để giảm áp lực RAM.

## 4. Chạy OpenCode

Mở terminal tại thư mục gốc `VIETNAM-NEWS`:

```bash
opencode
```

Trong OpenCode chạy `/mcps` để kiểm tra kết nối. Ngoài terminal có thể dùng:

```bash
opencode mcp list
```

Slash commands:
- `/scan-news` — tìm tin mới từ RSS.
- `/daily-pack` — đề xuất hai chủ đề video trong ngày.
- Có thể gọi MCP `get_youtube_channel_videos` khi đã có channel ID của kênh YouTube cần theo dõi.
- `/verify-news <chủ đề>` — lập hồ sơ kiểm chứng, cố gắng tìm hai nguồn độc lập.
- `/write-news <breaking|explainer|data|social> <chủ đề>` — viết kịch bản.
- `/make-storyboard <tông> <file-kịch-bản>` — tạo storyboard JSON.
- `/review-video <file>` — checklist duyệt trước khi đăng.

## 5. Quản lý MCP để không quá tải máy

Trong `opencode.jsonc`:
- `rss-vietnam`: bật thường xuyên, nhẹ.
- `fetch`: bật khi cần đọc bài báo.
- `context7`: bật khi cần tra tài liệu lập trình; lần đầu có thể cần OAuth qua `opencode mcp auth context7`. Tắt khi chỉ sản xuất nội dung nếu muốn giảm context.
- `playwright`: tắt mặc định. Khi cần browser automation, đổi `disabled: true` thành `disabled: false`, khởi động lại OpenCode; xong việc thì tắt lại.

Cấu hình này dùng OpenCode v2 với `mcp.servers`. Nếu bản máy là OpenCode v1 cũ, cập nhật OpenCode trước.

## 6. Nối TTS local đang có

### Pipeline MẮT KỂ (đã triển khai)

- `remotion/src/BrandWatermark.tsx`: logo `assets/logo/logo.png` (copy sang `remotion/public/brand/mat-ke-logo.png`, **file gốc không đổi**) + chữ `mắt kể`, góc trên bên phải mọi Composition/tông.
- `remotion/src/KaraokeSubtitle.tsx`: phụ đề karaoke có `subtitleSegments[{start,end,text,words}]`. Highlight từ đang đọc bằng màu vàng nhận diện; thời gian lấy từ aligner local, **không chia đều theo số từ**.
- `scripts/tts-nam.sh`: adapter `TTS_NAM_ADAPTER` gọi VieNeu-TTS v3 Turbo «Hải Đăng» (`a.py`, tốc độ 1.05) rồi loudnorm -16 LUFS.
- **Chỉ có một giọng thật («Hải Đăng», nam miền Bắc).** Giọng edge nữ `vi-VN-HoaiMyNeural` đã bị dự án tham khảo loại sau audition → `TTS_NU_ADAPTER` cố tình **không tạo**; không tự bịa giọng nữ.
- `scripts/gen_voice_storyboard.py`: tách voiceover thành cụm ngắn theo dấu câu, synth từng cụm, căn chỉnh word-timestamps bằng faster-whisper `language="vi"` (tái dùng `gen_voice_local.py` + `voice_config.py` từ `claude-faceless-shorts-creator-vietnam`, MIT), xuất `output/audio/<ngày>/<video>/voice.wav` + `voice.json`. Đường dẫn helper nay cấu hình được qua `VOICE_TOOLS_DIR` (mặc định vẫn là đường dẫn cũ trên máy phát triển); nếu thiếu sẽ dừng với hướng dẫn rõ ràng.

Để chuyển project sang máy khác, đặt `VOICE_TOOLS_DIR` trỏ tới thư mục `tools/` có `gen_voice_local.py` và `voice_config.py`. Engine tổng hợp giọng vẫn cấu hình riêng qua `SHORTS_TTS_PYTHON`, `SHORTS_TTS_SCRIPT`, `TTS_SPEED` trong `scripts/tts-nam.sh`.

- `scripts/make_voiced_props.py`: dựng props Remotion với timeline **theo audio thực** (audio dài hơn storyboard thì composition dài theo audio). Chạy:
  ```bash
  python3 scripts/gen_voice_storyboard.py --storyboard data/storyboards/<slug>.json --date YYYY-MM-DD --name <slug>
  cp output/audio/<ngày>/<slug>/voice.wav remotion/public/audio/<ngày>/<slug>/voice.wav
  python3 scripts/make_voiced_props.py --storyboard data/storyboards/<slug>.json \
    --voice-json output/audio/<ngày>/<slug>/voice.json \
    --audio-src audio/<ngày>/<slug>/voice.wav --out data/runtime/<slug>-voiced.json
  ```
- Composition `...Voiced` trong `Root.tsx` dùng props runtime này. Mọi template đã **bỏ thanh đếm thời lượng / progress bar / đồng hồ**.
- Render máy này cần `--browser-executable="/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"` vì Chrome Headless Shell do Remotion tải bị lỗi ICU/GPU; concurrency 1.
- Openverse MCP **chưa được cấu hình** trong `opencode.jsonc`; khi chưa có MCP hoặc ảnh có giấy phép rõ, dùng infographic tự dựng — không tự tìm ảnh thật không rõ quyền.

### Khung adapter cũ (tham khảo)

Tạo hai wrapper executable (nam/nữ), mỗi wrapper nhận hai tham số: TXT đầu vào và WAV đầu ra. Ví dụ khung:

```bash
#!/bin/zsh
INPUT_TXT="$1"
OUTPUT_WAV="$2"
# Thay dòng dưới bằng lệnh thực tế của TTS local bạn đang dùng.
echo "Chưa cấu hình engine cho $INPUT_TXT" >&2
exit 2
```

Lưu thành hai file thực thi ở đường dẫn cố định, ví dụ `/Users/you/bin/tts-nam.sh` và `/Users/you/bin/tts-nu.sh`. Mỗi file gọi engine local tương ứng và ghi WAV vào `$2`. Sau đó:

```bash
chmod +x /Users/you/bin/my-tts-wrapper.sh
export TTS_NAM_ADAPTER="/Users/you/bin/tts-nam.sh"
export TTS_NU_ADAPTER="/Users/you/bin/tts-nu.sh"
./scripts/speak.sh data/sample-script.txt output/sample-nu.wav nu
./scripts/speak.sh data/sample-script.txt output/sample-nam.wav nam
```

Wrapper phải tạo file WAV đúng tại tham số thứ hai. Dùng giọng nam/nữ được cấp quyền; không clone giọng người khác khi chưa có sự đồng ý.

## 7. Quy trình xuất bản
1. `/scan-news` để tạo danh sách đề tài.
2. Chọn chủ đề; `/verify-news ...` để kiểm chứng.
3. `/write-news explainer ...` hoặc chọn tông phù hợp.
4. Lưu kịch bản và tạo storyboard.
5. Tạo TTS local, nghe lại tên riêng và con số.
6. Dựng Remotion, xem lại video, phụ đề, nguồn và bản quyền.
7. Người vận hành duyệt rồi tự đăng. Hệ thống không tự xuất bản.

## Quy tắc an toàn biên tập
- Không dùng tiêu đề RSS làm bằng chứng.
- Không coi một bài mạng xã hội là sự thật.
- Không vượt đăng nhập, cookie, CAPTCHA hoặc giới hạn truy cập Facebook/Threads/TikTok.
- Không lấy ảnh/video/nhạc không rõ quyền sử dụng.
- Không để AI tự bịa nguồn, số liệu, phát ngôn, ngày giờ hay lời trích dẫn.
- Nếu chưa có hai nguồn độc lập, nói rõ giới hạn xác minh.
- Bản dựng mẫu chỉ dùng đồ họa tự tạo, không mô phỏng ảnh hiện trường.

## 8. Global News Desk (tin quốc tế)

Dự án quét thêm ba nhóm quốc tế bên cạnh tin Việt Nam: **International Politics**, **International Technology**, **International Society** và **World Breaking**. Không dựng MCP mới; mở rộng RSS MCP hiện có.

### ⚠️ Bắt buộc restart sau khi nâng cấp
Code MCP đã đổi nhưng **tiến trình OpenCode đang chạy vẫn giữ tool cũ** (chỉ 4 tool) cho đến khi restart. Chạy:

```bash
./scripts/restart-rss-mcp.sh
```

Script dọn bytecode Python 3.12 stale, kiểm tra 9 tool mới đã đăng ký, rồi hướng dẫn đóng/mở lại OpenCode. Nếu quét tin mà báo "Unknown tool: get_international_..." hoặc thiếu `verification_status` / `corroborating_sources`, tức là **chưa restart** — dữ liệu lúc đó chỉ có tiêu đề RSS, phải đối chiếu thủ công và không được suy diễn số nguồn độc lập.

### Tool RSS MCP (`rss-vietnam`)
- Giữ nguyên: `get_latest_news`, `search_news`, `list_news_domains`, `get_youtube_channel_videos`.
- Mới: `get_world_news`, `get_international_politics`, `get_international_technology`, `get_international_society`, `get_global_trending`, `search_international_news`, `compare_international_sources`, `get_source_metadata`, `validate_feed_health`.
- Bộ lọc: 6h / 24h / 48h / 7 ngày. Thời gian chuẩn UTC, hiển thị thêm giờ Việt Nam (UTC+7).

### Registry nguồn
`data/international/source-registry.json` — 21 nguồn (BBC, Guardian, DW, France 24, NPR, NYT, CNA, UN News, Politico, WIRED, Ars Technica, The Verge, TechCrunch, MIT Tech Review + Reuters/AP qua Google News). Reuters/AP **không phải RSS chính thức**. Chạy `validate_feed_health` để kiểm tra thực tế HTTP + parser và cập nhật `feed_status`/`last_checked`; feed lỗi hoặc quá cũ tự bị đánh dấu unhealthy.

### Lệnh
- `/scan-news` — quét 5 nhóm (Việt Nam + 3 nhóm quốc tế + World Breaking), tối đa 10 tin quốc tế và 10 tin Việt Nam hiển thị, gom trùng theo sự kiện.
- `/daily-pack` — chọn 2 đề tài/ngày, có thể hỗn hợp Việt Nam/quốc tế; mỗi đề tài góc kể chuyện riêng.

### Kiểm chứng
Không tính bản đăng lại thông cáo hay hai báo cùng dùng Reuters/AP là hai nguồn độc lập. Tin chiến tranh phân biệt số liệu các bên với số liệu bên thứ ba. Tin AI phân biệt marketing/benchmark/nghiên cứu/kiểm chứng độc lập. RSS chỉ để phát hiện tin, không tái sử dụng ảnh/video/tiêu đề dài có bản quyền.

MCP khác đã có và được tận dụng: `context7` (docs code), `fetch` (đọc bài), `ddg-search`/`exa` (tìm bài bổ trợ), `playwright` (khi fetch chưa đủ), `youtube` (kênh tin chính thức), `tinyfish` (điều hướng web). Không tạo thêm MCP.

## 9. Investigation Desk

Quy trình nghiên cứu sâu hơn `/scan-news`: gom ứng viên thành sự kiện, mở bài gốc, đối chiếu nguồn và lưu hồ sơ có lịch sử trạng thái.

### Lệnh
- `/research-candidates [YYYY-MM-DD]` — gom tiêu đề cùng sự kiện, fetch bài gốc (Fetch MCP; Playwright/ddg-search/exa khi cần), tìm nguồn chính thức + độc lập, ghi `data/research/YYYY-MM-DD/candidates.json`. **Không ghi đè** file đã có.
- `/verify-candidate <candidate_id>` — đào sâu claim, cập nhật `verification_status` + `publication_status = verified`.
- `/hold-candidate <candidate_id>` — tạm dừng, ghi lý do.
- `/approve-candidate <candidate_id>` — duyệt **chỉ khi người dùng xác nhận**; không tự tạo kịch bản/video.
- `/reject-candidate <candidate_id>` — từ chối, **giữ nguyên hồ sơ**.

### Trường dữ liệu mỗi ứng viên
`candidate_id`, `event_title`, `category`, `priority_score`, `original_sources`, `corroborating_sources`, `official_sources`, `unresolved_questions`, `factual_conflicts`, `verification_status`, `editorial_angle`, `recommended_style`, `publication_status`. Mỗi nguồn có `url`, `published_at`, `accessed_at`; mỗi đổi trạng thái ghi vào `status_history`.

### Quy tắc cứng
- `confirmed` / `attributed_claim` / `disputed` / `unverified` / `corrected` — năm trạng thái kiểm chứng.
- Nhiều bài cùng lấy Reuters/AP hoặc cùng đăng lại một thông cáo → **một nguồn gốc**.
- Mâu thuẫn số liệu: giữ cả hai phiên bản, không tự chọn.
- Không tự sản xuất kịch bản khi chưa duyệt; không công bố tin chưa xác minh; không xóa research cũ.

### Script tiện ích
`python3 scripts/investigation_desk.py init|add|status|list <date> ...` — từ chối ghi đè (`--force` chỉ khi được phép), tự tính `independent_origin_count`, tự ghi lịch sử trạng thái. Không đụng RSS MCP hay Remotion.

## 10. YouTube Editorial Safety & Copyright Guard

Skill `.opencode/skills/youtube-editorial-safety/SKILL.md`, module `scripts/youtube_safety.py`, lệnh `/youtube-safe-check` và `/render-video`.

### Pipeline mới (thứ tự)
`/scan-news → /daily-pack → /verify-news → /write-news → /youtube-safe-check → /make-storyboard → /review-video → /render-video`. Chỉ render production sau khi safety check xong; không tự đăng YouTube.

### Module
```bash
python3 scripts/youtube_safety.py scan --text "..." --context news
python3 scripts/youtube_safety.py check --script data/scripts/<slug>.md --video-id <slug> --date YYYY-MM-DD
# Sau đó bổ sung --payload <json> cho title/thumbnail/description/assets/AI/originality
```
Báo cáo: `reports/youtube-safety/YYYY-MM-DD/<video-id>.md`. GREEN → tiếp tục (vẫn duyệt người); YELLOW → preview `REVIEW ONLY`; RED → dừng render production. Script chỉ gợi ý, biên tập viên quyết cuối. Không ghi đè kịch bản gốc; bản sửa lưu `<slug>-safe.md`.

Module kiểm riêng: 10 vị trí nội dung, 10 nhóm từ nhạy cảm theo ngữ cảnh, advertiser-friendly, copyright (license/URL/thời lượng), AI disclosure (`ai_disclosure_required` / `_reason` / `_generated_assets`), originality. Độc lập với RSS MCP, Remotion, TTS — không sửa pipeline cũ.

## 11. Context Ticker (dải thông tin phụ phía trên phụ đề)

Dải ticker được dựng bằng `remotion/src/ticker/ContextTicker.tsx`, nằm ở **69,5% chiều cao canvas** (≈1334px trên 1080x1920), ngay phía trên phụ đề karaoke, cách phụ đề >100px. Lề trái 5%, lề phải 15% (tránh nút tương tác dọc của Shorts/Reels/TikTok). Chiều cao 72px, font 26px, nền charcoal bán trong suốt có viền — đọc được trên cả nền sáng lẫn tối. Không phải progress bar, không countdown, không dùng chữ LIVE khi nguồn không cung cấp dữ liệu trực tiếp.

**Dữ liệu đóng băng trước khi render** — Remotion không gọi API/MCP/network:

```bash
# 1. (tuỳ chọn) thời tiết: copy .env.example -> .env, điền WEATHERAPI_KEY
# 2. tạo snapshot cho một video (không ghi đè file cũ):
python3 news_engine/ticker_builder.py --date 2026-11-30 --story-id <slug> \
  --edition vietnam --category kinh-te --gold --fuel

# 3. nếu dùng voice: gắn snapshot vào props trước khi render:
python3 scripts/make_voiced_props.py --storyboard ... --voice-json ... \
  --audio-src ... --out data/runtime/<slug>-voiced.json \
  --ticker-snapshot data/ticker/2026-11-30/<slug>.json
```

Snapshot lưu tại `data/ticker/YYYY-MM-DD/<story-id>.json` gồm `storyId`, `edition`, `generatedAt`, `tickerMode`, `items[]`, `sourceCredits[]`, `disclaimer`. Chỉ item `status: verified` và chưa quá `validUntil` mới được render; dữ liệu stale/thiếu nguồn tự ẩn. Bộ chọn `selectTickerForStory` chỉ lấy dữ liệu liên quan chủ đề (tài chính → vàng/xăng/tỷ giá; thời tiết → Hà Nội/Đà Nẵng/TP.HCM với nhãn ĐẠI DIỆN; công nghệ/chính trị/quốc tế → chỉ context có nguồn, nếu không có thì tắt ticker).

Nhãn đầu video lấy từ metadata: `TIN VIỆT NAM` / `TIN THẾ GIỚI` / `TIN TỔNG HỢP`; thiếu metadata → `TIN MẮT KỂ`. Category badge (TIN NÓNG, GIẢI THÍCH,...) vẫn đứng riêng cạnh masthead. Logo MẮT KỂ giữ file gốc, hạ thêm 20px so với vị trí cũ (~1% chiều cao canvas).

Nguồn: WeatherAPI.com (Free, key từ `.env`, cache current 60 phút; credit "Weather data by WeatherAPI.com" + disclaimer), Bộ Công Thương (giá theo kỳ điều hành, có nhập tay có kiểm duyệt), SJC/DOJI (tách thương hiệu, có timestamp mới dùng). Không có key/nguồn hợp lệ → ticker tự tắt, pipeline không lỗi. QA giao diện: `python3 scripts/qa_ticker.py` (chỉ dùng dữ liệu DEMO, xuất `output/ticker-qa/`).

## Cấu trúc
```text
AGENTS.md
README.md
opencode.jsonc
.opencode/agents/       agent vai trò (news-researcher, fact-checker, ...)
.opencode/commands/     slash commands (scan-news, daily-pack, cleanup-day, ...)
mcp/rss/                RSS MCP tự host (server.py + international.py)
data/international/     source-registry.json
data/research/          daily-pack, hồ sơ kiểm chứng
data/storyboards/       storyboard JSON
remotion/               bộ dựng bốn phong cách
scripts/                TTS và voice
output/                 video đầu ra
reports/cleanup/        báo cáo dọn dẹp theo ngày
```

## YouTube format status (verified 2026-12-10)

- The established Remotion production compositions are vertical 1080×1920 (9:16), suitable for the Shorts production track.
- An experimental Watch Page composition `YouTubeLongformLandscapeDemo` at 1920×1080 (16:9) has been added. Static preview QA ran on the target Mac on 2026-12-10 and fixed four defects (`[object Object]` source footer, rail duplicating scene text, watermark overlapping the rail, headline hidden by the logo on 9:16). Audio, karaoke subtitles and a full MP4 render are still unverified — see `reports/youtube-qa/2026-12-10/landscape-preview-qa.md`. Treat it as preview-only.
- `/write-longform` creates a long-form script draft marked `DRAFT_LONGFORM_PREVIEW_REQUIRED`; the first output must be a manual preview, not production.
- The old one-click pipeline API is disabled read/write-safe (GET history only) because V1 checkpoints did not bind approvals to exact artifacts. Run individual workflow commands until Pipeline V2 passes integration tests.
- For RPM analysis, use `/youtube-growth-audit`; do not infer RPM from Views or Shorts retention metrics.
