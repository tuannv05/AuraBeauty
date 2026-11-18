# QUY TRÌNH NGHIỆP VỤ & KIẾN TRÚC DDD: TRÌNH DIỄN SẢN PHẨM NỔI BẬT 3D THƯỢNG LƯU (HERO 3D SHOWCASE)
> **MÃ QUY TRÌNH**: `QT-13`  
> **PHÂN HỆ**: `Hero3DShowcase` (Supporting Subdomain) kết nối `CatalogDomain` & `CartDomain`  
> **PHIÊN BẢN**: 1.0 (Master Luxury Edition)  
> **TIÊU CHUẨN KỸ THUẬT**: Three.js WebGL PBR, 60 FPS Smooth Damping, Zero Lag, DDD Clean Isolation

---

## 1. MỤC TIÊU NGHIỆP VỤ (BUSINESS GOAL)
1. **Trải nghiệm mua sắm thượng lưu (Haute-Couture Editorial Experience)**: Đưa Aura Beauty Mall lên ngang tầm các thương hiệu mỹ phẩm và công nghệ hàng đầu thế giới (Dior, Chanel, Apple, LVMH, Glossier) bằng cách cho phép khách hàng tương tác với kiệt tác sản phẩm thật trong không gian 3 chiều.
2. **Chiến lược 3D chọn lọc (Hero-Only 3D Strategy)**: Chỉ áp dụng 3D thời gian thực cho **số ít sản phẩm nổi bật (Hero / Flagship SKUs)** như dòng Son môi cao cấp *YSL Rouge Pur Couture / Dior Rouge*, Nước hoa pha lê, hoặc Serum phục hồi. Giữ nguyên 2D Studio Packshot siêu tốc cho 347+ sản phẩm thông thường.
3. **Thúc đẩy tỷ lệ chuyển đổi (Conversion Rate Optimization)**: Tích hợp trực tiếp bảng chọn màu sắc (Shade Picker), hiệu ứng đổi màu vật liệu son tức thì (Real-time PBR Sheen), nút mở nắp son (Unboxing Experience), và nút "Thêm vào giỏ hàng" ngay tại buồng trình diễn 3D.

---

## 2. BẢNG RANH GIỚI BOUNDED CONTEXT (DDD ARCHITECTURE)

| Bounded Context | Trách nhiệm | Giao tiếp |
| :--- | :--- | :--- |
| **Catalog Domain (Core)** | Quản lý 347+ sản phẩm, danh mục, giá bán, tồn kho CAS, INCI | Cung cấp Entity `Product` và liên kết `flagship3dId` |
| **Hero 3D Showcase Domain (Supporting)** | Khởi tạo Scene Three.js, vật liệu PBR kim loại & son môi, điều khiển xoay 360°, đổi màu shade, nắp xoay | Nhận `Product`, phát sự kiện `ShadeSelectedEvent` |
| **VTO Domain (Supporting)** | Thử son môi thực tế tăng cường trên khuôn mặt người dùng qua camera (@mediapipe) | Kích hoạt từ nút "Thử Son AR" trên bảng điều khiển 3D |
| **Cart & Ledger Domain (Core)** | Thêm sản phẩm vào giỏ, kiểm tra tồn kho, chuẩn bị thanh toán sổ cái kép | Nhận lệnh "Thêm vào giỏ" với mã Shade SKU chính xác |

---

## 3. THIẾT KẾ DOMAIN ENTITY & VALUE OBJECTS

### 3.1. Entity: `Hero3DProduct`
```typescript
interface Hero3DProduct {
  id: string;                    // e.g. "HERO-LIPSTICK-YSL-01"
  catalogProductId: string;      // ID đối chiếu sang CatalogDomain
  name: string;                  // "Son Thỏi Cao Cấp Aura Rose Jewel Rouge"
  brand: string;                 // "YSL BEAUTÉ / AURA EXCLUSIVE"
  tagline: string;               // "Sắc đỏ quyền lực - Khắc họa đẳng cấp phái đẹp"
  price: number;                 // 950000 (VND)
  originalPrice: number;         // 1150000 (VND)
  rating: number;                // 4.98
  reviewsCount: number;          // 1240
  shades: ColorShade[];          // Danh sách các tông màu PBR
  selectedShadeId: string;       // Shade đang chọn hiển thị
  pbrMaterial: PBRMaterialProps; // Thông số vật lý Three.js
  features: string[];            // ['Dưỡng ẩm 16h', 'Mịn lì không khô môi', 'Chính hãng 100%']
}
```

### 3.2. Value Object: `ColorShade`
```typescript
interface ColorShade {
  id: string;                    // "SHADE-01"
  code: string;                  // "No. 01"
  name: string;                  // "Le Rouge (Đỏ Thuần Cổ Điển)"
  hex: string;                   // "#B81D24"
  finish: 'matte' | 'satin' | 'velvet' | 'gloss';
  stock: number;
}
```

---

## 4. CHI TIẾT TƯƠNG TÁC 3D VẬT LÝ (THREE.JS SCENE)

```
       [PerspectiveCamera (FOV: 42, y: 1.2, z: 5.5)]
                        │
                        ▼
       +──────────────────────────────────────+
       |          AMBIENT & PBR LIGHTS        |
       |  - Key Light: Rose Gold Warm Directional
       |  - Fill Light: Soft Champagne Sky Light
       |  - Rim Light: Cool Diamond Specular  |
       +──────────────────────────────────────+
                        │
                        ▼
       +──────────────────────────────────────+
       |      HERO LIPSTICK COMPONENT GROUP   |
       |  1. Base Casing: Gold Mirror Metal   |
       |  2. Embossed Ring: Engraved "AURA"   |
       |  3. Inner Sleeve: Polished Rose Gold |
       |  4. Bullet Tip: Dynamic PBR Wax Hue  |
       |  5. Detachable Cap: Animate Twist+Up |
       +──────────────────────────────────────+
```

1. **Vỏ ngoài (Base Casing & Cap)**:
   - Vật liệu: `MeshPhysicalMaterial`
   - `metalness: 0.92`, `roughness: 0.12`, `clearcoat: 1.0`, `clearcoatRoughness: 0.08`.
   - Màu sắc: Gold Champage `#E5C378` / Rose Gold `#E8A598`.
2. **Lõi son (Lipstick Bullet)**:
   - Hình học: Trụ vát góc 45° sắc nét mô phỏng vết cắt thỏi son thật.
   - Vật liệu: `MeshStandardMaterial` với vi mao mô phỏng chất son lì/satin (`roughness: 0.42..0.65`).
   - Cập nhật màu thời gian thực khi bấm chọn Shade mà không cần khởi tạo lại Scene.
3. **Hoạt ảnh mở nắp (Cap Twist & Lift)**:
   - Trục Y nhấc lên + xoay 45° mượt mà bằng Framer Motion / Three.js requestAnimationFrame clock easing.
4. **Hiệu năng & Tối ưu hóa**:
   - `IntersectionObserver`: Tắt 100% render loop khi ra ngoài màn hình.
   - Thao tác chuột/cảm ứng: Damping inertia 0.05, chống giật khựng.

---

## 5. TIÊU CHÍ NGHIỆM THU (ACCEPTANCE CRITERIA)
- [x] **AC-1**: Hiển thị buồng trình diễn 3D Son môi nổi bật tại Trang chủ với tỷ lệ khung hình 60 FPS.
- [x] **AC-2**: Kéo chuột/ngón tay xoay 360 độ quanh thỏi son mượt mà, có gia tốc quán tính.
- [x] **AC-3**: Bấm nút "Mở/Đóng Nắp" kích hoạt hoạt ảnh nhấc nắp son để lộ lõi son vát cạnh sắc nét.
- [x] **AC-4**: Bấm đổi giữa 5 tông màu son (Đỏ thuần, Đỏ ruby, Hồng đất, Cam cháy, Đỏ rượu vang) đổi màu chất liệu 3D tức thì trong < 16ms.
- [x] **AC-5**: Bấm "Thêm Vào Giỏ Hàng" kích hoạt luồng giỏ hàng chuẩn, hiển thị thông báo Toast thành công kèm tên shade đã chọn.
- [x] **AC-6**: Bấm "Thử Son AR" mở trực tiếp modal `VirtualTryOnModal` với mã màu tương ứng.
- [x] **AC-7**: Bản build `npm run build` hoàn thành 100% không lỗi JSX/Vite/Three.js.
