# Lộ Trình Phát Triển Toàn Diện — Aura Beauty Mall (WebBanMP)

> **Cập nhật:** 28/11/2026 | **Quyết định kiến trúc đã chốt:**
> 1. **AI/LLM Engine:** Google Gemini API (`gemini-2.5-flash` + `text-embedding-004`, tự fallback thông minh khi chưa cấu hình API key).
> 2. **Cổng thanh toán:** Sandbox mô phỏng chuẩn Webhook ký HMAC (`VietQR / MoMo / VNPay`) gắn trực tiếp Sổ cái kép `payment-service`.
> 3. **Thứ tự triển khai:** Tuần tự **Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5**.

---

## Tổng Quan 5 Giai Đoạn

| Phase | Trọng tâm | Tiêu chí hội tụ (Converge) |
| :--- | :--- | :--- |
| **Phase 1** | Sửa toàn bộ lỗi UI/UX + Thông tuyến Auth JWT (`FE ↔ Gateway`) & Hardening | 0 lỗi trắng màn hình, 0 `overflowX` ở `1440/1280/827/390`, 0 `401/500` sau khi login qua `:8080`, `GatewayRouter` strip header giả mạo. |
| **Phase 2** | Hiệu ứng động Haute Couture (GSAP/Motion/Lenis) + Lazy `HeroProductShowcaseSection` + Tách `MOCK_PRODUCTS` & `QA-FE-01..03` | 60 FPS, `CLS < 0.05`, bundle chính gọn nhẹ, kết nối catalog MongoDB 383 sản phẩm thật. |
| **Phase 3** | Hoàn thiện 7 Microservices Backend (`8080–8086`), Rate Limit, Refresh Rotation, CAS/FEFO worker, HMAC Payment Webhook, Outbox Cleanup (`QA-BE-04`) | `HexagonalArchitectureTest`, `AtomicStockConcurrencyTest`, `DoubleEntryLedgerTest`, k6 load test đạt chuẩn. |
| **Phase 4** | Nâng cấp `ai-advisor-service` (`8086`) lên Hybrid GraphRAG + Gemini `text-embedding-004` + `gemini-2.5-flash` SSE + Clinical Guardrails + Tool Calling | `Recall@5`, 0% bịa sản phẩm, 100% bắt xung đột INCI, stream SSE tra đơn/tồn kho thật. |
| **Phase 5** | Kiểm thử hội tụ toàn hệ thống (`/speckit-converge`) + Cập nhật `docs/api/openapi.yaml` | E2E Buyer → Split Order Saga → CAS → Escrow Ledger → Seller AWB → Admin Arbitrate. |
