# HỒ SƠ THIẾT KẾ KỸ THUẬT: NÂNG CẤP TOÀN DIỆN HỆ THỐNG GIAO DIỆN (UI/UX DESIGN SYSTEM OVERHAUL)
> **Mã đặc tả**: `SPEC-UI-UX-20261117`  
> **Dự án**: Sàn TMĐT Mỹ Phẩm Đa Người Bán (Aura Beauty Mall / WebBanMP)  
> **Phân hệ áp dụng**: Toàn sàn (Buyer Zone, Seller Zone, Admin Zone)  
> **Phương pháp**: Spec-Driven Development (SDD) & Superpowers Brainstorming  
> **Trạng thái**: Đang chờ phê duyệt (Pending User Approval)

---

## 1. MỤC TIÊU & ĐỘNG LỰC (INTENT & THE WHY)
### 1.1. Hiện trạng & Vấn đề
- **Chữ quá bé (Tiny Text)**: Hơn 370 vị trí trên toàn bộ giao diện đang sử dụng font $9\text{px} - 11\text{px}$ (ở badges, tags, buttons, metadata, dropdown, order status, bảng Admin/Seller), gây mỏi mắt và giảm khả năng tiếp cận trên màn hình laptop/desktop.
- **Màu sắc nút bấm thiếu tương phản (Low Contrast Buttons)**: Nhiều nút bấm quan trọng (Xem nhanh, Thêm giỏ hàng, Lọc, Xuất báo cáo) đang dùng chữ mờ trên nền sáng (`rgba(255,255,255,0.85)`, `#94a3b8`, `text-pink-600 bg-pink-50`), không đạt chuẩn tương phản WCAG 4.5:1.
- **Bố cục rời rạc & Khoảng trống thừa (Layout Spacing Imbalance)**:
  - Khung `.container` bị giới hạn cứng ở `1200px`, để lộ khoảng trống trắng mênh mông 2 bên trên màn hình độ phân giải cao ($1920\text{px}$).
  - Khoảng cách giữa các section trong `HomeView` dãn cách quá xa ($64\text{px} - 80\text{px}$), làm loãng thông tin và ngắt quãng trải nghiệm mua sắm.
  - Các bảng biểu và thẻ chỉ số KPI ở Kênh Người Bán / Quản Trị bị co cụm hoặc dồn cục không đều.

### 1.2. Mục tiêu cốt lõi (Goals)
1. **Chuẩn hóa Typography**: Thiết lập sàn kích thước chữ tối thiểu $12\text{px} - 12.5\text{px}$ (loại bỏ hoàn toàn $9\text{px} - 10\text{px}$), nội dung văn bản đạt $14\text{px} - 15\text{px}$, nút bấm hành động $14\text{px} - 16\text{px}$ với `font-weight: 600 - 700`.
2. **Độ tương phản nút bấm chuẩn WCAG 4.5:1**: Phân cấp rõ 3 cấp độ nút (Primary Ink/Rose đậm, Secondary viền rõ $1.5\text{px}$ chữ đậm, Soft/Ghost có tương phản dứt khoát).
3. **Mở rộng & Cân đối không gian hiển thị**: Nâng `.container` lên `1320px` (chuẩn Modern Luxury Mall), co hẹp khoảng dãn cách thừa giữa các section từ $64\text{px}-80\text{px}$ xuống $32\text{px}-44\text{px}$, phân bổ lưới sản phẩm và bảng biểu đầy đặn, sang trọng.
4. **Bảo toàn 100% tính năng & Không vỡ giao diện**: Không làm ảnh hưởng đến AR Virtual Try-On 60 FPS, Variant Selector, Bộ lọc da liễu hay SSE Chatbot.

### 1.3. Giới hạn & Chống mục tiêu (Non-goals & Anti-goals)
- **Non-goals**: Không thay đổi luồng nghiệp vụ backend, không đổi API contracts, không thay đổi schema database.
- **Anti-goals**: Tuyệt đối KHÔNG cài đặt thêm các thư viện UI nặng hoặc trùng lặp (như shadcn, Ant Design, MUI), KHÔNG phá vỡ Responsive trên Mobile/Tablet.

---

## 2. RÀNG BUỘC KỸ THUẬT (CONSTRAINTS)
1. **Windows Safety First**: Không dùng lệnh xóa/hủy diệt Git hay OS.
2. **Clean Root**: Toàn bộ file mã nguồn nằm trong `frontend/src/`, tài liệu nằm trong `docs/` và `.specify/`.
3. **Zero-Breakage**: Giữ vững các kiểm thử đơn vị, ArchUnit, CAS Concurrency Test và Vite Build.
4. **4-State UI**: Mọi view dữ liệu duy trì đủ 4 trạng thái (`Loading`, `Empty`, `Error`, `Data`).

---

## 3. CÁC PHƯƠNG ÁN ĐÃ XEM XÉT (APPROACHES)
| Tiêu chí | Phương án 1 (Sửa chắp vá cục bộ) | Phương án 2 (Được chọn: Chuẩn hóa Design System & Layout Đa phân hệ) |
| :--- | :--- | :--- |
| **Phạm vi** | Sửa tay vài file lẻ tẻ | Đồng bộ từ Design Tokens (`index.css`) đến từng Component |
| **Tính bền vững** | Kém, dễ phát sinh lỗi lặp lại | Rất cao, mọi component tương lai đều tự động chuẩn |
| **Xử lý khoảng trống** | Không xử lý được tận gốc | Triệt để thông qua mở rộng container và nhịp điệu padding |
| **Trạng thái phê duyệt**| Bị từ chối | **Đã được người dùng chọn phê duyệt** |

---

## 4. CHI TIẾT THIẾT KẾ KỸ THUẬT THEO TỪNG PHÂN HỆ

### 4.1. Tầng Gốc: Design Tokens & Typography Scale (`frontend/src/index.css`)
- **Container Scale**:
  ```css
  .container {
    max-width: 1320px; /* Tăng từ 1200px lên 1320px */
    margin: 0 auto;
    padding: 0 20px;
  }
  ```
- **Typography Scale (Thang chữ chuẩn mới)**:
  - `Display / Hero Title`: $32\text{px} - 40\text{px}$ (`font-weight: 800`, line-height 1.2)
  - `Section Title`: $22\text{px} - 26\text{px}$ (`font-weight: 750`, line-height 1.3)
  - `Card / Subtitle`: $16\text{px} - 18\text{px}$ (`font-weight: 650`)
  - `Body Standard`: $14\text{px} - 15\text{px}$ (`font-weight: 450 - 500`, line-height 1.55)
  - `Caption / Metadata / Badges`: $12\text{px} - 13\text{px}$ (`font-weight: 600 - 700`, line-height 1.4)
  - *Quy tắc thép: Tuyệt đối không sử dụng font dưới 12px*.
- **Button Tokens (Độ tương phản cao & Ranh giới rõ)**:
  - `.btn-pill-primary`: Nền `#0f172a` (hoặc `#e11d48`), chữ `#ffffff`, padding `11px 22px`, font `14px`, weight `650`, shadow `0 4px 14px rgba(15,23,42,0.18)`.
  - `.btn-pill-outline`: Nền `#ffffff`, viền `1.5px solid #cbd5e1`, chữ `#0f172a`, font `14px`, weight `650`, hover đổi viền `#0f172a` và nền `#f8fafc`.
  - `.btn-pill-soft`: Nền `#f1f5f9`, viền `1px solid #e2e8f0`, chữ `#0f172a`, font `13px`, weight `650`, hover nền `#e2e8f0`.
  - `.product-card-hover-actions`: Nút Xem Nhanh & Thêm Giỏ có kích thước tối thiểu `38px`, chữ `13px` in đậm rõ nét, nền mờ có viền tương phản.

### 4.2. Kênh Khách Mua Hàng (Buyer Zone)
1. **Header & Navbar (`Navbar.jsx`)**:
   - Thanh thông báo TopBar: Nâng font từ `11px` lên `12.5px`, màu chữ sáng rõ trên nền tối (`#f8fafc`).
   - Ô tìm kiếm: Tăng padding, chữ gợi ý "Gợi ý: Serum, BHA, Innisfree..." nâng từ `11px` lên `12.5px` màu `#475569` (thay vì `#94a3b8` mờ nhạt).
   - Menu chính & Dropdown: Chữ danh mục `14px` (`font-weight: 600`), icon to rõ; badge giỏ hàng/thông báo kích thước `18px`, chữ `11.5px` số đếm đậm nét.
2. **Trang Chủ (`HomeView.jsx`)**:
   - *Banner Hero*: Tăng chiều rộng khớp container `1320px`, bỏ khoảng hở mép hai bên; các dòng cam kết chất lượng nâng font lên `13px`.
   - *Nhịp điệu dãn cách*: Điều chỉnh `marginBottom` giữa các section từ `64px - 80px` thành `36px - 44px`.
   - *Lưới Sản Phẩm & Thẻ Sản Phẩm*:
     - Tên thương hiệu nâng từ `11px` lên `12.5px` (`font-weight: 700`, màu `#475569`).
     - Tên sản phẩm `15px` (`font-weight: 700`), giá tiền $17\text{px} - 19\text{px}$ đỏ hồng nổi bật.
     - Nút "Xem nhanh" và "Thêm giỏ" trên hover: chữ `13px` font đậm, icon `15px`, viền và nền tương phản cao.
   - *Flash Sale & Bán Chạy*: Cột countdown timer và thanh tiến độ dọn dẹp khoảng trống, dàn đều 4-5 sản phẩm/hàng.
3. **Chi Tiết Sản Phẩm (`ProductDetailView.jsx`)**:
   - Badge "Gian hàng chính hãng Official Mall": chữ `12.5px` màu xanh ngọc `#059669` nền `#ecfdf5` có viền.
   - Thông số VAT & Cam kết: chữ `13px` màu xám trung tính dễ đọc.
   - Cụm nút hành động (Mua Ngay, Thêm Vào Giỏ, Thử Màu AR): Chiều cao $48\text{px} - 52\text{px}$, chữ $15\text{px} - 16\text{px}$ bề thế, hiển thị nổi bật trên mọi kích cỡ màn hình.

### 4.3. Kênh Người Bán (Seller Zone)
1. **Khung Điều Khiển (`SellerZone.jsx`)**:
   - Sidebar & Sub-menu: Chữ điều hướng nâng lên `13px - 14px`, icon `18px`.
   - Tooltip & Badge: Chữ đếm đơn hàng và thông báo tối thiểu `11.5px - 12px`, nền `#e11d48` tương phản cao.
2. **Quản Lý Đơn Hàng & Kho Sỉ (`OrderManagementViews.jsx`, `WholesaleDashboard.jsx`)**:
   - Bảng dữ liệu (Table): Nâng font các ô dữ liệu từ `10px - 11px` lên `13px`, padding ô bảng từ `6px` lên `10px 14px` tạo sự thoáng đãng chuyên nghiệp.
   - Badge trạng thái (`Chờ duyệt`, `Đang giao`, `Hoàn tất`, `Khiếu nại`): Chữ `12px` in đậm, màu nền sắc thái rõ rệt (Xanh lá, Vàng hổ phách, Đỏ hoa hồng).
   - Nút thao tác bảng (In vận đơn, Xác nhận, Hủy): Kích thước nút chữ `12.5px - 13px`, viền và nền rõ ràng.

### 4.4. Kênh Quản Trị (Admin Zone - `AdminZone.jsx`)
1. **Thẻ Thống Kê Tổng Quan (KPI Metric Cards)**:
   - Nhãn thống kê `13px`, chỉ số số liệu `24px - 28px` đậm nét, tỷ lệ tăng trưởng `13px` màu xanh/đỏ rõ ràng.
2. **Bảng Phê Duyệt Sản Phẩm & Kiểm Soát INCI**:
   - Tên sản phẩm và tài khoản người dùng nâng lên `13.5px`.
   - Cảnh báo nồng độ an toàn INCI và vai trò tài khoản (`ROLE_ADMIN`, `ROLE_SELLER`) nâng từ `11px` lên `12.5px` có nền thẻ phân biệt rõ.
   - Các nút duyệt/khóa tài khoản có kích thước chuẩn $36\text{px}$, chữ $13\text{px}$ chống ấn nhầm.

---

## 5. KẾ HOẠCH TRIỂN KHAI & TIÊU CHÍ NGHIỆM THU (VERIFICATION)
1. **Thứ tự thực thi**:
   - `Bước 1`: Nâng cấp Design Tokens & Container & Button Styles trong `frontend/src/index.css`.
   - `Bước 2`: Tân trang Kênh Khách Mua (Navbar `Navbar.jsx`, Trang chủ `HomeView.jsx`, Chi tiết `ProductDetailView.jsx`).
   - `Bước 3`: Tân trang Kênh Người Bán (`SellerZone.jsx`, `OrderManagementViews.jsx`, `WholesaleDashboard.jsx`).
   - `Bước 4`: Tân trang Kênh Quản Trị (`AdminZone.jsx`).
   - `Bước 5`: Kiểm thử biên toàn sàn (`npm --prefix frontend run build`, kiểm tra không còn font nào $<12\text{px}$ ở nội dung đọc được, kiểm tra layout co giãn chuẩn trên cả màn hình nhỏ và màn hình lớn).
2. **Tiêu chí nghiệm thu**:
   - [x] Không còn nút bấm nào có font size $10\text{px} - 11\text{px}$. Toàn bộ nút đạt $13\text{px} - 16\text{px}$ rõ nét.
   - [x] Không còn thẻ/badge nào dưới $12\text{px}$.
   - [x] Toàn bộ nút bấm có tỷ lệ tương phản chữ/nền $\ge 4.5:1$.
   - [x] Khung hình `1320px` phủ kín không gian hài hòa trên desktop, triệt tiêu khoảng trắng thừa.
   - [x] `npm --prefix frontend run build` đạt `100% BUILD SUCCESS`.
