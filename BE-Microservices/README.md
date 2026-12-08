# BE-Microservices — Kiến Trúc Microservices (Aura Beauty Mall)

Thư mục này gom toàn bộ **7 Quarkus 3.15 Reactive Microservices** và **3 Shared Libraries** (Java 21 LTS, kiến trúc **Hexagonal Ports & Adapters**) để giảng viên và reviewer dễ dàng theo dõi trực tiếp từng dịch vụ độc lập.

> Tài liệu API & luồng phân tán chi tiết: [`../BACKEND_GUIDE.md`](../BACKEND_GUIDE.md) · Tổng quan toàn dự án: [`../README.md`](../README.md)

---

## 1. Danh Sách 7 Microservices (Ports `8080–8086`)

| # | Thư mục / Service | Port | Cơ sở dữ liệu | Nhiệm vụ & Thành phần chính |
| :---: | :--- | :---: | :--- | :--- |
| **1** | [`api-gateway`](./api-gateway/README.md) | **`8080`** | *Stateless* | Vert.x Reverse Proxy, xác thực JWT (`JwtValidator`), tiêm `X-User-*`, CORS |
| **2** | [`account-service`](./account-service/README.md) | **`8081`** | PostgreSQL `account_db` | Auth JWT/BCrypt, RBAC, Shop Registry, Skin Profile, Address Book |
| **3** | [`catalog-service`](./catalog-service/README.md) | **`8082`** | MongoDB `catalog_db` | Sản phẩm mỹ phẩm (`ProductDocument`), chuẩn hóa INCI, duyệt Admin, `VtoConfig` |
| **4** | [`inventory-service`](./inventory-service/README.md) | **`8083`** | PostgreSQL `inventory_db` | Giữ kho nguyên tử **CAS** (`(on_hand - reserved) >= N`), lô **FEFO**, Kafka |
| **5** | [`order-service`](./order-service/README.md) | **`8084`** | PostgreSQL `order_db` | Giỏ hàng, tách đơn đa gian hàng **Split Order**, Outbox Relay |
| **6** | [`payment-service`](./payment-service/README.md) | **`8085`** | PostgreSQL `payment_db` | Thanh toán ký quỹ, Idempotency Webhook, **Sổ cái kép Double-Entry Ledger (10%/90%)** |
| **7** | [`ai-advisor-service`](./ai-advisor-service/README.md) | **`8086`** | PostgreSQL `ai_db` (`pgvector`) | Dược Sĩ AI đa lượt, `MultiProviderLlmAdapter` (Gemini/OpenAI/Ollama), SSE Stream |

---

## 2. Thư Viện Dùng Chung (`common-*`)

| Module | Vai trò dùng chung |
| :--- | :--- |
| [`common-web`](./common-web/README.md) | `ApiResponse<T>`, `ErrorCode`, `BusinessException`, `GlobalExceptionHandler`, `SecurityHeaderUtils` |
| [`common-events`](./common-events/README.md) | `KafkaTopics`, `EventEnvelope`, và 7 payload sự kiện phân tán |
| [`common-outbox`](./common-outbox/README.md) | Transactional Outbox (`OutboxHelper`, `OutboxMessage`) & Idempotent Inbox (`ProcessedEvent`, `TransactionalInbox`) |

---

## 3. Sơ Đồ Kết Nối Microservices

```mermaid
flowchart LR
    FE["Frontend React 18<br/>(Port 3000)"] -->|REST / SSE + JWT| GW["api-gateway :8080"]
    GW --> ACC["account-service :8081"]
    GW --> CAT["catalog-service :8082"]
    GW --> INV["inventory-service :8083"]
    GW --> ORD["order-service :8084"]
    GW --> PAY["payment-service :8085"]
    GW --> AI["ai-advisor-service :8086"]
    ACC & CAT & INV & ORD & PAY & AI <-->|"Outbox / Inbox"| K["Apache Kafka :9092"]
```

---

## 4. Khởi Chạy & Kiểm Thử Nhanh

```powershell
# 1. Bật PostgreSQL (pgvector), MongoDB 7, Kafka KRaft & Kafka UI
docker compose -f infra/docker-compose.yml up -d

# 2. Chạy đồng thời cả 7 Microservices ở chế độ quarkus:dev
powershell -ExecutionPolicy Bypass -File infra/scripts/start-backend.ps1

# 3. Chạy toàn bộ kiểm thử 11 module Maven (bao gồm ArchUnit, CAS, Ledger, Gateway & AI)
$env:MAVEN_OPTS="-Xmx1g"; mvn -T 1 test
```
