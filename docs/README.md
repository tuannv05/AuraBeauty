<div align="center">

# ✨ AURA BEAUTY MALL — ULTRA-ENGINEERING HAUTE COUTURE 6.0
### Nền Tảng Thương Mại Điện Tử Mỹ Phẩm Đa Người Bán & Trải Nghiệm Thực Tế Ảo AR 3D PBR Đa Tầng

[![Quarkus 3.15](https://img.shields.io/badge/Quarkus-3.15.1_LTS-4695EB?style=for-the-badge&logo=quarkus&logoColor=white)](https://quarkus.io/)
[![Mutiny Reactive](https://img.shields.io/badge/Mutiny_Reactive-100%25_Non--blocking-red?style=for-the-badge&logo=quarkus&logoColor=white)](https://smallrye.io/smallrye-mutiny/)
[![Java 21/22](https://img.shields.io/badge/Java-21%2F22_Modern_JDK-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Apache Kafka](https://img.shields.io/badge/Apache_Kafka-Saga_Choreography-231F20?style=for-the-badge&logo=apachekafka&logoColor=white)](https://kafka.apache.org/)
[![Three.js](https://img.shields.io/badge/Three.js-3D_PBR_Procedural-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![MediaPipe 3D](https://img.shields.io/badge/MediaPipe-478_3D_FaceMesh-007ACC?style=for-the-badge&logo=google&logoColor=white)](https://developers.google.com/mediapipe)
[![React 18](https://img.shields.io/badge/React-18.3_Vite_5-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16_pgvector-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0_Reactive-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Docker](https://img.shields.io/badge/Docker_Compose-Infrastructure-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

<p align="center">
  <b>Hệ sinh thái TMĐT mỹ phẩm cao cấp kết hợp Thiết kế Haute Couture Quiet Luxury, Mô hình 3D PBR Thỏi Son Thủ Tục, AR Makeup Try-On 60 FPS, Trợ lý Da Liễu Adaptive GraphRAG và Hạ tầng Microservices Phản ứng 100% Non-blocking chịu tải cao.</b>
</p>

[🌟 Giới Thiệu](#-tổng-quan-đề-án) • [💎 Đỉnh Cao Công Nghệ](#-đỉnh-cao-công-nghệ-cốt-lõi) • [🏛️ Kiến Trúc Hệ Thống](#️-kiến-trúc-hệ-thống) • [🚀 Hướng Dẫn Khởi Chạy](#-hướng-dẫn-cài-đặt--khởi-chạy) • [🔑 Tài Khoản Thử Nghiệm](#-tài-khoản-thử-nghiệm-demo-accounts) • [🧪 Kịch Bản Trải Nghiệm](#-kịch-bản-trải-nghiệm-tiêu-biểu)

---
</div>

Kiểm thử khi cập nhật code: [GitHub CI và hồi quy ba vai trò](modules/ci/README.md).

## 🌟 TỔNG QUAN ĐỀ ÁN

**Aura Beauty Mall (Aura Maison Ultra-Engineering)** là nền tảng thương mại điện tử chuyên biệt thế hệ mới dành cho ngành làm đẹp, mỹ phẩm cao cấp và dược mỹ phẩm đa người bán (Multi-Vendor Luxury Cosmetic Marketplace). Dự án giải quyết trọn vẹn hai bài toán công nghệ thách thức nhất hiện nay:

1. **Trải Nghiệm Khách Hàng Thượng Hạng (Haute Couture Experience & Edge-AI):**
   - **Hero 3D Procedural PBR Lipstick Showcase:** Mô phỏng vật lý 3D chân thực của thỏi son vát giọt nước (teardrop facet cut) với vật liệu PBR, kim loại mạ vàng chải xước, vỏ đen obsidian nhám satin và tương tác thị giác con trỏ chuột thời gian thực.
   - **Edge-AI Virtual Try-On 2.0 (60 FPS):** Camera AR nhận diện **478 điểm mốc 3D FaceMesh** bằng Google MediaPipe, cho phép khách hàng ướm thử 4 phân hệ trang điểm (Son môi, Phấn má, Kem nền, Phấn mắt) với 4 chất son (Matte, Glossy, Velvet, Satin).
   - **Adaptive Cognitive Hybrid GraphRAG Copilot:** Trợ lý da liễu ứng dụng mô hình RAG 5 tầng chẩn đoán lâm sàng, đối chiếu chéo xung đột hoạt chất (AHA/BHA, Retinol, Niacinamide, Vitamin C), tra cứu thành phần chuẩn **INCI** và cung cấp Thẻ hành động tương tác trực tiếp (Action Cards).
   - **Shopee Mall Navigation Engine:** Cấu trúc 7 danh mục đại diện, 60 phân nhóm chuyên sâu (submenus), 51 sub-chips động, cam kết **0% màn hình trắng (Zero Blank-Screen)** với bộ chuẩn hóa dữ liệu tự phục hồi (Self-Healing Normalizer).

2. **Kỹ Thuật Phần Mềm Chuẩn Doanh Nghiệp (Ultra-Engineering & Zero-Breakage):**
   - **100% Non-blocking Reactive Microservices:** 7 Microservices xây dựng trên **Quarkus 3.15 LTS + Java 21/22 + Mutiny Reactive**, trình điều khiển phản ứng không chặn **Quarkus Reactive PgPool** và **MongoDB Reactive Panache**, khởi động siêu tốc trong `< 2.5s` và tiêu hao RAM `< 100MB` mỗi service.
   - **Saga Choreography & Transactional Outbox:** Tự động phân tách giỏ hàng đa người bán (**Split Order**) thành các đơn hàng con độc lập, điều phối giao dịch phân tán qua **Apache Kafka Clustered Bus** với cơ chế **Idempotent Consumer**.
   - **Giữ Kho Nguyên Tử CAS & FEFO:** Thuật toán so sánh và hoán đổi **CAS (`(on_hand - reserved) >= N`)** ngăn ngừa triệt để tình trạng bán âm kho khi chịu tải cao, kết hợp quản lý lô hạn dùng **FEFO (First-Expired, First-Out)**.
   - **Sổ Cái Kép Kế Toán (Double-Entry Ledger):** Bất biến tài chính phân tán đảm bảo `Tổng Nợ (Debit) = Tổng Có (Credit)`, tự động trích 10% hoa hồng sàn và phân bổ 90% công nợ phải trả cho từng Seller.

---

## 💎 ĐỈNH CAO CÔNG NGHỆ CỐT LÕI

### 1. 💄 Hero 3D Procedural PBR Lipstick Bullet & Case
- **Hình học thủ tục (Procedural Geometry):** Tạo hình vát giọt nước tinh xảo bằng thuật toán cắt mặt nghiêng bán nguyệt (`CylinderGeometry` + `BufferGeometry` angled facet) kết hợp chỏm vát bo tròn mép thực tế thay vì tải file 3D nặng.
- **Vật liệu PBR (Physically-Based Rendering):** 
  - Thỏi son: Chất sáp mịn màng với độ nhám (`roughness: 0.35 - 0.70`), độ phản xạ ánh sáng cao và khả năng đổi màu/chất son trực tiếp theo 4 dòng son (Burgundy, Scarlet, Rose, Nude).
  - Khớp xoay mạ vàng (Gold Metallic Collar): Kim loại bóng gương với môi trường phản chiếu đa hướng (`metalness: 0.95`, `roughness: 0.12`).
  - Vỏ thân Obsidian: Hợp kim đen mờ sang trọng với lớp viền vàng dập nổi.
- **Tương tác thời gian thực:** Con trỏ chuột tạo hiệu ứng thị sai (Parallax effect), xoay 360 độ mượt mà và chế độ tự động quay nhịp nhàng ở 60 FPS.

### 2. 🪞 Edge-AI MediaPipe AR Virtual Try-On 2.0 (60 FPS)
- **Nhận diện khuôn mặt 3D chuẩn xác:** Trích xuất **478 điểm mốc không gian 3 chiều** bằng Google MediaPipe WebGL FaceMesh trực tiếp trên trình duyệt máy khách (Client-side Edge AI), không truyền video về máy chủ nhằm bảo mật quyền riêng tư tuyệt đối.
- **Hòa trộn sắc độ quang học (Luminance Preserving Blending):** Ánh xạ màu sắc son và phấn má tự nhiên bằng cách khử đốm sáng giả (glare artifact removal), giữ nguyên vân môi tự nhiên và nếp biểu cảm khuôn mặt.
- **Thanh trượt đối chiếu Trước/Sau (Split Slider):** Khách hàng có thể kéo thanh trượt để so sánh làn da trước và sau khi trang điểm.

### 3. 🧠 Adaptive Cognitive Hybrid GraphRAG Cosmetic Copilot
- **Quy trình chẩn đoán 5 giai đoạn lâm sàng (5-Stage Diagnostic Engine):**
  1. *Phân tích nhu cầu & Loại da:* Đánh giá tình trạng da theo thang Fitzpatrick và Baumann (Dầu, Khô, Hỗn hợp, Nhạy cảm, Lão hóa).
  2. *Truy vấn đồ thị tri thức INCI:* Tìm kiếm ngữ nghĩa qua vector embeddings tại PostgreSQL `pgvector`, trích xuất xếp hạng an toàn EWG và công dụng dược học.
  3. *Kiểm tra chống chỉ định chéo (Cross-Contraindication Guard):* Cảnh báo nguy cơ kích ứng khi phối hợp hoạt chất (ví dụ: AHA/BHA + Retinol, Niacinamide + Vitamin C nguyên chất ở pH thấp).
  4. *Khởi tạo lộ trình Routine:* Đề xuất chu trình chăm sóc da Sáng (AM) / Tối (PM) theo đúng thứ tự thẩm thấu.
  5. *Thẻ hành động tương tác (Rich Action Cards):* Hiển thị sản phẩm đề xuất kèm nút *Thử màu AR ngay*, *Xem bảng INCI* và *Thêm vào giỏ 1-Click*.

### 4. ⚡ Microservices 100% Non-blocking (Quarkus 3.15 LTS + Mutiny)
- **Toàn diện Reactive Streams:** Toàn bộ tầng giao tiếp HTTP, cơ sở dữ liệu và tin nhắn Kafka được xây dựng bằng Mutiny (`Uni` và `Multi`), chạy trên số lượng luồng cố định của **Vert.x EventLoop**, loại bỏ hoàn toàn cơ chế Thread-per-request blocking truyền thống.
- **Kiểm chứng Hexagonal Architecture bằng ArchUnit:** Tách biệt tuyệt đối giữa tầng nghiệp vụ cốt lõi `domain` (thuần Java 21) và các `adapters` công nghệ.

### 5. 🔄 Giỏ Hàng Đa Shop (Split Order) & Saga Outbox Choreography
- **Tự động tách đơn phân tán:** Khách hàng thanh toán một lần cho giỏ hàng chứa sản phẩm của nhiều nhà bán hàng khác nhau. Hệ thống tự động tạo 1 Master Order và phân tách thành $N$ Sub-orders tương ứng.
- **Đảm bảo tính nhất quán cuối cùng:** Sử dụng mô hình **Transactional Outbox Pattern** với bảng trung gian `outbox_events` lưu cùng giao dịch DB, được chuyển tiếp qua Kafka Bus, giúp toàn hệ thống luôn nhất quán ngay cả khi sập mạng cục bộ.

### 6. ⚖️ Giữ Kho CAS (Compare-And-Swap) & Sổ Cái Kép Kế Toán
- **Chống bán âm kho tuyệt đối:** Kiểm soát tồn kho bằng câu lệnh nguyên tử `UPDATE inventory SET reserved = reserved + :qty WHERE sku = :sku AND (on_hand - reserved) >= :qty`.
- **Sổ cái kép bất biến (Double-Entry Ledger):** Mọi dòng tiền phát sinh đều ghi nhận cặp bút toán Nợ (Debit) và Có (Credit). Tự động khấu trừ 10% hoa hồng nền tảng và kết chuyển 90% doanh thu vào tài khoản công nợ của Seller.

---

## 🏛️ KIẾN TRÚC HỆ THỐNG

### Sơ Đồ Điều Phối Dịch Vụ Tổng Thể

```
                               ┌────────────────────────────────────────────────────────┐
                               │  Khách Hàng (Buyer) / Chủ Shop (Seller) / Quản Trị     │
                               └───────────────────────────┬────────────────────────────┘
                                                           │ (HTTP/1.1, HTTP/2, SSE)
                                                           ▼
                               ┌────────────────────────────────────────────────────────┐
                               │  React 18 SPA + Vite 5 + Tailwind CSS (Port 3000)      │
                               │  - MediaPipe 478 3D AR Try-On (60 FPS WebGL)          │
                               │  - Three.js Procedural PBR Lipstick Bullet             │
                               │  - Adaptive GraphRAG Chat UI & Action Cards            │
                               └───────────────────────────┬────────────────────────────┘
                                                           │
                                                           ▼ (Reverse Proxy / Routing / JWT)
                               ┌────────────────────────────────────────────────────────┐
                               │  API Gateway (Port 8080)                               │
                               │  Quarkus Vert.x Reactive Gateway                       │
                               └──────────────┬───────────────────────────┬─────────────┘
                                              │                           │
                   ┌──────────────────────────┼───────────────────────────┼──────────────────────────┐
                   ▼                          ▼                           ▼                          ▼
        ┌─────────────────────┐    ┌─────────────────────┐     ┌─────────────────────┐    ┌─────────────────────┐
        │   account-service   │    │   catalog-service   │     │  inventory-service  │    │    order-service    │
        │     (Port 8081)     │    │     (Port 8082)     │     │     (Port 8083)     │    │     (Port 8084)     │
        │   PgPool (Mutiny)   │    │   MongoDB Panache   │     │   PgPool (Mutiny)   │    │   PgPool (Mutiny)   │
        └──────────┬──────────┘    └──────────┬──────────┘     └──────────┬──────────┘    └──────────┬──────────┘
                   │                          │                           │                          │
                   └────────────────────┐     │     ┌─────────────────────┘                          │
                                        ▼     ▼     ▼                                                │
                               ┌─────────────────────────────────┐                                   │
                               │      Apache Kafka Clustered     │◄──────────────────────────────────┘
                               │  (Choreographed Saga Event Bus) │
                               └────────┬───────────────┬────────┘
                                        │               │
                                        ▼               ▼
                             ┌─────────────────────┐ ┌─────────────────────┐
                             │   payment-service   │ │  ai-advisor-service │
                             │     (Port 8085)     │ │     (Port 8086)     │
                             │   PgPool (Mutiny)   │ │  PgPool + pgvector  │
                             │ Double-Entry Ledger │ │ INCI Graph Search   │
                             └─────────────────────┘ └─────────────────────┘
```

### Danh Mục Microservices & Cổng Kết Nối

| STT | Dịch Vụ Microservice | Cổng | Cơ Sở Dữ Liệu | Bounded Context & Công Nghệ Cốt Lõi |
| :---: | :--- | :---: | :--- | :--- |
| **1** | **`api-gateway`** | `8080` | *Stateless* | Định tuyến phản ứng, kiểm tra JWT, giải phóng tải Vert.x Proxy |
| **2** | **`account-service`** | `8081` | PostgreSQL (`account_db`) | Quản lý người dùng, hồ sơ người bán, xác thực RBAC, hồ sơ da |
| **3** | **`catalog-service`** | `8082` | MongoDB (`catalog_db`) | Danh mục đa tầng, chuẩn hóa INCI, cấu hình VTO AR 3D, thương hiệu |
| **4** | **`inventory-service`**| `8083` | PostgreSQL (`inventory_db`) | Giữ kho nguyên tử CAS, quản lý số lô hạn dùng FEFO, chống overselling |
| **5** | **`order-service`** | `8084` | PostgreSQL (`order_db`) | Giỏ hàng đa Shop, bộ tách đơn Split Order, Transactional Outbox Relay |
| **6** | **`payment-service`** | `8085` | PostgreSQL (`payment_db`) | Xử lý thanh toán, Sổ cái kép Double-Entry, trích hoa hồng sàn 10% |
| **7** | **`ai-advisor-service`**| `8086` | PostgreSQL (`ai_db` + pgvector)| GraphRAG 5 giai đoạn, truy vấn vector thành phần INCI, Server-Sent Events |
| **8** | **`frontend`** | `3000` | *Browser Storage* | React 18, Three.js PBR, MediaPipe AR 478 điểm 3D, Tailwind CSS |

---

## 🚀 HƯỚNG DẪN CÀI ĐẶT & KHỞI CHẠY

### 1. Yêu Cầu Môi Trường (Prerequisites)
- **Hệ điều hành:** Windows 10/11, macOS hoặc Linux
- **Java Development Kit (JDK):** **Java 21 LTS** hoặc **Java 22**
- **Node.js:** Phiên bản **20.x** hoặc **22.x** (kèm `npm`)
- **Docker & Docker Compose:** Docker Desktop đang chạy
- **Apache Maven:** Phiên bản 3.9+ (hoặc dùng wrapper)

---

### 2. Bước 1: Khởi Động Hạ Tầng (Docker Compose)
Dự án sử dụng Docker Compose để quản lý toàn bộ các thành phần lưu trữ và điều phối:

```bash
# Khởi động cụm dịch vụ ngầm (PostgreSQL, MongoDB, Kafka, Kafka UI)
docker compose -f infra/docker-compose.yml up -d

# Kiểm tra trạng thái toàn bộ dịch vụ (tất cả phải ở trạng thái Up)
docker compose -f infra/docker-compose.yml ps
```

*Địa chỉ truy cập dịch vụ hạ tầng:*
- **PostgreSQL 16 (kèm `pgvector`):** `localhost:5432` *(User: `app`, Pass: `app_secret`)*
- **MongoDB 7.0:** `localhost:27017` *(User: `app`, Pass: `app_secret`)*
- **Apache Kafka Clustered:** `localhost:9092`
- **Kafka Web Console (Kafka UI):** [http://localhost:8090](http://localhost:8090)

---

### 3. Bước 2: Biên Dịch & Chạy Kiểm Thử Tự Động

```bash
# Biên dịch toàn bộ 7 Microservices và các thư viện dùng chung
mvn clean test-compile
```

*(Khuyến nghị) Chạy bộ kiểm thử kiến trúc Hexagonal và Giữ kho nguyên tử CAS:*
```bash
# 1. Kiểm thử kiến trúc Hexagonal Ports & Adapters (ArchUnit)
mvn test -pl backend/account-service,backend/catalog-service -Dtest=HexagonalArchitectureTest

# 2. Kiểm thử giữ kho nguyên tử chịu tải đồng thời (AtomicStockConcurrencyTest)
mvn test -pl backend/inventory-service -Dtest=AtomicStockConcurrencyTest
```

---

### 4. Bước 3: Khởi Chạy Các Dịch Vụ Microservices (Quarkus 3.15 LTS)

Đóng gói các dịch vụ thành file thực thi Quarkus tối ưu:
```bash
mvn package -DskipTests
```

Khởi chạy từng Microservice bằng một cửa sổ dòng lệnh riêng:

```bash
# 1. API Gateway (Port 8080)
java -jar backend/api-gateway/target/quarkus-app/quarkus-run.jar

# 2. Account Service (Port 8081)
java -jar backend/account-service/target/quarkus-app/quarkus-run.jar

# 3. Catalog Service (Port 8082)
java -jar backend/catalog-service/target/quarkus-app/quarkus-run.jar

# 4. Inventory Service (Port 8083)
java -jar backend/inventory-service/target/quarkus-app/quarkus-run.jar

# 5. Order Service (Port 8084)
java -jar backend/order-service/target/quarkus-app/quarkus-run.jar

# 6. Payment Service (Port 8085)
java -jar backend/payment-service/target/quarkus-app/quarkus-run.jar

# 7. AI Advisor Service (Port 8086)
java -jar backend/ai-advisor-service/target/quarkus-app/quarkus-run.jar
```

*(Hoặc sử dụng chế độ phát triển Live Reload: `mvn -pl backend/<service-name> quarkus:dev`)*

---

### 5. Bước 4: Khởi Chạy Ứng Dụng Khách (Frontend React)

```bash
# Di chuyển vào thư mục frontend
cd frontend

# Cài đặt toàn bộ thư viện dependencies
npm install

# Khởi chạy Vite Dev Server (Port 3000)
npm run dev
```

Mở trình duyệt và truy cập: **[http://localhost:3000](http://localhost:3000)**

---

## 🔑 TÀI KHOẢN THỬ NGHIỆM (DEMO ACCOUNTS)

Hệ thống đã chuẩn bị sẵn cơ sở dữ liệu với các tài khoản thử nghiệm đầy đủ phân quyền:

| Vai Trò | Tên Đăng Nhập | Mật Khẩu | Quyền Hạn & Tính Năng Đang Kích Hoạt |
| :--- | :--- | :--- | :--- |
| **Buyer (Khách Mua)** | `buyer1` | `password` | Xem danh mục, thử son & makeup AR 60 FPS, tương tác 3D PBR, chat AI Copilot, đặt đơn đa Shop |
| **Seller (Chủ Shop)** | `seller1` | `password` | Quản lý Shop, tạo sản phẩm, tra cứu số công bố mỹ phẩm (CBMP), duyệt đơn con (Sub-orders) |
| **Admin (Quản Trị)** | `admin` | `password` | Phê duyệt Shop, duyệt sản phẩm lên sàn, đối soát tài chính Sổ cái kép (Double-Entry Ledger) |

---

## 🧪 KỊCH BẢN TRẢI NGHIỆM TIÊU BIỂU

### Kịch Bản 1: Chiêm Ngưỡng Thỏi Son 3D PBR & Thử Màu AR 60 FPS
1. Vào trang chủ [http://localhost:3000](http://localhost:3000).
2. Tại khu vực Hero Showcase, tương tác xoay 360 độ thỏi son **Haute Couture 3D PBR Bullet**, nhấp vào các nút chuyển sắc độ (Burgundy, Scarlet, Rose, Nude) để quan sát sự phản xạ ánh sáng vật lý chân thực.
3. Nhấp nút **"Thử màu AR 60 FPS"** tại thanh công cụ hoặc trên bất kỳ sản phẩm son môi nào.
4. Chọn chế độ **Ảnh mẫu** hoặc **Camera trực tiếp**:
   - Chọn các sắc son khác nhau và đổi chất son (Matte, Glossy, Velvet, Satin).
   - Kéo thanh trượt đối chiếu Trước/Sau để cảm nhận độ mịn và tự nhiên của thuật toán hòa trộn sắc độ.

### Kịch Bản 2: Tư Vấn Phác Đồ Làn Da Với Trợ Lý Adaptive GraphRAG
1. Nhấp vào biểu tượng AI Copilot ở góc dưới bên phải màn hình.
2. Đặt câu hỏi thực tế: *"Da mình bị dầu mụn ẩn và thâm sau mụn, nên chọn serum nào giữa Niacinamide và Vitamin C?"*.
3. Quan sát quy trình chẩn đoán:
   - Trợ lý giải thích cơ chế dược học và kiểm tra độ pH hoạt động an toàn.
   - Trả lời streaming trực tiếp qua Server-Sent Events (SSE).
   - Cung cấp **Thẻ hành động tương tác (Action Cards)** để bấm xem bảng thành phần INCI hoặc thêm trực tiếp vào giỏ hàng.

### Kịch Bản 3: Đặt Đơn Đa Shop & Trải Nghiệm Tách Đơn Tự Động (Split Order)
1. Đăng nhập tài khoản `buyer1`.
2. Chọn 1 sản phẩm của Shop A (ví dụ: *Estée Lauder Advanced Night Repair*) và 1 sản phẩm của Shop B (ví dụ: *YSL The Slim Velvet*).
3. Bấm vào Giỏ hàng và tiến hành Thanh toán.
4. Hệ thống kích hoạt chu trình **Saga Choreography**:
   - Đơn hàng được chia tách thành 2 Sub-order độc lập gửi về cho 2 người bán tương ứng.
   - Tồn kho được giữ nguyên tử qua cơ chế **CAS** mà không lo nguy cơ overselling.

### Kịch Bản 4: Đối Soát Tài Chính Sổ Cái Kép (Admin & Seller Center)
1. Đăng nhập tài khoản `admin`, điều hướng đến mục **Kế toán & Sổ cái**.
2. Kiểm tra danh sách các bút toán ghi nợ/ghi có phát sinh từ các giao dịch thanh toán thành công.
3. Xác nhận tính bất biến: 100% các giao dịch đều có `Debit = Credit`, phân bổ 10% hoa hồng sàn và 90% nợ người bán chính xác đến từng đơn vị tiền tệ.

---

## 📁 CẤU TRÚC THƯ MỤC DỰ ÁN

```
WebBanMP/
├── backend/                       # 7 Microservices Quarkus 3.15 Mutiny Reactive
│   ├── account-service/           # Port 8081: Người dùng, hồ sơ da, RBAC
│   ├── api-gateway/               # Port 8080: Vert.x Reactive Reverse Proxy & JWT
│   ├── catalog-service/           # Port 8082: Sản phẩm MongoDB, INCI, cấu hình VTO AR 3D
│   ├── inventory-service/         # Port 8083: Giữ kho nguyên tử CAS & FEFO
│   ├── order-service/             # Port 8084: Split Order, giỏ hàng, Outbox Relay
│   ├── payment-service/           # Port 8085: Thanh toán, Sổ cái kép Double-Entry
│   ├── ai-advisor-service/        # Port 8086: GraphRAG 5 giai đoạn & pgvector
│   ├── common-events/             # Domain events dùng chung qua Kafka
│   ├── common-outbox/             # Thư viện xử lý Transactional Outbox
│   └── common-web/                # Exception handlers, reactive response models
├── frontend/                      # Giao diện React 18 + Vite 5 + Tailwind CSS
│   ├── src/
│   │   ├── components/            # UI components (Catalog, PDP, Brand, Cart...)
│   │   ├── features/
│   │   │   ├── hero3d/            # Three.js PBR Procedural Lipstick Bullet & Case
│   │   │   ├── vto/               # MediaPipe 478 3D AR Try-On Canvas Engine
│   │   │   └── ai-advisor/        # GraphRAG Copilot UI & Action Cards
│   │   ├── lib/                   # Normalizers, search engine, catalog mappers
│   │   └── api.js                 # API client & self-healing data normalizers
├── infra/                         # Hạ tầng điều phối
│   ├── docker/                    # Docker Compose (PostgreSQL, MongoDB, Kafka)
│   └── k6/                        # Kịch bản kiểm thử tải cao (Stress Testing)
├── docs/                          # Trung tâm tài liệu dự án duy nhất
│   ├── architecture/              # Thiết kế kiến trúc & ADRs (ADR-001 -> ADR-005)
│   ├── flows/                     # Quy trình nghiệp vụ & đặc tả SDD Spec Kit
│   └── README.md                  # Tài liệu giới thiệu dự án (Canonical Readme)
├── pom.xml                        # Maven Aggregator gốc quản trị toàn bộ backend
├── AGENTS.md                      # Hiến pháp vận hành của hệ thống Multi-Agent
├── CLAUDE.md                      # Hướng dẫn quy chuẩn mã nguồn Claude
└── GEMINI.md                      # Hướng dẫn quy chuẩn kỹ thuật Gemini
```

---

<div align="center">
  <b>AURA BEAUTY MALL — ĐỈNH CAO KỸ NGHỆ THƯƠNG MẠI ĐIỆN TỬ MỸ PHẨM</b><br>
  <i>Được phát triển với tinh thần Ultra-Engineering: Zero-Breakage, 100% Non-blocking, và Chuẩn Mực Doanh Nghiệp.</i>
</div>
