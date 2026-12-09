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

## 4. Dùng CLI thống nhất

Tại thư mục gốc dự án:

```bash
python3 pipeline.py doctor
python3 pipeline.py tools
python3 pipeline.py init <slug> --title "Tiêu đề" --topic "Chủ đề"
python3 pipeline.py run <slug>
python3 pipeline.py status <slug>
python3 pipeline.py resume <slug>
python3 pipeline.py approve-script <slug>
python3 pipeline.py qa <slug>
python3 pipeline.py seo <slug>
python3 pipeline.py package <slug>
```

Pipeline lưu checkpoint theo từng công đoạn trong `episodes/<slug>/workflow.json`. Chạy lại `run`/`resume` để tiếp tục từ checkpoint còn hợp lệ; lỗi mạng tạm thời được thử lại tối đa theo `config/pipeline.json`. Lỗi quota, xác thực hoặc thanh toán không bị gọi lại tự động. Thêm `--json` trước tên lệnh nếu cần đầu ra cho script khác.

TTS mặc định chọn Kokoro local nếu tìm thấy môi trường `SHORTS_KOKORO_PYTHON` hoặc `~/.pyenv/versions/tts-env/bin/python`; chế độ `auto` mới dùng Edge TTS qua mạng khi Kokoro không khả dụng. Chọn engine và voice trong mục TTS. Mỗi episode giữ brief, nghiên cứu, script, storyboard, scene contract, timing, QA và SEO dưới `episodes/<slug>/`; package chỉ được tạo khi QA đạt `PASS`.

Kiểm kê repo, thiết kế và giới hạn hiện tại: [`docs/architecture/`](../docs/architecture/current-state.md).
