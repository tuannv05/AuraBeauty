# 🏛️ ĐẶC TẢ KIẾN TRÚC GIAO DIỆN & BẢN THIẾT KẾ NÂNG TẦM ĐẲNG CẤP THẾ GIỚI
## Aura Beauty Mall — Luxury Digital Haute Parfumerie & High-End Multi-Vendor E-Commerce
> **Mã tài liệu**: `UIX-COMPREHENSIVE-ANALYSIS-AND-EVOLUTION-BLUEPRINT`  
> **Phiên bản**: `2.0.0-WORLD-CLASS`  
> **Mục tiêu**: Cung cấp bức tranh toàn cảnh về công nghệ, cấu trúc component, ngôn ngữ thiết kế hiện tại và bản đồ lộ trình chi tiết để AI và đội ngũ kỹ sư kiến tạo giao diện thương mại điện tử mỹ phẩm dẫn đầu thế giới.

---

## 1. TỔNG QUAN TRIẾT LÝ THIẾT KẾ & BỐI CẢNH DỰ ÁN

### 1.1. Triết lý thị giác: "Digital Haute Couture & Functional Minimalism"
Aura Beauty Mall được định vị là sàn thương mại điện tử mỹ phẩm đa người bán (Multi-Vendor Marketplace) phân khúc cao cấp. Giao diện kết hợp giữa:
1. **Sự thanh lịch tĩnh lặng (Quiet Luxury & Monochromatic Purity)**: Sử dụng tone màu đơn sắc đen - trắng - xám kim loại, điểm xuyết vàng kim hoàng gia (`accent-gold`) và hồng thạch anh quý phái (`accent-rose`), loại bỏ mọi chi tiết màu sắc lòe loẹt gây nhiễu thị giác.
2. **Trải nghiệm giác quan kỹ thuật số (Sensory Digital Experience)**: Ứng dụng mô hình 3D PBR (Physically Based Rendering) xoay 360 độ và công nghệ trang điểm thực tế ảo AR 60 FPS để xóa nhòa khoảng cách giữa mua sắm online và trải nghiệm tại showroom Paris/Seoul.
3. **Chuẩn mực thương mại điện tử chuyên sâu (Shopee Mall / Sephora Standard)**: Đáp ứng đầy đủ bộ biến thể đa chiều (Color Swatch, Dung tích, Kết cấu), phân loại kho hàng FEFO, minh bạch thành phần INCI và cam kết 0% màn hình trắng (Zero Blank-Screen).

---

## 2. BẢN ĐỒ CÔNG NGHỆ HIỆN TẠI (CURRENT FRONTEND TECH STACK)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       AURA BEAUTY MALL FRONTEND STACK                       │
├─────────────────────────────────────────────────────────────────────────────┤
│  Core Engine:       React 18.2.0 + Vite 5.1.4 (Pure ESM, Hot Module Reload) │
│  Styling Pipeline:  Tailwind CSS 3.4.19 + CSS Custom Properties (:root)     │
│  Class Utilities:   clsx 2.1.1 + tailwind-merge 3.7.0 + CVA 0.7.1           │
│  Motion & Physics:  Framer Motion 14.9.0 + CSS Hardware Acceleration (GPU)  │
│  3D WebGL Engine:   Three.js 0.187.0 (PBR Materials, ACESFilmic Tone Mapping)│
│  AR Vision Engine:  @mediapipe/tasks-vision 1.2.0 (478 3D Face Landmarks)   │
│  Iconography:       Lucide React 0.344.0 (Vector SVG, Tree-shakeable)       │
│  State & Routing:   Custom Reactive History Sync + Cross-Zone LocalStorage  │
│  Data Exchange:     REST API (Fetch) + SSE (Server-Sent Events Streaming)   │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 2.1. Chi tiết cấu hình thư viện cốt lõi
- **React 18.2 + Vite 5**: Tối ưu thời gian khởi động môi trường dev (< 300ms) và build production đóng gói siêu gọn.
- **Three.js (`^0.187.0`)**: Xây dựng buồng trình diễn 3D thời gian thực. Sử dụng hình học procedural nhẹ (< 60 KB) kết hợp vật liệu `MeshPhysicalMaterial` mô phỏng độ bóng satin, lì velvet, tráng gương gloss và kim loại mạ vàng chải xước.
- **MediaPipe Tasks-Vision (`^1.2.0`)**: Nhận diện 478 điểm lưới khuôn mặt 3D với thuật toán lọc rung lắc OneEuroFilter, tái hiện lớp son môi, má hồng, phấn mắt theo đúng độ cong giải phẫu học với tốc độ khung hình ổn định 60 FPS.
- **Framer Motion (`^14.9.0`)**: Quản lý các chuyển động layout, drawer trượt mượt mà, hiệu ứng nổi bật và modal xuất hiện tinh tế.
- **Tailwind CSS 3.4**: Hệ thống utility class mở rộng, tích hợp bộ Design Tokens khai báo tập trung trong `:root` tại `frontend/src/index.css`.

---

## 3. HỆ THỐNG DESIGN SYSTEM & NGUYÊN TẮC THỊ GIÁC HIỆN HÀNH

### 3.1. Bảng màu định danh (Semantic Color Tokens)
Hệ màu được định nghĩa tại `frontend/src/index.css` và ánh xạ qua `tailwind.config.js`:

| Token CSS | Mã Màu Hex | Vai Trò & Vùng Áp Dụng |
| :--- | :--- | :--- |
| `--canvas` | `#FFFFFF` | Nền trang chính, tạo không gian thoáng đãng sạch sẽ |
| `--canvas-soft` | `#F8F9FA` | Nền thẻ sản phẩm, vùng phụ trợ nhẹ |
| `--canvas-muted` | `#F1F3F5` | Nền container phân cách, borders nhạt |
| `--field` | `#F3F4F6` | Nền trường nhập liệu input, search bar |
| `--ink` | `#141414` | Màu chữ chính, tiêu đề thương hiệu đậm nét |
| `--ink-soft` | `#262626` | Nội dung văn bản phụ, mô tả sản phẩm |
| `--text-muted` | `#6B7280` | Nhãn phụ, số lượng bán, đánh giá |
| `--hairline` | `#E5E7EB` | Đường kẻ phân tách thanh mảnh tinh tế |
| `--accent-gold` | `#D97706` | Điểm nhấn hoàng gia, huy hiệu Mall, Beauty Pass VIP |
| `--accent-rose` | `#F43F5E` | Nút kêu gọi hành động (CTA), giảm giá Flash Sale, VTO |
| `--accent` | `#0066FF` | Trạng thái kỹ thuật, link xác thực |

### 3.2. Hệ thống kiểu chữ (Typography)
- **Font gia đình**: `Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`.
- **Đặc tính số liệu**: Sử dụng font số học rõ ràng, hỗ trợ định dạng tiền tệ Việt Nam Đồng (`3.200.000 ₫`) có độ co giãn tối ưu.

### 3.3. Hình học & Bo góc (Border Radii)
- `--radius-full`: `9999px` (Pills, badges, nút bo tròn mềm mại).
- `--radius-lg`: `24px` (Card sản phẩm nổi bật, hero container).
- `--radius-md`: `18px` (Thẻ sản phẩm danh mục, modal dialog).
- `--radius-sm`: `12px` (Nút bấm chức năng, dropdown).
- `--radius-xs`: `8px` (Input field, variant chip).

---

## 4. BẢN ĐỒ PHÂN BỐ COMPONENT VÀ CÁC PHÂN HỆ CHỨC NĂNG

Toàn bộ ứng dụng được tổ chức theo kiến trúc module hóa hướng tính năng (Feature-based Architecture):

```
frontend/src/
├── components/                    # Các view màn hình và modal dùng chung
│   ├── Navbar.jsx                 # Thanh điều hướng 3 tầng (TopBar, Main, Submenu 51 danh mục)
│   ├── HomeView.jsx               # Trang chủ: Banner động, Flash Sale, Brand Carousel, 3D Showcase
│   ├── CatalogView.jsx            # Bộ lọc đa chiều: Brand, Category, Price, SkinType, Sort
│   ├── ProductDetailView.jsx      # Chi tiết sản phẩm: Gallery ảnh thật, Variant Matrix, INCI, Reviews
│   ├── CartView.jsx & MiniCart    # Giỏ hàng phân nhóm theo Shop, tính phí vận chuyển, Voucher
│   ├── CheckoutView.jsx           # Thanh toán: 63 tỉnh thành VN, COD/VNPay/MoMo, biên nhận
│   ├── BrandStoreView.jsx         # Gian hàng chính hãng thương hiệu (Dior, YSL, Kiehl's, Romand...)
│   ├── CombosView.jsx             # Gói sản phẩm Skincare Routine & Quà tặng tiết kiệm
│   ├── RoutineSchedulerView.jsx   # Lịch trình Routine 28 ngày cá nhân hóa
│   ├── OrderTrackingView.jsx      # Theo dõi hành trình đơn hàng trực quan
│   ├── AccountProfileView.jsx     # Quản lý tài khoản, địa chỉ nhận hàng, hạng hội viên VIP
│   ├── AuthModal.jsx              # Đăng nhập/Đăng ký an toàn, quên mật khẩu, phân quyền RBAC
│   ├── SupportChat.jsx            # Trợ lý tư vấn da liễu AI & Chăm sóc khách hàng
│   ├── Footer.jsx                 # Chân trang chuẩn thương mại điện tử với 15 liên kết
│   └── ...
├── features/                      # Các phân hệ nghiệp vụ chuyên sâu
│   ├── hero3d/                    # Trình diễn 3D WebGL PBR (HeroLipstick3DViewer)
│   ├── vto/                       # Buồng thử son môi & trang điểm thực tế ảo AR 60 FPS
│   ├── graphify/                  # Đồ thị tri thức mỹ phẩm tương tác Canvas (GraphCanvas)
│   ├── seller/                    # 9 phân hệ Người bán: Sản phẩm, Đơn hàng, Tài chính, CSKH, Ads...
│   └── checkout/                  # Bộ chọn địa chỉ hành chính Việt Nam chuẩn hóa
├── lib/ & utils/                  # Tiện ích bổ trợ: Submenu Mapper, Search Engine, Product Extractor
└── api.js                         # Cổng tích hợp API REST, xác thực tài khoản & Mock Data chuẩn
```

---

## 5. ĐÁNH GIÁ ĐIỂM MẠNH HIỆN HỮU VÀ ĐIỂM NGHẼN CẦN BỨT PHÁ

### 5.1. Điểm mạnh vượt trội (Competitive Advantages)
1. **Tích hợp 3D PBR thời gian thực (< 60 KB)**: Không phụ thuộc vào file 3D nặng hàng chục Megabyte, Three.js dựng procedural siêu nhẹ, mượt mà trên cả thiết bị di động tầm trung.
2. **AR Virtual Try-On 60 FPS đỉnh cao**: Ứng dụng MediaPipe nhận diện 478 điểm lưới khuôn mặt, phủ màu son PBR theo độ sâu và góc nghiêng của môi, có thanh trượt Before/After so sánh trực quan.
3. **Độ chính xác dữ liệu ảnh sản phẩm 100%**: Đã loại bỏ hoàn toàn ảnh thuốc hoặc ảnh không đúng danh mục, đảm bảo tính chân thực thương hiệu (Dior, YSL, MAC, Romand, Anessa...).
4. **Hàng rào bảo vệ khách vãng lai & Intent Resumption**: Ngăn chặn rò rỉ dữ liệu, tự động giữ hành động để thực thi tiếp ngay sau khi đăng nhập thành công.
5. **Đồ thị tri thức mỹ phẩm Graphify**: Trực quan hóa mối liên hệ giữa hoạt chất (Niacinamide, Retinol, BHA), loại da và sản phẩm tương thích.

### 5.2. Điểm nghẽn thị giác và cơ hội nâng cấp lên tầm quốc tế
1. **Thiếu sự phân cấp Typography nghệ thuật (Art Direction)**: Hiện chỉ dùng thuần font `Inter`, tạo cảm giác giống ứng dụng Dashboard quản trị hơn là một sàn mỹ phẩm xa xỉ như Dior hay Chanel. Cần phối hợp font Serif tiêu đề cổ điển phong cách Pháp/Ý.
2. **Bố cục dạng thẻ (Grid) còn tương đối phẳng**: Các hàng sản phẩm sắp xếp đồng đều, thiếu nhịp điệu thị giác (Visual Pacing). Cần nâng cấp lên bố cục **Bento Grid** bất đối xứng với thẻ kích thước lớn nhỏ tạo điểm nhấn thị giác.
3. **Chuyển động giao diện (Motion Design) chưa đạt độ điện ảnh**: Thiếu hiệu ứng cuộn trang mượt mà (Smooth Momentum Scrolling) và chuyển đổi trạng thái không đường cắt (Shared Layout Element Transitions - thẻ sản phẩm biến hình thành trang chi tiết).
4. **Phạm vi 3D còn bó hẹp**: Mới áp dụng cho một sản phẩm son mẫu, chưa hỗ trợ hiệu ứng chai nước hoa thủy tinh phản chiếu ánh sáng (Refraction/Transmission/Aberration) hoặc hộp phấn mắt mở nắp.
5. **Cảm giác tiếp xúc vi mô (Micro-tactile Feedback)**: Thiếu các âm thanh vi mô êm ái (Micro-audio clicks) khi chuyển màu son, bấm nút thanh toán hoặc gạt nắp son 3D.

---

## 6. LỘ TRÌNH 5 TRỤ CỘT BỨT PHÁ GIAO DIỆN HÀNG ĐẦU THẾ GIỚI

Để đưa Aura Beauty Mall sánh ngang với các website thương mại điện tử hàng đầu thế giới (như Apple, Glossier, Chanel, Aesop, Fenty Beauty), AI cần triển khai theo 5 trụ cột sau:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                   5 TRỤ CỘT NÂNG TẦM GIAO DIỆN WORLD-CLASS                  │
├─────────────────────────────────────────────────────────────────────────────┤
│  [TRỤ CỘT 1]  Typography Nghệ Thuật & Bố Cục Asymmetrical Bento Grid        │
│  [TRỤ CỘT 2]  Engine 3D PBR Thủy Tinh Khúc Xạ & Trình Diễn Unboxing         │
│  [TRỤ CỘT 3]  Chuyển Động Điện Ảnh (Fluid Motion & Shared Layout Morphing)  │
│  [TRỤ CỘT 4]  AR Thế Hệ Mới: Thích Ứng Ánh Sáng Môi Trường & Giữ Cấu Trúc Da│
│  [TRỤ CỘT 5]  Cá Nhân Hóa Giác Quan (Generative Palette & Micro-Sensory)    │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

### TRỤ CỘT 1: TYPOGRAPHY NGHỆ THUẬT & BỐ CỤC ASYMMETRICAL BENTO GRID
- **Cặp đôi phông chữ hoàng gia (Dual Luxury Font Hierarchy)**:
  - **Tiêu đề Display / Hero**: Sử dụng Serif cổ điển cao cấp như `Cormorant Garamond`, `Playfair Display` hoặc `Cinzel` mang hơi thở kinh đô thời trang Paris.
  - **Dữ liệu / Nút bấm / Thẻ thông số**: Giữ `Plus Jakarta Sans` hoặc `Inter` với biến thể tabular numbers (`tabular-nums`) đảm bảo sự chính xác, hiện đại và dễ đọc.
- **Bento Grid Layout**: Thay vì các danh sách 4 cột đều đặn, cấu trúc lại trang chủ theo tỷ lệ vàng (Golden Ratio Bento):
  - Thẻ 2x2: Video người mẫu dùng son chuyển động chậm (Slow-motion 4K WebM).
  - Thẻ 2x1: Buồng thử 3D tương tác trực tiếp ngay tại trang chủ.
  - Thẻ 1x1: Badge giải thưởng làm đẹp thế giới (Allure Best of Beauty Award).

---

### TRỤ CỘT 2: ENGINE 3D PBR THỦY TINH KHÚC XẠ & TRÌNH DIỄN UNBOXING
- **Vật liệu thủy tinh nước hoa cao cấp (Dielectric Glass Transmission)**:
  - Ứng dụng `MeshPhysicalMaterial` với thuộc tính khúc xạ nâng cao trong Three.js:
    ```javascript
    const perfumeGlassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.96,       // Độ trong suốt khúc xạ ánh sáng
      opacity: 1,
      transparent: true,
      roughness: 0.05,
      ior: 1.52,                // Chỉ số khúc xạ thủy tinh pha lê
      thickness: 1.8,           // Độ dày thành chai tạo bóng đổ nội tại
      specularIntensity: 1.0,
      dispersion: 0.04          // Tán sắc ánh sáng 7 màu tinh xảo
    });
    ```
- **Buồng mô phỏng Unboxing 3D**:
  - Khách hàng có thể tương tác kéo mở dải ruy băng lụa, trượt nắp hộp ép nhũ vàng và mở nắp chai với hiệu ứng tia sáng khúc xạ lan tỏa.
- **Post-Processing Pipeline**:
  - Tích hợp hiệu ứng ánh sáng nhẹ (`UnrealBloomPass` cường độ nhỏ `0.15`), khử răng cưa `SMAAPass`, và `DepthOfField` tạo chiều sâu trường ảnh điện ảnh.

---

### TRỤ CỘT 3: CHUYỂN ĐỘNG ĐIỆN ẢNH (FLUID MOTION & SHARED LAYOUT MORPHING)
- **Cuộn quán tính mượt mà (Inertia Momentum Scroll)**:
  - Tích hợp Lenis Smooth Scroll tạo cảm giác lướt êm ái như trên tạp chí lụa, không có cảm giác khựng răng cưa của chuột máy tính thông thường.
- **Chuyển cảnh không đường cắt (Zero-Cut Shared Element Transitions)**:
  - Khi bấm vào thẻ sản phẩm từ Catalog, thẻ sản phẩm không biến mất để tải trang mới mà dùng `framer-motion` (`layoutId={`product-image-${id}`}`) phóng to mượt mà thành ảnh lớn ở trang chi tiết, tạo cảm giác không gian liên tục 60 FPS.
- **Magnetic Micro-Interactions**:
  - Nút CTA và con trỏ chuột có lực hút nam châm nhẹ (Magnetic Button effect) khi rê chuột lại gần.

---

### TRỤ CỘT 4: AR THẾ HỆ MỚI: THÍCH ỨNG ÁNH SÁNG & GIỮ CẤU TRÚC DA
- **Thích ứng ánh sáng môi trường (Ambient Light Estimation)**:
  - Đo độ sáng thực tế từ camera người dùng để tự động điều chỉnh độ phản chiếu (Reflection/Specular Highlight) trên môi, tránh tình trạng son trông như miếng dán 2D trong phòng tối.
- **Bảo tồn vân môi và cấu trúc da thật (Texture Preservation Shaders)**:
  - Sử dụng chế độ hòa trộn WebGL `CanvasRenderingContext2D.globalCompositeOperation = 'soft-light'` kết hợp mặt nạ alpha có độ dốc Gradient mô phỏng hiệu ứng son lòng môi Ombré tự nhiên của Hàn Quốc và viền môi sắc nét của Pháp.

---

### TRỤ CỘT 5: CÁ NHÂN HÓA GIÁC QUAN (SENSORY COMMERCE)
- **Hệ màu chủ động theo tone da (Adaptive Aesthetic Theme)**:
  - Khi khách hàng quét da bằng AI hoặc chọn tone da (Cool / Warm / Neutral), toàn bộ các dải accent của trang web tự động chuyển dịch hài hòa theo bảng màu cá nhân (Personal Color Palette) của người đó.
- **Phản hồi âm thanh vi mô êm ái (Haptic & Micro-Acoustics)**:
  - Thêm tùy chọn âm thanh tinh tế (Soft tactile click sound - âm thanh kim loại gõ nhẹ khi mở nắp son 3D hoặc chốt đơn thành công), mang lại cảm xúc sở hữu xa xỉ.

---

## 7. BẢNG HƯỚNG DẪN PROMPT & QUY TẮC DÀNH CHO AI PHÁT TRIỂN TIẾP THEO

Khi AI nhận lệnh nâng cấp bất kỳ màn hình nào trong dự án, BẮT BUỘC tuân thủ các quy tắc sau:

1. **Quy tắc bảo tồn logic nghiệp vụ**:
   - Mọi cải tiến thẩm mỹ giao diện KHÔNG ĐƯỢC làm hỏng: Giỏ hàng, Variant Selector Shopee Mall, phân quyền khách vãng lai, Intent Resumption, các cổng kết nối microservice.
2. **Quy tắc Zero-Breakage & Clean Root**:
   - Chỉ sửa trực tiếp các file trong `frontend/src/` và lưu trữ tài liệu trong `docs/`. Tuyệt đối không xả file rác ra thư mục gốc.
3. **Quy tắc 4 trạng thái bắt buộc**:
   - Bất kỳ component nào nhận dữ liệu bất đồng bộ đều phải viết đủ: `Loading (Skeleton Shimmer)`, `Empty (Minh họa nghệ thuật + Nút bấm)`, `Error (Thông báo thân thiện)`, `Data Display`.
4. **Quy tắc thẩm mỹ cao cấp**:
   - Tránh xa các màu gradient tím xanh neon rẻ tiền. Chỉ dùng gradient đơn sắc hoặc chuyển màu kim loại (`linear-gradient(135deg, #1A1A1A 0%, #0A0A0A 100%)`, viền `1px solid rgba(255, 255, 255, 0.08)` trên nền tối, hoặc `rgba(0, 0, 0, 0.06)` trên nền sáng).

---

## 8. KẾT LUẬN & FILE LIÊN KẾT

Tài liệu này đóng vai trò là kim chỉ nam tối thượng cho kiến trúc giao diện tương lai của Aura Beauty Mall. Mọi AI Agent và kỹ sư tham gia dự án cần tham chiếu tài liệu này trước khi lập trình bất kỳ thành phần thị giác mới nào.

- **Vị trí lưu trữ chính thức**: [UIX-COMPREHENSIVE-ANALYSIS-AND-EVOLUTION-BLUEPRINT.md](file:///d:/A_javaFW/WebBanMP/docs/frontend-ui/UIX-COMPREHENSIVE-ANALYSIS-AND-EVOLUTION-BLUEPRINT.md)
- **Quy trình xác thực & khách vãng lai**: [QT-14-ecommerce-auth-rbac-guest-guardrails.md](file:///d:/A_javaFW/WebBanMP/docs/flows/QT-14-ecommerce-auth-rbac-guest-guardrails.md)
- **Buồng trình diễn 3D mẫu**: [HeroLipstick3DViewer.jsx](file:///d:/A_javaFW/WebBanMP/frontend/src/features/hero3d/HeroLipstick3DViewer.jsx)
- **Engine AR Trang điểm 60 FPS**: [vtoEngine.js](file:///d:/A_javaFW/WebBanMP/frontend/src/features/vto/vtoEngine.js)
