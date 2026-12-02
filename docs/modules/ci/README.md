# Kiểm thử tự động trên GitHub

Workflow: [ci.yml](../../../.github/workflows/ci.yml). Chạy với mọi push, pull request và `workflow_dispatch`; không lọc nhánh hoặc đường dẫn. Mỗi cập nhật mới trên cùng ref hủy lượt cũ đang chạy.

## Các check

| Check | Nội dung |
| --- | --- |
| Build and unit tests | Java 21 / Maven toàn reactor, ArchUnit, CAS/FEFO, ledger/webhook, phân quyền và các test AI hiện có; Node 22, `npm ci`, `npm test`, Vite production build |
| Roles / access | Đơn hàng, giỏ hàng, hồ sơ/địa chỉ/mật khẩu, thanh toán/sổ cái: buyer/seller/admin, khách, tài khoản khóa, token/header giả mạo, truy cập chéo chủ sở hữu; kiểm tra sandbox tắt sau restart Payment |
| Roles / fulfillment | Seller tạo/gửi → admin duyệt → tồn ban đầu 0/đặt bị từ chối → nhập kho → buyer đặt/tra cứu → xác nhận/giao → tranh chấp/hoàn tiền; CAS trạng thái, tồn kho, chia 10/90, giảm giá, không nhập lại kho khi hoàn, replay không ghi sổ/trừ kho lần hai |

Hai job API lấy cùng bộ `quarkus-app` từ build đã đạt. Mỗi job dùng runner và Compose project riêng theo run ID/attempt, từ chối volume đã có dữ liệu hoặc cổng đang bận. Không cần `.env`, GitHub Secret, AI server, frontend server hay trình duyệt. Payment sandbox chỉ bật cho dữ liệu kiểm thử.

Runner [ci-role-tests.mjs](../../../infra/scripts/ci-role-tests.mjs) chờ health, schema và admin seed; giới hạn JVM 256 MiB/service, Node 1 GiB. Lỗi test/khởi động/timeout làm job thất bại. Cleanup dừng đúng các tiến trình và container do lượt chạy tạo; không xóa volume. Trên GitHub hosted runner, dữ liệu sẽ mất khi máy chạy được thu hồi.

## Xem lỗi và chạy lại

Mở [Actions / CI](https://github.com/tuannv05/AuraBeauty/actions/workflows/ci.yml), chọn lượt chạy rồi xem step bị đỏ. Artifact `java-test-reports` chứa Surefire report; `role-logs-access` / `role-logs-fulfillment` chứa log từng JVM, API suite và hạ tầng (giữ 7 ngày). Runtime trung gian giữ 1 ngày. Log build frontend nằm ngay trong step. Không tải database dump hay `.env`.

Chọn **Re-run all jobs** khi cần thử lại trên môi trường mới. Check đỏ phải được xử lý, không bỏ qua bằng `continue-on-error`.

Nếu muốn bắt buộc CI trước khi merge, người có quyền quản trị thêm ba check trong bảng trên vào branch ruleset của `main` sau khi workflow có lượt chạy đầu tiên. Workflow không tự thay đổi quy tắc repository.

## Chạy runner trên máy phát triển

Sau `mvn -T 1 -B -ntp package` và `npm --prefix frontend ci`, có thể chạy `node infra/scripts/ci-role-tests.mjs access --allow-local` hoặc thay `access` bằng `fulfillment`. Cần trên 3 GiB RAM trống và các cổng database/API trống; runner không tự dừng ứng dụng đang chạy. Mỗi lệnh tự chọn project mới. Không đặt `PAYMENT_WEBHOOK_SECRET` khi chạy suite.

## Giới hạn và xuất bản

Đây là kiểm thử API và hàm frontend, chưa bao gồm tương tác trình duyệt, ngân hàng hay hãng vận chuyển thật. Test CAS Java hiện có dùng mock repository; luồng API kiểm tra trạng thái tồn kho thực tế và xử lý replay, chưa phải kiểm thử tải cạnh tranh.

Khi xuất bản, các thay đổi backend/frontend, script hồi quy và workflow cần được commit/push cùng nhau để CI kiểm tra đúng bộ mã. Người dùng đã cho phép push cho lượt triển khai này. Xem [báo cáo kiểm chứng](verification.md) để phân biệt kết quả local và kết quả chạy trên GitHub.

Tham khảo cấu hình action: [checkout](https://github.com/actions/checkout), [setup-java](https://github.com/actions/setup-java), [setup-node](https://github.com/actions/setup-node), [upload-artifact](https://github.com/actions/upload-artifact), [download-artifact](https://github.com/actions/download-artifact). Workflow ghim theo commit SHA của các action chính thức.
