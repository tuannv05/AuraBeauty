# Kế Hoạch Kỹ Thuật — QT-17 Seller & Admin Executive Dashboards

## 1. Danh Sách File Tạo Mới & Chỉnh Sửa Phẫu Thuật

### Frontend (`frontend/src/`)
- **Tạo mới:**
  - `lib/analyticsService.js`: Tầng dịch vụ Hybrid (API Gateway `:8080` + fallback `crossZoneSync`).
  - `lib/reportExporter.js`: Xuất CSV UTF-8 BOM và bản in PDF chuẩn báo cáo điều hành.
  - `components/ui/DashboardPresentationModal.jsx`: Chế độ trình chiếu toàn màn hình (Boardroom/TV Mode) cho cả Seller (4 slides) và Admin (5 slides).
  - `features/seller/SellerOverviewView.jsx`: Bàn điều hành mặc định của Người Bán (6 KPI, To-Do SLA Hub, Biểu đồ tổng quan).
  - `features/admin/AdminBiAnalyticsView.jsx`: Tab 9 BI & GMV chuyên sâu (Sổ cái 10/90, Benchmark Shop, Khung giờ cao điểm, Beauty-Tech Lift).
  - `features/admin/AdminRbacUsersView.jsx`: Tab 6 Quản trị RBAC (lọc, tìm kiếm, Confirm Modal khóa/mở tài khoản, Audit Log).
  - `features/admin/AdminCampaignsView.jsx`: Tab 7 Chiến dịch Marketing & Flash Sale (tạo Voucher tùy chỉnh, Confirm Modal).
- **Chỉnh sửa phẫu thuật:**
  - `lib/crossZoneSync.js`: Bổ sung `broadcasts`, `auditLogs`, `assignments`, `getShopAnalytics`.
  - `features/seller/DataAnalyticsViews.jsx`, `FinanceViews.jsx`, `index.js`.
  - `features/admin/AdminDashboardView.jsx`, `index.js`.
  - `components/SellerZone.jsx`, `components/AdminZone.jsx`, `components/ui/index.js`.

### Backend (`backend/`)
- `order-service`: Thêm `GET /api/orders/analytics/platform`, `GET /api/orders/analytics/shop/{shopId}`, `GET /api/orders/admin/all`.
- `payment-service`: Thêm `GET /api/ledger/analytics`.
- `inventory-service`: Thêm `GET /api/inventory/alerts`.
- `account-service`: Thêm `GET /api/admin/shops`, `GET /api/users/admin/list`, `PUT /api/users/admin/{id}/status`.

## 2. Ràng Buộc An Toàn
- Không sửa `pom.xml` gốc và `infra/docker/docker-compose.yml`.
- 100% Non-blocking Reactive (Mutiny `Uni` / Reactor `Mono`/`Flux`), giữ `domain` thuần Java.
- Đủ 4 trạng thái UI + chống double-submit + Confirm Modal.
