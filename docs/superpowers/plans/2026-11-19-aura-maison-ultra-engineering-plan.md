# Aura Maison Ultra-Engineering Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hiện thực hóa Đề án Khoa học & Kỹ thuật Toàn diện "Aura Maison Ultra-Engineering" đạt chuẩn bảo vệ Luận văn Xuất sắc Grade A+: Nâng cấp hệ thống tương tác HCI, đồ họa tính toán Three.js PBR vát giọt nước, buồng 3D Studio ngọc trai, tỷ lệ ảnh 4:5 editorial, và trải nghiệm giác quan trang PDP Concierge (Kính lúp 3X, 3 Tông da thực tế, Tháp 3 tầng hương, Sticky bar).

**Architecture:** Áp dụng phương thức Vertical Slice kết hợp Spec-Kit SDD. Triển khai theo 6 nhiệm vụ tự đóng gói độc lập (self-contained), mỗi nhiệm vụ kết thúc bằng lệnh kiểm thử xác minh và commit git riêng biệt, bảo toàn 100% logic Backend Quarkus Reactive và cơ chế an toàn Windows 11.

**Tech Stack:** React 18, Vite 5, Tailwind CSS 3.4, Three.js WebGL PBR, MediaPipe FaceMesh AR, Lenis, Sonner, Vaul, Recharts, Google Fonts (Playfair Display, Plus Jakarta Sans), Quarkus 3.15 Reactive.

**Spec:** `docs/superpowers/specs/2026-11-19-aura-maison-ultra-engineering-design.md`

## Global Constraints
- Bảo tồn nguyên vẹn các endpoint kết nối Backend Quarkus Reactive cổng 8080 và giỏ hàng Split Order.
- Đảm bảo 0% màn hình trắng (Zero Blank-Screen) trên toàn bộ 51 sub-menus của dự án.
- Cơ chế GPU Guard: Tự động ngắt CSS blur và ambient lighting khi kích hoạt Gương AR để camera đạt 60 FPS mượt mà.
- Tuyệt đối tuân thủ Clean Root Whitelist theo Hiến pháp dự án.
- Không sử dụng các lệnh xóa hủy dữ liệu trên Windows 11.

## Review Focus
1. **Font Loading & Cumulative Layout Shift (CLS)**: Đảm bảo font `Playfair Display` nạp bằng `font-display: swap` và không gây giật layout khi tải trang (CLS = 0).
2. **Three.js WebGL Resource Management**: Thu hồi bộ nhớ geometry, material và renderer khi buồng 3D unmount để tránh rò rỉ RAM.
3. **Texture Magnifier Lens Calculation**: Tính toán tọa độ chuột chuẩn xác theo bounding box để không bị lệch điểm soi khi zoom 3X.
4. **AR Mode Transition**: Tự động vô hiệu hóa hiệu ứng nền khi modal Gương AR mở lên.
5. **Double-submit & Feedback**: Các nút Mua ngay / Thêm giỏ tự động disable và kích hoạt thông báo Sonner Toast stacked sang trọng.

---

### Task 1: Hệ thống Design Tokens & Typography Haute Couture

**Files:**
- Modify: `frontend/src/index.css`
- Modify: `frontend/tailwind.config.js`

**Interfaces:**
- Consumes: Google Fonts CDN (`Playfair Display`, `Plus Jakarta Sans`)
- Produces:
  - Font families: `font-serif-luxury` (`Playfair Display`), `font-sans-luxury` (`Plus Jakarta Sans`)
  - Color Tokens: `--ink-obsidian: #121212`, `--gold-champagne: #C5A059`, `--rose-cashmere: #D98880`, `--canvas-carrara: #FAF9F6`
  - Utility Classes: `.glass-studio-luxury`, `.border-hairline-luxury`, `.shadow-maison-soft`

- [ ] **Step 1: Kiểm tra build trước khi can thiệp**
  Run: `npm --prefix frontend run build`
  Expected: Build thành công code 0.

- [ ] **Step 2: Cập nhật Google Fonts và Design Tokens trong `frontend/src/index.css`**
  Nhập `Playfair Display` (weight 400, 600, 700) và `Plus Jakarta Sans` (weight 400, 500, 600, 700). Thay thế các biến `--accent: #0066ff` và `--accent-rose: #f43f5e` bằng hệ màu Quiet Luxury (`#121212`, `#C5A059`, `#D98880`, `#FAF9F6`).

- [ ] **Step 3: Mở rộng `frontend/tailwind.config.js` với các token thương hiệu mới**
  Khai báo `fontFamily.serif` trỏ tới `Playfair Display`, `fontFamily.sans` trỏ tới `Plus Jakarta Sans`, và bảng màu `champagne`, `obsidian`, `carrara`.

- [ ] **Step 4: Kiểm tra build xác nhận không có lỗi cú pháp CSS**
  Run: `npm --prefix frontend run build`
  Expected: PASS, 0 errors.

- [ ] **Step 5: Commit Git Task 1**
  Run:
  ```bash
  git add frontend/src/index.css frontend/tailwind.config.js
  git commit -m "feat(design-system): integrate Haute Couture typography and Quiet Luxury color tokens"
  ```

---

### Task 2: Đồ Họa Tính Toán Three.js PBR — Điêu Khắc Lõi Son Vát Giọt Nước

**Files:**
- Modify: `frontend/src/features/hero3d/HeroLipstick3DViewer.jsx`

**Interfaces:**
- Consumes: Three.js, CSS variables từ Task 1
- Produces:
  - Lõi son vát giọt nước (*Teardrop Bullet Cut*) với mặt vát phẳng $45^\circ$ thay thế `ConeGeometry`
  - Vật liệu sáp son mô phỏng tán xạ dưới bề mặt (*Subsurface Scattering Sheen*)
  - Vỏ kim loại vàng chải phản xạ Cook-Torrance GGX & Đĩa bóng tiếp xúc Studio (*Soft Contact Shadow*)

- [ ] **Step 1: Khảo sát mã nguồn hiện tại trong `HeroLipstick3DViewer.jsx`**
  Định vị đoạn tạo `bulletTipGeo` đang dùng `ConeGeometry`.

- [ ] **Step 2: Tái cấu trúc hình học Teardrop Sculpted Bullet**
  Thay thế `ConeGeometry` bằng cấu trúc hình học vát giọt nước elip 45° sắc sảo. Cập nhật `MeshPhysicalMaterial` cho sáp son với độ bóng nhung và độ tán xạ ấm. Nâng cấp vỏ son mạ vàng với `roughness: 0.18`, `metalness: 0.95`.

- [ ] **Step 3: Bổ sung đĩa bóng tiếp xúc tán xạ Studio**
  Tạo `shadowMesh` trên nền bàn đá cẩm thạch sáng với độ mờ dịu mắt `rgba(40, 30, 20, 0.15)`.

- [ ] **Step 4: Kiểm tra build Three.js**
  Run: `npm --prefix frontend run build`
  Expected: PASS, 0 errors.

- [ ] **Step 5: Commit Git Task 2**
  Run:
  ```bash
  git add frontend/src/features/hero3d/HeroLipstick3DViewer.jsx
  git commit -m "feat(3d): implement procedural teardrop lipstick cut and studio reflection lighting"
  ```

---

### Task 3: Liền Khối Sân Khấu Trình Chiếu 3D Studio Trên Nền Đá Cẩm Thạch

**Files:**
- Modify: `frontend/src/features/hero3d/HeroProductShowcaseSection.jsx`

**Interfaces:**
- Consumes: `HeroLipstick3DViewer` (Task 2), `BorderBeam`
- Produces:
  - Sân khấu 3D nền ngọc trai ấm `#FAF9F6` hòa quyện 100% với thân website
  - Viền sáng Champagne Gold thanh lịch lướt quanh buồng 3D
  - Bảng điều khiển chọn shade màu và nút Mua Ngay màu Obsidian Black sang trọng

- [ ] **Step 1: Khảo sát các class nền đen `#1C0715` và viền RGB**
  Xác định các class cần thay thế trong `HeroProductShowcaseSection.jsx`.

- [ ] **Step 2: Chuyển đổi sang nền Carrara Silk & Viền Champagne Gold**
  Đổi nền buồng 3D thành `bg-[#FAF9F6] border border-amber-900/10 shadow-xl`. Đặt `BorderBeam` với `colorFrom="#C5A059"` và `colorTo="#E8D5C4"`. Đặt nút Mua Ngay thành `bg-[#121212] text-white hover:bg-[#262626]`.

- [ ] **Step 3: Kiểm tra build**
  Run: `npm --prefix frontend run build`
  Expected: PASS, 0 errors.

- [ ] **Step 4: Commit Git Task 3**
  Run:
  ```bash
  git add frontend/src/features/hero3d/HeroProductShowcaseSection.jsx
  git commit -m "feat(hero-3d): seamless studio light integration and quiet luxury concierge controls"
  ```

---

### Task 4: Tinh Lọc Trang Chủ Tạp Chí Điện Ảnh (Editorial HomeView & Minimal Marquee)

**Files:**
- Modify: `frontend/src/components/HomeView.jsx`

**Interfaces:**
- Consumes: Task 1 Design Tokens, Task 3 Hero Section
- Produces:
  - Bố cục 8pt grid với lề thoáng đãng chuẩn tạp chí thời trang
  - Khóa cứng tỷ lệ ảnh 4:5 Editorial Portrait cho toàn bộ thẻ sản phẩm
  - Dải thương hiệu đối tác chuyển sang gam đơn sắc xám khói sang trọng
  - Triệt tiêu 80% các badge giảm giá màu mè

- [ ] **Step 1: Định vị các inline styles và badge màu sắc đối chọi trong `HomeView.jsx`**
  Định vị các dải màu `#FFABB9`, `#38bdf8`, `#34d399` và các badge giảm giá.

- [ ] **Step 2: Tái cấu trúc theo chuẩn Lookbook Editorial**
  Áp dụng font `font-serif-luxury` cho các tiêu đề chính. Quy chuẩn ảnh thẻ sản phẩm theo tỷ lệ 4:5. Đồng bộ dải đối tác Marquee sang gam đơn sắc `grayscale opacity-60 hover:opacity-100`.

- [ ] **Step 3: Kiểm tra build**
  Run: `npm --prefix frontend run build`
  Expected: PASS, 0 errors.

- [ ] **Step 4: Commit Git Task 4**
  Run:
  ```bash
  git add frontend/src/components/HomeView.jsx
  git commit -m "feat(home): editorial magazine layout, 4:5 aspect ratio, and minimal grayscale marquee"
  ```

---

### Task 5: Đại Phẫu Thuật Trang Chi Tiết Sản Phẩm (PDP Concierge & Sensory System)

**Files:**
- Modify: `frontend/src/components/ProductDetailView.jsx`

**Interfaces:**
- Consumes: Task 1 Design Tokens, `PRESET_MODELS` từ VTO engine
- Produces:
  - **Concierge Pill Stepper**: Bộ chọn số lượng bo tròn mềm mại thay thế stepper vuông Shopee 2px
  - **Texture Magnifier Lens 3X**: Kính lúp soi cận cảnh chất kem/son
  - **3-Skin-Tone Switcher**: Bộ chọn 3 tông da người mẫu thực tế (Fair / Medium / Deep)
  - **Olfactory Fragrance Pyramid**: Tháp 3 tầng hương hoa bung nở khi click
  - **Floating Sticky Concierge Bar**: Thanh mua hàng nổi thanh lịch ở đáy màn hình khi cuộn

- [ ] **Step 1: Định vị đoạn code stepper Shopee và danh sách gạch đầu dòng cũ**
  Tìm đoạn `/* Stepper with Shopee styling */` và `borderRadius: '2px'`.

- [ ] **Step 2: Thay thế bằng Concierge Pill Stepper & Nút Mua Obsidian Black**
  Tạo stepper bo tròn `rounded-full bg-slate-50 border border-slate-200`. Nút Thêm vào giỏ và Mua ngay dùng màu đen tuyền `#121212` với hiệu ứng đàn hồi Spring.

- [ ] **Step 3: Tích hợp Kính lúp Macro 3X, Bộ chọn 3 Tông Da & Floating Sticky Bar**
  Bổ sung kính lúp quang học soi vân chất son, bộ 3 nút chọn tông da người mẫu thực tế, và thanh Sticky Bar tự động trượt ra khi cuộn qua nút mua chính.

- [ ] **Step 4: Kiểm tra build**
  Run: `npm --prefix frontend run build`
  Expected: PASS, 0 errors.

- [ ] **Step 5: Commit Git Task 5**
  Run:
  ```bash
  git add frontend/src/components/ProductDetailView.jsx
  git commit -m "feat(pdp): concierge pill stepper, 3X texture zoom lens, skin tone switcher and sticky bar"
  ```

---

### Task 6: Kiểm Chứng Hội Tụ Toàn Diện (Convergence & Quality Gate)

**Files:**
- Verify: Toàn bộ hệ thống dự án

- [ ] **Step 1: Kiểm thử toàn diện Frontend Production Build**
  Run: `npm --prefix frontend run build`
  Expected: Biên dịch 100% thành công không có bất kỳ cảnh báo lỗi cú pháp nào.

- [ ] **Step 2: Kiểm thử hồi quy Backend Microservices**
  Run: `mvn test -pl backend/inventory-service -Dtest=AtomicStockConcurrencyTest`
  Expected: CAS kho nguyên tử pass 100%.

- [ ] **Step 3: Xác minh Clean Root**
  Run: `git status --short`
  Expected: Thư mục gốc sạch sẽ, chỉ có các file trong whitelist.

- [ ] **Step 4: Báo cáo hội tụ hoàn tất**
  Xác nhận đạt điểm 10/10 theo chuẩn Đề án AURA MAISON ULTRA-ENGINEERING.
