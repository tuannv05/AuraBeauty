# BACKEND_GUIDE — Unified Microservices & Architecture Runbook

> **Một tài liệu duy nhất gói gọn toàn bộ 7 Microservices + 3 Shared Libraries** của **Aura Beauty Mall (WebBanMP)** — được thiết kế theo chuẩn Quarkus 3.15 Reactive + Hexagonal Architecture (Java 21 LTS).

[Quay lại `README.md`](./README.md) · [Chỉ mục `BE-Microservices/`](./BE-Microservices/README.md) · [Docker Compose](./infra/docker-compose.yml) · [Postgres Init SQL](./infra/postgres/init.sql) · [Start Script](./infra/scripts/start-backend.ps1)

---

## 1. Bản Đồ 10 Module Backend (`pom.xml` Reactor)

### A. 7 Quarkus Reactive Microservices

| # | Service | Module Path | Port | Database / Store | Trách nhiệm chính & Pattern |
| :---: | :--- | :--- | :---: | :--- | :--- |
| **1** | **`api-gateway`** | `BE-Microservices/api-gateway` | **`8080`** | *Stateless* | Vert.x Reverse Proxy, xác thực JWT HS256 (`JwtValidator`), tiêm header `X-User-Id` / `X-User-Roles` / `X-Correlation-Id`, xử lý CORS |
| **2** | **`account-service`** | `BE-Microservices/account-service` | **`8081`** | PostgreSQL `account_db` | Đăng ký/Đăng nhập BCrypt + JWT, RBAC (`BUYER`, `SELLER`, `ADMIN`), quản lý Shop (`shops`), hồ sơ da (`skin_profiles`), sổ địa chỉ (`user_addresses`) |
| **3** | **`catalog-service`** | `BE-Microservices/catalog-service` | **`8082`** | MongoDB `catalog_db` | Quản lý danh mục mỹ phẩm đa tầng (`ProductDocument`), chuẩn hóa INCI, duyệt sản phẩm Admin, cấu hình AR Virtual Try-On (`VtoConfig`) |
| **4** | **`inventory-service`** | `BE-Microservices/inventory-service` | **`8083`** | PostgreSQL `inventory_db` | Giữ kho nguyên tử **CAS** (`(on_hand - reserved) >= N`), theo dõi phiếu giữ kho (`reservations`), quản lý lô hạn dùng **FEFO** & cảnh báo tồn kho |
| **5** | **`order-service`** | `BE-Microservices/order-service` | **`8084`** | PostgreSQL `order_db` | Giỏ hàng (`cart_items`), tách đơn đa gian hàng **Split Order** (`orders` → `sub_orders` → `order_lines`), máy trạng thái đơn hàng & Outbox Relay |
| **6** | **`payment-service`** | `BE-Microservices/payment-service` | **`8085`** | PostgreSQL `payment_db` | Ký quỹ thanh toán (`payments`), Webhook Idempotency (`processed_events`), **Sổ cái kép Double-Entry Ledger** (`ledger_entries`: 10% sàn / 90% Seller) |
| **7** | **`ai-advisor-service`** | `BE-Microservices/ai-advisor-service` | **`8086`** | PostgreSQL `ai_db` + `pgvector` | Cognitive Intent Router (tiếng Việt Unicode), 5-Stage Diagnostic, kiểm tra an toàn hoạt chất INCI, Graph & SSE Streaming (`/api/advisor/chat`) |

### B. 3 Thư Viện Dùng Chung (`BE-Microservices/common-*`)

| Module | Module Path | Vai trò |
| :--- | :--- | :--- |
| **`common-web`** | `BE-Microservices/common-web` | Chuẩn hóa `ApiResponse<T>`, `ErrorCode`, `BusinessException`, `GlobalExceptionHandler`, `ReactiveCorrelationFilter`, `SecurityHeaderUtils` |
| **`common-events`** | `BE-Microservices/common-events` | Định nghĩa hằng số **`KafkaTopics`** (`shop-events`, `product-events`, `order-events`, `inventory-events`, `payment-events`) & Event Envelopes |
| **`common-outbox`** | `BE-Microservices/common-outbox` | Cài đặt **Transactional Outbox Pattern** (`outbox_messages`) và **Transactional Inbox** (`processed_events`) chống xử lý trùng sự kiện |

---

## 2. Hạ Tầng & Cổng Kết Nối (`infra/docker-compose.yml`)

Khởi động toàn bộ hạ tầng bằng 1 lệnh từ thư mục gốc:

```bash
docker compose -f infra/docker-compose.yml up -d
```

| Dịch vụ hạ tầng | Image | Port | Thông tin kết nối mặc định |
| :--- | :--- | :---: | :--- |
| **PostgreSQL 16 + pgvector** | `pgvector/pgvector:pg16` | `5432` | User: `app` · Pass: `app_secret` · DBs: `account_db`, `order_db`, `inventory_db`, `payment_db`, `ai_db` (kèm extension `vector`) |
| **MongoDB 7** | `mongo:7` | `27017` | `mongodb://localhost:27017/catalog_db` *(Local dev không bật auth)* |
| **Apache Kafka KRaft** | `apache/kafka:3.8.0` | `9092` | `localhost:9092` *(KRaft mode, không cần Zookeeper)* |
| **Kafka UI** | `provectuslabs/kafka-ui` | `8090` | [`http://localhost:8090`](http://localhost:8090) |

---

## 3. Luồng Nghiệp Vụ Phân Tán Cốt Lõi

### A. Split-Order Checkout Saga & CAS Inventory

```mermaid
sequenceDiagram
    autonumber
    actor Buyer
    participant GW as api-gateway :8080
    participant ORD as order-service :8084
    participant INV as inventory-service :8083
    participant PAY as payment-service :8085
    participant K as Kafka (order/inventory/payment-events)

    Buyer->>GW: POST /api/orders (Giỏ hàng đa Shop + Idempotency-Key)
    GW->>ORD: Proxy kèm X-User-Id & X-User-Roles
    ORD->>ORD: Tách Master Order -> N Sub-Orders + ghi outbox_messages
    ORD-->>K: OutboxRelay phát OrderCreatedEvent (order-events)
    K-->>INV: InventoryKafkaConsumer (kiểm tra processed_events)
    INV->>INV: CAS Update: WHERE (on_hand - reserved) >= qty (FEFO batch)
    alt Đủ tồn kho
        INV-->>K: Phát InventoryReservedEvent (inventory-events)
        K-->>PAY: Tạo giao dịch ký quỹ PENDING & đợi thanh toán
        PAY-->>K: Phát PaymentSucceededEvent + Ghi Sổ cái kép (Debit = Credit)
        K-->>ORD: Cập nhật Sub-Orders -> CONFIRMED
    else Thiếu hàng
        INV-->>K: Phát InventoryReservationFailedEvent
        K-->>ORD: Bồi hoàn trạng thái CANCELLED (Compensating Transaction)
    end
```

### B. Bất Biến Tài Chính & Kiến Trúc
- **Double-Entry Ledger (`payment-service`):** Mọi giao dịch thành công luôn sinh cặp bút toán cân bằng tuyệt đối `SUM(Debit) == SUM(Credit)`, tự động hạch toán **10% hoa hồng sàn** và **90% công nợ Seller**.
- **Hexagonal Architecture (ArchUnit):** Lớp `com.cosmetics.*.domain..` thuần Java 21, nghiêm cấm phụ thuộc ngược ra `adapter`, Jakarta REST, hay database driver.

---

## 4. Lệnh Build, Chạy & Đóng Gói

### 4.1. Biên dịch & kiểm tra nhanh toàn bộ 11 module Maven
```powershell
$env:MAVEN_OPTS="-Xmx1g"
mvn -T 1 clean test-compile
```

### 4.2. Khởi động đồng thời cả 7 Microservices (1 lệnh trên Windows)
```powershell
powershell -ExecutionPolicy Bypass -File infra/scripts/start-backend.ps1
```

### 4.3. Hoặc chạy từng service ở chế độ `quarkus:dev` (Live Reload)
Mở 7 terminal tại thư mục gốc và chạy từng lệnh:

```powershell
# 1. API Gateway (Port 8080)
mvn -pl BE-Microservices/api-gateway quarkus:dev

# 2. Account & Identity Service (Port 8081)
mvn -pl BE-Microservices/account-service quarkus:dev

# 3. Catalog & INCI Service (Port 8082)
mvn -pl BE-Microservices/catalog-service quarkus:dev

# 4. Inventory & CAS Service (Port 8083)
mvn -pl BE-Microservices/inventory-service quarkus:dev

# 5. Order & Checkout Service (Port 8084)
mvn -pl BE-Microservices/order-service quarkus:dev

# 6. Payment & Ledger Service (Port 8085)
mvn -pl BE-Microservices/payment-service quarkus:dev

# 7. AI Advisor & SSE Service (Port 8086)
mvn -pl BE-Microservices/ai-advisor-service quarkus:dev
```

### 4.4. Đóng gói Production JAR (`fast-jar`) & chạy độc lập
```powershell
$env:MAVEN_OPTS="-Xmx1g"
mvn -T 1 package -DskipTests

# Ví dụ chạy jar đã đóng gói:
java -Xmx512m -jar BE-Microservices/api-gateway/target/quarkus-app/quarkus-run.jar
java -Xmx512m -jar BE-Microservices/account-service/target/quarkus-app/quarkus-run.jar
java -Xmx512m -jar BE-Microservices/catalog-service/target/quarkus-app/quarkus-run.jar
java -Xmx512m -jar BE-Microservices/inventory-service/target/quarkus-app/quarkus-run.jar
java -Xmx512m -jar BE-Microservices/order-service/target/quarkus-app/quarkus-run.jar
java -Xmx512m -jar BE-Microservices/payment-service/target/quarkus-app/quarkus-run.jar
java -Xmx512m -jar BE-Microservices/ai-advisor-service/target/quarkus-app/quarkus-run.jar
```

---

## 5. Danh Mục REST API Qua API Gateway (`http://localhost:8080`)

Mọi request bảo mật đi kèm header `Authorization: Bearer <JWT>`. API Gateway xác thực token và tự động chuyển tiếp `X-User-Id`, `X-User-Email`, `X-User-Roles`, `X-Correlation-Id` tới các service đích.

| Service Đích | Method & Endpoint | Quyền | Chức năng |
| :--- | :--- | :--- | :--- |
| **`account-service` (8081)** | `POST /api/auth/register` · `/login` · `/refresh` | Public | Đăng ký, đăng nhập JWT & làm mới token |
| | `GET /api/users/me` · `PUT /api/users/profile` · `/change-password` | Auth | Hồ sơ cá nhân & đổi mật khẩu |
| | `GET/PUT /api/users/skin-profile` | Auth | Hồ sơ loại da, undertone, ITA° cho AR & AI |
| | `GET/POST /api/users/addresses` · `PUT .../default` · `DELETE .../{id}` | Auth | Sổ địa chỉ giao hàng |
| | `POST /api/shops/register` · `GET /api/shops/my` · `GET /api/shops/{id}` | Seller/Public | Đăng ký & tra cứu gian hàng |
| | `GET /api/admin/shops` · `/pending` · `PUT .../approve` · `.../reject` | Admin | Phê duyệt gian hàng lên sàn |
| **`catalog-service` (8082)** | `GET /api/products` · `/{id}` · `/shop/{shopId}` · `/sku/{skuCode}` | Public GET | Danh mục sản phẩm, SKU & chi tiết |
| | `POST /api/products` · `PUT /{id}/submit` | Seller | Tạo & gửi duyệt sản phẩm mới |
| | `PUT /api/products/admin/{id}/approve` · `.../reject` | Admin | Phê duyệt / từ chối sản phẩm |
| **`inventory-service` (8083)** | `GET /api/inventory/alerts` · `GET /{skuCode}` · `PUT /{skuCode}/stock` | Auth/Seller | Cảnh báo tồn kho, FEFO & cập nhật kho |
| **`order-service` (8084)** | `GET /api/cart` · `POST /api/cart/items` · `DELETE .../items/{skuCode}` | Buyer | Quản lý giỏ hàng đa shop |
| | `POST /api/orders` · `GET /api/orders/my` · `GET /api/orders/{id}` | Buyer | Đặt đơn (Split Order) & xem đơn |
| | `GET /api/orders/{orderId}/sub-orders` · `/sub-orders/{id}/lines` | Buyer/Seller | Chi tiết đơn con theo từng shop |
| | `GET /api/orders/sub-orders/shop/{shopId}` · `PUT .../{confirm\|ship\|deliver\|reject}` | Seller | Vòng đời xử lý đơn hàng phía Seller |
| | `PUT /api/orders/{id}/cancel` · `PUT /api/orders/{id}/expire` | Auth | Hủy đơn & hết hạn giữ kho |
| | `GET /api/orders/analytics/platform` · `/analytics/shop/{shopId}` · `/admin/all` | Admin/Seller | Báo cáo doanh thu & vận hành |
| **`payment-service` (8085)** | `GET /api/payments/{orderId}` · `/escrow-qr` · `POST .../mock-pay` · `/webhook/{gateway}` | Auth/Gateway | Ký quỹ VietQR/MoMo & callback thanh toán |
| | `GET /api/ledger/entries` · `GET /api/ledger/summary` · `GET /api/ledger/analytics` | Seller/Admin | Sổ cái kép & tổng hợp công nợ |
| **`ai-advisor-service` (8086)** | `GET/POST /api/advisor/chat` · `POST /api/advisor/multi-stage-stream` | Public/Auth | Tư vấn da liễu SSE Streaming 5 giai đoạn |
| | `GET /api/advisor/history/{conversationId}` | Public/Auth | Lịch sử hội thoại |
| | `GET /api/advisor/graph/product/{id}` · `POST .../routine-check` · `GET .../full-cosmetics` | Public/Auth | Kiểm tra xung đột hoạt chất & đồ thị INCI |

### Health Check Endpoints
Mỗi microservice đều cung cấp endpoint SmallRye Health tại:
- `http://localhost:8080/health` (`api-gateway`) ... đến `http://localhost:8086/health` (`ai-advisor-service`).

---

## 6. Cấu Hình Biến Môi Trường (`.env.example`)

Tất cả 7 file `application.properties` hỗ trợ biến môi trường theo chuẩn 12-Factor với giá trị mặc định cho máy phát triển cục bộ:

| Biến môi trường | Giá trị mặc định (Dev) | Dùng tại |
| :--- | :--- | :--- |
| `POSTGRES_URL` | `postgresql://localhost:5432/<service_db>` | 5 PostgreSQL services (`8081, 8083..8086`) |
| `POSTGRES_USER` | `app` | Tất cả dịch vụ dùng PostgreSQL |
| `POSTGRES_PASSWORD` | `app_secret` | Tất cả dịch vụ dùng PostgreSQL |
| `MONGO_URL` | `mongodb://localhost:27017/catalog_db` | `catalog-service` |
| `KAFKA_BOOTSTRAP_SERVERS` | `localhost:9092` | 6 Domain Services |
| `JWT_SECRET` | `defaultSecretKeyForCosmeticsPlatformProjectMustBeLongEnough123456789` | `api-gateway`, `account-service` |
| `GATEWAY_SERVICE_HOST` | `localhost` | `api-gateway` (đổi thành tên host khi chạy container network) |
| `CORS_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | `api-gateway` |
| `AI_PROVIDER` | `auto` (`gemini \| openai \| ollama \| none`) | `ai-advisor-service` & Vite Dev Proxy |
| `GEMINI_API_KEY` | *(trống = dùng bộ não nội bộ)* | `ai-advisor-service` (`gemini-2.5-flash`) |
| `OPENAI_API_KEY` | *(trống = bỏ qua)* | `ai-advisor-service` (`gpt-4o-mini`) |
| `OLLAMA_ENABLED` | `false` (`true` + `OLLAMA_BASE_URL`) | `ai-advisor-service` (`qwen2.5:7b`) |

---

## 7. Bộ Kiểm Thử Backend (Maven + JUnit 5 + ArchUnit)

```powershell
# Chạy toàn bộ bộ test trên tất cả 11 module:
$env:MAVEN_OPTS="-Xmx1g"; mvn -T 1 test

# Chạy riêng kiểm thử ArchUnit (Hexagonal Purity & Gateway Spring-free):
mvn test -pl BE-Microservices/account-service,BE-Microservices/catalog-service,BE-Microservices/order-service,BE-Microservices/payment-service,BE-Microservices/ai-advisor-service -Dtest=HexagonalArchitectureTest
mvn test -pl BE-Microservices/api-gateway -Dtest=GatewayArchitectureTest,GatewayRoutingAndJwtTest

# Chạy riêng kiểm thử CAS giữ kho đồng thời & FEFO:
mvn test -pl BE-Microservices/inventory-service -Dtest=AtomicStockConcurrencyTest,FefoAllocationPolicyTest

# Chạy riêng kiểm thử Sổ cái kép (Debit == Credit):
mvn test -pl BE-Microservices/payment-service -Dtest=DoubleEntryLedgerTest

# Chạy riêng kiểm thử AI Cognitive Intent Router & Diagnostic E2E (104 tests):
mvn test -pl BE-Microservices/ai-advisor-service
```

---

## 8. Troubleshooting Backend

- **Lỗi `Unauthorized (401)` khi gọi qua API Gateway (`8080`):** Đảm bảo gửi header `Authorization: Bearer <accessToken>` hợp lệ lấy từ `POST /api/auth/login` và cùng giá trị `JWT_SECRET` giữa `account-service` và `api-gateway`.
- **Lỗi `CORS` trên trình duyệt:** Kiểm tra `CORS_ORIGINS` ở `api-gateway` có chứa origin của Frontend (mặc định `http://localhost:3000`) chưa; `quarkus.http.cors` đã được tắt để `GatewayRouter` quản lý header CORS chuẩn tránh xung đột wildcard `*` + credentials.
- **Lỗi log `JBossLoggerFinder` khi chạy Surefire test:** Đây là thông báo tiêu chuẩn của Quarkus Surefire khi SLF4J khởi tạo trước `java.util.logging.manager` trong unit test thuần Java — không ảnh hưởng tới kết quả test hay runtime Quarkus.
