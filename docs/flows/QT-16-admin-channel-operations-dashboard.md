# QUY TRÌNH NGHIỆP VỤ QT-16: KÊNH QUẢN TRỊ VẬN HÀNH TOÀN SÀN & BÀN CHỈ HUY ĐIỀU HÀNH THƯƠNG MẠI ĐIỆN TỬ (ADMIN COMMAND CENTER & E-COMMERCE OPERATIONS DASHBOARD)
> **Mã quy trình**: `QT-16-ADMIN-CHANNEL-OPERATIONS-DASHBOARD`  
> **Phiên bản**: `1.0.0` | **Trạng thái**: `APPROVED & IMPLEMENTED`  
> **Phân hệ**: Admin Executive Dashboard, Marketplace Moderation, Double-Entry Ledger, Dispute Arbitration, RBAC, Microservices APM  
> **Tiêu chuẩn thiết kế**: International E-commerce Admin UI/UX Standards (Shopify Polaris / Medusa 2.0 / Saleor / Stripe Dashboard)  
> **Vùng tác động**:
> - Frontend: `frontend/src/components/AdminZone.jsx`, `frontend/src/features/admin/`, `frontend/src/lib/crossZoneSync.js`, `frontend/src/hooks/useBrowserHistorySync.js`, `frontend/src/App.jsx`
> - Backend: `backend/account-service/` (Port 8081), `backend/catalog-service/` (Port 8082), `backend/inventory-service/` (Port 8083), `backend/order-service/` (Port 8084), `backend/payment-service/` (Port 8085), `backend/ai-advisor-service/` (Port 8086), `backend/api-gateway/` (Port 8080)

---

## 1. THÔNG TIN QUY TRÌNH & METADATA

- **Tên quy trình**: Bàn Chỉ Huy & Vận Hành Sàn Thương Mại Điện Tử Aura Beauty Mall (Admin Operations Center & Executive Dashboard).
- **Mô tả cốt lõi**: Chuẩn hóa toàn diện kênh điều phối và quản trị sàn thương mại điện tử đa người bán (Multi-Vendor Marketplace) theo các tiêu chuẩn vận hành quốc tế. Cung cấp trung tâm điều hành thời gian thực (Executive Command Center) với 9 chỉ số kinh doanh cốt lõi (Gross GMV, 10% Doanh thu hoa hồng sàn, Tỷ lệ đối soát 10/90, Đơn hàng đang xử lý, Trọng tài tranh chấp Escrow, Thẩm định giấy phép CBMP gian hàng, Hàng đợi kiểm duyệt độc chất INCI ASEAN, Tỷ lệ khiếu nại, Giá trị đơn trung bình AOV), biểu đồ Recharts tương tác đa chiều, các hàng đợi xử lý tác vụ khẩn cấp (Operational Triage Queues) và bảng giám sát hiệu năng 7 Microservices (APM).
- **Cơ chế phòng vệ Zero Blank-Screen**: Áp dụng triệt để kiến trúc 4 trạng thái chuẩn hóa (`Loading`, `Empty`, `Error`, `Data`) có nút thử lại (Retry) và bộ cô lập lỗi cục bộ (Isolated Widget Error Boundaries) trên toàn bộ các widget, đảm bảo không bao giờ phát sinh màn hình trắng hoặc sập giao diện điều hành.

---

## 2. BẢNG TÁC NHÂN & MA TRẬN PHÂN QUYỀN (ACTOR & RBAC MATRIX)

| Mã vai trò | Tên tác nhân | Phạm vi quyền hạn trên Kênh Quản Trị Sàn | Ràng buộc bảo mật & Cô lập |
| :--- | :--- | :--- | :--- |
| `ROLE_ADMIN` | Tổng Quản Trị Viên (Super Administrator) | Toàn quyền kiểm soát hệ thống: xem dashboard tổng quan, thẩm định gian hàng, phê duyệt tài chính, cấu hình voucher sàn, phán quyết tranh chấp cuối cùng, giám sát APM. | Xác thực JWT 2FA, ghi lại Immutable Audit Log cho mọi hành động can thiệp dữ liệu. |
| `STAFF_AUDITOR` | Kiểm Duyệt Viên Pháp Lý & Dược Mỹ Phẩm | Thẩm định hồ sơ pháp lý gian hàng (GPKD, Giấy ủy quyền phân phối), cấp nhãn `OFFICIAL MALL`, kiểm tra danh mục thành phần INCI, khóa sản phẩm chứa chất cấm ASEAN Cosmetic Directive. | Bị giới hạn truy cập phân hệ Tài chính và Cấu hình hệ thống; chỉ có quyền đọc/ghi trên Catalog & Merchant. |
| `STAFF_ACCOUNTANT`| Kế Toán Trưởng & Đối Soát Tài Chính | Kiểm toán Sổ cái kép (`Double-Entry Ledger`), giám sát tài khoản ký quỹ Escrow, đối chiếu Debit/Credit, thẩm định lệnh rút tiền và giải ngân doanh thu 90% cho Shop. | Không có quyền duyệt sản phẩm hoặc thay đổi vai trò người dùng; toàn quyền phân hệ Finance & Ledger. |
| `ROLE_SELLER` | Chủ Gian Hàng (Merchant) | **BỊ CHẶN TRUY CẬP** Kênh Quản Trị (HTTP 403 Forbidden). Chỉ được quyền tương tác qua Kênh Người Bán (`/seller`). | Bị cô lập dữ liệu theo `shopId`; tương tác với Admin thông qua các yêu cầu rút tiền, đăng ký Mall và phản hồi tranh chấp. |
| `ROLE_BUYER` | Khách Hàng Mua Sắm | **BỊ CHẶN TRUY CẬP** Kênh Quản Trị (HTTP 403 Forbidden). Tự động điều hướng về `/home` kèm cảnh báo phân quyền. | Chỉ được phép gửi khiếu nại đổi trả chuyển lên tòa trọng tài sàn nếu thương lượng với Shop bất thành. |
| `SYSTEM` | Động cơ tự động (Quarkus Outbox, Kafka, CAS Engine) | Tự động ghi nhận bút toán Sổ cái kép, khóa tài khoản nghi vấn Sybil Attack, tính toán số liệu thống kê tổng hợp (Rollup Metrics) theo định kỳ. | Hoạt động ngầm với tính nhất quán cao (Atomic & Eventual Consistency). |

---

## 3. MỤC TIÊU NGHIỆP VỤ & TIÊU CHUẨN QUỐC TẾ

1. **Chuẩn hóa Bàn Chỉ Huy (Executive Overview Bento Grid)**:
   - Kế thừa mô hình thiết kế của **Shopify Polaris** và **MedusaJS 2.0**: Các chỉ số cốt lõi được trình bày theo dạng Bento Cards trực quan, đi kèm tỉ lệ biến động so với kỳ trước (`+18.4%`), nhãn trạng thái và biểu đồ mini sparkline.
   - Bộ lọc thời gian linh hoạt: `Hôm nay (Today)`, `7 ngày qua (7D)`, `30 ngày qua (30D)`, `Quý này (Quarter)`, `Năm nay (Year)` cập nhật dữ liệu tự động không cần reload trang.
2. **Khai thác Thư viện Biểu đồ Chuẩn Quốc tế (Interactive Recharts)**:
   - **AreaChart (Xu hướng Doanh thu & Hoa hồng)**: Đường cong mượt Monotone phân tầng rõ ràng giữa 10% Doanh thu sàn (`#D4AF37`) và 90% Tiền chi trả người bán (`#E56B85`).
   - **PieChart / Donut (Phân bố Trạng thái Đơn hàng)**: Tỷ trọng đơn Hoàn tất, Đang giao, Chờ xử lý, Tranh chấp.
   - **Horizontal BarChart (Doanh số theo Danh mục Mỹ phẩm)**: Top ngành hàng bán chạy nhất (Serum, Kem dưỡng, Nước hoa, Son môi AR).
3. **Trung tâm Hàng Đợi Tác Vụ Khẩn Cấp (Operational Triage Queues)**:
   - Rút ngắn thời gian xử lý khiếu nại khách hàng xuống $< 24\text{h}$ thông qua danh sách chờ xử lý ưu tiên.
   - Thẩm định hồ sơ công bố mỹ phẩm (CBMP) và cảnh báo chất cấm INCI bằng AI.
4. **Cam kết 100% Zero Blank-Screen**:
   - Mọi view đều cài đặt 4 trạng thái: `Loading` (Skeleton Shimmer), `Empty` (Trang nhã với minh họa mỹ phẩm cao cấp + nút hành động), `Error` (Thông báo thân thiện kèm nút Thử lại), `Data` (Giao diện điều hành đầy đủ).

---

## 4. BẢNG LUỒNG CHÍNH (8 PHÂN HỆ VẬN HÀNH TOÀN SÀN)

| Mã phân hệ | Tên phân hệ | Trách nhiệm cốt lõi | Dữ liệu & Sự kiện liên thông |
| :---: | :--- | :--- | :--- |
| **MOD-0** | **Bàn Chỉ Huy & Thống Kê Tổng Quan** (`overview`) | Hiển thị 9 Bento KPI Cards, biểu đồ xu hướng doanh thu Recharts, tỷ lệ chia sẻ 10/90, hàng đợi tác vụ khẩn cấp và APM. | Đồng bộ từ `crossZoneSync.getFinance()`, `getOrders()`, `getDisputes()`. |
| **MOD-1** | **Quản Lý Vận Đơn & Đơn Hàng Toàn Sàn** (`orders`) | Theo dõi trạng thái đơn hàng của tất cả gian hàng, lọc theo mã đơn/đơn vị vận chuyển, giám sát đơn trễ hạn fulfillment. | Đồng bộ `order-service` (Port 8084) và bảng `sub_orders`. |
| **MOD-2** | **Tòa Trọng Tài Phân Xử Khiếu Nại** (`disputes`) | Tiếp nhận khiếu nại chưa thể thỏa thuận giữa Buyer và Seller; xem bằng chứng ảnh/video; ra phán quyết hoàn tiền hoặc chuyển tiền cho Seller. | Gọi `crossZoneSync.resolveDispute(id, decision)` $\rightarrow$ kích hoạt bút toán Sổ cái kép. |
| **MOD-3** | **Thẩm Định Gian Hàng & Mall KYC** (`merchants`) | Rà soát hồ sơ mở gian hàng, mã số thuế, giấy ủy quyền thương hiệu; cấp nhãn `OFFICIAL MALL` hoặc chặn shop vi phạm (`BLOCKED`). | Tác động bảng `merchants` trong `account-service` (Port 8081). |
| **MOD-4** | **Kiểm Duyệt Sản Phẩm & Độc Chất INCI** (`products`) | Quét thành phần theo chuẩn ASEAN Cosmetic Directive; tự động cắm cờ các chất cấm (Corticoid, Thủy ngân, Chì); phê duyệt hiển thị lên sàn. | Tác động bảng `products` trong `catalog-service` (Port 8082). |
| **MOD-5** | **Tài Chính, Sổ Cái Kép & Giải Ngân** (`finance`) | Giám sát tài khoản Escrow, bảng kê bút toán bất biến $\sum \text{Debit} = \sum \text{Credit}$, phê duyệt lệnh rút tiền của Seller qua ngân hàng. | Tác động `payment-service` (Port 8085) và bảng `ledger_entries`. |
| **MOD-6** | **Quản Trị Người Dùng & Phân Quyền RBAC** (`users`) | Xem danh sách tài khoản toàn sàn, gán quyền (`STAFF_AUDITOR`, `STAFF_ACCOUNTANT`), khóa tài khoản có hành vi gian lận. | Tác động `account-service` (Port 8081). |
| **MOD-7** | **An Ninh Sàn & Giám Sát APM Microservices** (`security`) | Cảnh báo gian lận Sybil, vòng lặp tài khoản ảo, kiểm tra độ trễ (latency), uptime của cụm 7 Microservices Mutiny Reactive. | Tích hợp dữ liệu Prometheus/Grafana và đồ thị `AdminGraphifyExplorer`. |

---

## 5. SƠ ĐỒ ĐIỀU PHỐI VẬN HÀNH TOÀN SÀN (MERMAID FLOWCHART)

```mermaid
flowchart TD
    subgraph Buyer_Zone ["Phân khu Người Mua (Buyer Zone)"]
        B1["Khách hàng đặt hàng đa Shop"] --> B2["Thanh toán vào Ký quỹ Escrow"]
        B3["Nhận hàng thành công"] --> B4{"Hài lòng?"}
        B4 -- "Có" --> B5["Xác nhận Đã nhận hàng"]
        B4 -- "Không" --> B6["Gửi yêu cầu Trả hàng / Hoàn tiền"]
    end

    subgraph Seller_Zone ["Phân khu Người Bán (Seller Zone)"]
        S1["Đăng sản phẩm mới kèm INCI"] --> S2["Chờ Admin phê duyệt"]
        S3["Nhận đơn hàng & Đóng gói"] --> S4["Xuất kho giao cho ĐVVC"]
        S5["Nhận 90% doanh thu vào Ví"] --> S6["Gửi Yêu cầu Rút tiền Ngân hàng"]
        S7["Bác bỏ khiếu nại của Buyer"] --> S8["Chuyển lên Tòa Trọng Tài Sàn"]
    end

    subgraph Admin_Command_Center ["Bàn Chỉ Huy Admin (Admin Command Center)"]
        A0["Executive Dashboard (9 Bento Cards + Recharts)"]
        
        A1["Hàng đợi Kiểm duyệt INCI (MOD-4)"]
        A2["Hàng đợi Thẩm định Mall (MOD-3)"]
        A3["Tòa Trọng tài Khiếu nại (MOD-2)"]
        A4["Hàng đợi Phê duyệt Rút tiền (MOD-5)"]
        
        A0 --> A1
        A0 --> A2
        A0 --> A3
        A0 --> A4
        
        A1 -- "Phê duyệt" --> P_OK["Sản phẩm Active trên 51 Sub-menu"]
        A1 -- "Từ chối" --> P_REJ["Khóa sản phẩm vi phạm"]
        
        A2 -- "Cấp phép" --> M_MALL["Gắn nhãn Official Mall"]
        
        A3 -- "Hoàn tiền cho Buyer" --> LEDGER_REFUND["Sổ cái kép: Refund Buyer từ Escrow"]
        A3 -- "Bảo vệ Seller" --> LEDGER_SETTLE["Sổ cái kép: Giải ngân 90% cho Seller"]
        
        A4 -- "Duyệt lệnh rút tiền" --> BANK_TRANSFER["Chuyển khoản qua Cổng Ngân hàng"]
    end

    subgraph Ledger_Engine ["Động cơ Kế toán Sổ cái kép (Double-Entry Ledger)"]
        L1["Invariant: Tổng Nợ (Debit) == Tổng Có (Credit)"]
        L2["Tách dòng tiền: 10% Phí sàn / 90% Công nợ Shop"]
    end

    B2 --> A0
    S1 --> A1
    B5 --> L2
    L2 --> S5
    S6 --> A4
    S8 --> A3
    LEDGER_REFUND --> L1
    LEDGER_SETTLE --> L1
```

---

## 6. LUỒNG PHỤ & XỬ LÝ LỖI (EXCEPTION HANDLING)

- **E1 - Truy cập trái phép Kênh Admin (HTTP 403 Forbidden)**:
  - *Điều kiện kích hoạt*: Người dùng chưa đăng nhập hoặc đăng nhập với vai trò `ROLE_BUYER`, `ROLE_SELLER` cố tình truy cập URL `/?view=admin`.
  - *Cách xử lý*: Hệ thống chặn hiển thị toàn bộ nội dung Admin, render thẻ cảnh báo `Khu Vực Quản Trị Hệ Thống (Admin Only)` kèm nút quay về trang chủ hoặc mở modal đăng nhập Admin.
- **E2 - Vi phạm Bất biến Sổ cái kép (Double-Entry Invariant Violation)**:
  - *Điều kiện kích hoạt*: Tổng Nợ khác Tổng Có trong một bút toán hạch toán đơn hoặc giải ngân.
  - *Cách xử lý*: Giao dịch bị rollback khẩn cấp, ghi log lỗi cấp độ `FATAL`, cắm cờ khóa giao dịch và gửi cảnh báo khẩn cấp lên Dashboard cho Kế toán viên (`STAFF_ACCOUNTANT`).
- **E3 - Phát hiện Hoạt chất cấm trong Danh mục INCI**:
  - *Điều kiện kích hoạt*: Sản phẩm đăng ký chứa Corticoid, Thủy ngân vượt ngưỡng, Chì hoặc Asen.
  - *Cách xử lý*: Thuật toán AI tự động đánh dấu `FLAGGED_BANNED_SUBSTANCES`, chặn hiển thị ngoài trang người mua, đưa vào hàng đợi cảnh báo độc chất màu đỏ trên Admin Dashboard.
- **E4 - Lỗi kết nối Microservice / Mạng chậm (Network & Service Degradation)**:
  - *Điều kiện kích hoạt*: Một trong các dịch vụ Quarkus bị timeout hoặc trả về mã lỗi 500.
  - *Cách xử lý*: Thẻ dữ liệu hiển thị trạng thái `Error` với thông điệp tiếng Việt dễ hiểu và nút `Thử lại ngay`, các thẻ dữ liệu khác vẫn hoạt động độc lập không bị ảnh hưởng.

---

## 7. SƠ ĐỒ MÁY TRẠNG THÁI (MERMAID STATE DIAGRAMS)

### 7.1 Trạng thái Thẩm định Gian hàng (Merchant Accreditation)
```mermaid
stateDiagram-v2
    [*] --> PENDING: Nộp hồ sơ GPKD & Giấy ủy quyền
    PENDING --> APPROVED: Auditor thẩm định hợp lệ
    PENDING --> REJECTED: Hồ sơ thiếu hoặc giả mạo
    APPROVED --> OFFICIAL_MALL: Đạt chuẩn Mall 100% chính hãng
    APPROVED --> BLOCKED: Phát hiện bán hàng giả / Vi phạm
    OFFICIAL_MALL --> BLOCKED: Vi phạm nghiêm trọng
    BLOCKED --> [*]
```

### 7.2 Trạng thái Trọng tài Tranh chấp (Dispute Arbitration)
```mermaid
stateDiagram-v2
    [*] --> UNDER_REVIEW: Buyer & Seller khiếu nại lên Sàn
    UNDER_REVIEW --> EVIDENCE_COLLECTION: Yêu cầu bổ sung video unbox / hóa đơn
    EVIDENCE_COLLECTION --> ARBITRATION_PENDING: Sẵn sàng phán quyết
    ARBITRATION_PENDING --> REFUNDED_TO_BUYER: Phán quyết có lợi cho Khách
    ARBITRATION_PENDING --> SETTLED_TO_SELLER: Phán quyết có lợi cho Người bán
    REFUNDED_TO_BUYER --> [*]
    SETTLED_TO_SELLER --> [*]
```

---

## 8. CÁC QUY TẮC NGHIỆP VỤ BẤT BIẾN (BUSINESS RULES)

- **BR-01 (Kỷ luật Sổ cái kép)**: $\sum \text{Debit} = \sum \text{Credit}$ là bất biến tuyệt đối. Mọi khoản doanh thu, ký quỹ, hoàn tiền, rút tiền đều phải có 2 vế đối ứng cân bằng hoàn hảo.
- **BR-02 (Tỷ lệ phân bổ hoa hồng sàn)**: Tỷ lệ hoa hồng mặc định là $10\%$ trích về tài khoản doanh thu sàn (`PLATFORM_REVENUE`), $90\%$ còn lại thuộc về công nợ phải trả người bán (`SELLER_PAYABLE`).
- **BR-03 (Bảo toàn Ký quỹ Escrow)**: Tiền thanh toán của người mua được phong tỏa $100\%$ tại tài khoản `ESCROW_HOLDING` cho đến khi đơn hàng chuyển sang `DELIVERED` và qua thời hạn khiếu nại (hoặc khi trọng tài hoàn tất phán quyết).
- **BR-04 (Tiêu chuẩn An toàn Dược Mỹ phẩm)**: Nghiêm cấm lưu hành sản phẩm có chứa các hoạt chất thuộc phụ lục cấm của Hiệp định Mỹ phẩm ASEAN (ASEAN Cosmetic Directive).
- **BR-05 (Điều kiện cấp nhãn Mall)**: Gian hàng chỉ được gắn nhãn `OFFICIAL MALL` khi cung cấp đủ Số Công Bố Mỹ Phẩm (CBMP) còn hiệu lực và mã số thuế doanh nghiệp hợp lệ.

---

## 9. CƠ CHẾ ĐỒNG BỘ REALTIME & NHẬT KÝ KIỂM TOÁN (AUDIT TRAIL)

1. **Reactive Cross-Zone Sync (`crossZoneSync.js`)**:
   - Khi Admin bấm phán quyết tranh chấp $\rightarrow$ Phát sự kiện `aura:cross-zone-sync` $\rightarrow$ Buyer Zone thấy cập nhật trạng thái hoàn tiền, Seller Zone thấy số dư ví biến động tức thì.
   - Khi Admin duyệt rút tiền $\rightarrow$ Trạng thái lệnh rút của Seller chuyển sang `COMPLETED`, số dư tạm giữ giảm tương ứng.
2. **Nhật ký kiểm toán bất biến (Immutable Audit Log)**:
   - Mọi thao tác: Thay đổi vai trò người dùng, cấp nhãn Mall, duyệt rút tiền, phán quyết tranh chấp đều được ghi nhận với cấu trúc:
     `{ timestamp, actorEmail, actionType, targetEntityId, previousState, newState, ipAddress }`.

---

## 10. CẤU TRÚC DỮ LIỆU & ÁNH XẠ MICROSERVICES APIS

| Tính năng Admin | Microservice phụ trách | Endpoint Backend | Cấu trúc DTO / Mock State |
| :--- | :--- | :--- | :--- |
| **Thống kê Doanh thu & Sổ cái** | `payment-service` (Port 8085) | `GET /api/ledger/summary`<br>`GET /api/ledger/entries` | `{ totalPlatformRevenue, totalSellerPayable, totalLedgerEntries, entries: [...] }` |
| **Theo dõi Vận đơn Toàn sàn** | `order-service` (Port 8084) | `GET /api/orders/admin/all`<br>`GET /api/orders/{id}` | `{ id, customer, shopName, totalAmount, status, carrier, trackingCode }` |
| **Trọng tài Tranh chấp** | `order-service` (Port 8084) | `GET /api/disputes`<br>`POST /api/disputes/{id}/arbitrate` | `{ disputeId, orderId, buyer, seller, amount, reason, evidence, status }` |
| **Thẩm định Gian hàng** | `account-service` (Port 8081) | `GET /api/admin/merchants`<br>`PUT /api/admin/merchants/{id}/mall` | `{ id, name, ownerEmail, taxCode, cosmeticLicense, status, isOfficialMall }` |
| **Kiểm duyệt Độc chất INCI** | `catalog-service` (Port 8082) | `GET /api/products/admin/pending`<br>`PUT /api/products/admin/{id}/approve` | `{ id, name, shopName, registrationNumber, inciSummary, safetyStatus }` |
| **Giám sát Sức khỏe APM** | `api-gateway` (Port 8080) | `GET /q/health`<br>`GET /q/metrics` | `{ status: "UP", checks: [ { name: "PostgreSQL", status: "UP", latencyMs: 12 } ] }` |

---

## 11. QUY CHUẨN UI/UX LUXURY MONOCHROME & 4 TRẠNG THÁI GIAO DIỆN

1. **Thiết kế Sang Trọng Chuẩn Quốc Tế (Luxury Cashmere & Blush)**:
   - Nền kính mờ: `rgba(255, 255, 255, 0.85)`, `backdrop-filter: blur(20px)`.
   - Viền hairline tinh xảo: `border: 1px solid #F6D8DF` hoặc `rgba(229, 107, 133, 0.15)`.
   - Hiệu ứng đổ bóng mềm: `box-shadow: 0 12px 32px rgba(229, 107, 133, 0.08)`.
   - Typography: Font sans-serif hiện đại `Plus Jakarta Sans`, tiêu đề font serif sang trọng `Playfair Display`.
2. **Kỷ luật 4 Trạng thái (Zero Blank-Screen Architecture)**:
   - **Loading State**: Hiển thị Shimmer Skeleton mô phỏng chính xác khung thẻ KPI, biểu đồ và hàng bảng dữ liệu.
   - **Empty State**: Minh họa mỹ phẩm tinh tế, thông điệp tiếng Việt lịch sự: *"Hệ thống vận hành tối ưu — Hàng đợi không có tác vụ tồn đọng"*, đi kèm nút CTA làm mới.
   - **Error State**: Hộp thông báo lỗi có icon cảnh báo, mô tả nguyên nhân tiếng Việt thân thiện, nút bấm *"Thử lại ngay"* (`btn-pill-primary`) để tải lại dữ liệu mà không làm trắng màn hình.
   - **Data State**: Giao diện điều phối tương tác đầy đủ với các bộ lọc, biểu đồ Recharts, tooltip và nút xử lý nghiệp vụ.

---

## 12. TIÊU CHÍ NGHIỆM THU (ACCEPTANCE CRITERIA)

- **AC-01 (Hiển thị Bàn Chỉ Huy)**: Cho Quản trị viên đăng nhập, khi truy cập Kênh Quản Trị (`/?view=admin`), hệ thống hiển thị ngay Bàn Điều Hành với 9 Bento KPI Cards, 3 biểu đồ Recharts và Hàng đợi khẩn cấp.
- **AC-02 (Tương tác Bộ Lọc Thời Gian)**: Cho bộ lọc thời gian (`today`, `7d`, `30d`, `quarter`, `year`), khi người dùng bấm chuyển tab lọc, các số liệu KPI, biểu đồ doanh thu và danh sách đơn hàng cập nhật tự động mượt mà.
- **AC-03 (Tương tác Hàng Đợi Khẩn Cấp)**: Cho các hàng đợi Tác vụ khẩn cấp (Tranh chấp, Rút tiền, Duyệt INCI, Thẩm định Mall), khi bấm xử lý, hành động được thực hiện ngay và đồng bộ sang Kênh Người Bán / Kênh Người Mua.
- **AC-04 (Kiểm thử 4 Trạng thái UI)**: Cho thanh chuyển trạng thái thử nghiệm (`Data`, `Loading`, `Empty`, `Error`), khi kích hoạt bất kỳ trạng thái nào, toàn bộ màn hình hoặc từng card hiển thị chính xác theo quy chuẩn mà không gây crash ứng dụng hay lỗi console.
- **AC-05 (Build Production Thành Công)**: Lệnh `npm --prefix frontend run build` thực thi hoàn tất với exit code `0`, không có lỗi cú pháp hoặc thiếu hụt import.

---

## 13. TÍNH TƯƠNG THÍCH NGƯỢC & ẢNH HƯỞNG HỆ THỐNG

- Giữ nguyên $100\%$ tính tương thích với cấu trúc routing hiện tại trong `App.jsx`, `useBrowserHistorySync.js`, `AdminPage.jsx`.
- Duy trì hoạt động bình thường của toàn bộ các tab quản trị trước đây (`overview`, `merchants`, `products`, `users`, `disputes`, `finance`, `campaigns`, `analytics`) đồng thời bổ sung thêm các tab chuyên sâu: `orders` (Quản lý vận đơn) và `security` (An ninh sàn & APM).

---

## 14. GIẢ ĐỊNH & HƯỚNG MỞ RỘNG

- **GD-01**: Cổng thanh toán ngân hàng và giải ngân tự động được mô phỏng an toàn thông qua hàm xử lý `crossZoneSync.approveWithdrawal()`.
- **GD-02**: Hệ thống cảnh báo tự động thông báo qua Telegram/Slack khi phát hiện sản phẩm có chứa Corticoid hoặc có đợt tấn công từ chối dịch vụ.

---

## 15. HƯỚNG DẪN TRIỂN KHAI PHẪU THUẬT (SURGICAL IMPLEMENTATION)

1. **Khởi tạo Module Quản Trị `frontend/src/features/admin/`**:
   - `adminMockData.js`: Quản lý logic tính toán số liệu thống kê đa kỳ, tích hợp hai chiều với `crossZoneSync.js`.
   - `AdminDashboardView.jsx`: Cung cấp Bàn Chỉ Huy chuẩn quốc tế với 9 Bento Cards, Recharts và Triage Hub.
   - `AdminOrderDisputeViews.jsx`: Quản lý đơn hàng toàn sàn và tòa trọng tài phân xử tranh chấp.
   - `AdminSellerLedgerViews.jsx`: Thẩm định gian hàng Mall và kiểm toán Sổ cái kép.
   - `AdminCatalogModerationViews.jsx`: Kiểm duyệt an toàn mỹ phẩm và quét độc chất INCI.
   - `AdminSecuritySystemViews.jsx`: An ninh sàn, chống gian lận Sybil và giám sát APM Microservices.
   - `index.js`: Xuất khẩu tập trung các module.
2. **Nâng cấp `frontend/src/components/AdminZone.jsx`**:
   - Nhập khẩu các view module từ `features/admin/`, tổ chức menu sidebar đầy đủ, gắn kết các tab và bảo đảm 4 trạng thái giao diện toàn diện.
