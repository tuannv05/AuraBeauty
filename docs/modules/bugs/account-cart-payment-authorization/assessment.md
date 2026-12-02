# Phân quyền giỏ hàng, thanh toán, hồ sơ
Ngày 01/12/2026. Chủ dự án cho phép sửa Java trong phạm vi và kiểm thử ba vai trò.
## Phát hiện
CartController tin X-User-Id/X-Buyer-Id và có buyer mặc định. UserController/ShopController tin header trước Bearer. PaymentController/LedgerController chưa bảo vệ đầy đủ các phương thức đọc/ghi.
## Hợp đồng sửa
Giỏ, hồ sơ, địa chỉ, mật khẩu, hồ sơ da chỉ thao tác trên tài khoản ACCESS token đã ký. Header giả không thay chủ thể. Địa chỉ phải thuộc người dùng.
Buyer sở hữu đơn và admin đọc thanh toán/QR, số tiền QR do máy chủ lấy từ đơn.
Mock-pay và ký webhook sandbox chỉ admin khi payment.sandbox.enabled=true. Mặc định tắt. Webhook thật vẫn yêu cầu chữ ký hợp lệ và chống gửi lặp.
Sổ cái chỉ admin đọc. Seller và buyer khác không đọc thanh toán hoặc tài chính của đơn khác.
Khi không xác minh được danh tính/chủ đơn, từ chối và giữ dữ liệu.
## Kiểm chứng
Test Gateway và từng cổng dịch vụ với buyer A/B, seller A/B, admin, guest, JWT lỗi, refresh token và header giả.
Chụp trạng thái giỏ, hồ sơ, địa chỉ, đơn, thanh toán, ledger, outbox để so sánh các yêu cầu trái quyền.
Chạy lại regression phân quyền Order và ArchUnit. Môi trường QA riêng, khôi phục dữ liệu gốc sau test.
