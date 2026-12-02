# Kiểm chứng xử lý đơn, hoàn tiền và tranh chấp
Ngày 02/12/2026. Trạng thái verified trong phạm vi API và sổ cái nội bộ.

## Kết quả nghiệp vụ
| Kịch bản | Kết quả |
| --- | --- |
| Seller tạo/gửi sản phẩm, admin duyệt, nhập kho, buyer thanh toán sandbox | Thành công qua Gateway và dữ liệu PostgreSQL/Mongo/Kafka riêng |
| Xác nhận → giao vận chuyển → đã nhận | Chuyển đúng thứ tự, thao tác sai thứ tự trả 409, gửi lại trạng thái đích không tạo sự kiện mới |
| Kho lúc giao | on_hand 10 → 9, reserved về 0. Phát lại sự kiện giao hàng với eventId mới không trừ lần hai |
| Buyer mở yêu cầu, seller chuyển cấp sàn, admin hoàn | OPEN → ESCALATED → REFUND_PENDING → REFUNDED, trạng thái lưu trong DB và đọc lại được |
| Seller trực tiếp chấp thuận | Hoàn thành qua Payment và sự kiện phản hồi |
| Admin bác yêu cầu | Dispute REJECTED, kiện trở về DELIVERED, không cho tiếp tục hoàn từ yêu cầu đã đóng |
| COD chưa thu tiền trực tuyến | Hoàn tiền bị chặn 409, không tạo khoản tiền giả |
| Hủy đơn COD sau xác nhận | Giải phóng cả giữ kho LOCKED, reserved về 0 |
| Quyết toán rồi hoàn tiền | Đảo 10%/90% đã ghi, hoàn phần tiền hàng về tài khoản buyer trong ledger |
| Phát lại yêu cầu hoàn và delivery sau refund | Không tăng bút toán/công nợ và không tăng tồn |
| Mã NEW10 trên 200.000đ tiền hàng | Trừ 20.000đ, hoàn đúng 180.000đ, phí vận chuyển nằm ngoài khoản hoàn |

## Kiểm tra quyền và dữ liệu
121 kiểm tra HTTP trong lượt chạy trọn luồng, kèm assert SQL/Kafka/sổ cái.
Bao gồm buyer A/B, seller A/B, admin và guest. Seller khác và buyer khác bị chặn xác nhận/giao/nhận/từ chối/hoàn kiện, danh sách toàn sàn chỉ admin, seller không được ra phán quyết admin.
Các yêu cầu bị từ chối không đổi trạng thái kiện, số tranh chấp hoặc số sự kiện outbox.
Một kiểm tra SQL/Kafka bổ sung phát lại delivery sau khi hoàn tiền xác nhận ledger không tạo lại payout.

## Thay đổi giao diện
Workspace đơn của seller/admin đọc API thật, có loading/empty/error/retry và khóa nút đang xử lý.
Thao tác hủy/từ chối/hoàn/phán quyết dùng hộp xác nhận cùng lý do.
Buyer theo dõi kiện, xác nhận nhận và gửi yêu cầu qua hàm frontend thực được kiểm tra trong script.
Bỏ vận đơn giả và thành công hoàn tiền chỉ dựa trên localStorage. Không hiển thị tiền đã chuyển qua ngân hàng khi chỉ ghi ledger.

## Kiểm chứng kỹ thuật
- Backend Order/Payment/Inventory package thành công.
- 12 Java test đạt gồm AtomicStockConcurrencyTest, FefoAllocationPolicyTest, ArchUnit Order/Payment, OrderAccessTest, PaymentAccessTest, WebhookSignatureVerifierTest, DoubleEntryLedgerTest.
- Frontend build production trong bộ nhớ thành công, 18 đầu ra.
- Inventory được bổ sung relay outbox, gửi Kafka xong mới đánh dấu SENT và retry khi lỗi.
- Chuyển trạng thái kiện, tranh chấp và outbox cùng transaction khóa dòng.
- Payment khóa theo đơn, dedup theo eventId và subOrderId, lưu quyết toán/hoàn và outbox trong cùng transaction.
- Giữ số on_hand/reserved khi chưa kiểm nhận hàng trả; không tự hoàn kho.
- Hash Compose vẫn CC2B8CFFEB7F134AD6D8B6ED317785DB3DB43742E4B6A8A4D4E6A5C49EA232CD.

## Cách chạy lại
Dừng các JVM của dự án và project infra trước khi dùng cổng dữ liệu cho QA.
Khởi động PostgreSQL/Mongo/Kafka bằng:
`docker compose -p aura-fulfillment-qa -f infra/docker-compose.yml up -d postgres mongo kafka`
Chạy Account, Catalog, Inventory, Order, Payment, Gateway trên cổng quy định. Riêng Payment trong QA dùng `-Dpayment.sandbox.enabled=true` trước `-jar`.
Chạy `node infra/scripts/check-fulfillment-disputes.mjs` từ root với NODE_OPTIONS=--max-old-space-size=1024, bảo đảm RAM trống >3 GiB.
Script tạo tài khoản/sản phẩm/đơn riêng và có chờ Retry-After của Gateway.
Kết thúc dừng project QA, khôi phục infra và các dịch vụ, Payment về cấu hình mặc định sandbox tắt.

## Phạm vi còn lại
Kiểm thử dùng API và hàm request của frontend, chưa điều khiển DOM trong trình duyệt.
Hoàn tiền hiện là bút toán nội bộ có trạng thái lưu thật, chưa tích hợp API hoàn tiền của ngân hàng/nhà cung cấp.
Giao hàng ghi nhận bàn giao/trạng thái trong hệ thống, chưa tạo vận đơn qua hãng vận chuyển.
Trạng thái master giữ PAID/CONFIRMED để thể hiện thanh toán, từng kiện là nguồn trạng thái vận hành.
Bút toán cũ không khớp phải được đối soát trước khi hoàn để tránh cộng/trừ nhầm tiền.
