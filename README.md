<div align="center">

# Aura Beauty Mall (WebBanMP)

**Multi-Vendor Luxury Cosmetics & Dermocosmetics Marketplace · 7 Reactive Quarkus Microservices · 3D & Edge-AI Experience**

[![CI](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)](./.github/workflows/ci.yml)
[![Java 21](https://img.shields.io/badge/Java-21_LTS-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Quarkus 3.15](https://img.shields.io/badge/Quarkus-3.15.1-4695EB?style=for-the-badge&logo=quarkus&logoColor=white)](https://quarkus.io/)
[![React 18](https://img.shields.io/badge/React-18_&_Vite_5-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-3D_360%C2%B0_Showcase-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-478_3D_AR_Try--On-007ACC?style=for-the-badge&logo=google&logoColor=white)](https://developers.google.com/mediapipe)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16_+_pgvector-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Apache Kafka](https://img.shields.io/badge/Apache_Kafka-KRaft_3.8-231F20?style=for-the-badge&logo=apachekafka&logoColor=white)](https://kafka.apache.org/)

[Tổng quan](#-tổng-quan--điểm-nhấn-kỹ-thuật) • [Kiến trúc](#-kiến-trúc-hệ-thống) • [Khởi chạy nhanh](#-hướng-dẫn-chạy-nhanh-quick-start) • [Hướng dẫn IDE](#-hướng-dẫn-chạy-chi-tiết-trên-các-ide) • [Backend Hub](./BACKEND_GUIDE.md) • [Tài khoản Demo](#-tài-khoản-demo-mặc-định) • [Kiểm thử](#-kiểm-thử--chất-lượng)

</div>

---

## Tổng Quan & Điểm Nhấn Kỹ Thuật

**Aura Beauty Mall** là nền tảng thương mại điện tử mỹ phẩm & dược mỹ phẩm đa người bán (**Multi-Vendor Marketplace**) được thiết kế theo chuẩn kiến trúc phân tán doanh nghiệp và trải nghiệm người dùng thế hệ mới:

- **Backend Hub:** [`BACKEND_GUIDE.md`](./BACKEND_GUIDE.md) · [`BE-Microservices/README.md`](./BE-Microservices/README.md)
- **7 Quarkus 3.15 Reactive Microservices + 3 Shared Libraries:** `api-gateway` (`8080`), `account-service` (`8081`), `catalog-service` (`8082`), `inventory-service` (`8083`), `order-service` (`8084`), `payment-service` (`8085`), `ai-advisor-service` (`8086`), cùng `common-web`, `common-events`, `common-outbox`.
- **Hexagonal Architecture (Ports & Adapters):** Tách biệt hoàn toàn lớp nghiệp vụ thuần Java 21 (`domain`) khỏi công nghệ hạ tầng (`adapter`), được kiểm chứng tự động bằng **ArchUnit** (`HexagonalArchitectureTest`, `GatewayArchitectureTest`).
- **Split-Order Checkout Saga & Transactional Outbox:** Tự động tách giỏ hàng đa gian hàng thành nhiều `sub_orders` độc lập; đảm bảo nhất quán phân tán qua Outbox Relay (`outbox_messages`) + Idempotent Consumer (`processed_events`) trên **Apache Kafka KRaft**.
- **Atomic CAS Inventory Reservation & FEFO:** Chống bán âm kho dưới tải đồng thời bằng cập nhật nguyên tử Compare-And-Swap (`(on_hand - reserved) >= N`) kết hợp xuất lô theo hạn dùng gần nhất **FEFO** (`AtomicStockConcurrencyTest`, `FefoAllocationPolicyTest`).
- **Double-Entry Accounting Ledger:** Sổ cái kép bất biến (`Tổng Nợ Debit == Tổng Có Credit`), tự động hạch toán **10% hoa hồng sàn** và **90% công nợ Seller** (`DoubleEntryLedgerTest`).

### Frontend, 3D & Edge-AI Experience
- **Hero 3D 360° YSL Libre Flacon Showcase (Three.js):** Chai thủy tinh pha lê vát cạnh, nắp đen bất đối xứng đóng/mở đầu xịt, cổ vòng dây xích vàng dệt kim loại, logo YSL 24K ôm cạnh 90° và chuyển đổi 1-click sang ảnh chụp thực tế.
- **Edge-AI AR Virtual Try-On (60 FPS):** Nhận diện **478 điểm mốc khuôn mặt 3D** bằng `@mediapipe/tasks-vision` trực tiếp trên trình duyệt (Son môi, Phấn má, Kem nền, Phấn mắt) kèm thanh kéo đối chiếu Trước/Sau.
- **Dược Sĩ AI Tư Vấn & Phản Biện Đa Lượt:** Trợ lý da liễu ghi nhớ ngữ cảnh hội thoại (loại da, vùng dầu, thói quen, hoạt chất, ngân sách), phản biện thói quen sai lầm/xung đột BHA–Retinol, tích hợp cửa sổ **Phóng to giữa màn / Thu nhỏ góc phải**, hỗ trợ SSE Streaming từ backend và fallback mượt mà khi chạy độc lập.
- **Danh Mục 355 Sản Phẩm Chuẩn INCI & Bộ Lọc "Soi Hoạt Chất":** Xác thực bảng thành phần thực tế cho toàn bộ 9 nhóm hoạt chất (*Niacinamide, BHA, Hyaluronic Acid, B5, Ceramide, Retinol, Vitamin C, Rau má, Màng lọc UV*).
- **Multi-Tenant Seller Center & Admin Executive BI Dashboard:** Phân quyền theo `shopId`, thống kê doanh thu/tồn kho FEFO, và chế độ trình chiếu **Boardroom Mode**.

---

## Kiến Trúc Hệ Thống

```mermaid
flowchart TD
    Client["Client Browser<br/>React 18 · Vite 5 · Three.js · MediaPipe<br/>(Port 3000)"] -->|"REST / SSE / JWT Bearer"| GW["API Gateway<br/>Quarkus Vert.x Proxy & CORS<br/>(Port 8080)"]

    GW -->|"/api/auth, /api/users, /api/shops"| ACC["account-service<br/>(Port 8081)"]
    GW -->|"/api/products"| CAT["catalog-service<br/>(Port 8082)"]
    GW -->|"/api/inventory"| INV["inventory-service<br/>CAS & FEFO (Port 8083)"]
    GW -->|"/api/cart, /api/orders"| ORD["order-service<br/>Split Order (Port 8084)"]
    GW -->|"/api/payments, /api/ledger"| PAY["payment-service<br/>Double-Entry (Port 8085)"]
    GW -->|"/api/advisor"| AI["ai-advisor-service<br/>pgvector & SSE (Port 8086)"]

    ACC & INV & ORD & PAY & AI --> PG[("PostgreSQL 16 + pgvector<br/>Port 5432<br/>5 Isolated Databases")]
    CAT --> MONGO[("MongoDB 7<br/>Port 27017<br/>catalog_db")]
    ACC & CAT & INV & ORD & PAY & AI <-->|"Outbox / Inbox Saga Events"| KAFKA["Apache Kafka KRaft<br/>Port 9092 · Kafka UI 8090"]
```

---

## Yêu Cầu Hệ Thống (Prerequisites)

| Thành phần | Phiên bản tối thiểu | Ghi chú |
| :--- | :---: | :--- |
| **Node.js & npm** | Node `18+` / `20+` | Bắt buộc cho Frontend (`frontend/`) |
| **JDK (Java)** | `Java 21 LTS` | Bắt buộc nếu build/chạy Backend Java |
| **Apache Maven** | `3.9+` | Quản lý đa module qua root `pom.xml` |
| **Docker Desktop** | Mới nhất | Cung cấp PostgreSQL 16 (`pgvector`), MongoDB 7, Kafka, Kafka UI |
| **RAM khả dụng** | `≥ 2 GB` (FE) / `≥ 8 GB` (Full Stack) | Khuyến nghị đặt `MAVEN_OPTS="-Xmx1g"` và `NODE_OPTIONS="--max-old-space-size=1024"` |

---

## Cấu Trúc Dự Án

```text
WebBanMP/
├── README.md                       # Tài liệu tổng quan & hướng dẫn chạy trên các IDE
├── BACKEND_GUIDE.md                # Tài liệu gói gọn toàn bộ 7 Microservices & API Catalog
├── pom.xml                         # Maven Multi-Module Aggregator (10 modules backend)
├── .env.example                    # Mẫu biến môi trường cho cấu hình cục bộ
├── .github/workflows/ci.yml        # GitHub Actions CI (Maven Tests + Frontend Verify & Build)
├── BE-Microservices/               # Toàn bộ 7 Microservices + 3 Shared Libraries (Java 21 / Quarkus 3.15)
│   ├── README.md                   # Chỉ mục từng Microservice cho Giảng viên / Reviewer
│   ├── api-gateway/                # Port 8080: Reverse Proxy, JWT Validator, CORS
│   ├── account-service/            # Port 8081: Auth, RBAC, Shop Registry, Skin Profile
│   ├── catalog-service/            # Port 8082: Sản phẩm MongoDB, INCI, VTO Config
│   ├── inventory-service/          # Port 8083: Giữ kho nguyên tử CAS & Lô FEFO
│   ├── order-service/              # Port 8084: Giỏ hàng, Split Order, Outbox Relay
│   ├── payment-service/            # Port 8085: Ký quỹ Payment & Double-Entry Ledger
│   ├── ai-advisor-service/         # Port 8086: Cognitive Router, pgvector & SSE Chat
│   ├── common-web/                 # Shared DTO, Error Codes & Security Headers
│   ├── common-events/              # KafkaTopics & Domain Event Envelopes
│   └── common-outbox/              # Transactional Outbox & Idempotent Inbox
├── frontend/                       # React 18 + Vite 5 + Tailwind CSS (Port 3000)
│   ├── src/
│   │   ├── components/             # UI Components (Hero 3D YSL, Catalog, PDP, Seller, Admin, Chat)
│   │   ├── features/               # Modular features (AR VTO, AI Advisor, Analytics, Graphify)
│   │   ├── lib/                    # Verified INCI Registry, Consultative AI Engine, Mappers
│   │   └── api.js                  # Hybrid REST Client + 355 Verified Products
│   └── scripts/verify-frontend.mjs # Automated Integrity, INCI, Hooks & AI Audit Script
├── infra/
│   ├── docker-compose.yml          # PostgreSQL 16 + pgvector, MongoDB 7, Kafka KRaft, Kafka UI
│   ├── postgres/init.sql           # Khởi tạo 5 DBs & extension vector
│   ├── scripts/start-backend.ps1   # Script bật đồng thời 7 microservices trên Windows
│   ├── scripts/verify-all.ps1      # Script chạy full test Backend + Frontend
│   └── k6/                         # Kịch bản stress test tải cao
├── ai/                             # Dataset INCI, crawler và tài nguyên tri thức
├── mcp/                            # Aura Beauty MCP Server
└── docs/                           # Tài liệu kiến trúc (ADRs), Spec Kit flows & bằng chứng kiểm thử
```

---

## Hướng Dẫn Chạy Nhanh (Quick Start)

### Chế độ A — Chạy nhanh Frontend Demo (Khuyến nghị xem UI nhanh, không cần Docker/Java)

Frontend tích hợp sẵn lớp dữ liệu chuẩn hóa 355 sản phẩm, công cụ 3D YSL Libre, AR FaceMesh và Dược Sĩ AI phản biện đa lượt hoạt động độc lập ngay cả khi backend chưa bật:

```bash
cd frontend
npm install
npm run dev
```

Truy cập: **`http://localhost:3000`**

> **Kích hoạt trí tuệ LLM thật cho Dược Sĩ AI (tùy chọn, không bắt buộc):** Tạo file `.env` từ `.env.example` tại thư mục gốc và điền 1 dòng `GEMINI_API_KEY=...` (hoặc `OPENAI_API_KEY=...`, hoặc bật `OLLAMA_ENABLED=true`). Vite Dev Proxy phía server và `ai-advisor-service` Java (`8086`) đều tự động đọc key an toàn (không lộ key ra trình duyệt) để Dược Sĩ AI phân tích đa lượt & soi ảnh bảng thành phần INCI trực tiếp; nếu để trống key, hệ thống tự chuyển mượt sang bộ não tư vấn nội bộ phủ đủ 355 sản phẩm.

---

### Chế độ B — Chạy Full-Stack Microservices (Docker + 7 Services + Frontend)

#### Bước 1: Khởi động cơ sở dữ liệu & Kafka
```bash
# (Tùy chọn) Tạo file .env từ mẫu nếu muốn đổi cấu hình mặc định
cp .env.example .env

# Bật PostgreSQL (pgvector), MongoDB 7, Apache Kafka & Kafka UI
docker compose -f infra/docker-compose.yml up -d
docker compose -f infra/docker-compose.yml ps
```

#### Bước 2: Khởi động 7 Microservices Backend
- **Cách 1 — Chạy nhanh bằng 1 lệnh trên Windows PowerShell:**
  ```powershell
  powershell -ExecutionPolicy Bypass -File infra/scripts/start-backend.ps1
  ```
- **Cách 2 — Chạy từng service bằng Maven (`quarkus:dev`) hoặc đóng gói JAR:** Xem hướng dẫn đầy đủ từng lệnh copy-paste trong [`BACKEND_GUIDE.md`](./BACKEND_GUIDE.md).

#### Bước 3: Khởi động Frontend
```bash
npm --prefix frontend install
npm --prefix frontend run dev
```

Vite dev server tự động proxy mọi request `/api/*` sang API Gateway tại `http://localhost:8080`.

---

## Hướng Dẫn Chạy Chi Tiết Trên Các IDE

### 1. IntelliJ IDEA (Khuyến nghị cho Backend Java / Quarkus)
1. Mở IntelliJ IDEA → chọn **File → Open...** → chọn file **`pom.xml` tại thư mục gốc** → chọn **Open as Project** *(Trust Project nếu được hỏi)*.
2. Mở **File → Project Structure (`Ctrl+Alt+Shift+S`)**:
   - **SDK:** chọn **Java 21** (hoặc JDK 21/22 tương thích).
   - **Language Level:** `21`.
3. Bật **Annotation Processing**: vào **Settings → Build, Execution, Deployment → Compiler → Annotation Processors** → tích **Enable annotation processing**.
4. Khởi động hạ tầng trước bằng Terminal tích hợp trong IntelliJ:
   ```powershell
   docker compose -f infra/docker-compose.yml up -d
   ```
5. Chạy 7 Microservices từ **Maven Tool Window** (cạnh phải màn hình):
   - Mở lần lượt `api-gateway`, `account-service`, `catalog-service`, `inventory-service`, `order-service`, `payment-service`, `ai-advisor-service` → **Plugins → quarkus → `quarkus:dev`**.
   - *Mẹo chạy nhanh 1 click:* Tạo **Run/Debug Configurations → Maven** cho từng service với Working Directory là gốc dự án và Command Line `-pl BE-Microservices/<tên-service> quarkus:dev` (VM Options: `-Xmx512m`), sau đó gộp cả 7 vào một **Compound Run Configuration**.
6. Chạy Unit & ArchUnit Tests ngay trong IDE: chuột phải vào `BE-Microservices/` hoặc từng lớp `*Test.java` (ví dụ `AtomicStockConcurrencyTest`, `DoubleEntryLedgerTest`, `HexagonalArchitectureTest`) → **Run Tests**.
7. Chạy Frontend ở Terminal tích hợp: `npm --prefix frontend run dev`.

### 2. Visual Studio Code / Cursor (Khuyến nghị cho Full-Stack & Frontend)
1. Cài bộ extension khuyến nghị:
   - `vscjava.vscode-java-pack` (Extension Pack for Java)
   - `redhat.vscode-quarkus` (Quarkus Tools)
   - `bradlc.vscode-tailwindcss` (Tailwind CSS IntelliSense)
   - `esbenp.prettier-vscode` (Prettier)
2. Mở thư mục gốc dự án bằng **File → Open Folder...**.
3. Chia làm **2 Integrated Terminal (`Ctrl + ~`)**:
   - **Terminal 1 (Infra + Backend):**
     ```powershell
     docker compose -f infra/docker-compose.yml up -d
     powershell -ExecutionPolicy Bypass -File infra/scripts/start-backend.ps1
     ```
   - **Terminal 2 (Frontend):**
     ```powershell
     npm --prefix frontend install
     npm --prefix frontend run dev
     ```
4. Sử dụng **Testing** (biểu tượng bình thí nghiệm bên thanh trái VS Code) để chạy/debug trực tiếp từng test Java JUnit 5, hoặc chạy `npm --prefix frontend run verify` để kiểm toán toàn bộ dữ liệu Frontend.

### 3. Eclipse IDE
1. Chọn **File → Import... → Maven → Existing Maven Projects** → trỏ tới thư mục gốc chứa `pom.xml`.
2. Chọn toàn bộ project cha `cosmetics-platform` và 10 module con → **Finish**.
3. Đảm bảo JDK 21 được cấu hình tại **Window → Preferences → Java → Installed JREs** và **Compiler compliance level = 21**.
4. Bật Docker Compose ngoài terminal (`docker compose -f infra/docker-compose.yml up -d`).
5. Chuột phải từng module trong `BE-Microservices/` → **Run As → Maven build...** → nhập Goals: `quarkus:dev` → tab **JRE** thêm VM arguments `-Xmx1g` → **Run**.
6. Chạy Frontend ngoài terminal: `npm --prefix frontend run dev`.

---

## Tài Khoản Demo Mặc Định

Dữ liệu mẫu được đồng bộ 100% giữa `account-service` ([`DatabaseInitializer.java`](./BE-Microservices/account-service/src/main/java/com/cosmetics/account/config/DatabaseInitializer.java)) và Frontend ([`frontend/src/api.js`](./frontend/src/api.js)):

| Vai trò | Email đăng nhập | Mật khẩu | Phạm vi truy cập |
| :--- | :--- | :--- | :--- |
| **Admin (Quản trị sàn)** | `admin@cosmetics.com` | `admin123456` | Phê duyệt Shop/Sản phẩm, đối soát Sổ cái kép, Executive BI Dashboard & Boardroom Mode |
| **Seller (Chủ gian hàng)** | `seller@cosmetics.com` | `seller123456` | Kênh Người Bán đa Shop (`shop-010`), quản lý sản phẩm/tồn kho FEFO, xác nhận đơn con |
| **Buyer (Khách mua hàng)** | `buyer@cosmetics.com` | `buyer123456` | Mua sắm đa shop, lọc Soi Hoạt Chất, AR Try-On 3D, Dược Sĩ AI, theo dõi đơn hàng |

---

## Kiểm Thử & Chất Lượng

Dự án có bộ kiểm thử tự động cho cả Backend (Maven + Surefire + ArchUnit) và Frontend:

```powershell
# 1. Chạy toàn bộ test Backend (11/11 module Maven: ArchUnit, CAS, FEFO, Double-Entry Ledger, AI Router, API Gateway)
$env:MAVEN_OPTS="-Xmx1g"; mvn -T 1 test

# 2. Kiểm toán tự động Frontend (imports, ảnh public case-sensitive, 355 SP, 9 INCI filters, React Hooks, 6-turn AI)
npm --prefix frontend run verify

# 3. Build production bundle Frontend (Vite 5)
$env:NODE_OPTIONS="--max-old-space-size=1024"; npm --prefix frontend run build

# Hoặc chạy trọn gói toàn bộ cổng kiểm thử bằng 1 lệnh trên Windows:
powershell -ExecutionPolicy Bypass -File infra/scripts/verify-all.ps1
```

---

## Xử Lý Sự Cố Thường Gặp (Troubleshooting)

1. **Cổng (Port) bị chiếm khi khởi động (`8080–8086`, `3000`, `5432`, `27017`, `9092`):**
   - Kiểm tra tiến trình đang chiếm cổng trên Windows:
     ```powershell
     netstat -ano | findstr :8080
     ```
   - Dùng đúng PID hiển thị ở cột cuối để dừng tiến trình xung đột (`Stop-Process -Id <PID>`).
2. **`catalog-service` lỗi kết nối MongoDB:**
   - Trong môi trường local (`infra/docker-compose.yml`), MongoDB 7 chạy tại `mongodb://localhost:27017/catalog_db` **không yêu cầu username/password**. Không đặt thêm user/pass trừ khi bạn cấu hình MongoDB Auth.
3. **PostgreSQL chưa tạo đủ 5 database hoặc thiếu extension `vector`:**
   - Chạy lại container mới từ đầu: `docker compose -f infra/docker-compose.yml down` rồi `up -d` (script [`infra/postgres/init.sql`](./infra/postgres/init.sql) sẽ tự tạo `account_db`, `order_db`, `inventory_db`, `payment_db`, `ai_db` và cài `CREATE EXTENSION IF NOT EXISTS vector;`).
4. **Lỗi thiếu RAM / `OutOfMemoryError` khi build trên máy Windows:**
   - Luôn giới hạn heap JVM/Node trước khi build: `$env:MAVEN_OPTS="-Xmx1g"` và `$env:NODE_OPTIONS="--max-old-space-size=1024"`.

---

## Tài Liệu Liên Quan

- [`BACKEND_GUIDE.md`](./BACKEND_GUIDE.md) — Tài liệu hợp nhất toàn bộ 7 Microservices, kiến trúc phân tán, Kafka Events & REST API Catalog.
- [`docs/README.md`](./docs/README.md) — Chỉ mục tài liệu kiến trúc (`ADR-001` → `ADR-005`), Spec Kit SDD và minh chứng kiểm thử.
