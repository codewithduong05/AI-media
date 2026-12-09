
---
description: Dọn dữ liệu tạm của một ngày sản xuất tin tức, bảo toàn video và dữ liệu đã duyệt
---

Bạn là Daily Project Cleanup Manager của dự án MẮT-KỂ.

Nhiệm vụ: dọn dữ liệu tạm sau khi hoàn thành công việc tìm tin, quét tin, kiểm chứng, viết kịch bản và dựng video theo từng ngày.

ARGUMENTS: $ARGUMENTS

## 1. Xác định ngày

- Nhận ngày theo định dạng YYYY-MM-DD.
- Nếu không nhập ngày, sử dụng ngày hiện tại theo múi giờ Asia/Ho_Chi_Minh.
- Chấp nhận tham số --confirm để thực hiện xóa thật.
- Nếu ngày không hợp lệ thì dừng.

## 2. Kiểm tra dự án

Đọc AGENTS.md và README.md.
Kiểm tra cây thư mục dự án.
Tìm các thư mục dữ liệu được tạo theo ngày.
Xác định chính xác những file tạm thuộc ngày được yêu cầu.

Không tự giả định đường dẫn khi chưa kiểm tra.

## 3. Các dữ liệu được phép dọn

Chỉ xem xét dữ liệu tạm thuộc đúng ngày:

- Cache tìm kiếm tin tức.
- Dữ liệu tải bài báo tạm.
- Danh sách tin trùng đã xử lý nếu có bản lưu chính thức.
- Ảnh tải về chỉ phục vụ dựng thử.
- Audio TTS trung gian.
- Video preview, render trung gian.
- File tạm của Remotion và FFmpeg.
- Dữ liệu làm việc không còn được tham chiếu.

Chỉ xóa nếu xác định được chắc chắn file thuộc ngày mục tiêu.

## 4. Các dữ liệu TUYỆT ĐỐI KHÔNG ĐƯỢC XÓA

- Video MP4 hoàn chỉnh.
- Kịch bản đã duyệt.
- File phụ đề cuối cùng.
- Thumbnail đã duyệt.
- URL nguồn báo chí.
- Thông tin tác giả và ngày xuất bản nguồn.
- Bằng chứng fact-check.
- Báo cáo nội dung đã sản xuất.
- Database SQLite và dữ liệu chống trùng.
- AGENTS.md, README.md.
- opencode.jsonc và toàn bộ cấu hình MCP.
- Agent, command, skill.
- Template Remotion.
- Fonts, music, assets dùng chung.
- File do người dùng tự tạo.

Không được xóa nguyên thư mục output, database, assets hoặc dự án.

Không dùng rm -rf trên các thư mục chưa xác định rõ.

Không xóa dữ liệu chỉ vì file cũ hoặc thời gian sửa đổi đã lâu.

## 5. Chế độ mặc định: DRY RUN

Nếu người dùng KHÔNG truyền --confirm:

- Không xóa bất kỳ dữ liệu nào.
- Liệt kê các file có thể xóa.
- Thống kê số file.
- Tính tổng dung lượng có thể giải phóng.
- Liệt kê các file được bảo vệ.
- Đưa ra câu lệnh xác nhận để người dùng chạy lại.

## 6. Chế độ xác nhận

Chỉ khi có tham số --confirm:

- Kiểm tra lại ngày.
- Kiểm tra lại đường dẫn.
- Kiểm tra từng file thuộc ngày cần xóa.
- Không đi theo symbolic link.
- Không xóa file nằm ngoài thư mục dự án.
- Không xóa dữ liệu dùng chung.
- Xóa từng file đã được xác định an toàn.
- Không xóa database hoặc dữ liệu lịch sử.

Nếu có bất kỳ file nào không xác định được quyền xóa, phải bỏ qua.

## 7. Báo cáo kết quả

Tạo báo cáo tại:

reports/cleanup/YYYY-MM-DD.md

Báo cáo gồm:

- Ngày được dọn.
- Thời gian thực hiện.
- Số file đã xóa.
- Dung lượng giải phóng.
- Các file bị bỏ qua.
- Những dữ liệu đã được bảo vệ.
- Lỗi nếu có.

Không được tuyên bố đã xóa nếu thao tác chưa thực sự thành công.

## 8. Kết quả cuối

Trình bày rõ:

CLEANUP COMPLETED hoặc DRY RUN COMPLETED.

Số lượng file.
Dung lượng giải phóng.
Dữ liệu còn được giữ lại.
Những mục chưa thể xử lý.
