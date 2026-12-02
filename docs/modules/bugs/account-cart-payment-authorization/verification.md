# Kiểm chứng phân quyền giỏ hàng, hồ sơ và thanh toán
Ngày 01/12/2026. Kết quả verified trong phạm vi kiểm tra API và xử lý lỗi frontend.

## Ma trận quyền
| Tính năng | Buyer, seller, admin | Guest hoặc JWT lỗi |
| --- | --- | --- |
| Giỏ hàng | Giỏ của tài khoản đăng nhập, không có override sang giỏ khác | 401 |
| Hồ sơ, đổi mật khẩu, hồ sơ da, sổ địa chỉ | Tài khoản của chính mình; địa chỉ ngoài tài khoản trả 403 | 401 |
| Đọc thanh toán, QR | Buyer chủ đơn và admin; tài khoản khác trả 403 | 401 |
| Sổ cái | Admin; buyer/seller trả 403 | 401 |
| Mock-pay, ký webhook sandbox | Admin cùng cờ sandbox bật; mặc định trả 404 cho admin | 401 |
| Webhook công khai | Chữ ký hợp lệ, số tiền khớp bản thanh toán tồn tại | 401 sai chữ ký; 503 chưa cấu hình secret |

Account xác minh chữ ký và loại ACCESS, đọc trạng thái ACTIVE và vai trò hiện tại từ DB. Header X-User-Id/X-Buyer-Id/X-User-Roles không cấp quyền. Body userId của hồ sơ da không đổi chủ dữ liệu.
Order và Payment xác minh qua Account/Order bằng HTTP bất đồng bộ, từ chối khi không xác minh được.
Địa chỉ được kiểm tra chủ trước khi cập nhật tất cả cờ mặc định.
QR lấy tiền và phương thức từ đơn đã lưu. Mock-pay không tự tạo khoản thanh toán 500.000 giả. Callback tuần tự gửi lại không tạo thêm bút toán trong ca đã thử.
Frontend hồ sơ không trả thành công giả khi API từ chối/mất mạng. Nút người mua kiểm tra trạng thái thật thay cho tự xác nhận chuyển khoản.

## Kết quả
- 238 kiểm tra HTTP qua Gateway cùng cổng Account 8081, Order 8084, Payment 8085. Buyer A/B, seller A/B, admin, guest, refresh, JWT sai, header giả.
- 7 kiểm tra cấu hình mặc định sandbox tắt, gồm không cho ký/mô phỏng và từ chối callback khi chưa cấu hình secret.
- 111 kiểm tra phân quyền đơn hàng chạy lại đạt.
- Chụp dữ liệu users/user_addresses/cart_items/payments/ledger_entries/outbox trước và sau nhóm yêu cầu trái quyền. Dữ liệu khớp.
- Kiểm thử đổi mật khẩu giả header chỉ ảnh hưởng tài khoản của token. Tài khoản khác vẫn đăng nhập bằng mật khẩu cũ. Hồ sơ da gắn đúng userId.
- Kiểm thử khóa tài khoản và thu hồi quyền admin trong DB có hiệu lực dù access token cũ còn hạn.
- 32 kiểm tra frontend profile API trả lỗi cho 401/403/500/mất mạng, đạt.
- 10 kiểm thử Java đạt gồm ArchUnit Account/Order/Payment, OrderAccessTest, PaymentAccessTest và WebhookSignatureVerifierTest.
- Backend package thành công. Frontend production build trong bộ nhớ thành công, 18 đầu ra.
- Kiểm tra bằng dữ liệu PostgreSQL riêng của Compose project aura-order-access-qa. Sau đó khôi phục project infra và bảy dịch vụ.

## Chạy lại
1. Dừng dịch vụ dự án trước khi chuyển cổng 5432 sang PostgreSQL QA.
2. Khởi động bằng `docker compose -p aura-order-access-qa -f infra/docker-compose.yml up -d postgres`.
3. Chạy Account/Order/Payment/Gateway trên cổng quy định. Trong lượt sandbox, truyền riêng Payment `-Dpayment.sandbox.enabled=true` trước `-jar`.
4. Chạy `node infra/scripts/check-account-cart-payment-access.mjs`.
5. Khởi động lại riêng Payment theo cấu hình mặc định, chạy `node infra/scripts/check-account-cart-payment-access.mjs --sandbox-disabled`.
6. Chạy `node infra/scripts/check-order-access.mjs` và `node frontend/tests/profile-api.test.mjs`.
7. Dừng PostgreSQL QA và khôi phục project infra.

Java test dùng Maven một luồng, MAVEN_OPTS=-Xmx1g:
`mvn -o -T 1 -pl backend/account-service,backend/order-service,backend/payment-service -am test "-Dtest=HexagonalArchitectureTest,OrderAccessTest,PaymentAccessTest,WebhookSignatureVerifierTest" "-Dsurefire.failIfNoSpecifiedTests=false"`

## Cấu hình và giới hạn
Mặc định payment.sandbox.enabled=false. Muốn nhận callback môi trường thật, cấu hình PAYMENT_WEBHOOK_SECRET bằng cơ chế secret của môi trường vận hành.
Kiểm tra này chưa thao tác trực tiếp giao diện. Tích hợp nhà cung cấp thanh toán thực và tính nguyên tử của nhiều webhook đến đồng thời cần kiểm chứng ở giai đoạn nghiệp vụ thanh toán. Đăng nhập dự phòng frontend nằm ngoài phạm vi sửa lượt này.
