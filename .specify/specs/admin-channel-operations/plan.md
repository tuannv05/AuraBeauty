# PLAN: KÊNH QUẢN TRỊ VẬN HÀNH SÀN & EXECUTIVE DASHBOARD (QT-16)

> **Mã quy trình**: `QT-16-ADMIN-CHANNEL-OPERATIONS-DASHBOARD`  
> **Trạng thái**: `IN PROGRESS`

---

## 1. Thiết Kế Kiến Trúc & Phân Vùng Mã Nguồn

Triển khai cấu trúc mô-đun hóa mới tại `frontend/src/features/admin/`:
```
frontend/src/features/admin/
├── index.js                           # Xuất khẩu tập trung các module
├── adminMockData.js                   # Trình tạo dữ liệu thống kê đa kỳ & liên thông crossZoneSync
├── AdminDashboardView.jsx             # Bàn Chỉ Huy Executive Dashboard với 9 Bento Cards & Recharts
├── AdminOrderDisputeViews.jsx         # Quản lý vận đơn toàn sàn & Tòa trọng tài phân xử
├── AdminSellerLedgerViews.jsx         # Thẩm định hồ sơ Mall & Kiểm toán Sổ cái kép
├── AdminCatalogModerationViews.jsx    # Kiểm duyệt sản phẩm & Quét độc chất INCI
└── AdminSecuritySystemViews.jsx       # An ninh sàn, chống gian lận & Giám sát APM Microservices
```

Và cập nhật container chỉ huy:
```
frontend/src/components/AdminZone.jsx  # Tích hợp các view modular, giữ trọn vẹn tương thích ngược
```

## 2. Kế Hoạch Triển Khai Phẫu Thuật (Surgical Implementation Plan)

### Pha 1: Centralized Mock Data & Analytics Generator (`adminMockData.js`)
- Xây dựng hàm `getAdminAnalytics(period, crossZoneData)` hỗ trợ các khoảng thời gian: `today`, `7d`, `30d`, `quarter`, `year`.
- Tích hợp động với `crossZoneSync.js`:
  - Lấy số lượng đơn hàng thực tế từ `crossZoneSync.getOrders()`.
  - Lấy khiếu nại đang chờ từ `crossZoneSync.getDisputes()`.
  - Lấy số dư Escrow, doanh thu 10% sàn và yêu cầu rút tiền từ `crossZoneSync.getFinance()`.
- Tạo chuỗi dữ liệu chuỗi thời gian (time-series) cho biểu đồ AreaChart (GMV & Hoa hồng sàn).
- Tạo phân bố danh mục mỹ phẩm cho BarChart.
- Tạo phân bố trạng thái đơn hàng cho PieChart / Donut.
- Tạo danh sách Top 5 gian hàng xuất sắc nhất.
- Tạo danh sách trạng thái 7 Microservices (APM dock).

### Pha 2: Production-Ready Executive Dashboard (`AdminDashboardView.jsx`)
- Khung điều khiển trên cùng (Top Control Bar): Bộ chọn thời gian + Nút chuyển trạng thái giả lập (`data`, `loading`, `empty`, `error`) để kiểm thử trực quan.
- 9 Bento Metric Cards: Gross GMV, 10% Net Platform Revenue, Tỷ lệ đối soát 10/90, Đơn hàng đang xử lý, Trọng tài tranh chấp, Hồ sơ Shop chờ thẩm định, Hàng đợi kiểm duyệt INCI, Tỷ lệ đổi trả/khiếu nại, Giá trị đơn trung bình AOV.
- 3 Biểu đồ Recharts chất lượng cao:
  - `AreaChart`: GMV & 10% Platform Revenue over time với gradient Gold & Rose.
  - `PieChart`: Phân bố trạng thái đơn hàng với nhãn tổng đơn hàng ở giữa.
  - `BarChart`: Doanh số theo 5 danh mục mỹ phẩm chủ lực.
- Hàng đợi tác vụ khẩn cấp (Operational Triage Queues): Tab Tranh chấp, Duyệt rút tiền, Kiểm duyệt INCI, Thẩm định Mall với nút thao tác trực tiếp.
- Microservices APM Health dock: 7 Microservices với trạng thái UP, latency và throughput.
- Bao bọc toàn diện với `WidgetErrorBoundary` và 4 UI states.

### Pha 3: Modular Domain Views
- `AdminOrderDisputeViews.jsx`: Quản lý danh sách đơn hàng toàn sàn và giao diện tòa trọng tài phán quyết khiếu nại.
- `AdminSellerLedgerViews.jsx`: Danh sách gian hàng, thẩm định cấp nhãn Official Mall và bảng đối soát Sổ cái kép (Debit = Credit).
- `AdminCatalogModerationViews.jsx`: Danh sách sản phẩm chờ duyệt, hiển thị chi tiết thành phần INCI và trạng thái kiểm tra chất cấm ASEAN.
- `AdminSecuritySystemViews.jsx`: Giám sát an ninh, phát hiện gian lận Sybil và trạng thái APM.
- `index.js`: Xuất khẩu toàn bộ các component trên.

### Pha 4: Container Wiring & Tương Thích Ngược (`AdminZone.jsx`)
- Thay thế mã monolithic cũ trong `AdminZone.jsx` bằng các component mới nhập khẩu từ `features/admin/`.
- Hỗ trợ đầy đủ các tab id: `overview`, `orders`, `disputes`, `merchants`, `products`, `finance`, `users`, `campaigns`, `security`, `analytics`.
- Giữ vững 100% khả năng tương thích với `App.jsx`, `useBrowserHistorySync.js`, `AdminPage.jsx`.

### Pha 5: Kiểm Thử & Nghiệm Thu
- Chạy `npm --prefix frontend run build` kiểm tra exit code 0.
- Xác minh không có cảnh báo cú pháp hoặc lỗi console.
