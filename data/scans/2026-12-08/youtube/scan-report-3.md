# /scan-news youtube — News Radar | 2026-12-08

- Chế độ: `youtube` · item thô: 15 · ứng viên: 15
- Script `social_scan.py` tự gom trùng/chấm điểm; **chỉ phát hiện**, chưa kiểm chứng cuối, chưa viết kịch bản, chưa đăng.
- Số tương tác: `null` nếu không có số thật; nếu có thì ghi rõ nguồn trong `trend_evidence`.

| Event | P | Viral | Cred | Status | Trùng research |
|---|---|---|---|---|---|
| AfD lần đầu lãnh đạo một bang Đức sau Thế chiến II, giành qu | 5 | 4 | 5 | confirmed | — |
| Iran đưa ra điều kiện mở lại eo Hormuz giữa lúc đối đầu với  | 5 | 4 | 4 | attributed | — |
| NASA công bố ảnh đầu tiên từ kính viễn vọng Roman, ảnh dải N | 4 | 4 | 5 | confirmed | — |
| Trung Quốc ra mắt robot hình người hỗ trợ chiến đấu tại triể | 4 | 4 | 3 | attributed | — |
| Reuters tiếp tục đưa tin Tesla và SpaceX chấm dứt đàm phán s | 4 | 4 | 5 | confirmed | — |
| Hai năm sau Assad: Syria vẫn chật vật tái thiết dù chiến tra | 4 | 3 | 5 | confirmed | — |
| Anh: Bộ trưởng Nandy nói không 'trừng phạt' gia đình và trẻ  | 4 | 3 | 4 | attributed | — |
| Hội nghị Liên Hợp Quốc về nước tại Dubai: AI và áp lực mới l | 4 | 2 | 4 | attributed | — |
| Phố Wall chuyển sang giao dịch 23 giờ/ngày, đặt ra câu hỏi a | 3 | 3 | 3 | attributed | — |
| Kính thông minh ngày càng phổ biến, nhóm quyền riêng tư kêu  | 3 | 3 | 3 | attributed | — |
| Zelensky phát biểu tại Phần Lan giữa lúc Mỹ cân nhắc tương l | 3 | 3 | 4 | attributed | — |
| Liban: một tuần biểu tình ủng hộ Hezbollah làm dấy lo ngại l | 3 | 3 | 3 | attributed | — |
| DW: Khu trung tâm dữ liệu 15 tỷ USD của Google ở Ấn Độ gây l | 3 | 2 | 2 | corrected | — |
| Hàn Quốc: doanh nghiệp dùng AI 'hồi sinh' người đã mất, đặt  | 2 | 3 | 2 | unverified | — |
| Hàn Quốc: mùa đông ấm bất thường khiến các khu trượt tuyết v | 2 | 2 | 2 | unverified | — |

## Ghi chú

- Tin cũ/phát hiện sai mốc (`corrected`, credibility bị hạ tối đa 2): DW: Khu trung tâm dữ liệu 15 tỷ USD của 

## Nguồn không truy cập được

- **`youtube.*` API chính thức**: không có trong catalog phiên này → dùng RSS công khai của 5 kênh (DW News, BBC News, Al Jazeera English, Reuters, FRANCE 24); **không đọc được số lượt xem/like** nên `engagement_metrics = null` ở mọi item.
- **Kênh YouTube báo Việt Nam**: thử `@VTVNews` → HTTP 404; không có nguồn VN trực tiếp trong lượt này. Không suy ra "không có tin VN đáng chú ý", chỉ ghi là nguồn không truy cập được.
- **`@APNews`**: HTTP 404; thử các ID từ `@AP`/`@AssociatedPress` nhưng RSS không trả item. AP chỉ đối chiếu được qua Google News index (wire-derived, không tính nguồn độc lập).
- **DuckDuckGo (`ddg-search`)**: bot-blocked ("No results were found..." cho mọi truy vấn) → chuyển sang `exa`, `free-search` và `rss-vietnam`.
- **Exa free MCP**: hit rate limit sau 5 truy vấn → một số item chỉ có một nguồn (`unverified`) thay vì bị loại bỏ hoặc tự suy diễn.
- **`rss-vietnam`**: một lần chạy 8 `search_international_news` song song làm tiến trình MCP thoát (code 1); đã gọi lại thành công và chuyển sang tuần tự. Không có dữ liệu nào được ghi từ lần lỗi đó.
- Các item `attributed`/`unverified` ở trên là tín hiệu chờ đối chiếu, **không phải tin đã kiểm chứng**.

## Gom trùng với lượt quét trước

- `SN20261208-YO-uk-under16-ban`, `SN20261208-YO-lebanon-protests`, `SN20261208-YO-tesla-spacex-collapse`: tiếp tục được các kênh đưa tin lúc 09:00–12:39Z; giữ cùng `event_id` với lượt 07:11, **không mở hồ sơ sự kiện mới**.

**Dừng đúng chỗ:** chờ `/research-candidates` + `/verify-candidate` trước khi đưa vào kịch bản.
