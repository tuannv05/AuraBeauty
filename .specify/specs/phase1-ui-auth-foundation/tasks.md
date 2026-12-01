# Tasks: Phase 1 — UI Audit Fixes & Auth JWT Bridge

- [x] **T1.1:** Hoàn thiện tab `Hỏi & Đáp` trong `frontend/src/components/ProductDetailView.jsx` -> `Verify: npm --prefix frontend run build` + Puppeteer `pdp-faq` có text > 200 ký tự (`len: 682`, `afterSubmit: true`).
- [x] **T1.2:** Sửa responsive Navbar 1440/1280/827/390 trong `frontend/src/components/Navbar.jsx` -> `Verify: Puppeteer search height 28-31px, 7/7 nav items visible at 1280px, overflowX=false at 390px`.
- [x] **T1.3:** Sửa Hero mobile & catalog lookup trong `frontend/src/components/HomeView.jsx` -> `Verify: mobile scrollWidth === 390, HERO slides resolve exact product`.
- [x] **T1.4:** Sửa `SupportChat.jsx`, `SkinTypePopup.jsx`, `SellerZone.jsx`, `AdminOrderDisputeViews.jsx` -> `Verify: 0 Seller overflowX, 0 Admin disputes React key console warning`.
- [x] **T1.5:** Cập nhật `frontend/src/api.js` gửi JWT Bearer + không lưu plaintext password; hardening `GatewayRouter.java` strip spoofed `X-User-*` headers -> `Verify: mvn -T 1 test package -pl backend/api-gateway`, API live check 401 khi giả mạo và 200 khi có JWT thật.
