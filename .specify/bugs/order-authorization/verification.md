# Kết quả sửa phân quyền đơn hàng
Ngày kiểm tra 01/12/2026. Trạng thái verified trong phạm vi API đơn hàng.

## Quyền đã áp dụng
| API | Buyer | Seller | Admin | Guest |
| --- | --- | --- | --- | --- |
| Đọc đơn tổng, danh sách kiện, hủy/hết hạn | Chủ đơn | 403 | Cho phép | 401 |
| Dòng hàng trong kiện | Chủ đơn | Chủ shop của kiện | Cho phép | 401 |
| Danh sách đơn của shop | 403 | Chủ shop được duyệt | Cho phép | 401 |
| Xác nhận, giao, từ chối kiện | 403 | Chủ shop của kiện | Cho phép | 401 |
| Xác nhận nhận kiện | Chủ đơn | Chủ shop của kiện | Cho phép | 401 |
| Danh sách đơn của tôi, đặt đơn | Access token hợp lệ | Theo tài khoản đăng nhập | Theo tài khoản đăng nhập | 401 |
| Tra cứu tóm tắt | Mã đơn và số điện thoại khớp | Như guest | Như guest | Mã đơn và số điện thoại khớp |

Order xác minh Bearer trực tiếp với Account, yêu cầu token ACCESS đã ký. Không sử dụng X-User-Id hoặc X-User-Roles do client gửi để quyết định quyền. Khi Account lỗi hoặc không truy cập được, thao tác bị từ chối với 503.

## Kiểm chứng
- Build reactor Account + Order và thư viện phụ thuộc thành công, giới hạn Maven 1 GiB và 1 luồng.
- 111 yêu cầu kiểm tra qua Gateway 8080 và trực tiếp Order 8084 đạt với buyer A/B, seller A/B, admin, guest.
- Bao gồm truy cập chéo đơn tổng, shop, dòng hàng, xác nhận/giao/nhận/từ chối/hủy/hết hạn, header giả, JWT sai và refresh token.
- MD5 ảnh chụp orders/sub_orders/outbox trước và sau các yêu cầu đọc hoặc bị từ chối giống nhau. Thao tác hợp lệ kiểm tra bằng fixture riêng.
- ArchUnit và OrderAccessTest đạt, tổng 2 test. Kiểm thử Account lỗi sử dụng HTTP server cục bộ trả 503 và kết nối bị ngắt.
- Bộ kiểm thử tạo dữ liệu trong Docker Compose project riêng aura-order-access-qa, dữ liệu dự án gốc được khôi phục khi kết thúc.

## Chạy lại
Khởi động PostgreSQL riêng bằng:
`docker compose -p aura-order-access-qa -f infra/docker-compose.yml up -d postgres`
Chạy Account, Order và Gateway trên các cổng quy định, trỏ vào PostgreSQL thử.
Chạy `node infra/scripts/check-order-access.mjs` từ root.
Script tự tạo tài khoản/đơn thử, có retry theo Retry-After của Gateway. Dừng dữ liệu thử và khôi phục project infra khi kết thúc.

Kiểm thử Java:
`mvn -o -T 1 -pl backend/order-service -am test "-Dtest=HexagonalArchitectureTest,OrderAccessTest" "-Dsurefire.failIfNoSpecifiedTests=false"`

## Giới hạn
Đây là kiểm chứng API, chưa thao tác giao diện. Quy tắc chuyển trạng thái và giao dịch nghiệp vụ được giữ theo hợp đồng hiện tại; đánh giá tính hợp lệ của mọi chuyển trạng thái là công việc tiếp theo. Cart, payment và các API hồ sơ có cơ chế xác thực riêng, cần rà trong giai đoạn bảo mật tiếp theo.
