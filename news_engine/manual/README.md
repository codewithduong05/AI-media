# Manual ticker fallback (editor-reviewed only)

Khi website nguồn đổi cấu trúc hoặc không fetch hợp lệ, biên tập viên có thể
tạo `fuel.json` / `gold.json` tại thư mục này với số liệu đã đối chiếu từ nguồn
chính thức. **Không tự động ghi bởi script.**

Mỗi file phải có `observedAt`, `fetchedAt`, `validUntil` (ISO 8601 có múi giờ),
`sourceName`, `sourceUrl` và các dòng sản phẩm kèm tên mặt hàng + đơn vị. Quá
`validUntil` → ticker tự ẩn. Không điền số liệu DEMO vào đây.
