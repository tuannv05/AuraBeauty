# Báo Cáo Hội Tụ Hệ Thống (`/speckit-converge`) — Aura Beauty Mall (WebBanMP)

- **Trạng thái:** **`Converged`**
- **Ngày nghiệm thu:** `2026-11-28`
- **Kiến trúc:** React 18 + Vite 5 (`:3000`) ↔ API Gateway Vert.x Reactive (`:8080`) ↔ 6 Microservices Quarkus 3.15 Reactive (`:8081–:8086`) ↔ PostgreSQL + `pgvector` (`:5432`), MongoDB (`:27017`), Kafka (`:9092`).

---

## 1. Tổng Hợp Kiểm Thử Hợp Nhất (Unified Build & Test Gate)

| Phân hệ / Module | Bộ kiểm thử | Kết quả |
| :--- | :--- | :--- |
| `account-service` (`:8081`) | `HexagonalArchitectureTest` | **1 / 1 pass** |
| `catalog-service` (`:8082`) | `HexagonalArchitectureTest` | **1 / 1 pass** |
| `inventory-service` (`:8083`) | `AtomicStockConcurrencyTest`, `FefoAllocationPolicyTest` | **2 / 2 pass** |
| `order-service` (`:8084`) | `HexagonalArchitectureTest` | **1 / 1 pass** |
| `payment-service` (`:8085`) | `DoubleEntryLedgerTest`, `HexagonalArchitectureTest`, `WebhookSignatureVerifierTest` | **6 / 6 pass** |
| `ai-advisor-service` (`:8086`) | `AdversarialStressBoundaryTest`, `CognitiveIntentRouterTest`, `FiveStageDiagnosticE2ETest`, `FiveStageDiagnosticTest`, `HexagonalArchitectureTest`, `HybridGraphRagTest` | **106 / 106 pass** |
| `api-gateway` (`:8080`) | `GatewayArchitectureTest` | **1 / 1 pass** |
| **Tổng Backend (7 modules)** | `mvn -T 1 test` | **118 / 118 pass (`0` fail, `0` skip)** |
| **Frontend (`frontend/`)** | `npm --prefix frontend run build` (`vite build`) | **Pass (`2484` modules)** |

---

## 2. Kiểm Thử Hội Tụ E2E Multi-Role Saga Qua Gateway (`:8080`)

- **Health Check:** Frontend `:3000` và toàn bộ 7 service Quarkus (`8080`, `8081`, `8082/q/health`, `8083`, `8084`, `8085`, `8086`) phản hồi `HTTP 200`.
- **RBAC & Rate Limit:** Buyer gọi `GET /api/ledger/summary` hoặc `PUT /api/products/admin/*/approve` bị chặn `HTTP 403`; header `X-RateLimit-Limit: 300`.
- **Auth Rotation & Reuse Detection:** `POST /api/auth/refresh` cấp cặp token mới, phát lại refresh token cũ hoặc sau `POST /api/auth/logout` bị từ chối `HTTP 401` (`AUTH_002`).
- **2-Shop Split Order + Voucher + Idempotency-Key:** Giỏ hàng 2 shop (`400.000đ`) + voucher `AURA50K` tạo đơn `87011c76-0a20-4298-a331-e30439ef688c` (`totalAmount: 350000.00`, `discountAmount: 50000`, `subOrderCount: 2`); phát lại cùng `Idempotency-Key` trả về đúng `orderId` (`sameId=True`).
- **HMAC `VIETQR` Webhook & Double-Entry Ledger `10%/90%`:** Ký sandbox `/api/payments/webhook/sandbox-sign` → gửi `/api/payments/webhook/VIETQR` trả `SUCCESS` (phát lại cùng `X-Webhook-Event-Id` trả `DUPLICATE_IGNORED`); Seller chuyển trạng thái `subOrder` (`200000.00`) qua `CONFIRMED → SHIPPED → DELIVERED` → Kafka Outbox hạch toán Admin `/api/ledger/summary` tăng chính xác `+20000.00` (10% hoa hồng sàn) và `+180000.00` (90% công nợ Seller).
- **Hybrid GraphRAG SSE (`ai-advisor-service`):** Truy vấn INCI (`Retinol + BHA 2%`) kích hoạt 3 kênh (`pgvector_hnsw`, `postgres_fts`, `graphify_2hop`) + `catalog_service`, trả `CONFLICTS_WITH` (`isSafe=False`); truy vấn đơn hàng với Buyer JWT gọi `order_service` nhúng chính xác `orderId`.

---

## 3. Hợp Đồng API & Kỷ Luật Zero-Breakage

- **OpenAPI 3.0.3 (`v2.0.0`):** Cập nhật tại [openapi.yaml](file:///d:/A_javaFW/WebBanMP/docs/api/openapi.yaml) với `40` endpoints (đã kiểm tra hợp lệ bằng SnakeYAML).
- **Zero-Breakage:** `git diff --name-only pom.xml infra/docker-compose.yml` trống (không thay đổi file cấu hình gốc và hạ tầng Docker).
- **Clean Root:** Thư mục gốc chỉ gồm `.specify`, `.gitignore`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `pom.xml`.
