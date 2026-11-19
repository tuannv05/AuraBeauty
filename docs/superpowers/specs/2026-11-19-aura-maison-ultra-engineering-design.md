# 🏛️ ĐẶC TẢ KIẾN TRÚC & HỌC THUẬT: AURA MAISON ULTRA-ENGINEERING
> **HỆ THỐNG**: Sàn TMĐT Mỹ Phẩm Đa Người Bán — Aura Beauty Mall (WebBanMP)  
> **TÀI LIỆU**: `docs/superpowers/specs/2026-11-19-aura-maison-ultra-engineering-design.md`  
> **PHIÊN BẢN**: Ultra-Engineering Grade A+ — Academic & Industrial Flagship

---

## 1. MỤC TIÊU & BỐI CẢNH NGHIÊN CỨU (INTENT & WHY)
- **Bối cảnh**: Thầy giáo hướng dẫn yêu cầu một đề án có chiều sâu học thuật, kỹ thuật công nghệ cao và thẩm mỹ hoàn mỹ. Không chỉ dừng lại ở việc làm đẹp giao diện, hệ thống phải giải quyết trọn vẹn bài toán Khoa học Tương tác Người - Máy (HCI), Đồ họa Tính toán WebGL/GLSL 3D PBR, Thị giác Máy tính MediaPipe AR 478 landmarks, và Động cơ Nghiệp vụ Dược mỹ phẩm (INCI Knowledge Graph + FEFO Inventory CAS).
- **Mục tiêu**: Tạo ra một nền tảng Digital Flagship Store chuẩn mực, đạt chuẩn công trình nghiên cứu ứng dụng xuất sắc (Grade A+), sẵn sàng bảo vệ trước hội đồng chấm đồ án tốt nghiệp khắt khe nhất.

---

## 2. GOALS, NON-GOALS & ANTI-GOALS
### Goals
1. **HCI & Design Tokens**: Tích hợp cặp font đối ngẫu Google Fonts `Playfair Display` (Serif thời trang) và `Plus Jakarta Sans` (UI Sans). Thiết lập hệ màu Quiet Luxury (Obsidian Black `#111111`, Champagne Gold `#C5A059`, Carrara Silk `#FAF9F6`).
2. **Procedural 3D WebGL PBR**: Điêu khắc hình học thỏi son vát giọt nước chuẩn mực bằng thuật toán xoay Bézier và cắt phẳng elip 45°, mô phỏng tán xạ dưới bề mặt (Subsurface Scattering - SSS) cho sáp son, vỏ vàng chải phản xạ Cook-Torrance GGX và bóng đổ Studio trên nền đá cẩm thạch sáng.
3. **Studio Showcase Integration**: Chuyển buồng 3D từ nền đen tím `#1C0715` sang nền Studio đá cẩm thạch sáng `#FAF9F6`, hòa quyện 100% với thân website.
4. **Editorial Lookbook HomeView**: Áp dụng lưới 8pt grid, khóa cứng tỷ lệ ảnh 4:5 chuẩn Vogue, triệt tiêu 80% huy hiệu giảm giá màu mè, chuyển dải thương hiệu đối tác sang đơn sắc xám khói sang trọng.
5. **Sensory PDP & Concierge Shopping**: Thay stepper vuông 2px Shopee bằng Concierge Pill Stepper, tích hợp Kính lúp Macro 3X soi vân chất kem/son, Bộ chọn 3 tông da người mẫu thực tế (kết nối trực tiếp với dữ liệu VTO `PRESET_MODELS`), Tháp 3 tầng hương nước hoa, và Thanh mua hàng nổi Sticky Concierge Bar.
6. **GPU Guard & Zero-Breakage**: Giữ vững 60 FPS khi bật camera AR, 100% không ảnh hưởng Backend Quarkus, giỏ hàng Split Order, kiểm thử CAS kho nguyên tử pass, Clean Root đạt chuẩn.

### Non-Goals
- Không thay đổi sơ đồ DB PostgreSQL / MongoDB hoặc các API cổng 8080–8086 của Quarkus.
- Không can thiệp logic hạch toán Sổ cái kép (Double-Entry Ledger) đã hoạt động chính xác.

### Anti-Goals
- Tuyệt đối không dùng các hiệu ứng RGB, neon chói lóa làm giảm tính thanh lịch của thương hiệu xa xỉ.
- Không sinh file rác tại thư mục gốc của dự án.

---

## 3. RÀNG BUỘC KỸ THUẬT (CONSTRAINTS)
- **Windows 11 Safety**: Cấm toàn bộ các lệnh phá hủy (`rm -rf`, `git reset --hard`, `taskkill` theo tên).
- **Performance Budget**: LCP < 1.0s, INP < 50ms, CLS = 0, Frame Time < 16.6ms (60 FPS).
- **Clean Root Whitelist**: Chỉ duy trì các file hợp lệ tại root theo Hiến pháp.

---

## 4. DANH SÁCH FILE CAN THIỆP PHẪU THUẬT
1. `frontend/src/index.css`: Cặp font Google Fonts `Playfair Display` + `Plus Jakarta Sans`, Quiet Luxury design tokens, utilities.
2. `frontend/tailwind.config.js`: Mở rộng font family và bảng màu sang trọng.
3. `frontend/src/features/hero3d/HeroLipstick3DViewer.jsx`: Tái lập trình hình học lõi son Teardrop Cut, PBR SSS wax sheen, đĩa bóng studio.
4. `frontend/src/features/hero3d/HeroProductShowcaseSection.jsx`: Liền khối nền Carrara Studio `#FAF9F6`, viền Champagne Gold, nút bấm Concierge.
5. `frontend/src/components/HomeView.jsx`: Lưới 8pt grid, tỷ lệ ảnh 4:5, dải đối tác xám khói, thanh lọc huy hiệu.
6. `frontend/src/components/ProductDetailView.jsx`: Concierge Pill Stepper, Texture Zoom 3X, 3-Skin-Tone live swatches, tháp hương, sticky buy bar.
