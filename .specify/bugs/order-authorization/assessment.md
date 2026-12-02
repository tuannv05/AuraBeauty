# Phân quyền đơn hàng
Ngày 01/12/2026. Phạm vi sửa được chủ dự án cho phép đối với mã Java.
## Bằng chứng
OrderController từng đọc đơn, đơn con và hủy/hết hạn chỉ bằng UUID. X-User-Id thiếu có thể chọn buyer mặc định.
## Hợp đồng
Mọi API riêng phải xác minh chữ ký access token qua Account. Header định danh do client gửi không quyết định quyền.
Buyer đọc đơn của mình, danh sách kiện, dòng hàng, hủy/hết hạn của mình và xác nhận nhận kiện thuộc đơn.
Seller đọc dòng hàng và danh sách đơn con của shop đã được duyệt thuộc mình, xác nhận/giao/từ chối kiện đó.
Admin đọc và thao tác hỗ trợ trên đơn. Guest chỉ tra cứu bản tóm tắt bằng mã đơn cùng số điện thoại.
Truy cập chéo trả 403. Thiếu hoặc sai JWT/refresh token trả 401. Account lỗi trả 503 và không đổi dữ liệu.
## Thực hiện và kiểm chứng
1. Bổ sung identity xác minh ACCESS, helper quyền ở Order và dùng lại kiểm tra shop của Account.
2. Kiểm tra quyền trước khi gọi nghiệp vụ, bỏ buyer mặc định.
3. Test qua Gateway và trực tiếp Order với buyer A/B, seller A/B, admin, guest, JWT giả, refresh, header giả.
4. So sánh orders/sub_orders/outbox trước và sau tất cả thao tác bị từ chối.
5. Đóng gói và chạy ArchUnit. Khôi phục môi trường dữ liệu gốc sau kiểm thử riêng.
