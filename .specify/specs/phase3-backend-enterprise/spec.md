# Spec: Phase 3 — Backend Enterprise Hardening (6 Microservices)

## 1. Mục tiêu
Hoàn thiện 6 dịch vụ nền tảng (`api-gateway`, `account-service`, `catalog-service`, `inventory-service`, `order-service`, `payment-service`) đạt chuẩn TMĐT doanh nghiệp: Rate Limiter & RBAC tại Gateway, Refresh Token Rotation/Revocation, MongoDB Persistence cho Reviews & Q&A, Worker nhả giữ kho hết hạn, Order `Idempotency-Key` + Voucher engine, Payment Webhook HMAC-SHA256 chống replay, và dọn dẹp Outbox/ProcessedEvents quá 30 ngày (`QA-BE-04`).

## 2. Yêu cầu kỹ thuật & Bất biến
- `domain/` trong mọi service giữ 100% thuần Java 21 (pass `HexagonalArchitectureTest` / `GatewayArchitectureTest`).
- 100% Reactive Non-blocking (`PgPool`, `ReactiveMongoClient`, `Vert.x`, `Mutiny`/`Reactor`); tiền tệ dùng `BigDecimal`.
- Mọi endpoint Admin trả `HTTP 403` cho non-admin; `X-RateLimit-Limit` & `X-RateLimit-Remaining` xuất hiện trên mọi response qua `:8080`.
- `POST /api/payments/webhook/{gateway}` yêu cầu chữ ký `X-Aura-Signature` hợp lệ (`401` nếu sai) và chống xử lý lặp khi trùng `X-Webhook-Event-Id` (`DUPLICATE_IGNORED`).
