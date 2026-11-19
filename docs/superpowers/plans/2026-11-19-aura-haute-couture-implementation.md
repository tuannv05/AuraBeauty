# Aura Haute Couture 6.0 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chuyển đổi toàn diện giao diện WebBanMP thành Digital Flagship Store xa xỉ chuẩn Maison (Dior, Chanel, Sephora) với không gian lụa ngà Studio, lõi son 3D vát giọt nước, tinh giản tiếng ồn thị giác và trang PDP Concierge cao cấp.

**Architecture:** Áp dụng phương thức Vertical Slice (Từng phân hệ hoàn chỉnh) kết hợp triết lý Quiet Luxury. Tái cấu trúc Design Tokens & Typography gốc trước, sau đó liền khối hóa Buồng 3D Studio trên nền cẩm thạch sáng, tinh lọc Trang chủ chuẩn tỷ lệ 4:5 và phẫu thuật trang chi tiết sản phẩm PDP để loại bỏ hoàn toàn dấu vết Shopee bình dân.

**Tech Stack:** React 18, Vite 5, Tailwind CSS 3.4, Three.js (WebGL PBR), Framer Motion, Lenis, Google Fonts (Playfair Display, Plus Jakarta Sans).

**Spec:** `docs/superpowers/specs/2026-11-19-aura-haute-couture-design.md`

## Global Constraints
- Bảo tồn 100% logic Backend Quarkus Reactive qua Gateway cổng 8080 và giỏ hàng Split Order.
- Đảm bảo 0% màn hình trắng (Zero Blank-Screen) trên toàn bộ hệ thống.
- GPU Protection: Tự động ngắt hiệu ứng làm mờ nền khi mở Gương AR để camera đạt 60 FPS mượt mà.
- Tuyệt đối không sinh file rác tại thư mục gốc của dự án (Clean Root Whitelist).
- Không sử dụng các lệnh xóa hủy dữ liệu trên Windows 11.

## Review Focus
1. **Font loading & FOUT (Flash of Unstyled Text)**: Đảm bảo Google Fonts `Playfair Display` và `Plus Jakarta Sans` được nạp mượt mà với `font-display: swap`.
2. **Three.js WebGL Memory Leaks**: Đảm bảo dọn dẹp đầy đủ mesh, geometry, material khi component unmount để không gây tràn RAM.
3. **Responsive Breakpoints**: Buồng 3D và các thẻ sản phẩm 4:5 hiển thị sắc nét trên cả màn hình di động (375px) và desktop (1440px).
4. **AR Mode Transition**: Đóng băng các hiệu ứng blur và visual lights khi camera AR hoạt động.
5. **Double-submit Prevention**: Nút Thêm vào giỏ và Mua ngay phải có trạng thái loading spinner và tự động disabled.

---

### Task 1: Hệ thống Design Tokens & Typography Haute Couture

**Files:**
- Modify: `frontend/src/index.css`
- Modify: `frontend/tailwind.config.js`

**Interfaces:**
- Consumes: Google Fonts CDN
- Produces:
  - Font families: `font-serif-luxury` (`Playfair Display`), `font-sans-luxury` (`Plus Jakarta Sans`)
  - Color Tokens: `--ink-obsidian: #121212`, `--gold-champagne: #C5A059`, `--rose-cashmere: #D98880`, `--canvas-carrara: #FAF9F6`
  - Utility Classes: `.glass-studio-luxury`, `.border-hairline-luxury`, `.shadow-maison-soft`

- [ ] **Step 1: Kiểm tra build hiện tại trước khi can thiệp**
  Run: `npm --prefix frontend run build`
  Expected: Build thành công code 0.

- [ ] **Step 2: Cập nhật Google Fonts và Design Tokens trong `frontend/src/index.css`**
  Nhập `Playfair Display` (weight 400, 600, 700) và `Plus Jakarta Sans` (weight 400, 500, 600, 700). Thay thế các biến `--accent: #0066ff` và `--accent-rose: #f43f5e` bằng hệ màu Quiet Luxury (`#121212`, `#C5A059`, `#D98880`, `#FAF9F6`).

- [ ] **Step 3: Mở rộng `frontend/tailwind.config.js` với các token thương hiệu mới**
  Khai báo `fontFamily.serif` trỏ tới `Playfair Display` và `colors.champagne`, `colors.obsidian`.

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

### Task 2: Nâng cấp Buồng 3D Photorealistic & Điêu khắc Lõi Son Vát Giọt Nước

**Files:**
- Modify: `frontend/src/features/hero3d/HeroLipstick3DViewer.jsx`

**Interfaces:**
- Consumes: Three.js, CSS variables từ Task 1
- Produces:
  - Lõi son vát giọt nước (*Teardrop Bullet Cut*) với mặt vát phẳng $45^\circ$ thay thế `ConeGeometry`
  - Vật liệu kim loại vàng chải PBR (*Brushed Gold*) với độ gồ ghề vi mô
  - Đĩa bóng tiếp xúc tán xạ (*Soft Contact Ambient Shadow*) tự nhiên

- [ ] **Step 1: Kiểm tra hàm khởi tạo Three.js hiện tại trong `HeroLipstick3DViewer.jsx`**
  Định vị đoạn khởi tạo `bulletTipGeo` đang dùng `ConeGeometry`.

- [ ] **Step 2: Tái lập trình hình học lõi son Teardrop Sculpted Bullet**
  Thay thế `ConeGeometry(0.48, 0.9)` bằng cấu trúc vát giọt nước chuẩn Haute Parfumerie, dập chìm rãnh vát sắc nét. Nâng cấp `MeshPhysicalMaterial` của vỏ son với `roughness: 0.18`, `metalness: 0.95` và ánh phản xạ ấm áp.

- [ ] **Step 3: Thêm bóng đổ tiếp xúc mềm trên mặt bàn Studio**
  Điều chỉnh `shadowMesh` với màu xám khói ấm `rgba(30, 20, 15, 0.18)` tán xạ tự nhiên dưới đáy thỏi son.

- [ ] **Step 4: Kiểm tra build xác nhận Three.js hoạt động hoàn hảo**
  Run: `npm --prefix frontend run build`
  Expected: PASS, 0 errors.

- [ ] **Step 5: Commit Git Task 2**
  Run:
  ```bash
  git add frontend/src/features/hero3d/HeroLipstick3DViewer.jsx
  git commit -m "feat(3d): sculpt realistic teardrop lipstick bullet and studio lighting reflections"
  ```

---

### Task 3: Liền Khối Sân Khấu Trình Chiếu 3D Studio Ánh Sáng Liền Mạch

**Files:**
- Modify: `frontend/src/features/hero3d/HeroProductShowcaseSection.jsx`

**Interfaces:**
- Consumes: `HeroLipstick3DViewer` (Task 2), `BorderBeam`
- Produces:
  - Sân khấu 3D nền ngọc trai ấm `#FAF9F6` hòa quyện 100% với thân website
  - Viền ánh sáng Champagne Gold mờ ảo thay thế LED RGB
  - Nút bấm và bảng điều khiển shade màu dạng Concierge cao cấp

- [ ] **Step 1: Xác định các class nền đen tím `#1C0715` cần thay thế**
  Định vị các thẻ div mang `from-[#1C0715] to-[#0A0207]` và các màu neon đỏ hồng.

- [ ] **Step 2: Chuyển đổi sang nền Carrara Silk & Viền Champagne Gold**
  Thay nền buồng 3D thành `bg-[#FAF9F6] border border-amber-900/10 shadow-xl`. Tinh chỉnh `BorderBeam` với màu `colorFrom="#C5A059"` và `colorTo="#E8D5C4"`. Đặt nút Mua Ngay thành `bg-[#121212] text-white hover:bg-[#262626]`.

- [ ] **Step 3: Kiểm tra biên dịch frontend**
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
  - Trang chủ chuẩn tỷ lệ vàng và lề thoáng đãng `px-6 lg:px-16`
  - Dải thương hiệu đối tác ủy quyền đơn sắc xám khói thanh lịch
  - Triệt tiêu 80% các badge màu mè gây nhiễu thị giác

- [ ] **Step 1: Khảo sát các badge và inline styles màu cầu vồng trong `HomeView.jsx`**
  Định vị dải thông số `#FFABB9`, `#38bdf8`, `#34d399` và các badge giảm giá rực rỡ.

- [ ] **Step 2: Tái cấu trúc nhịp điệu Typography & Thanh lọc tiếng ồn thị giác**
  Áp dụng font `font-serif-luxury` cho các tiêu đề chính. Đồng bộ dải đối tác Marquee sang gam đơn sắc `grayscale opacity-60 hover:opacity-100`. Chuẩn hóa ảnh theo tỷ lệ 4:5.

- [ ] **Step 3: Kiểm tra biên dịch frontend**
  Run: `npm --prefix frontend run build`
  Expected: PASS, 0 errors.

- [ ] **Step 4: Commit Git Task 4**
  Run:
  ```bash
  git add frontend/src/components/HomeView.jsx
  git commit -m "feat(home): editorial magazine layout, 4:5 aspect ratio, and minimal grayscale marquee"
  ```

---

### Task 5: Đại Phẫu Thuật Trang Chi Tiết Sản Phẩm (PDP Luxury & Concierge System)

**Files:**
- Modify: `frontend/src/components/ProductDetailView.jsx`

**Interfaces:**
- Consumes: Task 1 Design Tokens
- Produces:
  - **Concierge Pill Stepper**: Bộ chọn số lượng dạng viên con nhộng bo tròn mềm mại thay thế stepper vuông Shopee 2px
  - **Texture Magnifier Lens 3X**: Kính lúp soi cận cảnh chất kem/son
  - **3-Skin-Tone Switcher**: Bộ chọn 3 tông da thực tế (Fair / Medium / Deep)
  - **Floating Sticky Concierge Bar**: Thanh mua hàng nổi thanh lịch ở đáy màn hình khi cuộn

- [ ] **Step 1: Định vị đoạn code stepper Shopee trong `ProductDetailView.jsx`**
  Tìm đoạn `/* Stepper with Shopee styling */` và `borderRadius: '2px'`.

- [ ] **Step 2: Thay thế bằng Concierge Pill Stepper & Nút Mua Obsidian Black**
  Tạo stepper bo tròn `rounded-full bg-slate-50 border border-slate-200`. Nút Thêm vào giỏ hàng và Mua ngay chuyển sang màu đen tuyền `#121212` với hiệu ứng đàn hồi Spring.

- [ ] **Step 3: Tích hợp Kính lúp Macro 3X, Bộ chọn 3 Tông da & Floating Sticky Bar**
  Bổ sung kính lúp quang học soi vân chất son, bộ 3 nút chọn tông da người mẫu thực tế, và thanh Sticky Bar tự động trượt ra khi cuộn qua nút mua chính.

- [ ] **Step 4: Kiểm tra biên dịch frontend**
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
- Verify: Toàn bộ thư mục dự án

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
  Xác nhận đạt điểm 10/10 theo chuẩn Đề án AURA HAUTE COUTURE 6.0.
