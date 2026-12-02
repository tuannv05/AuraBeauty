# CI kiểm tra ba vai trò

## Phạm vi và tiêu chí nghiệm thu
Actor: người cập nhật repository. Trigger: push, pull request hoặc chạy thủ công.
Outcome: build và mọi bộ hồi quy đã triển khai phải đạt; lỗi trả exit code khác 0.

- Build toàn bộ Maven reactor, chạy test Java (bao gồm ArchUnit, CAS, ledger, phân quyền), test frontend và build Vite.
- Hai job độc lập dùng runtime từ chính build đó: phân quyền đơn/giỏ/thanh toán/hồ sơ; luồng seller gửi sản phẩm → admin duyệt → nhập kho → buyer đặt đơn → giao/hoàn/tranh chấp.
- Kiểm tra mặc định sandbox thanh toán tắt. Không dùng secret hoặc dữ liệu thật, không chạy trình duyệt.
- Chờ health, schema và tài khoản seed; PostgreSQL/Mongo/Kafka mới cho từng lần chạy. Giữ nguyên Compose và cổng.
- Timeout, giới hạn heap, chỉ dừng các tiến trình/container do lượt chạy tạo. Lưu log và Surefire report kể cả thất bại.
- Push/PR có test thất bại phải đỏ; không continue-on-error, không lọc đường dẫn làm mất lượt kiểm tra.

## Thực hiện
1. Thêm workflow `.github/workflows/ci.yml` và runner `infra/scripts/ci-role-tests.mjs`.
2. Cho ba script API nhận `AURA_QA_PROJECT`, giữ mặc định cũ để tương thích.
3. Thêm lệnh npm test và tài liệu vận hành. Kiểm tra workflow bằng actionlint, cú pháp Node và chạy lại các bộ test phù hợp.
4. Báo rõ kết quả local và kết quả chạy trên GitHub. Người dùng đã cho phép push cho lượt triển khai CI này; đăng nhập tài khoản có quyền ghi, xuất bản và theo dõi lượt chạy đầu tiên.

## Giới hạn
Kiểm thử ở mức API/hàm frontend; chưa kiểm thử tương tác trình duyệt, ngân hàng hoặc hãng vận chuyển thật. Branch protection cần quyền quản trị và chỉ cấu hình sau khi workflow được xuất bản.
