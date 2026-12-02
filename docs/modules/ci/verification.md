# Kết quả xác minh CI — 02/12/2026

Trạng thái kiểm chứng trước xuất bản: **verified locally**. Kết quả thực thi CI sau xuất bản xem tại [GitHub Actions](https://github.com/tuannv05/AuraBeauty/actions/workflows/ci.yml).

## Build và kiểm thử Java/frontend

- `mvn -o -T 1 -B -ntp package`: toàn reactor đạt, 121 test Java, không lỗi/bỏ qua; bao gồm ArchUnit, CAS/FEFO, ledger, webhook, phân quyền và AI. CI dùng cùng lệnh không có `-o` để tải dependency trên checkout mới.
- `npm --prefix frontend ci --dry-run --ignore-scripts`: lockfile hợp lệ. Lượt kiểm tra này dùng node_modules hiện có; CI thực hiện cài thật bằng `npm ci`.
- `npm --prefix frontend test`: 32 tình huống API hồ sơ trong 1 file test đạt.
- `npm --prefix frontend run build`: đạt; Vite vẫn cảnh báo chunk lớn, không che giấu cảnh báo.
- `actionlint 1.7.12 .github/workflows/ci.yml`, `node --check` cho runner và ba script, `git diff --check`: đạt.
- Gói tar runtime đủ sáu thư mục `quarkus-app` được tạo thử thành công (~306 MiB trước nén).

## Hồi quy phân quyền ba vai trò

`node infra/scripts/ci-role-tests.mjs access --allow-local`: **exit 0** trên Compose project mới `aura-ci-access-1796183593554`.

- Đơn hàng: 111 kiểm tra HTTP qua Gateway và trực tiếp Order; từ chối truy cập không làm đổi trạng thái/outbox.
- Giỏ hàng, hồ sơ, địa chỉ, mật khẩu, thanh toán, ledger: 238 kiểm tra HTTP và so sánh dữ liệu bảo vệ.
- Restart Payment với cấu hình mặc định: 7 kiểm tra API sandbox bị tắt; webhook không cấu hình secret bị từ chối.
- Cleanup dừng đủ bốn JVM và PostgreSQL riêng; không còn tiến trình giữ cổng.

## Hồi quy trọn luồng

`node infra/scripts/ci-role-tests.mjs fulfillment --allow-local`: **exit 0**, 124 kiểm tra HTTP cùng assertion SQL/Kafka/ledger, project mới `aura-ci-fulfillment-1796183659574`.

- Seller gửi sản phẩm, admin duyệt, SKU khởi tạo tồn 0; đặt bị 409 `INSUFFICIENT_STOCK`, không tạo đơn/thanh toán, kho không âm.
- Seller nhập 10, buyer đặt/thanh toán và tra cứu đúng/sai số điện thoại; kiểm tra chéo buyer/seller và khách.
- Xác nhận → giao → nhận; kho 10→9, reserved về 0, chia 10%/90%; phát lại giao hàng không trừ tồn thêm.
- Buyer khiếu nại, seller chuyển admin, admin hoàn; seller tự chấp nhận, admin từ chối, COD chưa thu tiền không được hoàn.
- Hoàn 180.000 tiền hàng sau mã giảm giá 20.000 trên 200.000, không gồm phí giao; không tự nhập lại kho; replay hoàn/giao sau hoàn không tạo thêm bút toán.
- Cleanup dừng đủ sáu JVM và PostgreSQL/MongoDB/Kafka riêng.

Tổng hai job: **480 kiểm tra HTTP** trong lượt cuối; số lượt poll có thể thay đổi theo tốc độ sự kiện.

## Điều kiện và giới hạn

Local: Windows, Java 22 biên dịch target 21, Node 24.15; CI cấu hình Ubuntu 24.04, Temurin 21, Node 22. Chưa có bằng chứng thực thi workflow trên runner GitHub; không coi kết quả local là lượt chạy GitHub.

Hai lỗi runner phát hiện khi thử trên Windows đã sửa: gọi Java qua JAVA_HOME để quản lý đúng JVM thay vì shim sinh tiến trình con; nhánh test sandbox kết thúc tự nhiên thay cho `process.exit(0)` gây lỗi libuv khi fetch còn handle. Sau sửa cả hai job đều exit 0. Log từng lần chạy dùng thư mục project riêng.

Chỉ kiểm thử API/hàm frontend; không khẳng định kiểm thử trình duyệt, thanh toán ngân hàng hoặc hãng vận chuyển thật. Test CAS Java hiện dùng mock repository.

Root vẫn chỉ có năm file được phép. SHA-256 Compose trước/sau: `CC2B8CFFEB7F134AD6D8B6ED317785DB3DB43742E4B6A8A4D4E6A5C49EA232CD`. Không sửa pom gốc, Compose hay mã Java trong lượt thiết lập CI.

Trước khi xuất bản: HEAD local và main remote đều `216bf6a`, remote chỉ có workflow động của Pages. Tài khoản CLI ban đầu chỉ có quyền READ. Sau đó người dùng đã cho phép push và xác thực lại CLI bằng `tuannv05`; kiểm tra quyền trả ADMIN, thử push dry-run thành công. Lượt xuất bản gồm cả các sửa lỗi/backend/frontend/test và workflow để CI kiểm tra đúng bộ mã này.

Log local ở `infra/test-output/ci-java-build.log`, `ci-frontend-build.log`, `ci-access-run.log`, `ci-fulfillment-run.log` và các thư mục `ci-aura-ci-*`; đều bị Git bỏ qua.

Đã khôi phục Compose project `infra` với dữ liệu gốc và đủ bảy service; health 8080–8086 và frontend 3000 đều HTTP 200. Payment chạy cấu hình mặc định sandbox tắt. Chỉ các container `infra` còn chạy, không còn hạ tầng CI chiếm cổng.
