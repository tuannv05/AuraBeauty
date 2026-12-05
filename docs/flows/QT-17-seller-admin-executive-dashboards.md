# QT-17: Dashboard Trình Chiếu, Thống Kê BI & Điều Phối Vận Hành (Seller & Admin)

> **Mã quy trình:** `QT-17-seller-admin-executive-dashboards`  
> **Phiên bản:** 1.0 | **Trạng thái:** Approved  
> **Phạm vi:** Seller Center (`frontend/src/components/SellerZone.jsx`), Admin Command Center (`frontend/src/components/AdminZone.jsx`), Backend Reactive Analytics (`order-service`, `payment-service`, `inventory-service`, `account-service`).

---

## 1. Mục Tiêu Nghiệp Vụ & Vai Trò (Actors)

| Vai trò (Role) | Quyền hạn chính | Mục tiêu sử dụng |
| :--- | :--- | :--- |
| **Seller (`ROLE_SELLER`)** | Xem/quản lý dữ liệu đúng `shopId` của gian hàng đang chọn | Theo dõi KPI kinh doanh, xử lý việc cần làm theo SLA, phân tích chuyển đổi AR VTO, đối soát 90/10, trình chiếu báo cáo kinh doanh và xuất CSV/PDF. |
| **Admin (`ROLE_ADMIN`)** | Toàn quyền điều hành, xem GMV toàn sàn, phân quyền RBAC, phát thông báo | Giám sát tổng thể sàn, phân tích BI chuyên sâu (Tab 9), phân công nhân sự (`STAFF_AUDITOR`/`STAFF_ACCOUNTANT`), phê duyệt nhanh, trình chiếu phòng họp (Boardroom Mode). |
| **Staff (`STAFF_AUDITOR`, `STAFF_ACCOUNTANT`)** | Xử lý hàng đợi được phân công (INCI/Mall hoặc Sổ cái/Rút tiền) | Tiếp nhận phân công từ Admin, kiểm toán Sổ cái kép `Debit = Credit` và xử lý hồ sơ theo SLA < 24h. |

---

## 2. Luồng Chính (Happy Path)

| Bước | Actor | Hành động (Trigger) | Xử lý hệ thống | Kết quả (Outcome) |
| :---: | :--- | :--- | :--- | :--- |
| **1** | Seller / Admin | Mở Seller Center hoặc Admin Command Center | `analyticsService.js` gọi song song API Backend qua Gateway `:8080` (timeout 2.5s); nếu offline tự động hợp nhất dữ liệu thực từ `crossZoneSync` theo `shopId` và `period`. | Hiển thị đầy đủ KPI, biểu đồ Recharts, badge nguồn (`Live API` / `Local Sync`), đủ 4 trạng thái UI. |
| **2** | Seller / Admin | Đổi kỳ thời gian (`today`, `7d`, `30d`, `quarter`, `year`) hoặc đổi Shop | Tính toán lại chuỗi thời gian, tỷ lệ tăng trưởng `%`, bảng đối soát 10/90 và danh sách Top SKU / Top Shop. | Mọi thẻ KPI, biểu đồ, bảng đồng bộ tức thì không bị màn hình trắng. |
| **3** | Admin / Seller | Bấm **Trình Chiếu (Boardroom Mode)** | Mở `DashboardPresentationModal` toàn màn hình 16:9 với bộ slide chuyên đề (5 slide Admin / 4 slide Seller), hỗ trợ phím `←/→/Space/F/Esc` và chuyển giao diện Light/Dark. | Trình chiếu mượt mà trên máy chiếu/TV, có Auto-Play 15s/slide và đổi kỳ ngay trên màn chiếu. |
| **4** | Admin / Seller | Bấm **Xuất Báo Cáo CSV** hoặc **In/Xuất PDF** | `reportExporter.js` xuất file `.csv` chuẩn UTF-8 BOM hoặc mở trang in báo cáo điều hành chuẩn A4 Landscape. | Tải file mở đúng tiếng Việt trên Excel hoặc lưu PDF sắc nét. |
| **5** | Admin | Phân công nhân sự, khóa tài khoản (có Confirm Modal), hoặc phát Thông báo toàn sàn | Cập nhật `crossZoneSync` (và gọi API Backend nếu online), ghi nhận `AuditLog`, phát sự kiện đồng bộ xuống chuông thông báo Seller. | Trạng thái cập nhật hai chiều Admin ↔ Seller ngay lập tức, có lịch sử kiểm toán. |

---

## 3. Luồng Lỗi Bắt Buộc (Error Flows)

| Mã lỗi | Tình huống | Xử lý hệ thống | Thông điệp / Trạng thái UI |
| :--- | :--- | :--- | :--- |
| **E1 - Không quyền (`403 Forbidden`)** | Tài khoản không có `ROLE_ADMIN` gọi API quản trị (`/api/admin/*`, `/api/users/admin/*`) | Backend trả `403 FORBIDDEN` (`BusinessException`); Frontend khóa thao tác quản trị. | Hiển thị cảnh báo quyền hạn rõ ràng, không làm sập trang. |
| **E2 - Không tìm thấy (`404 Not Found`)** | Truy vấn `shopId` không tồn tại hoặc khoảng thời gian chưa có giao dịch | Backend/Service trả danh sách rỗng hoặc `404`. | Hiển thị **Empty State** thân thiện kèm CTA *"Quay lại bộ lọc 30 ngày"* hoặc *"Làm mới"*. |
| **E3 - Không hợp lệ / Quá hạn kết nối (`400` / `503 Timeout`)** | Tham số `period` sai định dạng, hoặc Backend microservices đang tắt/timeout > 2.5s | Chuẩn hóa `period` về `7d`; khi API lỗi/timeout tự động chuyển sang chế độ **Local Sync** (hoặc hiển thị **Error State** + nút *Thử lại* khi mô phỏng lỗi). | Đảm bảo 0% màn hình trắng, người dùng luôn có nút Thử lại và biết rõ trạng thái nguồn dữ liệu. |

---

## 4. Sơ Đồ Luồng & Trạng Thái

```mermaid
flowchart TD
    A["Actor truy cập Seller / Admin Dashboard"] --> B["analyticsService tải dữ liệu theo period & shopId"]
    B --> C{"Backend :8080 phản hồi < 2.5s?"}
    C -->|"Có"| D["Hiển thị chế độ Live API"]
    C -->|"Không / Offline"| E["Hợp nhất crossZoneSync + Deterministic Model (Local Sync)"]
    D --> F["Render Dashboard 4 trạng thái UI"]
    E --> F
    F --> G["Chế độ Trình Chiếu Boardroom / TV Mode"]
    F --> H["Xuất Báo Cáo CSV (UTF-8 BOM) / Print PDF"]
    F --> I["Điều Phối Vận Hành (Confirm Modal + Audit Log + Broadcast)"]
```

```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> DataReady: FetchOK
    Loading --> EmptyView: NoRecords
    Loading --> ErrorView: FatalError
    ErrorView --> Loading: Retry
    DataReady --> PresentationMode: OpenBoardroom
    PresentationMode --> DataReady: ExitEsc
    DataReady --> ConfirmAction: DestructiveClick
    ConfirmAction --> DataReady: ConfirmOrCancel
```

---

## 5. Tiêu Chí Nghiệm Thu (Given / When / Then)

1. **Cho** Seller mở Kênh Người Bán, **Khi** chuyển đổi giữa 3 gian hàng trong Shop Switcher hoặc đổi bộ lọc thời gian, **Thì** toàn bộ KPI, biểu đồ Recharts, phễu AR VTO, bảng đối soát 90/10 và danh sách việc cần làm cập nhật theo đúng gian hàng và kỳ thời gian đó.
2. **Cho** Admin mở Tab 9 (`Báo Cáo GMV Chi Tiết`), **Khi** trang tải xong, **Thì** hiển thị màn hình BI chuyên sâu (`AdminBiAnalyticsView`) tách biệt hoàn toàn với Tab 0 (`Overview`), có đối chiếu Sổ cái kép `10% + 90% = 100%` (`Debit == Credit`).
3. **Cho** Admin hoặc Seller bấm nút **Trình Chiếu**, **Khi** nhấn phím `←`/`→` hoặc `Space`, **Thì** chuyển slide mượt mà không lỗi console, đổi được kỳ thời gian và xuất được báo cáo CSV/PDF thật.
4. **Cho** Admin thực hiện khóa tài khoản ở Tab 6 (RBAC) hoặc kết thúc chiến dịch ở Tab 7, **Khi** nhấn nút thao tác, **Thì** hệ thống bắt buộc hiện **Confirm Modal** nêu rõ hậu quả và ghi nhận vào Nhật ký Điều hành (Audit Log).
5. **Cho** mã nguồn sau khi hoàn tất, **Khi** chạy `mvn clean test-compile`, `HexagonalArchitectureTest`, `AtomicStockConcurrencyTest` và `npm --prefix frontend run build`, **Thì** tất cả đạt trạng thái xanh và thư mục gốc đảm bảo Clean Root.

---

## 6. Đối Chiếu Mã Nguồn Thực Tế

- Seller Center: `frontend/src/components/SellerZone.jsx:26-123` (Navigation & Alias), `frontend/src/features/seller/DataAnalyticsViews.jsx:1-133`, `frontend/src/features/seller/FinanceViews.jsx:1-294`.
- Admin Center: `frontend/src/components/AdminZone.jsx:71-413`, `frontend/src/features/admin/AdminDashboardView.jsx:151-1446`, `frontend/src/features/admin/adminMockData.js:1-334`.
- Backend Controllers: `OrderController.java:18-144`, `LedgerController.java:14-37`, `InventoryController.java:11-37`, `ShopController.java:21-123`, `GatewayRouter.java:170-185`.
