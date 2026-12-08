# Danh Sách Công Việc (Tasks) — QT-17 Seller & Admin Executive Dashboards

- [x] **T1.1** Mở rộng `frontend/src/lib/crossZoneSync.js` (broadcasts, auditLogs, assignments, multi-shop seed).  
  `Verify: npm --prefix frontend run build` — **PASSED**
- [x] **T1.2** Tạo `frontend/src/lib/reportExporter.js` (CSV UTF-8 BOM + Print PDF) và `frontend/src/lib/analyticsService.js` (Hybrid API + fallback).  
  `Verify: npm --prefix frontend run build` — **PASSED**
- [x] **T2.1** Bổ sung endpoints non-blocking ở `order-service`, `payment-service`, `inventory-service`, `account-service`.  
  `Verify: mvn -T 1 test-compile` — **PASSED**
- [x] **T2.2** Chạy bộ kiểm thử chốt chặn Backend.  
  `Verify: HexagonalArchitectureTest & AtomicStockConcurrencyTest` — **PASSED**
- [x] **T3.1** Tạo `SellerOverviewView.jsx`, nâng cấp `DataAnalyticsViews.jsx`, `FinanceViews.jsx`, và `SellerZone.jsx`.  
  `Verify: npm --prefix frontend run build` — **PASSED**
- [x] **T4.1** Tạo `AdminBiAnalyticsView.jsx`, `AdminRbacUsersView.jsx`, `AdminCampaignsView.jsx`, tinh chỉnh `AdminDashboardView.jsx` và `AdminZone.jsx`.  
  `Verify: npm --prefix frontend run build` — **PASSED**
- [x] **T5.1** Tạo `DashboardPresentationModal.jsx` và tích hợp vào cả `SellerZone.jsx` & `AdminZone.jsx`.  
  `Verify: npm --prefix frontend run build` — **PASSED**
- [x] **T5.2** Kiểm chứng Clean Root, Zero-Breakage và hội tụ toàn hệ thống.  
  `Verify: git status --short` — **CONVERGED**
