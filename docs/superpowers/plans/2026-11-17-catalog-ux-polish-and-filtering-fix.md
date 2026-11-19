# Sửa Lỗi Danh Mục, Bộ Lọc, Banners Và Trải Nghiệm Mua Hàng Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Khắc phục triệt để 5 điểm nghẽn UX (2 banner che khuất, lỗi lọc danh mục Mặt nạ ra son/kem nền, lặp lại Intro, cuộn trang trong bộ lọc, và tương tác click thẻ sản phẩm).

**Architecture:** Sử dụng phương pháp phẫu thuật sạch sẽ (Surgical Changes) trên Frontend React 18: chuẩn hóa container 1320px cho FloatingSideBanners, thêm `sessionStorage` guard cho Intro, cấu hình sticky container độc lập cho bộ lọc, mở rộng `onClick` toàn thẻ sản phẩm với `e.stopPropagation()`, bổ sung catalog Mặt nạ chuẩn CBMP vào `api.js` và loại bỏ hoàn toàn cơ chế đệm filler chéo danh mục trong `submenuCatalogMapper.js`.

**Tech Stack:** React 18, Vite 5, Tailwind CSS, Framer Motion, JavaScript ES2022.

**Spec:** `docs/superpowers/specs/2026-11-17-catalog-ux-polish-and-filtering-fix.md`

## Global Constraints
- **Clean Root:** Chỉ chỉnh sửa các file trong `frontend/src/`, không tạo file rác ở thư mục gốc.
- **Windows Safety:** Không chạy lệnh xóa phá hủy hoặc taskkill theo tên.
- **Vite Build Health:** `npm --prefix frontend run build` phải biên dịch thành công 100% với 0 lỗi sau mỗi task.
- **Zero-Breakage:** Giữ nguyên vẹn 100% chức năng AR Try-on 60 FPS, SSE Chatbot, và API tương thích.

## Review Focus
1. Chọn "Mặt nạ" trên thanh danh mục không được xuất hiện bất kỳ sản phẩm son môi hay kem nền nào.
2. 2 thanh Hot Deals và Flash Sale không được che bất kỳ phần tử nào của Hero Slider hay Trust Metrics trên màn hình $< 1760\text{px}$.
3. Chuyển qua lại giữa các view (Home -> Catalog -> Product Detail -> Home) không được kích hoạt lại Intro.
4. Lăn chuột trong Bộ Lọc Chi Tiết chỉ cuộn danh sách bộ lọc, không làm xô lệch toàn bộ trang.
5. Click vào khoảng trắng hoặc nhãn thương hiệu trên ô sản phẩm phải mở được trang chi tiết sản phẩm.

---

### Task 1: Cố định Intro Overlay chỉ chạy 1 lần duy nhất trong phiên (`frontend/src/App.jsx`)

**Files:**
- Modify: `frontend/src/App.jsx:20-30`, `frontend/src/App.jsx:80-90`, `frontend/src/App.jsx:160-170`

**Interfaces:**
- Consumes: `sessionStorage` browser API.
- Produces: Persistent single-run intro behavior for the entire session.

- [ ] **Step 1: Khởi tạo state `showIntro` từ `sessionStorage`**
  Trong `App.jsx`, đọc `sessionStorage.getItem('aura_intro_shown')`. Nếu đã tồn tại thì khởi tạo `false`.

- [ ] **Step 2: Cập nhật `onComplete` của `AuraIntroOverlay`**
  Khi Intro kết thúc hoặc người dùng bấm bỏ qua, ghi `sessionStorage.setItem('aura_intro_shown', 'true')` và `setShowIntro(false)`.

- [ ] **Step 3: Xóa bỏ `useEffect` tự động gọi lại Intro khi quay về trang chủ**
  Loại bỏ hoàn toàn đoạn effect lắng nghe `activeView === 'home'` gọi `setShowIntro(true)`.

- [ ] **Step 4: Kiểm tra build Vite**
  Run: `npm --prefix frontend run build`
  Expected: PASS, 0 lỗi.

- [ ] **Step 5: Commit**
  ```bash
  git add frontend/src/App.jsx
  git commit -m "fix(app): ensure intro overlay only displays once per user session"
  ```

---

### Task 2: Chống che khuất tuyệt đối cho 2 thanh Floating Side Banners (`frontend/src/components/FloatingSideBanners.jsx`)

**Files:**
- Modify: `frontend/src/components/FloatingSideBanners.jsx:40-70`, `frontend/src/components/FloatingSideBanners.jsx:135-165`, `frontend/src/components/FloatingSideBanners.jsx:805-820`

**Interfaces:**
- Consumes: Container width 1320px (`--container-max`).
- Produces: Collapsed magnetic ribbon tabs on standard screens, fully expanded banners only on ultra-wide screens ($\ge 1760\text{px}$).

- [ ] **Step 1: Cập nhật tính toán `sideSpace` theo container 1320px**
  Đổi công thức tính `sideSpace = (windowWidth - 1320) / 2`. Xác định `isWideScreen = sideSpace >= 220`.

- [ ] **Step 2: Tự động thu gọn ribbon khi không đủ không gian lề an toàn**
  Nếu `sideSpace < 220`, mặc định trạng thái `isLeftExpanded = false` và `isRightExpanded = false`.

- [ ] **Step 3: Căn vị trí bám mép chuẩn xác không che container**
  Khi mở rộng trên màn siêu rộng: `right: calc(50% + 672px)` cho banner trái và `left: calc(50% + 672px)` cho banner phải.
  Khi thu gọn: bám sát mép viền `left: 0` và `right: 0` dạng tab mỏng $36\text{px}$.

- [ ] **Step 4: Kiểm tra build Vite**
  Run: `npm --prefix frontend run build`
  Expected: PASS, 0 lỗi.

- [ ] **Step 5: Commit**
  ```bash
  git add frontend/src/components/FloatingSideBanners.jsx
  git commit -m "fix(banners): prevent floating sidebars from overlapping page content"
  ```

---

### Task 3: Cấu hình Sticky & Cuộn Độc Lập cho Bộ Lọc Chi Tiết (`frontend/src/components/CatalogView.jsx`)

**Files:**
- Modify: `frontend/src/components/CatalogView.jsx:598-605`

**Interfaces:**
- Consumes: CSS sticky layout & scroll containment.
- Produces: Smooth independent scrollbar for sidebar filter without affecting the product grid.

- [ ] **Step 1: Áp dụng style sticky & max-height cho aside filter**
  Thêm `position: 'sticky'`, `top: '84px'`, `alignSelf: 'flex-start'`, `maxHeight: 'calc(100vh - 100px)'`, `overflowY: 'auto'`, `overscrollBehavior: 'contain'` vào `<aside className="desktop-filter-sidebar">`.

- [ ] **Step 2: Kiểm tra build Vite**
  Run: `npm --prefix frontend run build`
  Expected: PASS, 0 lỗi.

- [ ] **Step 3: Commit**
  ```bash
  git add frontend/src/components/CatalogView.jsx
  git commit -m "fix(catalog): make filter sidebar sticky with independent smooth scroll"
  ```

---

### Task 4: Cho phép click vào bất kỳ vị trí nào trên thẻ sản phẩm (`frontend/src/components/CatalogView.jsx` & `frontend/src/components/HomeView.jsx`)

**Files:**
- Modify: `frontend/src/components/CatalogView.jsx:838-855`, `frontend/src/components/CatalogView.jsx:895-935`
- Modify: `frontend/src/components/HomeView.jsx:730-760`, `frontend/src/components/HomeView.jsx:900-930`

**Interfaces:**
- Consumes: `onSelectProduct` handler.
- Produces: Frictionless card-wide navigation to ProductDetailView with event propagation stop on inner buttons.

- [ ] **Step 1: Gắn `onClick` và `cursor: pointer` vào container `squircle-card` trong `CatalogView.jsx`**
  Thêm `onClick={() => onSelectProduct(prod)}` và `style={{ cursor: 'pointer' }}` lên thẻ `motion.div`.

- [ ] **Step 2: Chặn `stopPropagation()` trên các nút con trong `CatalogView.jsx`**
  Đảm bảo nút Wishlist Heart, Quick View và Thêm Giỏ có `e.stopPropagation()` để không kích hoạt điều hướng thẻ khi bấm nút.

- [ ] **Step 3: Gắn `onClick` và `cursor: pointer` vào container thẻ sản phẩm trong `HomeView.jsx`**
  Áp dụng tương tự cho các cụm sản phẩm Flash Sale và Hot Deals trong `HomeView.jsx`.

- [ ] **Step 4: Kiểm tra build Vite**
  Run: `npm --prefix frontend run build`
  Expected: PASS, 0 lỗi.

- [ ] **Step 5: Commit**
  ```bash
  git add frontend/src/components/CatalogView.jsx frontend/src/components/HomeView.jsx
  git commit -m "feat(ux): allow clicking anywhere on product cards to view details"
  ```

---

### Task 5: Bổ sung Catalog Mặt Nạ Chuẩn & Sửa Triệt Để Thuật Toán Lọc Danh Mục (`frontend/src/api.js` & `frontend/src/lib/submenuCatalogMapper.js`)

**Files:**
- Modify: `frontend/src/api.js` (Thêm danh mục mặt nạ chính hãng)
- Modify: `frontend/src/lib/submenuCatalogMapper.js:4359-4481` (Sửa hàm `searchAndFilterProducts`)

**Interfaces:**
- Consumes: `MOCK_PRODUCTS` catalog data.
- Produces: 100% accurate category filtering where selecting "Mặt nạ" returns only facial masks.

- [ ] **Step 1: Bổ sung 6+ sản phẩm Mặt Nạ Da Mặt chính hãng chuẩn CBMP vào `MOCK_PRODUCTS` trong `api.js`**
  - Mặt nạ đất sét tro núi lửa Innisfree Super Volcanic Pore Clay Mask 100ml
  - Mặt nạ giấy tràm trà Naruko Tea Tree Shine Control & Blemish Clear Mask
  - Mặt nạ ngủ phục hồi cấp ẩm sâu Laneige Water Sleeping Mask EX 70ml
  - Mặt nạ giấy dưỡng trắng Banobagi Vita Genic Jelly Mask Whitening 30ml
  - Mặt nạ phục hồi da B5 Mediheal Teatree Essential Mask
  - Mặt nạ đất sét Kiehl's Rare Earth Deep Pore Cleansing Masque 125ml

- [ ] **Step 2: Phân định rõ mặt nạ tóc thuộc `category: 'Chăm sóc tóc & Da đầu'`**
  Đảm bảo Mặt nạ tóc Shiseido Fino có subCategory là `Kem ủ & Mặt nạ tóc`, không xuất hiện khi lọc `Chăm sóc da mặt` -> `Mặt nạ`.

- [ ] **Step 3: Sửa hàm `searchAndFilterProducts` trong `submenuCatalogMapper.js`**
  - Xóa bỏ hoàn toàn cơ chế đệm filler chéo danh mục (không lấy son kem lì hay kem nền đệm vào kết quả mặt nạ).
  - Khi `qClean === 'mặt nạ'` hoặc chọn chip "Mặt nạ" trong "Chăm sóc da mặt": lọc nghiêm ngặt theo `keywords` mặt nạ và `category === 'Chăm sóc da mặt'`.

- [ ] **Step 4: Kiểm tra build Vite**
  Run: `npm --prefix frontend run build`
  Expected: PASS, 0 lỗi.

- [ ] **Step 5: Viết và chạy script kiểm chứng danh mục Mặt nạ**
  Kiểm tra: lọc `Mặt nạ` phải trả về $\ge 6$ sản phẩm mặt nạ, và 0% sản phẩm son môi / kem nền.

- [ ] **Step 6: Commit**
  ```bash
  git add frontend/src/api.js frontend/src/lib/submenuCatalogMapper.js
  git commit -m "fix(catalog): add facial masks catalog and eliminate cross-category filler leaks"
  ```

---

### Task 6: Kiểm Chứng Toàn Diện (End-to-End Verification)

- [ ] **Step 1: Full Build Verification**
  Run: `npm --prefix frontend run build`
  Expected: PASS, 0 lỗi trong $< 10\text{s}$.

- [ ] **Step 2: Kiểm tra Clean Root & Git Status**
  Run: `git status --short`
  Expected: Chỉ các file source được sửa, root sạch sẽ.
