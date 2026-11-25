# TASKS: KÊNH QUẢN TRỊ VẬN HÀNH SÀN & EXECUTIVE DASHBOARD (QT-16)

> **Mã quy trình**: `QT-16-ADMIN-CHANNEL-OPERATIONS-DASHBOARD`  
> **Trạng thái**: `IN PROGRESS`

---

## Danh Sách Nhiệm Vụ Tuần Tự (Sequential Tasks)

- [x] **Task 1: Xây dựng đặc tả quy trình vận hành QT-16**
  - Tạo `docs/flows/QT-16-admin-channel-operations-dashboard.md` đủ 15 mục.
  - Đồng bộ sang `.specify/specs/admin-channel-operations/` (`spec.md`, `plan.md`, `tasks.md`).
  - *Verify*: Kiểm tra file tồn tại và đúng cấu trúc.

- [ ] **Task 2: Xây dựng Trình Tạo Dữ Liệu Phân Tích `adminMockData.js`**
  - Tạo `frontend/src/features/admin/adminMockData.js`.
  - Hỗ trợ đa khoảng thời gian: `today`, `7d`, `30d`, `quarter`, `year`.
  - Liên thông trực tiếp với `crossZoneSync.js` (orders, disputes, finance, withdrawals).
  - Cung cấp chuỗi thời gian cho AreaChart, Donut PieChart, Horizontal BarChart và APM metrics.
  - *Verify*: Kiểm tra hàm xuất khẩu và tính toán dữ liệu hợp lệ.

- [ ] **Task 3: Triển khai Bàn Chỉ Huy Điều Hành `AdminDashboardView.jsx`**
  - Tạo `frontend/src/features/admin/AdminDashboardView.jsx`.
  - Top Control Bar với bộ lọc thời gian và thanh chuyển 4 trạng thái UI.
  - 9 Bento Metric Cards kèm % delta và sparklines.
  - 3 Biểu đồ Recharts: AreaChart, PieChart, BarChart và Bảng Top Sellers.
  - Hàng đợi tác vụ khẩn cấp (Disputes, Payouts, INCI Moderation, Mall Verification).
  - Bảng APM 7 Microservices.
  - Hỗ trợ đầy đủ 4 trạng thái: Loading skeleton, Empty illustration, Error fallback + retry, Data.
  - *Verify*: Chạy build hoặc test JSX syntax.

- [ ] **Task 4: Triển khai các Modular Views cho Kênh Quản Trị**
  - Tạo `frontend/src/features/admin/AdminOrderDisputeViews.jsx`.
  - Tạo `frontend/src/features/admin/AdminSellerLedgerViews.jsx`.
  - Tạo `frontend/src/features/admin/AdminCatalogModerationViews.jsx`.
  - Tạo `frontend/src/features/admin/AdminSecuritySystemViews.jsx`.
  - Tạo `frontend/src/features/admin/index.js`.
  - Mỗi view đều cài đặt đầy đủ 4 trạng thái và nút hành động nghiệp vụ.
  - *Verify*: Kiểm tra tất cả các export từ `index.js`.

- [ ] **Task 5: Tái Cấu Trúc và Nâng Cấp `AdminZone.jsx`**
  - Chuyển `frontend/src/components/AdminZone.jsx` sang sử dụng các component từ `features/admin/`.
  - Hỗ trợ đầy đủ các tab điều hướng (`overview`, `orders`, `disputes`, `merchants`, `products`, `finance`, `users`, `campaigns`, `security`, `analytics`).
  - Đảm bảo 100% tương thích ngược với `App.jsx`, `useBrowserHistorySync.js`, `AdminPage.jsx`.
  - *Verify*: Kiểm tra các props và state tab routing.

- [ ] **Task 6: Kiểm Thử Build Toàn Diện & Tự Đánh Giá**
  - Thực thi lệnh: `npm --prefix frontend run build`.
  - Đảm bảo exit code 0, không có lỗi runtime hay cảnh báo cú pháp.
  - *Verify*: Ghi lại nhật ký build chi tiết trong `handoff.md`.
