# Luồng xử lý kiện hàng, hoàn tiền và tranh chấp
Ngày 01/12/2026.

## Hợp đồng
Người bán chỉ thao tác kiện thuộc shop của mình đã duyệt. Admin xem tất cả kiện và quyết định tranh chấp. Buyer mở yêu cầu cho kiện DELIVERED thuộc đơn của mình.
Lộ trình kiện PENDING hoặc READY_FOR_PROCESSING → CONFIRMED → SHIPPED → DELIVERED. Gửi lại cùng thao tác ở trạng thái đích trả kết quả hiện tại, không ghi thêm sự kiện. Thao tác trái thứ tự trả 409.
Confirm/ship/deliver/reject lưu trạng thái và outbox trên cùng transaction PostgreSQL, khóa dòng kiện để chặn cập nhật đồng thời.
Buyer mở tranh chấp: POST /api/orders/sub-orders/{id}/disputes với reason/evidence. Kiện chuyển RETURN_REQUESTED, tranh chấp OPEN.
Seller gửi cấp sàn: PUT /api/orders/disputes/{id}/escalate với reason → ESCALATED.
Seller chấp nhận hoàn: PUT /api/orders/sub-orders/{id}/refund với reason. Admin quyết định qua PUT /api/orders/disputes/{id}/resolve với decision REFUND hoặc REJECT và reason.
Quyết định REJECT khôi phục kiện DELIVERED và lưu lý do. Quyết định REFUND tạo REFUND_PENDING, chờ sự kiện từ Payment chuyển REFUNDED hoặc REFUND_FAILED.
Một tranh chấp duy nhất cho mỗi kiện. refundId ổn định chính là id tranh chấp. Retry khi REFUND_PENDING/REFUNDED không tạo thêm yêu cầu; khi REFUND_FAILED có thể gửi lại cùng refundId bằng event mới.
Chỉ hoàn tiền hàng ròng sau phân bổ giảm giá. Phí vận chuyển được giữ ngoài khoản hoàn. Số sub_orders.sub_total được checkout lưu đã là tiền ròng.
Đơn COD chưa ghi nhận khoản tiền trực tuyến trả 409 khi yêu cầu hoàn. Không tự tăng tồn khi hoàn tiền, cần bước kiểm nhận hàng trả riêng.
Cancel/expire chỉ cho đơn và kiện trước xuất kho, chưa trả tiền trực tuyến. Toàn bộ thay đổi và sự kiện giải phóng kho cùng transaction.

## Sự kiện
SubOrderConfirmed/SubOrderShipped/SubOrderRejected chứa orderId,subOrderId,shopId,subTotal và items gồm skuCode/quantity.
SubOrderDelivered chứa các định danh cùng subTotal tiền ròng để Payment quyết toán.
SubOrderRefundRequested chứa refundId và các định danh kiện/đơn/shop, subTotal/refundAmount và reason.
Payment phản hồi SubOrderRefunded hoặc SubOrderRefundFailed với refundId/subOrderId. Order chỉ cập nhật khi refundId trùng tranh chấp đang REFUND_PENDING, tránh replay hạ bậc trạng thái cuối.

## API đọc
GET /api/orders/admin/sub-orders dành admin.
GET /api/orders/disputes?shopId cho seller đúng shop hoặc admin. Không truyền shopId thì admin nhận toàn bộ, buyer nhận tranh chấp của mình.
Trạng thái master hiện giữ PAID/CONFIRMED để biểu thị thanh toán; trạng thái từng kiện thể hiện vận hành và hoàn tiền.
