# Kiểm tra chức năng người mua, người bán và quản trị sau khi dọn tệp

Ngày 30/11/2026, trên bản phát triển WebBanMP tại máy cục bộ. Chưa tìm thấy dấu hiệu các tệp đã dọn làm hỏng luồng nghiệp vụ. Có sai lệch giữa danh mục và kho trên dữ liệu đang chạy. Mã nguồn cũng cho thấy các luồng đặt hàng, tra cứu đơn và duyệt sản phẩm có thể hiển thị kết quả khác với trạng thái máy chủ.

## Kết quả kiểm tra trực tiếp

| Vai trò | Thao tác | Kết quả |
| --- | --- | --- |
| Cả ba | Đăng nhập bằng tài khoản mẫu, đọc hồ sơ của chính mình và đăng xuất | Cả ba nhận đúng nhóm quyền. Các yêu cầu đăng nhập, đọc hồ sơ và đăng xuất đều trả HTTP 200. |
| Người mua | Mở danh mục qua API, tìm “Anua”, đọc chi tiết sản phẩm và biến thể | Danh mục trả 383 sản phẩm đã công bố, tìm kiếm trả 14 kết quả. Đọc chi tiết và SKU mẫu thành công. Cả 840 đường dẫn ảnh riêng biệt bắt đầu bằng `/products/` trong dữ liệu kiểm tra đều có tệp ở `frontend/public`. |
| Người mua | Thêm một sản phẩm vào giỏ mẫu qua API, đọc lại rồi gỡ đúng dòng vừa thêm | HTTP 200 ở cả ba bước. Nội dung giỏ sau cùng khớp trước khi thử. API địa chỉ, hồ sơ da và lịch sử đơn đều phản hồi thành công. Tài khoản mẫu có lịch sử đơn trống. |
| Người bán | Đọc danh sách shop của mình, sản phẩm và đơn con của từng shop | Cả 6 shop đều trả HTTP 200 cho hai danh sách. Từng shop có từ 25 đến 29 sản phẩm. Danh sách đơn của cả 6 shop đều trống. |
| Admin | Xem danh sách shop chờ duyệt, sổ cái và số liệu tổng hợp | API trả 1 shop chờ duyệt và 6 bút toán. API tổng hợp trả HTTP 200. Cùng yêu cầu xem shop chờ duyệt, tài khoản người mua và người bán đều nhận HTTP 403 đúng quyền. |

## Phát hiện cần xử lý

1. **388 trong 607 SKU đang bán thiếu bản ghi tồn kho.** Đã đối chiếu toàn bộ mã biến thể riêng biệt của 383 sản phẩm đã công bố với cột `sku_code` trong bảng `inventory_db.stock_items`. Có 258 sản phẩm thiếu bản ghi kho cho tất cả biến thể. Hai mã `SKU-005-50ML` và `SKU-005-150ML` có trong Catalog nhưng Inventory trả HTTP 400, “SKU not found”. Hai mã đối chứng `SKU-BR-A38` và `SKU-BR-A39` trả HTTP 200 với 120 đơn vị mỗi mã. Thời điểm phát sinh sai lệch dữ liệu chưa xác định. [Xử lý truy vấn tồn kho](../../backend/inventory-service/src/main/java/com/cosmetics/inventory/application/InventoryService.java)
2. **Người mua có thể thấy đặt hàng thành công dù máy chủ từ chối.** Luồng thêm hàng trên giao diện cập nhật giỏ trong trình duyệt. Khi thanh toán, frontend gửi danh sách món trong thân yêu cầu, còn Order Service đọc giỏ đã lưu trong cơ sở dữ liệu và trả `CART_EMPTY` khi giỏ đó rỗng. Sau phản hồi HTTP lỗi, frontend vẫn có nhánh tạo mã `ORD-…` và trả kết quả thành công. Đây là phát hiện từ hai phía của mã nguồn. [Giỏ giao diện](../../frontend/src/components/BuyerZone.jsx#L155) · [Gửi đơn và xử lý phản hồi](../../frontend/src/api.js#L40874) · [Giỏ mà Order Service sử dụng](../../backend/order-service/src/main/java/com/cosmetics/order/application/OrderService.java#L119)
3. **Tra cứu đơn có thể bỏ sót đơn thật.** Hàm tra cứu tìm trong danh sách mẫu ở bộ nhớ của frontend. Đơn mô phỏng có thể mất khi tải lại trang. Với đơn do backend tạo, mô hình trả về trường `id`, còn màn hình kết quả đọc `orderId` và có thể hiển thị mã mặc định `ORD-982341`. [Hàm tra cứu](../../frontend/src/api.js#L41028) · [Màn hình kết quả](../../frontend/src/components/OrderResultView.jsx#L266) · [Dữ liệu đơn phía máy chủ](../../backend/order-service/src/main/java/com/cosmetics/order/adapter/out/persistence/OrderEntity.java#L8)
4. **Sản phẩm người bán gửi duyệt chưa đi đến màn hình admin.** Form người bán thêm sản phẩm vào state của chính màn hình rồi báo đã gửi. Admin mở một danh sách mẫu riêng và thao tác duyệt hoặc từ chối cũng chỉ cập nhật state. Hai phía chưa gọi API tương ứng trong các hàm này. [Gửi hồ sơ từ Seller](../../frontend/src/features/seller/ProductManagementViews.jsx#L117) · [Danh sách và thao tác duyệt của Admin](../../frontend/src/features/admin/AdminCatalogModerationViews.jsx#L11)

## Phạm vi và đối chiếu với đợt dọn

Bốn container hạ tầng đang dừng khi bắt đầu kiểm tra. Sau khi khởi động lại các container hiện có, cả bảy backend đều trả HTTP 200 và `UP`. Git cho thấy các nhánh xử lý đơn mẫu và cách lưu sản phẩm đang chờ duyệt đã có trong commit `c883075`. Danh sách tệp đã dọn không chứa các hàm này.

Quyền mở localhost bằng công cụ trình duyệt đã bị từ chối nên các kết quả trực tiếp ở trên là kết quả API và dữ liệu, chưa xác minh hành vi bằng thao tác nhấn trên giao diện. RAM khả dụng cũng dưới ngưỡng 3 GiB của dự án để chạy bộ kiểm thử tự động. Chưa thực hiện giao dịch đặt hàng, thanh toán, xuất kho, hoàn tiền hoặc khóa tài khoản.
