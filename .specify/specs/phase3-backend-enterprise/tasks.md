# Tasks: Phase 3 — Backend Enterprise Hardening

- [x] **T3.1:** Thêm `RateLimiter` (theo IP/bucket, header `X-RateLimit-*`, HTTP 429) và RBAC `/api/admin/**`, `/api/products/admin/**`, `/api/ledger/summary` vào `api-gateway` -> `Verify: GatewayArchitectureTest + Buyer bị 403 trên admin API`.
- [x] **T3.2:** Thêm bảng `refresh_tokens`, `RefreshTokenRepository`, Rotation + Reuse Detection và `POST /api/auth/logout` trong `account-service` -> `Verify: replay refresh token cũ bị 401`.
- [x] **T3.3:** Thêm `ProductFeedbackRepository` (MongoDB `product_reviews` & `product_questions`) + endpoints GET/POST/PUT trong `catalog-service` -> `Verify: POST & GET reviews/questions trả 201 & 200`.
- [x] **T3.4:** Thêm `findExpiredActive`, `markExpiredAtomic`, Vert.x periodic timer `60s` và `POST /api/inventory/maintenance/release-expired` trong `inventory-service` -> `Verify: AtomicStockConcurrencyTest + endpoint trả 200`.
- [x] **T3.5:** Thêm `Idempotency-Key`, Voucher (`NEW10`, `AURA50K`, `FREESHIP`) dùng `BigDecimal` và dọn Outbox/ProcessedEvents 30 ngày (`QA-BE-04`) trong `order-service` -> `Verify: HexagonalArchitectureTest`.
- [x] **T3.6:** Tạo `WebhookSignatureVerifier` (domain thuần Java + unit test), xác thực HMAC-SHA256 & replay idempotency cho webhook + `/sandbox-sign` + Outbox cleanup 30 ngày trong `payment-service` -> `Verify: DoubleEntryLedgerTest + WebhookSignatureVerifierTest + live HMAC 401/200/DUPLICATE_IGNORED`.
