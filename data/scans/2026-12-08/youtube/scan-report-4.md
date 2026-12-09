# /scan-news youtube — News Radar | 2026-12-08

- Chế độ: `youtube` · item thô: 10 · ứng viên: 10
- Script `social_scan.py` tự gom trùng/chấm điểm; **chỉ phát hiện**, chưa kiểm chứng cuối, chưa viết kịch bản, chưa đăng.
- Số tương tác: `null` nếu không có số thật; nếu có thì ghi rõ nguồn trong `trend_evidence`.

| Event | P | Viral | Cred | Status | Trùng research |
|---|---|---|---|---|---|
| AfD lần đầu giữ chức Thủ hiến bang sau Thế chiến II: Merz lê | 5 | 4 | 5 | confirmed | C-02 |
| Qatar cáo buộc Iran nhắm vào tàu LNG Umm Slal, cảnh báo rủi  | 5 | 4 | 5 | attributed | — |
| Anh: Bộ trưởng văn hóa khẳng định lệnh cấm mạng xã hội dưới  | 4 | 4 | 4 | attributed | — |
| Tesla và SpaceX chấm dứt đàm phán sáp nhập vì bất đồng định  | 4 | 4 | 5 | confirmed | — |
| Iran đề xuất mở lại eo Hormuz 'trong 2 ngày' nếu Mỹ đáp ứng  | 4 | 3 | 4 | attributed | C-03 |
| Pakistan nói giết hàng chục tay súng sau vụ mỏ Reko Diq; Afg | 4 | 3 | 4 | attributed | — |
| Israel: Eisenkot được cho là đạt thỏa thuận với đảng Chính t | 4 | 3 | 4 | attributed | — |
| Gaza: mưa lớn làm hư hơn 100.000 lều trại, khu vực được tuyê | 4 | 3 | 5 | confirmed | — |
| Hai năm sau Assad: Syria vẫn chật vật tái thiết, người dân k | 3 | 3 | 5 | confirmed | — |
| DW: Khu trung tâm dữ liệu 15 tỷ USD của Google ở Ấn Độ gây l | 3 | 2 | 2 | corrected | — |

## Ghi chú

- Trùng research cũ (gom chung, **không tạo candidate mới**): AfD lần đầu giữ chức Thủ hiến  → C-02, Iran đề xuất mở lại eo Hormuz  → C-03
- Tin cũ/phát hiện sai mốc (`corrected`, credibility bị hạ tối đa 2): DW: Khu trung tâm dữ liệu 15 tỷ USD của 

## Nguồn không truy cập được

- **`youtube.*` API chính thức**: server bị `disabled` trong `opencode.jsonc` và không có trong catalog phiên này → chạy **local/manual**, dùng RSS công khai của 4 kênh đã đối chiếu: DW News `UCknLrEdhRCp1aegoMqRaCZg`, BBC News `UC16niRr50-MSBwiO3YDb3RA`, Al Jazeera English `UCNye-wNBqNL5ZzHSJj3l8Bg`, Reuters `UChqUTb7kYRX8-EiaN3XFrSQ` (mỗi kênh 12 item = 48 item thô). **Không đọc được lượt xem/like** nên `engagement_metrics = null` ở mọi item — không ước lượng.
- **FRANCE 24**: ID từng dùng ở lượt 20:01 (`UC1wTWpsUTE0amxJcmhUUFk`) trả HTTP 404; tool RSS cũng từ chối handle `@FRANCE24`. Feed báo FRANCE 24 trong `rss-vietnam` vẫn khỏe (`france24`, 24 entry, mới nhất 13:45:30Z) nhưng **không có channel_id YouTube truy cập được trong lượt này**. Không suy ra "FRANCE 24 không đưa tin".
- **Kênh YouTube báo Việt Nam**: không có channel ID đã xác minh trong lượt này; `@VTVNews` từng trả 404 và VTV Go `UCfxbE4_BAlry2GFoNLDXPRA` đã bị loại ở lượt 06/12 (nội dung không phải tin). Đây là **giới hạn nguồn**, không phải kết luận "không có tin Việt Nam đáng chú ý".
- **`rss-vietnam.search_international_news`**: với 4 truy vấn targeting, endpoint trả danh sách tin mới nhất chung thay vì kết quả khớp truy vấn → **không dùng làm bằng chứng** cho các item riêng lẻ; chuyển sang Exa để đối chiếu. Không có dữ liệu nào được ghi từ kết quả đó.
- **DuckDuckGo**: ghi nhận bot-blocked ở lượt 20:01; lượt này không gọi lại, dùng `exa` + feed `rss-vietnam` (`get_world_news`, `get_global_trending`, cả hai trả HTTP 200).
- Các item `attributed` ở trên là **tín hiệu chờ đối chiếu**, không phải tin đã kiểm chứng cuối.

## Gom trùng với các lượt quét trước trong ngày

- Giữ nguyên `event_id` đã dùng ở lượt 07:11 / 14:11 / 20:01: `afd-saxony-anhalt`, `hormuz-iran-conditions`, `eisenkot-chinh-phu-israel`, `uk-under16-ban`, `gaza-lu-lut-trai-di-cu`, `syria-rebuild`, `tesla-spacex-collapse`, `google-andhra-datacenter`. **Không mở hồ sơ sự kiện mới** cho các video đăng lại/cập nhật này.
- Hai `event_id` mới: `qatar-iran-lng-tanker`, `pakistan-afghanistan-mine-strike`.
- `research_index` tự gắn **C-02** (AfD) và **C-03** (Iran–Hormuz) từ `data/research/2026-12-08/candidates.json`; hai sự kiện này **không tạo candidate nghiên cứu mới**.
- **Không đưa vào ứng viên**: AOC tranh cử Thượng viện 2028 là tin nóng trong RSS (BBC/Guardian/AP/Reuters 13:48–14:15Z) nhưng 48 video mẫu không có video nào đưa tin trực tiếp; video DW về AOC đăng 21:30Z 07/12, **trước** thông báo ~17 giờ → giữ lại làm bối cảnh, không trình bày như tin mới.

**Dừng đúng chỗ:** chờ `/research-candidates` + `/verify-candidate` trước khi đưa vào kịch bản.
