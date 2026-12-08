<div align="center">

# Aura Beauty Mall (WebBanMP)

**Sàn Thương Mại Điện Tử Mỹ Phẩm & Dược Mỹ Phẩm Đa Người Bán (Multi-Vendor Marketplace)**  
**7 Quarkus 3.15 Reactive Microservices · Three.js 3D & GSAP Intro · Edge-AI MediaPipe AR Try-On · Split-Order Saga & Double-Entry Ledger**

[![CI](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)](./.github/workflows/ci.yml)
[![Java 21](https://img.shields.io/badge/Java-21_LTS-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Quarkus 3.15](https://img.shields.io/badge/Quarkus-3.15.1-4695EB?style=for-the-badge&logo=quarkus&logoColor=white)](https://quarkus.io/)
[![React 18](https://img.shields.io/badge/React-18_&_Vite_5-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-3D_Cinema_&_Showcase-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-478_3D_AR_Try--On-007ACC?style=for-the-badge&logo=google&logoColor=white)](https://developers.google.com/mediapipe)
[![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16_+_pgvector-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![MongoDB 7](https://img.shields.io/badge/MongoDB-7.0-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Apache Kafka](https://img.shields.io/badge/Apache_Kafka-KRaft_3.8-231F20?style=for-the-badge&logo=apachekafka&logoColor=white)](https://kafka.apache.org/)

[Tổng quan](#tổng-quan--điểm-nhấn-kỹ-thuật) · [Kiến trúc & Luồng Saga](#kiến-trúc-hệ-thống) · [Cấu trúc thư mục](#cấu-trúc-dự-án) · [Khởi chạy nhanh](#hướng-dẫn-chạy-nhanh-quick-start) · [Hướng dẫn IDE](#hướng-dẫn-chạy-trên-ide) · [Tài khoản Demo & Walkthrough](#tài-khoản-demo--kịch-bản-trải-nghiệm-5-phút) · [Kiểm thử & CI](#kiểm-thử--cổng-chất-lượng-ci) · [Xử lý sự cố](#xử-lý-sự-cố-thường-gặp)

</div>

---

## Tổng Quan & Điểm Nhấn Kỹ Thuật

**Aura Beauty Mall (`WebBanMP`)** là nền tảng thương mại điện tử mỹ phẩm chính hãng đa người bán (**Multi-Vendor Cosmetics & Dermocosmetics Marketplace**) kết hợp trải nghiệm thị giác 3D/AR cao cấp với kiến trúc backend phân tán chuẩn doanh nghiệp.

### 1. Trải Nghiệm Frontend Luxury, 3D & Edge-AI
- **Mở Màn Điện Ảnh *L'Aube Cashmere* 60 FPS ([`AuraIntroOverlay.jsx`](./frontend/src/components/ui/AuraIntroOverlay.jsx)):** Chuỗi hoạt cảnh **Three.js + GSAP 4 hồi (3,9 giây)** đồng bộ trọn vẹn với bảng màu **Warm Cashmere Silk (`#F5EFE6` / `#F8F4ED`) · Champagne Gold (`#C5A059`) · Espresso Ink (`#1C1815`)** và nền Peony Bokeh (`GlobalWallpaper`), kèm nút bỏ qua tức thì và hỗ trợ xem lại bất cứ lúc nào qua `/?intro=1`.
- **Hero 3D 360° YSL Libre Flacon Showcase ([`YslLibre3DViewer.jsx`](./frontend/src/components/ui/YslLibre3DViewer.jsx)):** Chai thủy tinh pha lê vát cạnh, nắp đen bất đối xứng đóng/mở đầu xịt, cổ vòng dây xích vàng dệt kim loại, logo YSL 24K ôm cạnh 90° và chuyển đổi 1-click sang ảnh studio thực tế.
- **Edge-AI AR Virtual Try-On 478 Điểm Mốc ([`ar-vto`](./frontend/src/features/ar-vto/)):** Xử lý thời gian thực **60 FPS** ngay trên trình duyệt bằng `@mediapipe/tasks-vision` (thử Son môi, Phấn má, Kem nền, Phấn mắt) kèm thanh kéo đối chiếu Trước/Sau.
- **Dược Sĩ AI Phản Biện Đa Lượt ([`ai-advisor`](./frontend/src/features/ai-advisor/)):** Ghi nhớ hồ sơ da qua nhiều lượt hội thoại (loại da, vùng dầu/nhạy cảm, hoạt chất đang dùng, ngân sách), cảnh báo xung đột BHA–Retinol, hỗ trợ **SSE Streaming / Real LLM** (Gemini, OpenAI, Ollama) và tự động fallback bộ não nội bộ chuẩn **355 sản phẩm** khi chạy độc lập.
- **Danh Mục 355 Sản Phẩm Chuẩn INCI & Bộ Lọc *Soi Hoạt Chất*:** Xác thực bảng thành phần cho 9 nhóm hoạt chất (*Niacinamide, BHA, Hyaluronic Acid, Vitamin B5, Ceramide, Retinol, Vitamin C, Rau má, Màng lọc UV*).
- **Đa Vai Trò Thực Chiến (Buyer · Seller Center · Admin Command Center):** Điều hướng đồng bộ Browser History (`?view=...&modal=...`), giỏ hàng tách đơn đa gian hàng, theo dõi lộ trình vận chuyển & khiếu nại hoàn tiền, Kênh Người Bán quản lý lô hàng **FEFO**, và Bảng điều hành **Admin Executive BI + Boardroom Mode**.

### 2. Kiến Trúc Backend Phân Tán (7 Microservices + 3 Shared Modules)
- **Hexagonal Architecture (Ports & Adapters):** Lớp `domain` viết thuần **Java 21** (tách biệt hoàn toàn khỏi framework/CSDL ở `adapter`), được bảo vệ tự động bằng **ArchUnit** (`HexagonalArchitectureTest`, `GatewayArchitectureTest`).
- **100% Non-Blocking Reactive:** Xây dựng trên **Quarkus 3.15.1** + **SmallRye Mutiny** + PostgreSQL Reactive (`PgPool`) & MongoDB Reactive Panache.
- **Split-Order Checkout Saga & Outbox/Inbox Pattern:** Tự động tách giỏ hàng đa shop thành các `sub_orders` độc lập; đồng bộ sự kiện tin cậy qua bảng `outbox_messages` (`common-outbox`) và chống xử lý trùng lặp qua `processed_events` trên **Apache Kafka KRaft**.
- **Atomic CAS Inventory & Xuất Kho FEFO:** Giữ tồn kho an toàn dưới tải tranh chấp bằng cập nhật nguyên tử **Compare-And-Swap** (`(on_hand - reserved) >= N`) kết hợp ưu tiên lô cận hạn **FEFO** (`AtomicStockConcurrencyTest`, `FefoAllocationPolicyTest`).
- **Sổ Cái Kép Bất Biến (Double-Entry Accounting Ledger):** Đảm bảo nguyên tắc `Tổng Nợ (Debit) == Tổng Có (Credit)`, tự động trích **10% hoa hồng sàn** và ghi có **90% doanh thu cho Seller** sau đối soát/hoàn tất (`DoubleEntryLedgerTest`).

---

## Kiến Trúc Hệ Thống

### Sơ Đồ Kết Nối & Bảng Cổng Dịch Vụ (Port Map)

```mermaid
flowchart TD
    Browser["Trình Duyệt Client\nReact 18 · Vite 5 · Three.js · MediaPipe\n(Cổng 3000)"] -->|"REST / SSE / JWT Bearer"| GW["API Gateway\nQuarkus Vert.x Proxy & CORS\n(Cổng 8080)"]

    GW -->|"/api/auth, /api/users, /api/shops"| ACC["account-service\nXác thực JWT & RBAC (Cổng 8081)"]
    GW -->|"/api/products"| CAT["catalog-service\nDanh mục INCI & VTO (Cổng 8082)"]
    GW -->|"/api/inventory"| INV["inventory-service\nKho nguyên tử CAS & Lô FEFO (Cổng 8083)"]
    GW -->|"/api/cart, /api/orders"| ORD["order-service\nTách đơn đa shop & Saga (Cổng 8084)"]
    GW -->|"/api/payments, /api/ledger"| PAY["payment-service\nKý quỹ & Sổ cái kép 10/90 (Cổng 8085)"]
    GW -->|"/api/advisor"| AI["ai-advisor-service\nCognitive Router, pgvector & SSE (Cổng 8086)"]

    ACC --> PG[("PostgreSQL 16 + pgvector\nCổng 5432\n5 DB độc lập")]
    INV --> PG
    ORD --> PG
    PAY --> PG
    AI --> PG
    CAT --> MONGO[("MongoDB 7\nCổng 27017\ncatalog_db")]

    ACC <-->|"Outbox / Inbox Events"| KAFKA["Apache Kafka KRaft\nCổng 9092 · Kafka UI 8090"]
    CAT <-->|"Outbox / Inbox Events"| KAFKA
    INV <-->|"Outbox / Inbox Events"| KAFKA
    ORD <-->|"Outbox / Inbox Events"| KAFKA
    PAY <-->|"Outbox / Inbox Events"| KAFKA
    AI <-->|"Outbox / Inbox Events"| KAFKA
```

### Luồng Nghiệp Vụ Split-Order Checkout Saga & Hạch Toán 10% / 90%

```mermaid
sequenceDiagram
    actor Buyer as "Khách Mua (Buyer)"
    participant GW as "API Gateway (8080)"
    participant ORD as "order-service (8084)"
    participant INV as "inventory-service (8083)"
    participant PAY as "payment-service (8085)"
    participant KAFKA as "Kafka KRaft (9092)"

    Buyer->>GW: "POST /api/orders (Giỏ hàng đa Shop + X-Idempotency-Key)"
    GW->>ORD: "Chuyển tiếp JWT + yêu cầu đặt hàng"
    ORD->>INV: "Giữ kho nguyên tử CAS & chọn lô FEFO"
    INV-->>ORD: "Xác nhận giữ chỗ tồn kho (hoặc 409 nếu hết hàng)"
    ORD->>ORD: "Lưu Master Order + Sub-Orders theo từng shopId & Outbox"
    ORD->>KAFKA: "Phát sự kiện OrderCreated (Transactional Outbox)"
    Buyer->>GW: "POST /api/payments/confirm (hoặc COD/Ví/QR)"
    GW->>PAY: "Khởi tạo giao dịch ký quỹ & hạch toán"
    PAY->>PAY: "Ghi sổ cái kép (Debit = Credit: 10% Sàn / 90% Seller)"
    PAY->>KAFKA: "Phát sự kiện PaymentCompleted -> Order & Inventory"
```

> Tài liệu API & thiết kế từng module Backend xem chi tiết tại [`BACKEND_GUIDE.md`](./BACKEND_GUIDE.md) và [`BE-Microservices/README.md`](./BE-Microservices/README.md).

---

## Cấu Trúc Dự Án

```text
WebBanMP/
├── README.md                           # Tài liệu tổng quan, kiến trúc & hướng dẫn vận hành
├── BACKEND_GUIDE.md                    # Tài liệu chi tiết 7 Microservices, Saga, CAS, Double-Entry & REST APIs
├── pom.xml                             # Maven Multi-Module Aggregator (Java 21 / Quarkus 3.15.1)
├── .env.example                        # Mẫu biến môi trường cục bộ (DB, Kafka, JWT, LLM tùy chọn)
├── .github/workflows/ci.yml            # Pipeline CI GitHub Actions (Build/Unit + Roles/access + Roles/fulfillment)
├── BE-Microservices/                   # Hệ thống 7 Microservices + 3 thư viện dùng chung
│   ├── README.md                       # Chỉ mục module Backend
│   ├── common-web/                     # Shared DTOs, mã lỗi chuẩn, Security/CORS utilities
│   ├── common-events/                  # Định nghĩa KafkaTopics & Event Envelopes
│   ├── common-outbox/                  # Transactional Outbox Relay & Idempotent Inbox Consumer
│   ├── account-service/                # Cổng 8081: Auth JWT, RBAC (Buyer/Seller/Admin), Shop Registry, Skin Profile
│   ├── catalog-service/                # Cổng 8082: Sản phẩm MongoDB, bảng INCI, cấu hình VTO
│   ├── inventory-service/              # Cổng 8083: Giữ kho nguyên tử CAS & phân bổ lô hạn dùng FEFO
│   ├── order-service/                  # Cổng 8084: Giỏ hàng, Split-Order theo Shop, khiếu nại & hoàn tiền
│   ├── payment-service/                # Cổng 8085: Thanh toán ký quỹ & Sổ cái kép 10% sàn / 90% Seller
│   ├── ai-advisor-service/             # Cổng 8086: Cognitive Router, pgvector RAG & SSE Streaming Chat
│   └── api-gateway/                    # Cổng 8080: Reverse Proxy, JWT Guard & Routing tập trung
├── frontend/                           # React 18 + Vite 5 + Tailwind CSS + Three.js + GSAP + MediaPipe (Cổng 3000)
│   ├── package.json                    # Scripts: dev, test, verify, verify:ai, verify:vto, build
│   ├── src/
│   │   ├── App.jsx                     # Bộ điều phối trung tâm 3 Zone + History Sync + Intro L'Aube Cashmere
│   │   ├── api.js                      # Hybrid REST Client + 355 sản phẩm chuẩn INCI (fallback khi offline)
│   │   ├── components/                 # UI Components (AuraIntroOverlay, BuyerZone, SellerZone, AdminZone, Cart, Checkout...)
│   │   ├── features/                   # Các phân hệ độc lập (ar-vto, ai-advisor, analytics, graphify)
│   │   ├── hooks/                      # Hooks dùng chung (useBrowserHistorySync, ...)
│   │   └── lib/                        # Bộ não Dược Sĩ AI đa lượt, INCI Registry, CrossZoneSync
│   ├── scripts/                        # verify-frontend.mjs, verify-ai-pharmacist.mjs, verify-ai-vto-and-scanner.mjs
│   └── tests/                          # Unit/regression tests cho API client (`npm test`)
├── infra/
│   ├── docker-compose.yml              # PostgreSQL 16 + pgvector (5432), MongoDB 7 (27017), Kafka KRaft (9092), Kafka UI (8090)
│   ├── postgres/init.sql               # Khởi tạo 5 DBs (account_db, order_db, inventory_db, payment_db, ai_db) & vector
│   ├── scripts/
│   │   ├── start-backend.ps1           # Script khởi động đồng thời 7 Quarkus services trên Windows PowerShell
│   │   ├── verify-all.ps1              # Script chạy trọn bộ 6 cổng kiểm thử (Maven + Frontend)
│   │   ├── ci-role-tests.mjs           # Bộ kiểm thử E2E 3 vai trò thực tế (access & fulfillment)
│   │   └── check-*.mjs                 # Các suite kiểm tra RBAC, CAS, Split Order, Ledger, Dispute/Refund
│   └── k6/                             # Kịch bản stress test chịu tải cao
├── ai/                                 # Dữ liệu INCI, crawler & tri thức tư vấn da liễu
├── agents/                             # Quy tắc kỹ thuật chuyên sâu cho từng phân hệ
├── mcp/                                # Aura Beauty MCP Server
└── docs/                               # Trung tâm tài liệu kiến trúc (ADR-001 -> ADR-005), Spec Kit flows & CI reports
```

---

## Yêu Cầu Hệ Thống & Guardrails Tài Nguyên

| Thành phần | Phiên bản khuyến nghị | Ghi chú |
| :--- | :--- | :--- |
| **Node.js & npm** | `Node 20+ / 22` | Bắt buộc cho Frontend & các script kiểm thử Node (`verify*`, `ci-role-tests.mjs`) |
| **JDK (Java)** | `Java 21 LTS` | Bắt buộc để biên dịch & chạy Backend Quarkus |
| **Apache Maven** | `3.9+` | Quản lý multi-module build từ root `pom.xml` |
| **Docker Desktop** | Bản mới nhất | Cung cấp PostgreSQL 16 (`pgvector`), MongoDB 7, Kafka KRaft, Kafka UI |
| **RAM trống tối thiểu** | `>= 2 GB` (chỉ FE) · `>= 3 GB` trước build · `>= 8 GB` (Full Stack 7 JVM) | Trên Windows nên đặt giới hạn heap trước khi build:<br>`$env:MAVEN_OPTS="-Xmx1g"` và `$env:NODE_OPTIONS="--max-old-space-size=1024"` |

---

## Hướng Dẫn Chạy Nhanh (Quick Start)

Chọn **1 trong 3 chế độ** phù hợp với nhu cầu đánh giá hoặc phát triển của bạn:

### Chế độ A — Chạy Nhanh Frontend Demo (Không cần Docker / Java)

Phù hợp nhất để xem nhanh toàn bộ giao diện, hoạt cảnh mở màn 3D *L'Aube Cashmere*, 3D YSL Showcase, AR Virtual Try-On, Dược Sĩ AI và luồng Buyer/Seller/Admin nhờ cơ chế Hybrid API + đồng bộ cục bộ (`crossZoneSync`):

```powershell
# Cài dependencies (lần đầu)
npm --prefix frontend install

# Khởi chạy Vite Dev Server (giới hạn heap an toàn)
$env:NODE_OPTIONS="--max-old-space-size=1024"
npm --prefix frontend run dev
```

Mở trình duyệt tại **`http://localhost:3000`** *(hoặc **`http://localhost:3000/?intro=1`** để xem lại hoạt cảnh mở màn điện ảnh)*.

---

### Chế độ B — Chạy Full-Stack Doanh Nghiệp (Docker + 7 Microservices + Frontend)

#### Bước 1: Khởi động Hạ tầng Database & Kafka
```powershell
docker compose -f infra/docker-compose.yml up -d
docker compose -f infra/docker-compose.yml ps
```
> Chờ các dịch vụ báo trạng thái `healthy`: `postgres` (`5432`), `mongo` (`27017`), `kafka` (`9092`), `kafka-ui` (`8090`).

#### Bước 2: Khởi động 7 Microservices Backend
- **Cách 1 — Script tự động trên Windows PowerShell (mở 7 cửa sổ `quarkus:dev` với `-Xmx512m` mỗi service):**
  ```powershell
  powershell -ExecutionPolicy Bypass -File infra/scripts/start-backend.ps1
  ```
- **Cách 2 — Build & chạy thủ công bằng Maven / JAR (xem thêm trong [`BACKEND_GUIDE.md`](./BACKEND_GUIDE.md)):**
  ```powershell
  $env:MAVEN_OPTS="-Xmx1g"
  mvn -T 1 -B -ntp package
  ```

Kiểm tra nhanh trạng thái Gateway tại **`http://localhost:8080/health`** và Kafka UI tại **`http://localhost:8090`**.

#### Bước 3: Khởi động Frontend kết nối Gateway
```powershell
npm --prefix frontend install
$env:NODE_OPTIONS="--max-old-space-size=1024"
npm --prefix frontend run dev
```
Mọi request `/api/*` từ **`http://localhost:3000`** sẽ được Vite proxy tự động sang **`http://localhost:8080`**.

---

### Chế độ C — Kích Hoạt Real LLM cho Dược Sĩ AI (Tùy Chọn)

1. Tạo file `.env` ở thư mục gốc từ mẫu [`.env.example`](./.env.example):
   ```powershell
   Copy-Item .env.example .env
   ```
2. Điền một trong các provider vào `.env` *(file `.env` đã nằm trong `.gitignore`, tuyệt đối không commit secret lên GitHub)*:
   - **Google Gemini:** `GEMINI_API_KEY=...` (`GEMINI_MODEL=gemini-2.5-flash`)
   - **OpenAI:** `OPENAI_API_KEY=...` (`OPENAI_MODEL=gpt-4o-mini`)
   - **Ollama Local:** `OLLAMA_ENABLED=true` (`OLLAMA_BASE_URL=http://localhost:11434`, `OLLAMA_MODEL=qwen2.5:7b`)
3. Nếu không cấu hình key, `ai-advisor-service` và Frontend AI Advisor vẫn hoạt động đầy đủ với bộ rule tư vấn da liễu nội bộ phủ 355 sản phẩm.

---

## Hướng Dẫn Chạy Trên IDE

### 1. IntelliJ IDEA (Khuyến nghị cho Backend Java / Quarkus)
1. **File → Open...** → chọn **`pom.xml`** ở thư mục gốc → chọn **Open as Project**.
2. **File → Project Structure (`Ctrl+Alt+Shift+S`):** đặt **SDK = Java 21**, **Language Level = 21**.
3. **Settings → Build, Execution, Deployment → Compiler → Annotation Processors:** bật **Enable annotation processing**.
4. Khởi động hạ tầng ở Terminal tích hợp: `docker compose -f infra/docker-compose.yml up -d`.
5. Tạo các Maven Run Configuration cho 7 service (`-pl BE-Microservices/<tên-service> quarkus:dev`, VM Options `-Xmx512m`) hoặc chạy trực tiếp từng file `*Test.java` (`HexagonalArchitectureTest`, `AtomicStockConcurrencyTest`, `DoubleEntryLedgerTest`).
6. Chạy Frontend: `npm --prefix frontend run dev`.

### 2. Visual Studio Code / Cursor (Khuyến nghị cho Full-Stack)
1. Cài extensions: `vscjava.vscode-java-pack`, `redhat.vscode-quarkus`, `bradlc.vscode-tailwindcss`.
2. Mở thư mục gốc dự án (`File → Open Folder...`).
3. Mở **2 Terminal (`Ctrl + ~`)**:
   - Terminal 1: `docker compose -f infra/docker-compose.yml up -d` rồi `powershell -ExecutionPolicy Bypass -File infra/scripts/start-backend.ps1`.
   - Terminal 2: `npm --prefix frontend install` rồi `npm --prefix frontend run dev`.

### 3. Eclipse IDE
1. **File → Import... → Maven → Existing Maven Projects** → trỏ vào thư mục gốc chứa `pom.xml`, chọn root `cosmetics-platform` và 10 module con.
2. Đặt JRE 21 tại **Window → Preferences → Java → Installed JREs** (Compiler compliance level `21`).
3. Chạy Docker Compose ngoài terminal, sau đó chuột phải từng service → **Run As → Maven build...** với goal `quarkus:dev` và VM arg `-Xmx1g`.

---

## Tài Khoản Demo & Kịch Bản Trải Nghiệm 5 Phút

Dữ liệu tài khoản được đồng bộ giữa Backend seed ([`DatabaseInitializer.java`](./BE-Microservices/account-service/src/main/java/com/cosmetics/account/config/DatabaseInitializer.java)) và lớp fallback Frontend ([`frontend/src/api.js`](./frontend/src/api.js)):

| Vai trò | Email đăng nhập | Mật khẩu chuẩn (Full-Stack & FE) | Mật khẩu rút gọn (chỉ FE Offline) | Quyền hạn chính |
| :--- | :--- | :--- | :--- | :--- |
| **Buyer (Khách mua)** | `buyer@cosmetics.com` | `buyer123456` | `123456` | Duyệt danh mục, Soi INCI, AR Try-On, Dược Sĩ AI, Giỏ hàng & Thanh toán tách đơn, Theo dõi/Khiếu nại đơn |
| **Seller (Chủ shop)** | `seller@cosmetics.com` | `seller123456` | `123456` | Kênh Người Bán (`shop-010`), quản lý SKU/lô FEFO, xác nhận & đóng gói đơn con |
| **Admin (Quản trị sàn)** | `admin@cosmetics.com` | `admin123456` | `123456` | Phê duyệt Shop/Sản phẩm, xử lý khiếu nại hoàn tiền, đối soát Sổ cái kép 10%/90%, BI & Boardroom Mode |

### Gợi Ý Kịch Bản Kiểm Thử Trực Quan (5 Phút)
1. **Mở màn & 3D Hero (`0:00 – 1:00`):** Vào `http://localhost:3000/?intro=1` để xem trọn 4 hồi hoạt cảnh *L'Aube Cashmere* (hoặc nhấn `"Bỏ qua →"`), xoay chai nước hoa YSL Libre 3D 360° và thử đóng/mở nắp.
2. **Khám phá & Edge-AI (`1:00 – 2:30`):** Lọc danh mục bằng **Soi Hoạt Chất** (*Niacinamide*, *BHA*, *Retinol*...), mở modal **AR Try-On** thử màu son/phấn, và chat đa lượt với **Dược Sĩ AI**.
3. **Mua hàng & Thanh toán Split-Order (`2:30 – 3:30`):** Đăng nhập `buyer@cosmetics.com`, thêm sản phẩm từ 2 thương hiệu khác nhau vào giỏ → mở MiniCart → bấm **"Xem giỏ hàng"** hoặc **"Thanh toán ngay"** → quan sát tách đơn đa shop & breakdown ký quỹ 10%/90%.
4. **Kênh Người Bán & Quản Trị (`3:30 – 5:00`):** Đăng xuất → đăng nhập `seller@cosmetics.com` xem danh sách đơn hàng/tồn kho FEFO → chuyển sang `admin@cosmetics.com` kiểm tra **Admin Command Center**, khiếu nại và biểu đồ doanh thu GMV.

---

## Kiểm Thử & Cổng Chất Lượng (CI)

Pipeline CI tại [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) bắt buộc **3 status checks** trước khi merge vào nhánh `main`:
1. **`Build and unit tests`** — Build toàn bộ 11 Maven modules (`mvn -T 1 -B -ntp package`), chạy test Frontend API, kiểm toán 355 sản phẩm + 9 INCI filters, benchmark Dược Sĩ AI & VTO/Scanner, và Vite production build.
2. **`Roles / access`** — Khởi chạy Docker (`postgres`, `mongo`, `kafka`) + 6 Quarkus JARs thực tế để kiểm chứng phân quyền 3 vai trò (`check-order-access.mjs`, `check-account-cart-payment-access.mjs`, chế độ sandbox).
3. **`Roles / fulfillment`** — Kiểm chứng E2E luồng đặt hàng tách shop, giữ kho CAS, thanh toán, sổ cái kép 10%/90%, idempotency, và khiếu nại/hoàn tiền (`check-fulfillment-disputes.mjs`).

### Lệnh Chạy Kiểm Thử Trên Máy Local (Windows PowerShell)

```powershell
# Kiểm tra RAM trống (> 3 GB trước khi build Maven)
[math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory / 1MB, 2)

# Chạy trọn gói 6 cổng Unit + Audit + Build (Backend + Frontend) trong 1 lệnh:
powershell -ExecutionPolicy Bypass -File infra/scripts/verify-all.ps1
```

Hoặc chạy từng lệnh riêng lẻ:

```powershell
# Backend: Biên dịch, chạy toàn bộ JUnit 5, ArchUnit, CAS, FEFO, Double-Entry & đóng gói Quarkus JAR
$env:MAVEN_OPTS="-Xmx1g"
mvn -T 1 -B -ntp package

# Frontend: Unit tests, Integrity & INCI audit, AI & VTO benchmarks, Production build
$env:NODE_OPTIONS="--max-old-space-size=1024"
npm --prefix frontend test
npm --prefix frontend run verify
npm --prefix frontend run verify:ai
npm --prefix frontend run verify:vto
npm --prefix frontend run build

# E2E 3 Vai Trò Thực Tế (yêu cầu Docker infra đã chạy từ `docker compose -f infra/docker-compose.yml up -d` và đã chạy `mvn package`)
node infra/scripts/ci-role-tests.mjs access --allow-local
node infra/scripts/ci-role-tests.mjs fulfillment --allow-local
```

> Xem thêm đặc tả bộ test 3 vai trò tại [`docs/modules/ci/README.md`](./docs/modules/ci/README.md) và [`docs/modules/ci/verification.md`](./docs/modules/ci/verification.md).

---

## Xử Lý Sự Cố Thường Gặp

1. **Xung đột cổng (`3000`, `8080–8086`, `5432`, `27017`, `9092`) trên Windows:**
   - Tìm PID đang giữ cổng rồi chỉ dừng đúng PID đó (tránh `taskkill /im` hàng loạt):
     ```powershell
     netstat -ano | findstr :8080
     Stop-Process -Id <PID>
     ```
2. **`catalog-service` không kết nối được MongoDB:**
   - Hạ tầng [`infra/docker-compose.yml`](./infra/docker-compose.yml) cấu hình MongoDB 7 local ở `mongodb://localhost:27017/catalog_db` **không cần username/password**. Không thêm thông tin xác thực trừ khi bạn tự bật Mongo Auth.
3. **PostgreSQL thiếu 1 trong 5 DB hoặc thiếu extension `vector`:**
   - Khởi tạo lại volume/container từ đầu để chạy [`infra/postgres/init.sql`](./infra/postgres/init.sql):
     ```powershell
     docker compose -f infra/docker-compose.yml down -v
     docker compose -f infra/docker-compose.yml up -d
     ```
4. **Lỗi thiếu RAM / `OutOfMemoryError` khi build:**
   - Luôn thiết lập `$env:MAVEN_OPTS="-Xmx1g"` (dùng `mvn -T 1`) và `$env:NODE_OPTIONS="--max-old-space-size=1024"`.
5. **Lỗi SSL/TLS Schannel khi `git push` / `git fetch` trên Windows:**
   - Dùng backend OpenSSL đi kèm Git for Windows:
     ```powershell
     git -c http.sslBackend=openssl push origin <ten-nhanh>
     ```
6. **Không push trực tiếp được vào nhánh `main` (`GH006 Protected branch update failed`):**
   - Nhánh `main` yêu cầu tạo Pull Request và vượt qua đủ 3 CI checks (`Build and unit tests`, `Roles / access`, `Roles / fulfillment`) trước khi merge.

---

## Tài Liệu Liên Quan

- [`BACKEND_GUIDE.md`](./BACKEND_GUIDE.md) — Tài liệu hợp nhất toàn bộ 7 Microservices, kiến trúc phân tán, Kafka Events & REST API Catalog.
- [`BE-Microservices/README.md`](./BE-Microservices/README.md) — Danh sách module Backend và hướng dẫn chạy từng service.
- [`docs/README.md`](./docs/README.md) — Chỉ mục trung tâm tài liệu (`ADR-001` → `ADR-005`, Spec Kit SDD, bằng chứng phát triển).
- [`docs/modules/ci/README.md`](./docs/modules/ci/README.md) & [`docs/modules/ci/verification.md`](./docs/modules/ci/verification.md) — Hướng dẫn & bằng chứng kiểm thử E2E 3 vai trò.
- [`AGENTS.md`](./AGENTS.md) — Hiến pháp kỹ thuật & quy chuẩn vận hành dự án trên Windows.
