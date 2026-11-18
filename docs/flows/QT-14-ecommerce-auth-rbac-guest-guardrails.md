# 🏛️ ĐẶC TẢ NGHIỆP VỤ & KIẾN TRÚC QT-14: HOÀN THIỆN ĐĂNG KÝ / ĐĂNG NHẬP, LOẠI BỎ DEMO LOGIN & THIẾT LẬP RÀO CHẮN KHÁCH VÃNG LAI (GUEST GUARDRAILS & RBAC)

> **MÃ QUY TRÌNH**: `QT-14-ecommerce-auth-rbac-guest-guardrails`  
> **PHIÊN BẢN**: 1.0.0 | Ngày ban hành: 18/11/2026  
> **PHÂN HỆ**: Authentication & Identity, RBAC, Guest Gateways & Intent Resumption  
> **ÁP DỤNG**: Toàn bộ hệ thống Aura Beauty Mall (Frontend React 18 & Quarkus Account Service)

---

## 1. MỤC TIÊU & BỐI CẢNH
- **Hiện trạng**: Hệ thống có modal đăng nhập nhưng tồn tại 3 nút "Đăng nhập nhanh bằng tài khoản thử nghiệm" (1-Click Khách Mua / Người Bán / Quản Trị Viên) làm mất tính thực tế của một sàn thương mại điện tử chuyên nghiệp. Đồng thời, khách vãng lai chưa đăng nhập vẫn có thể thêm hàng vào giỏ hoặc mở một số công cụ độc quyền mà không có rào chắn bảo vệ.
- **Mục tiêu chuẩn hóa**:
  1. **Loại bỏ hoàn toàn** tính năng 1-Click bypass đăng nhập thử nghiệm.
  2. **Hoàn thiện luồng Đăng ký & Đăng nhập chuẩn**: Xác thực mật khẩu thực tế, kiểm tra định dạng email/SĐT, đo độ mạnh mật khẩu, phân luồng đăng ký Người Bán (Shop) và Khách Mua (Buyer).
  3. **Thiết lập cơ chế Guest Guardrails & Intent Resumption**: Khách vãng lai xem hàng tự do, nhưng khi thực hiện hành động giao dịch hoặc sử dụng công cụ AI / Virtual Try-On, hệ thống sẽ yêu cầu đăng nhập và tự động tiếp tục tác vụ dang dở ngay sau khi đăng nhập thành công.
  4. **RBAC nghiêm ngặt**: Khách mua không thể vào trang Quản trị hay Kênh Người bán; Đăng xuất an toàn dọn dẹp phiên làm việc.

---

## 2. MA TRẬN PHÂN QUYỀN (RBAC MATRIX)

| Tính năng / Vùng giao diện | Khách vãng lai (Guest) | Khách Mua (BUYER) | Người Bán (SELLER) | Quản Trị Viên (ADMIN) |
| :--- | :---: | :---: | :---: | :---: |
| Xem trang chủ, duyệt danh mục, tìm kiếm | ✅ Cho phép | ✅ Cho phép | ✅ Cho phép | ✅ Cho phép |
| Xem chi tiết sản phẩm, xem đối tác thương hiệu | ✅ Cho phép | ✅ Cho phép | ✅ Cho phép | ✅ Cho phép |
| Thêm vào giỏ hàng (`onAddToCart`) | 🔒 Yêu cầu Đăng nhập | ✅ Cho phép | ✅ Cho phép | ✅ Cho phép |
| Mua ngay & Thanh toán (`/checkout`) | 🔒 Yêu cầu Đăng nhập | ✅ Cho phép | ✅ Cho phép | ✅ Cho phép |
| Trợ lý AI Da Liễu & CSKH (`SupportChat`) | 🔒 Yêu cầu Đăng nhập | ✅ Cho phép | ✅ Cho phép | ✅ Cho phép |
| Thử son 3D PBR & AR Virtual Try-On | 🔒 Yêu cầu Đăng nhập | ✅ Cho phép | ✅ Cho phép | ✅ Cho phép |
| Máy quét da AI Face Scanner | 🔒 Yêu cầu Đăng nhập | ✅ Cho phép | ✅ Cho phép | ✅ Cho phép |
| Bài trắc nghiệm da liễu (Skin Quiz) | 🔒 Yêu cầu Đăng nhập | ✅ Cho phép | ✅ Cho phép | ✅ Cho phép |
| Thẻ hội viên VIP Aura Beauty Pass | 🔒 Yêu cầu Đăng nhập | ✅ Cho phép | ✅ Cho phép | ✅ Cho phép |
| Kênh Quản Trị Gian Hàng (`/seller`) | ❌ Chặn (403) | ❌ Chặn (Cần ĐK Shop) | ✅ Toàn quyền Shop | ✅ Xem kiểm toán |
| Kênh Quản Trị Sàn Aura Mall (`/admin`) | ❌ Chặn (403) | ❌ Chặn (403) | ❌ Chặn (403) | ✅ Toàn quyền Sàn |

---

## 3. CƠ CHẾ RÀO CHẮN THÔNG MINH (SEAMLESS GUEST GUARDRAILS & INTENT RESUMPTION)

```mermaid
flowchart TD
    GuestAction["Khách vãng lai bấm: Thêm giỏ / AI Chat / AR Try-On / Quiz"] --> CheckAuth{"Đã đăng nhập chưa?"}
    CheckAuth -- "Đã đăng nhập" --> ExecuteAction["Thực thi hành động ngay lập tức"]
    CheckAuth -- "Chưa đăng nhập (Guest)" --> SaveIntent["Lưu pendingIntent (action, product, variant, modal)"]
    SaveIntent --> ShowToast["Bật Toast thông báo lịch sự & lý do"]
    ShowToast --> OpenAuthModal["Mở AuthModal (Tab Đăng Nhập / Đăng Ký)"]
    OpenAuthModal --> UserAuths{"Người dùng Đăng nhập / Đăng ký"}
    UserAuths -- "Thất bại / Đóng modal" --> ClearIntent["Hủy intent hoặc giữ trạng thái chờ"]
    UserAuths -- "Thành công" --> ResumeIntent["Tự động hoàn tất pendingIntent (Tự thêm vào giỏ / Tự mở AR)"]
    ResumeIntent --> WelcomeUser["Thông báo chào mừng & hiển thị trạng thái đã đăng nhập"]
```

---

## 4. CHI TIẾT CÁC ĐIỂM CAN THIỆP PHẪU THUẬT (SURGICAL PLAN)

1. **`frontend/src/components/AuthModal.jsx`**:
   - Xóa bỏ triệt để đoạn `handleQuickDemoLogin` và khu vực 3 nút đăng nhập nhanh.
   - Thêm tab "Quên mật khẩu" hoặc luồng reset OTP thân thiện.
   - Hoàn thiện form Đăng nhập (hỗ trợ Email hoặc Số điện thoại + Password).
   - Hoàn thiện form Đăng ký (đo độ mạnh password, xác nhận mật khẩu, thông tin shop nếu là Seller).
   - Thêm phần gợi ý tài khoản hệ thống (dưới dạng text hướng dẫn mẫu thanh lịch cho người dùng kiểm thử biết thông tin tài khoản hợp lệ).

2. **`frontend/src/api.js`**:
   - Quản lý danh sách tài khoản đã đăng ký (tích hợp `localStorage` để khi người dùng đăng ký mới, họ có thể đăng nhập lại ngay lập tức bằng đúng thông tin vừa tạo mà không bị mất).
   - Xác thực mật khẩu thực tế (so sánh hash/mật khẩu khớp mới cấp token).
   - Khởi tạo 3 tài khoản chuẩn của hệ thống:
     - Khách Mua: `buyer@cosmetics.com` / `buyer123456`
     - Người Bán: `seller@cosmetics.com` / `seller123456`
     - Quản Trị Viên: `admin@cosmetics.com` / `admin123456`

3. **`frontend/src/App.jsx`**:
   - Tạo state `pendingIntent` để lưu trữ hành động người dùng muốn thực hiện trước khi bị chặn bởi Auth Modal.
   - Bọc Guardrail cho: `handleAddToCart`, `openModal('try-on')`, `openModal('skin-scanner')`, `openModal('quiz')`, `openModal('beauty-pass')`, `openModal('cart')`, `onOpenAiChat`.
   - Bảo vệ URL View: Nếu khách vãng lai cố vào `view === 'checkout'` hoặc `view === 'cart'` hoặc `view === 'seller'` hoặc `view === 'admin'` -> Tự động chuyển hướng về `home` và mở `AuthModal` kèm thông báo.
   - Trong `handleLoginSuccess`: Tự động tiếp tục `pendingIntent` nếu có.

4. **`frontend/src/components/SupportChat.jsx`**:
   - Kiểm tra `user`: Khi khách vãng lai click vào biểu tượng Trợ lý AI da liễu -> Kích hoạt Guardrail nhắc nhở đăng nhập thay vì mở chat vô danh.

5. **`frontend/src/components/Navbar.jsx`**:
   - Khi chưa đăng nhập: Hiển thị nút "Đăng Nhập / Đăng Ký" nổi bật, không có avatar rác.
   - Khi đã đăng nhập: Hiển thị avatar thật, tên người dùng, huy hiệu Role (`Khách Mua`, `Chủ Shop`, `Quản Trị Viên`), menu tài khoản và nút Đăng Xuất rõ ràng.
