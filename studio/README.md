# MindoMation Local Studio

Local-first web control center for MindoMation (`http://127.0.0.1:3099`).

## 1. Bật chạy liên tục & Tự động chạy khi reset máy (macOS)

Chỉ cần chạy **1 lệnh duy nhất** bên dưới. Server sẽ chạy ngầm ngay lập tức, tự khởi động lại nếu crash (`KeepAlive`), và tự động bật mỗi khi bạn mở/reset máy (`RunAtLoad`):

```bash
cd studio && bash scripts/install-autostart.sh
```

Sau đó mở trình duyệt tại: **http://127.0.0.1:3099**

### Xem log khi chạy ngầm
```bash
tail -f studio/data/logs/studio.out.log studio/data/logs/studio.err.log
```

### Tắt tự động chạy & dừng server
```bash
cd studio && bash scripts/uninstall-autostart.sh
```

## 2. Chạy thủ công (không cài auto-start)
- Production: `cd studio && npm start` (mở `http://127.0.0.1:3099`)
- Development: `cd studio && npm run dev` (mở `http://127.0.0.1:5173`)

## 3. Sản xuất một tập
Mở **Quy trình sản xuất**, chọn tập và bấm **Chạy toàn bộ quy trình** một lần. Studio tự chạy lần lượt từ nghiên cứu, kịch bản, storyboard, giọng đọc, dựng hình, render, QA đến SEO. Trạng thái và bước hiện tại được cập nhật trực tiếp; nếu một bước lỗi, pipeline dừng và báo bước lỗi để tránh chạy tiếp trên dữ liệu chưa hoàn chỉnh. Có thể hủy job tổng từ Dashboard.

Mỗi lần render tạo một tên file có phiên bản trong `remotion/out/`, nên không ghi đè video đã render trước đó.
