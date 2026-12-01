# Tasks: Phase 2 — Motion, 3D PBR, Live Catalog & QA-FE-01..03

- [x] **T2.1:** Nâng cấp `gsapStudio.js` (`fromTo`), `HeroLipstick3DViewer.jsx` (WebGL fallback), `HeroProductShowcaseSection.jsx` (`IntersectionObserver` + `fromTo`), và gắn lazy vào `HomeView.jsx` -> `Verify: Puppeteer thấy #aura-hero-3d-showcase opacity=1 & canvas 500px`.
- [x] **T2.2:** Tinh chỉnh nút search mobile `<= 480px` trong `Navbar.jsx` thành icon kính lúp gọn -> `Verify: Puppeteer p2-home-390.png không cắt chữ`.
- [x] **T2.3:** Cấu hình `manualChunks` trong `vite.config.js` và lazy-load `SellerZone`, `AdminZone`, `AccountProfileView` trong `App.jsx` -> `Verify: dist/assets tách riêng các chunk vendor & portal`.
- [x] **T2.4:** Tạo `ErrorRecoveryCard.jsx`, nối `CatalogView.jsx` với `/api/products` (`QA-FE-02`), thêm timeout 15s ở `CheckoutView.jsx` (`QA-FE-01`), và thêm Confirm Modal Từ chối đơn có cảnh báo Sao Quả Tạ ở `OrderManagementViews.jsx` (`QA-FE-03`) -> `Verify: npm --prefix frontend run build + Puppeteer`.
