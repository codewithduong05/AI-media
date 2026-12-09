# Ticker snapshots

Mỗi video có **một** file `data/ticker/YYYY-MM-DD/<story-id>.json`, được tạo
TRƯỚC khi render bởi `news_engine/ticker_builder.py`. Remotion chỉ đọc file này;
không gọi API/MCP/network trong lúc render. File cũ **không bị ghi đè** — bản mới
được tạo với hậu tố `-2`, `-3`, ...

Schema: `storyId`, `edition` (vietnam|world|mixed), `generatedAt`,
`tickerMode` (marquee|static|off), `items[]` (TickerItem), `sourceCredits[]`,
`disclaimer`.

Chỉ item `status: "verified"` và chưa quá `validUntil` mới được đưa vào snapshot
và hiển thị. Dữ liệu stale / thiếu nguồn / mâu thuẫn → ẩn ticker.

Dữ liệu MINH HỌA để test giao diện nằm riêng ở `data/ticker/_demo/` và bị chặn
bởi tên `*_DEMO.json` — không bao giờ được dùng cho bản production.
