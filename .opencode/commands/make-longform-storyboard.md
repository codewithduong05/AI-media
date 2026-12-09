---
description: Chuyển kịch bản Watch Page thành storyboard ngang cho Remotion 1920×1080
agent: motion-director
---

Gọi skills `youtube-editorial-safety` và `youtube-growth-intelligence`.

Tạo storyboard ngang từ kịch bản dài đã qua fact-check và safety review: `$ARGUMENTS`. Đây là track riêng cho composition `YouTubeLongformLandscapeDemo`; không dùng storyboard Shorts 9:16 theo mặc định.

## Nguyên tắc bố cục 16:9
- Một scene truyền đạt một ý. Nhịp dựng thay đổi giữa headline, timeline, data cards, flow diagram, map/scope, comparison và recap; không để toàn video chỉ là văn bản.
- `SceneCanvas` render bên trái; `onScreen`, `body` và `metrics` tạo evidence rail bên phải. Viết `body`/`onScreen` ngắn, phân đoạn rõ, tối đa 3–5 ý mỗi scene.
- Dành vùng trống cho logo góc trên phải; không đặt số liệu trọng yếu sát mép. Không đặt ticker dọc Shorts ở giữa khung hình ngang.
- Subtitle nằm vùng lower-third; không để subtitle che biểu đồ, nguồn hoặc footnote.
- Mỗi claim có nguồn trong `sourceLabel`; số liệu ghi ngày/đơn vị/cơ sở so sánh. Nếu là dự báo/cáo buộc, ghi rõ trạng thái.
- Dùng hình tự dựng. Không bịa hình ảnh hiện trường, không dùng footage/ảnh chưa rõ quyền.

## Schema
Dùng đúng schema tương thích `StoryboardVideoProps` và `Scene` trong `remotion/src/StoryboardVideo.tsx`:
`scene`, `durationSeconds`, `title`, `body`, `visualType`, `sourceLabel`, `voiceover`, `kicker`, `onScreen`, `metrics`, `timeline`, `layers`, `nodes`, `statusBadges`, `cta`.

## Đầu ra
- Tạo file mới `data/storyboards/longform/<slug>.json`; không ghi đè.
- Tổng duration phải khớp tổng `durationSeconds`; không đặt runtime chỉ để đủ 8 phút.
- Nếu có voice-over, để `totalDurationSeconds` theo audio thực tế sau khi chạy local aligner; `subtitleSegments` dùng timestamps thật.
- Đầu file metadata: `format: "16:9"`, `composition: "YouTubeLongformLandscapeDemo"`, `status: "PREVIEW_REQUIRED"`.
- Không tự render production hoặc đăng. Dùng `/render-longform-preview <exact-props-path>` để tạo preview ở concurrency=1.
