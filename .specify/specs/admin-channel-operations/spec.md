# SPEC: KÊNH QUẢN TRỊ VẬN HÀNH SÀN & EXECUTIVE DASHBOARD (QT-16)

> **Mã quy trình**: `QT-16-ADMIN-CHANNEL-OPERATIONS-DASHBOARD`  
> **Trạng thái**: `APPROVED FOR IMPLEMENTATION`  
> **Phiên bản**: `1.0.0`

---

## 1. Mục Tiêu & Bối Cảnh
Xây dựng đặc tả chi tiết và hoàn thiện toàn bộ tính năng quản trị vận hành sàn thương mại điện tử Aura Beauty Mall (Admin Channel Operations) cùng Bàn điều hành thời gian thực (Executive Dashboard) chuẩn quốc tế (Shopify Polaris, MedusaJS 2.0, Saleor).

## 2. Các Yêu Cầu Cốt Lõi (Core Requirements)
1. **R1 - Quy chuẩn Vận hành Kênh Quản trị**:
   - Thống kê doanh thu & chỉ số kinh doanh: Tổng GMV, 10% Doanh thu hoa hồng sàn, Tỷ lệ đối soát 10/90, AOV.
   - Quản lý vận đơn & giải quyết tranh chấp: Theo dõi trạng thái đơn hàng toàn sàn, tòa trọng tài phân xử hoàn tiền Escrow.
   - Quản lý người bán & đối soát sổ cái kép: Thẩm định hồ sơ Mall, kiểm toán cân bằng Debit = Credit, duyệt giải ngân.
   - Kiểm duyệt sản phẩm & quét độc chất INCI: Phát hiện chất cấm ASEAN Cosmetic Directive (Corticoid, Thủy ngân).
2. **R2 - Executive Admin Dashboard Interface**:
   - Bộ điều khiển chọn khoảng thời gian (`today`, `7d`, `30d`, `quarter`, `year`) cập nhật dữ liệu tức thì.
   - 9 Bento KPI Cards với tỷ lệ phần trăm so sánh (+X.X%) và micro sparklines.
   - Biểu đồ Recharts tương tác: `AreaChart` (Doanh thu & Hoa hồng), `PieChart` (Trạng thái đơn), `BarChart` (Doanh số theo danh mục), Bảng xếp hạng Top gian hàng.
   - Hàng đợi xử lý tác vụ khẩn cấp (Dispute Arbitration, Merchant Approval, INCI Moderation, Payout Requests).
   - Bảng theo dõi sức khỏe 7 Microservices (APM System Health).
3. **R3 - Kiến Trúc 4 Trạng Thái & Zero Blank-Screen**:
   - Hỗ trợ đầy đủ 4 trạng thái: Loading (Skeleton Shimmer), Empty (Minh họa sang trọng + nút hành động), Error (Thông báo lỗi thân thiện + nút Thử lại), Data (Giao diện điều hành đầy đủ).
   - Bộ cô lập lỗi (Card-level Error Boundary) chống sập giao diện toàn trang.

## 3. Tiêu Chí Nghiệm Thu (Acceptance Criteria)
- [x] Tài liệu quy trình QT-16 chuẩn 15 mục tại `docs/flows/QT-16-admin-channel-operations-dashboard.md`.
- [ ] Triển khai `frontend/src/features/admin/adminMockData.js` với bộ tạo số liệu theo các mốc thời gian và liên thông `crossZoneSync.js`.
- [ ] Triển khai `frontend/src/features/admin/AdminDashboardView.jsx` với 9 Bento Cards, 3 biểu đồ Recharts, hàng đợi tác vụ khẩn cấp và APM.
- [ ] Triển khai các modular views: `AdminOrderDisputeViews.jsx`, `AdminSellerLedgerViews.jsx`, `AdminCatalogModerationViews.jsx`, `AdminSecuritySystemViews.jsx`, và `index.js`.
- [ ] Cập nhật `frontend/src/components/AdminZone.jsx` kết nối đầy đủ các tab, bảo toàn tương thích ngược 100%.
- [ ] Kiểm thử thành công `npm --prefix frontend run build` với exit code 0.
