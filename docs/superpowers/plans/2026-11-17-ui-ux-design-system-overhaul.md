# UI/UX Design System Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chấm dứt triệt để các vấn đề chữ quá bé ($<12\text{px}$), màu sắc nút bấm thiếu tương phản, và bố cục nhiều khoảng trống thừa trên cả 3 phân hệ Khách Mua Hàng, Kênh Người Bán và Kênh Quản Trị của Aura Beauty Mall.

**Architecture:** Tái thiết kế Design System tập trung từ gốc qua Design Tokens (`index.css`), mở rộng khung chứa `.container` lên `1320px`, chuẩn hóa thang chữ Typography Scale sàn tối thiểu $12\text{px} - 13\text{px}$ cho metadata/badges, $14\text{px} - 16\text{px}$ cho nội dung và nút bấm đạt chuẩn WCAG 4.5:1. Sau đó lần lượt cập nhật các phân hệ Buyer Zone (Navbar, HomeView, ProductDetailView), Seller Zone và Admin Zone.

**Tech Stack:** React 18, Vite 5, Tailwind CSS, Lucide React icons, CSS Custom Properties (Variables).

**Spec:** [docs/superpowers/specs/2026-11-17-ui-ux-design-system-overhaul-design.md](file:///d:/A_javaFW/WebBanMP/docs/superpowers/specs/2026-11-17-ui-ux-design-system-overhaul-design.md)

## Global Constraints

- Không cài đặt thêm bất kỳ thư viện UI bên ngoài nào (không shadcn, không MUI, không Ant Design).
- Không được làm gián đoạn AR Virtual Try-On 60 FPS, Variant Selector, hoặc luồng SSE Chatbot.
- Không để phát sinh lỗi biên dịch Vite (`npm --prefix frontend run build` phải đạt 100% SUCCESS).
- Giữ vững kỷ luật Clean Root (không xả file tạm ở thư mục gốc).
- Toàn bộ nút bấm và badge phải đạt chuẩn tương phản tối thiểu WCAG AA (4.5:1).

## Review Focus

1. **Thẻ sản phẩm trên màn hình nhỏ/laptop**: Nút "Xem nhanh" và "Thêm giỏ" trên hover phải hiển thị rõ ràng, không bị tràn dòng hoặc che mất giá sản phẩm.
2. **Badge trạng thái đơn hàng (Seller/Admin)**: Các màu nền nhạt (`bg-pink-50`, `bg-emerald-50`) phải có màu chữ đủ đậm (`text-pink-800`, `text-emerald-800`), font tối thiểu 12px để không bị lóa mắt.
3. **Container 1320px trên màn hình lớn**: Không bị lệch trục căn giữa, các banner và thanh điều hướng Navbar phải căn thẳng hàng với lưới sản phẩm.
4. **Header Navbar trên thiết bị di động/tablet**: Các nút TopBar và ô tìm kiếm khi tăng kích thước chữ không được làm vỡ layout ngang hoặc gây thanh cuộn ngang (overflow-x).
5. **Cụm nút CTA tại trang Chi tiết sản phẩm**: Nút "Mua ngay" và "Thêm vào giỏ" phải giữ vững độ nổi bật bề thế, không bị đè lên nhau khi chọn phân loại.

---

### Task 1: Design Tokens & CSS Foundations (`frontend/src/index.css`)

**Files:**
- Modify: `frontend/src/index.css`

**Interfaces:**
- Produces: Updated `.container` (`max-width: 1320px`), enhanced `.btn-pill-primary`, `.btn-pill-outline`, `.btn-pill-soft`, `.btn-pill-rose`, `.squircle-card`, and global Typography tokens.

- [ ] **Step 1: Cập nhật `.container` và mở rộng khung hiển thị**
  Mở rộng `.container` từ `1200px` lên `1320px`, tăng padding ngang thành `20px` (desktop) và `16px` (tablet).

- [ ] **Step 2: Nâng cấp Button Tokens đạt chuẩn tương phản WCAG**
  - `.btn-pill-primary`: Font size 14px, font weight 650, background `#0f172a`, padding `11px 22px`, shadow `0 4px 14px rgba(15,23,42,0.18)`.
  - `.btn-pill-outline`: Font size 14px, font weight 650, border `1.5px solid #cbd5e1`, color `#0f172a`, hover background `#f8fafc`.
  - `.btn-pill-soft`: Font size 13px, font weight 650, background `#f1f5f9`, border `1px solid #e2e8f0`, color `#0f172a`.
  - `.btn-pill-rose`: Font size 14px, font weight 650, background `#e11d48`, hover `#be185d`.

- [ ] **Step 3: Bổ sung lớp tiện ích Typography & Badge đồng bộ**
  Định nghĩa các lớp `.badge-pill`, `.badge-text`, `.caption-text` với sàn font size $12\text{px} - 12.5\text{px}$, font weight 600+.

- [ ] **Step 4: Kiểm tra build Vite**
  Run: `npm --prefix frontend run build`
  Expected: PASS

---

### Task 2: Buyer Zone - Navbar & Global Header (`frontend/src/components/Navbar.jsx`)

**Files:**
- Modify: `frontend/src/components/Navbar.jsx`

**Interfaces:**
- Consumes: Task 1 CSS tokens.
- Produces: High-contrast header with legible 12.5px-14px text.

- [ ] **Step 1: Nâng cấp Top Bar thông báo và liên kết hỗ trợ**
  Thay thế toàn bộ `fontSize: '11px'` tại TopBar (Tra cứu đơn hàng, Kênh người bán, Cam kết) thành `fontSize: '12.5px'`, màu chữ trắng sáng `#f8fafc` hoặc accent rõ nét.

- [ ] **Step 2: Tối ưu thanh tìm kiếm và gợi ý từ khóa**
  - Chữ "Gợi ý:" và các chip từ khóa gợi ý (Serum, BHA, Innisfree) nâng từ `11px` lên `12.5px`, màu `#475569` (thay vì `#94a3b8` mờ nhạt).
  - Dropdown tìm kiếm lịch sử & sản phẩm gợi ý: nâng tiêu đề và tên thương hiệu lên `12.5px - 13px`.

- [ ] **Step 3: Chuẩn hóa Badges số lượng (Giỏ hàng, Thông báo)**
  Kích thước badge số đếm đạt tối thiểu `18px`, font size `11.5px`, font-extrabold để nổi bật trên nền đỏ/hồng.

- [ ] **Step 4: Kiểm tra build Vite & Quét font**
  Run: `npm --prefix frontend run build`
  Expected: PASS

---

### Task 3: Buyer Zone - HomeView & Product Grid (`frontend/src/components/HomeView.jsx`)

**Files:**
- Modify: `frontend/src/components/HomeView.jsx`

**Interfaces:**
- Consumes: Task 1 CSS tokens.
- Produces: Legible, high-density, space-optimized homepage.

- [ ] **Step 1: Banner Hero & Cam kết chất lượng**
  Nâng font cam kết ("Sản phẩm chính hãng", "Kiểm định CBMP Bộ Y Tế", "Cam kết hoàn tiền") từ `11px` lên `13px`, màu chữ sáng rõ `rgba(255,255,255,0.95)`.

- [ ] **Step 2: Thu gọn khoảng dãn cách thừa giữa các section**
  Điều chỉnh các `marginBottom` từ `64px - 80px` thành `36px - 44px` trên toàn bộ các section (Hero, Brand Carousel, Flash Sale, Categories, Skincare Routines, Recommendations).

- [ ] **Step 3: Tân trang thẻ sản phẩm (Product Card)**
  - Tên thương hiệu: nâng từ `11px` lên `12.5px` (`font-weight: 700`, màu `#475569`).
  - Nút hover "Xem nhanh" & "Thêm giỏ": nâng font size từ `11px` lên `13.5px`, font-bold, padding `9px 12px`, nền vững và viền sắc nét.
  - Tên sản phẩm đạt `14.5px - 15px`, giá tiền hiển thị rõ nét $17\text{px} - 19\text{px}$.

- [ ] **Step 4: Danh mục & Flash Sale countdown**
  Nâng nhãn số lượng sản phẩm danh mục từ `11px` lên `12.5px`. Điều chỉnh thanh tiến độ Flash Sale rõ ràng.

- [ ] **Step 5: Kiểm tra build Vite**
  Run: `npm --prefix frontend run build`
  Expected: PASS

---

### Task 4: Buyer Zone - Product Detail View (`frontend/src/components/ProductDetailView.jsx`)

**Files:**
- Modify: `frontend/src/components/ProductDetailView.jsx`

**Interfaces:**
- Consumes: Task 1 CSS tokens.
- Produces: High-impact, legible product detail view.

- [ ] **Step 1: Nâng cấp nhãn chứng nhận Official Mall & VAT**
  - Badge "Gian hàng chính hãng Official Mall": font size `12.5px`, màu `#059669`, nền `#ecfdf5`, viền `1px solid #a7f3d0`.
  - Thông số VAT & Cam kết: font size `13px`, màu xám trung tính `#475569`.

- [ ] **Step 2: Cụm nút CTA Mua Hàng & Thử Màu AR**
  Nút "Thêm vào giỏ" và "Mua ngay" đạt chiều cao $48\text{px} - 52\text{px}$, font size $15\text{px} - 16\text{px}$ đậm nét, phân cấp rõ ràng giữa Primary và Secondary.

- [ ] **Step 3: Bảng thành phần INCI & Đánh giá khách hàng**
  Nâng font các tag loại da (`rev.skin`), nhãn kiểm định từ `10px` lên `12px` với padding thoáng đãng.

- [ ] **Step 4: Kiểm tra build Vite**
  Run: `npm --prefix frontend run build`
  Expected: PASS

---

### Task 5: Seller Zone - Dashboard & Management Tables (`frontend/src/components/SellerZone.jsx`, `frontend/src/features/seller/OrderManagementViews.jsx`, `frontend/src/components/WholesaleDashboard.jsx`)

**Files:**
- Modify: `frontend/src/components/SellerZone.jsx`
- Modify: `frontend/src/features/seller/OrderManagementViews.jsx`
- Modify: `frontend/src/components/WholesaleDashboard.jsx`

**Interfaces:**
- Produces: Professional, highly legible merchant management views.

- [ ] **Step 1: SellerZone Header & Sidebar**
  Nâng cỡ chữ chọn gian hàng, nhãn phân hệ và tooltip từ `10px - 11px` lên `12.5px - 13.5px`.

- [ ] **Step 2: Quản lý đơn hàng (`OrderManagementViews.jsx`)**
  - Bảng danh sách đơn hàng: nâng font các ô (Mã đơn, Tên khách, Tổng tiền, Ngày đặt) từ `10px - 11px` lên `13px`.
  - Badge trạng thái đơn: font size `12px` in đậm, màu chữ đậm trên nền sáng tương phản cao (`text-emerald-800 bg-emerald-100`, `text-amber-800 bg-amber-100`, `text-rose-800 bg-rose-100`).

- [ ] **Step 3: Kênh phân phối kho sỉ (`WholesaleDashboard.jsx`)**
  Nâng font bảng giá sỉ, số lượng tối thiểu MOQ, nút xuất báo cáo và phê duyệt lên `12.5px - 13px`.

- [ ] **Step 4: Kiểm tra build Vite**
  Run: `npm --prefix frontend run build`
  Expected: PASS

---

### Task 6: Admin Zone - Dashboard, Tables & Audit Modals (`frontend/src/components/AdminZone.jsx`)

**Files:**
- Modify: `frontend/src/components/AdminZone.jsx`

**Interfaces:**
- Produces: Clean, readable admin control center.

- [ ] **Step 1: KPI Metric Cards**
  Nâng nhãn thẻ lên `13px`, chỉ số tổng quan đạt `24px - 28px` đậm nét, tỷ lệ phần trăm tương phản cao.

- [ ] **Step 2: Bảng phê duyệt sản phẩm & người dùng**
  Nâng font tên tài khoản, email, vai trò (`ROLE_ADMIN`, `ROLE_SELLER`) và cảnh báo INCI từ `11px` lên `12.5px - 13.5px`.

- [ ] **Step 3: Nút hành động kiểm toán**
  Nâng font các nút duyệt, từ chối, khóa tài khoản lên `13px` có viền rõ ràng.

- [ ] **Step 4: Kiểm tra build Vite**
  Run: `npm --prefix frontend run build`
  Expected: PASS

---

### Task 7: Global Verification & Acceptance

- [ ] **Step 1: Full Build Verification**
  Run: `npm --prefix frontend run build`
  Expected: 0 errors, build thành công dưới 10 giây.

- [ ] **Step 2: Kiểm tra loại bỏ font $<12\text{px}$**
  Chạy lệnh quét xác nhận không còn nút bấm hay nội dung đọc nào còn sử dụng font $10\text{px} - 11\text{px}$.

- [ ] **Step 3: Kiểm tra Clean Root & Git Status**
  Run: `git status --short`
  Expected: Root sạch sẽ, chỉ có file trong whitelist.
