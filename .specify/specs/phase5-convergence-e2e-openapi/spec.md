# Spec: Phase 5 — Kiểm Thử Hội Tụ Toàn Hệ Thống (`/speckit-converge`) & OpenAPI 3.0.3

- **Actor:** Buyer, Seller, Admin, API Gateway (`8080`), 7 Quarkus Microservices (`8080–8086`), Frontend Vite (`3000`).
- **Trigger:** Lệnh `/speckit-converge` sau khi hoàn thành Phase 1–4.
- **Outcome:**
  1. [docs/api/openapi.yaml](file:///d:/A_javaFW/WebBanMP/docs/api/openapi.yaml) phản ánh đầy đủ hợp đồng API v2.0.0 cho toàn bộ 7 Quarkus Microservices (Auth Rotation/Logout, Catalog Feedback, Inventory FEFO Worker, Split Order Idempotency/Voucher, Payment HMAC Webhook/Escrow/Ledger 10%/90%, Hybrid GraphRAG SSE).
  2. Luồng **E2E Multi-Role Saga** chạy thông suốt qua Gateway `8080`: Buyer đặt đơn tách 2 Shop dùng `Idempotency-Key` + voucher `AURA50K` → Webhook `VIETQR` ký HMAC-SHA256 + chống phát lại → Seller `Confirm → Ship → Deliver` → Kafka Outbox hạch toán Sổ cái kép `10%/90%` → Admin kiểm tra `/api/ledger/summary` → AI Advisor SSE gọi tool tra đơn hàng & bắt xung đột INCI.
  3. Toàn bộ 7 module backend pass `mvn -T 1 test`, frontend pass `npm --prefix frontend run build`, `pom.xml` & `infra/docker-compose.yml` giữ nguyên SHA-256 (Zero-Breakage), Root sạch rác 100%, chốt trạng thái **`Converged`**.
