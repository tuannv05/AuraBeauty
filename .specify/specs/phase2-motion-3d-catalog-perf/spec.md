# Spec: Phase 2 — Haute Couture Motion, 3D PBR Showcase, Live Catalog & QA-FE-01..03

## 1. Mục tiêu
Nâng cấp trải nghiệm chuyển động 60 FPS không kẹt `opacity: 0`, tích hợp khu trình diễn son 3D PBR trên trang chủ theo cơ chế lazy-load, nối `CatalogView` với dữ liệu thật `/api/products` (383 sản phẩm MongoDB), tối ưu phân mảnh bundle Vite, tinh chỉnh nút tìm kiếm mobile `390px`, và đóng toàn bộ backlog `QA-FE-01`, `QA-FE-02`, `QA-FE-03`.

## 2. Yêu cầu kỹ thuật
1. **Motion Safety (`gsapStudio.js`, `HeroProductShowcaseSection.jsx`):** Dùng `gsap.fromTo` với `clearProps: 'transform,opacity'` và `IntersectionObserver` fallback + tôn trọng `prefers-reduced-motion`, đảm bảo 0% phần tử bị kẹt `opacity: 0`.
2. **Hero 3D PBR Showcase (`HeroLipstick3DViewer.jsx`, `HomeView.jsx`):** Bọc `WebGLRenderer` trong `try/catch` có giao diện fallback sang ảnh son nếu trình duyệt không hỗ trợ WebGL; lazy-mount `HeroProductShowcaseSection` giữa Act 1 và Act 2 của `HomeView.jsx`.
3. **Navbar `390px` Search Pill (`Navbar.jsx`):** Ở `<= 480px`, hiển thị icon kính lúp gọn thay chữ `"Tìm kiếm"` bị cắt cạnh.
4. **Bundle Code-Splitting (`vite.config.js`, `App.jsx`):** Tách `vendor-react`, `vendor-motion`, `vendor-3d`, `vendor-icons`, `vendor-charts` và lazy-load `SellerZone`, `AdminZone`, `AccountProfileView`.
5. **Live Catalog & `QA-FE-02` (`ErrorRecoveryCard.jsx`, `CatalogView.jsx`):** Tải danh mục thật từ `/api/products` với fallback an toàn sang `MOCK_PRODUCTS`, hiển thị thẻ `ErrorRecoveryCard` có nút **Thử lại** khi đồng bộ thất bại.
6. **`QA-FE-01` (`CheckoutView.jsx`):** Timeout fallback `15s` tự động mở khóa `isSubmitting` và thông báo thân thiện.
7. **`QA-FE-03` (`OrderManagementViews.jsx`):** Confirm Modal chi tiết khi Seller từ chối/hủy đơn (bắt buộc chọn/nhập lý do + cảnh báo cộng `+1` điểm Sao Quả Tạ & tỷ lệ NFR).
