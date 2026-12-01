# Spec: Phase 1 — UI Audit Fixes & Auth JWT Bridge

## 1. Mục tiêu
Khắc phục triệt để các lỗi giao diện, tràn khung responsive, tab trống và đứt gãy xác thực JWT giữa Frontend (`:3000`), API Gateway (`:8080`) và Account Service (`:8081`).

## 2. Yêu cầu chức năng & bảo mật
1. **Tab `Hỏi & Đáp` (`ProductDetailView.jsx`):** Hiển thị danh sách hỏi đáp theo sản phẩm dạng accordion + form gửi câu hỏi có validation và trạng thái chống double-submit.
2. **Navbar (`Navbar.jsx`):** Nút `Tìm kiếm` luôn trên 1 dòng; tại `1280px` hiển thị trọn vẹn `THƯƠNG HIỆU`, `GƯƠNG AR VTO`, `SOI DA AI` không cắt chữ; tại `827px` không đè chữ; tại `390px` `overflowX = false`.
3. **Hero Mobile & Tra cứu (`HomeView.jsx`):** Ảnh chai nước hoa không đè tiêu đề/nút ở `< 640px`; khung nền parallax không tràn ngang; nút `MUA NGAY` và `THỬ MÀU AR ONLINE` tìm trên toàn danh mục `getEnrichedCatalog(MOCK_PRODUCTS)`.
4. **SupportChat (`SupportChat.jsx`):** Không che nút `Tiến hành thanh toán` ở Cart/Checkout; di chuyển lên trên bottom-nav ở mobile `<= 768px`; có nút đóng preview `×` và tự ẩn sau 5s.
5. **SkinTypePopup & SellerZone & Admin Disputes:** Popup cuộn được trên viewport thấp (`maxHeight: 88vh`); `SellerZone` có `min-w-0` + `overflow-x-hidden` hết `overflowX`; `AdminOrderDisputeViews` dùng key duy nhất xác định (`disp.disputeId || disp.id`) và `ord.subOrderId || ord.orderId`.
6. **Auth JWT Bridge & Gateway Hardening (`api.js` + `GatewayRouter.java`):**
   - `getAuthHeaders(user)` gửi `Authorization: Bearer <accessToken>` khi có token.
   - `apiLogin` / `apiRegister` chuẩn hóa trường `id`/`userId`, `name`/`fullName`, **không lưu plaintext password vào `localStorage`**.
   - `GatewayRouter.java` loại bỏ mọi header `X-User-Id`, `X-User-Email`, `X-User-Roles`, `X-User-Role` do client tự gửi lên trước khi gắn claim đã giải mã từ JWT.
