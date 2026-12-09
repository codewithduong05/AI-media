

Metadata
description
Nâng cấp ticker thông tin phụ phía trên subtitle, nhãn Tin Việt Nam/Tin thế giới và vị trí logo Mắt Kể trong toàn bộ Remotion pipeline
MẮT KỂ MEDIA — VISUAL CONTEXT TICKER UPGRADE
Bạn đang làm việc trong dự án VIETNAM-NEWS / MẮT KỂ MEDIA. Hãy nâng cấp trực tiếp dự án hiện tại theo các yêu cầu dưới đây. Không tạo lại dự án từ đầu, không phá cấu hình MCP/RSS/TTS đã hoạt động, không xóa storyboard, script, asset hoặc video cũ.

1. Bắt buộc khảo sát trước khi sửa
Đọc AGENTS.md, README.md, cấu hình OpenCode, cấu trúc remotion/src, các Composition trong Root.tsx, StoryboardVideo.tsx, component subtitle, logo/watermark và pipeline render.
Đọc 4 ảnh tham chiếu người dùng cung cấp trong hội thoại: chúng thể hiện một dải ticker ngang được khoanh đỏ, đặt ngay phía trên subtitle ở vùng thấp của video; logo MẮT KỂ ở góc trên phải; nhãn đầu video hiện có dạng VN / NEWSROOM.
Tìm đúng asset logo hiện hữu tại assets/logo/logo.png. Không vẽ lại, không thay logo, không thay nội dung file gốc.
Tìm schema storyboard và dữ liệu hiện có. Không đoán tên field nếu dự án đã có schema.
Tạo bản sao/commit hoặc backup các file sắp sửa trước khi thay đổi. Giữ nguyên video MP4 và dữ liệu cũ.
1. Thiết kế dải thông tin phụ — ContextTicker
Tạo component dùng chung:

remotion/src/components/ContextTicker.tsx

Nếu cấu trúc component của dự án khác, đặt theo cấu trúc hiện tại nhưng giữ tên component ContextTicker.

1.1 Vị trí theo ảnh tham chiếu
Dải ticker nằm ở vùng được khoanh đỏ: ngay phía trên subtitle chính, ở khoảng 68–74% chiều cao canvas 9:16 (điều chỉnh theo safe-area thực tế của Shorts/Reels/TikTok).
Subtitle chính nằm thấp hơn ticker, có khoảng cách tối thiểu 12–20px ở canvas 1080x1920.
Ticker phải tránh vùng nút tương tác dọc bên phải; chừa safe margin bên phải tối thiểu 14–16% chiều rộng canvas.
Chừa safe margin trái khoảng 5%.
Không đặt ticker sát mép dưới, không che tên kênh, mô tả video, nút subscribe hoặc khu vực giao diện nền tảng.
Với video có bố cục/ảnh nền sáng, ticker dùng nền tối bán trong suốt đủ tương phản. Với nền tối, dùng nền charcoal hoặc màu nhận diện có viền tinh tế.
1.2 Hình thức
Một dải thông tin mảnh, hiện đại, phong cách newsroom; không giống progress bar.
Chiều cao gợi ý 58–76px ở 1080x1920, font 22–28px tùy lượng chữ và khả năng đọc trên điện thoại.
Tối đa 2–3 item trong một lượt ticker; ưu tiên 1 chủ đề liên quan thay vì nhồi tất cả dữ liệu.
Có nhãn ngắn và giá trị rõ ràng, ví dụ GIÁ VÀNG SJC · MUA ... · BÁN ..., RON95 · ... Đ/LÍT, HÀ NỘI · 27°C · CÓ MÂY.
Tốc độ chạy ngang chậm, đều, dễ đọc; gợi ý 25–40px/giây ở canvas 1080x1920. Chuyển động mượt, loop không giật, không có khoảng trống lớn giữa hai vòng lặp.
Có thể dùng icon nhỏ phù hợp, nhưng không dùng emoji rối mắt.
Có dấu phân cách rõ giữa các item.
Không được trông giống thanh tiến độ, đồng hồ đếm ngược hoặc countdown.
Nếu chỉ có một item, cho phép hiển thị như lower-third tĩnh có animation nhẹ (fade/slide), không ép chạy vòng quá nhanh.
Tắt ticker theo từng video bằng prop/config nếu dữ liệu không liên quan hoặc không đủ mới.
1.3 Dữ liệu ticker
Tạo kiểu dữ liệu có kiểm tra:

type TickerItem = {
  id: string;
  category: 'weather' | 'fuel' | 'gold' | 'fx' | 'market' | 'context';
  label: string;
  value: string;
  detail?: string;
  unit?: string;
  changeText?: string;
  trend?: 'up' | 'down' | 'flat' | 'unknown';
  sourceName: string;
  sourceUrl: string;
  observedAt: string;       // ISO 8601 có múi giờ
  fetchedAt: string;        // ISO 8601 có múi giờ
  validUntil: string;       // ISO 8601 có múi giờ
  status: 'verified' | 'stale' | 'unverified' | 'unavailable';
  attribution?: string;
};
Chỉ render status === 'verified' và now <= validUntil.
Nếu dữ liệu stale, thiếu nguồn, thiếu thời điểm cập nhật hoặc có mâu thuẫn chưa giải quyết: ẩn item đó.
Không giữ số liệu cũ rồi trình bày như đang cập nhật trực tiếp.
Hiển thị thời điểm dữ liệu, ví dụ Cập nhật 08:15 30/11, hoặc Theo kỳ điều hành ngày ....
Không dùng từ LIVE, TRỰC TIẾP, REAL-TIME nếu nguồn không thực sự cung cấp dữ liệu tương ứng.
Lưu snapshot ticker cùng video để video cũ render lại vẫn giữ đúng dữ liệu đã dùng lúc sản xuất; không truy cập mạng trong lúc render.
2. Bộ chọn dữ liệu theo chủ đề video
Tạo logic selectTickerForStory(story, availableTickerItems) hoặc tên tương đương. Không hiển thị mọi loại dữ liệu trên mọi video.

2.1 Chọn theo category
Tài chính/ngân hàng/kinh tế/giá cả: ưu tiên giá vàng, giá xăng dầu, tỷ giá nếu có dữ liệu đủ chuẩn.
Thiên tai/thời tiết/đời sống/du lịch: ưu tiên thời tiết đại diện ba miền hoặc cảnh báo thời tiết chính thức phù hợp khu vực.
Công nghệ: ưu tiên dữ kiện công nghệ liên quan đến câu chuyện; không tự chèn giá vàng/xăng/thời tiết nếu không liên quan.
Chính trị/quốc tế/chiến sự: chỉ hiển thị ticker bối cảnh có nguồn xác minh và liên quan trực tiếp; nếu không có thì ẩn ticker.
Bản tin nhiều mục: chọn một ticker có tính liên quan chung hoặc thay ticker theo từng story segment nếu timeline hỗ trợ; không gán số liệu thị trường không liên quan.
2.2 Thời tiết ba miền
Mặc định dùng các điểm đại diện, không tuyên bố là dự báo cho toàn bộ miền:

Miền Bắc: Hà Nội.
Miền Trung: Đà Nẵng.
Miền Nam: TP. Hồ Chí Minh.
Trong ticker ghi rõ ĐẠI DIỆN hoặc nêu tên thành phố, ví dụ HÀ NỘI 27°C · ĐÀ NẴNG 29°C · TP.HCM 31°C.
Không gọi đó là thời tiết của toàn miền nếu chỉ có một điểm đo/điểm dự báo.

3. Nguồn dữ liệu và điều khoản sử dụng
Tạo lớp adapter riêng trong news-engine hoặc cấu trúc tương ứng, ví dụ:

weather_provider.py
fuel_price_provider.py
gold_price_provider.py
ticker_builder.py
ticker_cache.py
3.1 WeatherAPI.com — phương án khởi đầu cho thời tiết
Có thể dùng WeatherAPI.com Free: trang giá hiện công bố 100.000 calls/tháng; trang đăng ký nêu miễn phí, không cần thẻ và cho phép sử dụng thương mại ở mức Free. Kiểm tra lại điều khoản hiện hành khi triển khai, không hardcode giả định vĩnh viễn.
API key lấy từ tài khoản người dùng, không hardcode, không commit vào Git.
Dùng biến môi trường WEATHERAPI_KEY trong .env và thêm .env vào .gitignore.
Dùng endpoint forecast/current theo tài liệu chính thức, ngôn ngữ vi, đơn vị metric.
Cache current conditions tối đa 60 phút; forecast tối đa 24 giờ theo điều khoản nhà cung cấp.
Khi hiển thị dữ liệu, ghi credit Weather data by WeatherAPI.com và disclaimer thời tiết là thông tin tham khảo, không thay thế cơ quan khí tượng chính thức.
Nếu chưa có WEATHERAPI_KEY, bỏ qua ticker thời tiết; không làm hỏng pipeline render.
Chỉ dùng một lần fetch cho ba vị trí theo lịch phù hợp, không gọi liên tục trong từng frame Remotion.
Nguồn tham khảo:
https://www.weatherapi.com/pricing
https://www.weatherapi.com/signup
https://www.weatherapi.com/terms
https://www.weatherapi.com/docs/attribution/

3.2 Giá xăng dầu — Bộ Công Thương
Ưu tiên thông báo điều hành giá xăng dầu chính thức từ https://moit.gov.vn/.
Giá xăng dầu thay đổi theo kỳ điều hành. Phải đọc ngày/giờ hiệu lực từ thông báo mới nhất.
Hiển thị chính xác tên mặt hàng và đơn vị đồng/lít hoặc đồng/kg.
Ghi rõ đây là giá theo kỳ điều hành/thông báo của Bộ Công Thương; không gọi là giá thời gian thực.
Nếu dùng giá niêm yết của một doanh nghiệp/đại lý, phải gắn đúng tên doanh nghiệp/khu vực, không biến thành giá chung toàn quốc.
Khi không parse được văn bản hoặc phụ lục chính thức, đánh dấu unavailable và không tự đoán.
Tạo đường nhập tay có kiểm duyệt cho người biên tập nếu website nguồn thay đổi cấu trúc.
3.3 Giá vàng — SJC/DOJI
Nguồn ưu tiên:

SJC: https://www.sjc.com.vn/bieu-do-gia-vang
DOJI: https://banggia.doji.vn/
Quy tắc:

Hiển thị rõ thương hiệu và loại vàng, ví dụ SJC hoặc DOJI, không gộp hai bảng giá thành một.
Lấy cả giá mua và giá bán; đúng đơn vị và khu vực nếu bảng giá phân vùng.
Ghi ngày/giờ cập nhật trên nguồn.
Nếu bảng giá không có timestamp đáng tin cậy hoặc không thể xác định thời điểm áp dụng, không dùng ticker giá vàng.
Không gọi giá vàng là giá realtime nếu trang chỉ cập nhật theo từng đợt.
Tôn trọng điều khoản website; không né cơ chế chống bot/paywall. Nếu không thể fetch hợp lệ, dùng nhập tay có nguồn hoặc ẩn ticker.
3.4 Tỷ giá
Có thể bổ sung tỷ giá trung tâm từ Ngân hàng Nhà nước khi lấy được dữ liệu chính thức và ngày hiệu lực.
Không nhầm tỷ giá trung tâm với tỷ giá mua/bán của ngân hàng thương mại.
Ghi đúng loại tỷ giá và nguồn.
4. Nhãn đầu video: đổi thành “Tin Việt Nam” / “Tin thế giới”
Trong component masthead/header hiện đang hiển thị VN / NEWSROOM hoặc nhãn tiếng Anh tương tự:

Tin thuộc Việt Nam: hiển thị TIN VIỆT NAM.
Tin quốc tế: hiển thị TIN THẾ GIỚI.
Nếu video kết hợp Việt Nam và thế giới: hiển thị TIN TỔNG HỢP.
Không hiển thị VN / NEWSROOM, WORLD / NEWSROOM hoặc label tiếng Anh thay thế.
Category badge như TIN NÓNG, GIẢI THÍCH, CÔNG NGHỆ, KINH TẾ vẫn giữ riêng, đặt cạnh masthead nếu đủ chỗ.
Lấy giá trị từ metadata/story; không đoán theo tiêu đề.
Nếu metadata thiếu, fallback TIN MẮT KỂ.
5. Hạ logo xuống nhẹ
Logo dùng đúng assets/logo/logo.png.
Giữ góc trên bên phải và kích thước/tỷ lệ hiện tại nếu đang hợp lý.
Hạ logo xuống nhẹ khoảng 16–24px trên canvas 1080x1920 (tương đương 0,8–1,25% chiều cao canvas), hoặc theo tỉ lệ responsive tương đương.
Không đẩy logo vào vùng headline, không che category badge, không chạm mép phải.
Dòng chữ nhỏ mắt kể bên dưới logo giữ nguyên, căn giữa theo logo.
Chỉ chỉnh trong component BrandWatermark chung, không sửa từng Composition riêng nếu không cần.
6. Kết nối vào StoryboardVideo và Root
Bổ sung prop tickerItems hoặc tickerData vào StoryboardVideo.
Đọc snapshot từ file JSON bên ngoài (ví dụ data/ticker/YYYY-MM-DD/<story-id>.json) trước khi render.
Không gọi API trực tiếp từ React component hoặc từng frame.
Không gọi MCP trong lúc render Remotion.
Nếu ticker không có dữ liệu hợp lệ: component không render, để trống khu vực; subtitle giữ nguyên vị trí.
Nếu subtitle bắt đầu xuất hiện, ticker phải nằm phía trên với gap ổn định, không trùng bounding box.
Nếu ticker có quá nhiều item, hiển thị tối đa 2–3 item; ưu tiên item liên quan nhất.
Có thể thêm tickerMode: 'marquee' | 'static' | 'off'; mặc định marquee khi có nhiều item, static khi chỉ có một item, off khi không có dữ liệu hợp lệ.
7. Loại bỏ hoàn toàn thanh đếm giây cũ
Giữ yêu cầu trước: không hiển thị countdown/progress bar/đồng hồ đếm số giây trên video.
ContextTicker không phải progress bar, không hiển thị thời lượng video.
Không thêm timeline progress chỉ vì có ticker.
8. Dữ liệu snapshot và nguồn
Tạo thư mục:

data/ticker/YYYY-MM-DD/

Mỗi video có một file JSON với:

storyId
edition: vietnam | world | mixed
generatedAt
tickerMode
items[] (theo TickerItem)
sourceCredits[]
disclaimer
Tạo manifest nguồn cho video cuối. Ghi đủ URL, tên nguồn, thời điểm fetch và timestamp gốc của dữ liệu.

Không ghi đè snapshot cũ. Mỗi lần render tạo version mới hoặc file mới.

9. Kiểm thử giao diện
Sử dụng 4 ảnh tham chiếu người dùng cung cấp:

ticker đúng vùng khoanh đỏ phía trên subtitle;
ticker không che phụ đề;
ticker không lấn dọc sang vùng nút tương tác bên phải;
không tràn chữ tiếng Việt;
không cắt dấu tiếng Việt;
không gây rối mắt trên nền sáng/tối;
masthead hiển thị đúng TIN VIỆT NAM / TIN THẾ GIỚI / TIN TỔNG HỢP;
logo thấp hơn vị trí cũ một chút, dòng mắt kể vẫn nằm ngay dưới logo;
không xuất hiện countdown/progress bar.
Tạo test bằng dữ liệu giả lập có nhãn DEMO hoặc DỮ LIỆU MINH HỌA; tuyệt đối không để dữ liệu giả lọt vào video xuất bản.

Test ít nhất các trường hợp:

Video kinh tế có ticker vàng + xăng dầu.
Video thời tiết có ticker đại diện Hà Nội/Đà Nẵng/TP.HCM.
Video quốc tế công nghệ không liên quan thời tiết/giá vàng: ticker tắt hoặc chỉ hiển thị dữ liệu bối cảnh thật sự liên quan.
API lỗi hoặc dữ liệu stale: ticker ẩn.
Ticker dài: marquee loop không giật.
Một item: static lower-third.
10. Tối ưu máy Mac 8GB
Không chạy nhiều tiến trình fetch/browser song song.
Fetch dữ liệu ticker trước render, cache snapshot.
Render tuần tự, concurrency 1.
Ticker chỉ là text/shape/vector; không tạo video layer nặng.
Không tải ảnh hoặc browser trong từng frame.
Có thể render preview chất lượng thấp trước.
11. Báo cáo sau triển khai
Báo cáo rõ:

File đã sửa/tạo.
Vị trí ticker và kích thước thực tế.
Nhãn đầu video thay đổi ra sao.
Logo đã hạ bao nhiêu px.
Nguồn dữ liệu nào chạy được; nguồn nào đang dùng manual fallback.
Trạng thái API key (không in giá trị key ra log).
Thời gian cache và cơ chế chống dữ liệu cũ.
Kết quả test trên 4 kiểu video.
Ảnh preview.
Video render thử, nếu đã có dữ liệu hợp lệ.
Không tự đăng video. Không tự điền số liệu demo vào bản production. Không xóa hoặc ghi đè video/storyboard cũ.





⋮⋮⋮⋮
⋮⋮⋮⋮