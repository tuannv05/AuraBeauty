# ✨ KẾ HOẠCH NÂNG CẤP HIỆU ỨNG GIAO DIỆN HAUTE COUTURE (LUXURY MOTION DESIGN PLAN)

> **Ngày lập**: 25/11/2026  
> **Nhánh hiện tại**: `feature/microservices-polishing`  
> **Phạm vi**: 100% Frontend (`frontend/src/`), **Zero-Breakage** đối với 7 Backend Microservices & Clean Root  
> **Thư viện sẵn có (Không cần cài mới)**: `framer-motion` 14.9, `lenis` 1.3.27, `three` 0.187, `tailwindcss` 3.4, `lucide-react`

---

## 🎯 TRIẾT LÝ CHUYỂN ĐỘNG: "SILK & CHAMPAGNE PHYSICS"
Lấy cảm hứng từ các trang TMĐT mỹ phẩm cao cấp hàng đầu thế giới (**Chanel, Dior Beauty, YSL Beauty, Aesop**):
1. **Mềm như lụa (Silk Easing)**: Sử dụng đường cong gia tốc `[0.22, 1, 0.36, 1]` và lò xo đằm (`stiffness: 280–380, damping: 26–32`), tránh nảy quá lố kiểu hoạt hình.
2. **GPU-Only & Zero CLS**: Chỉ animate `transform`, `opacity`, `clip-path`. Tuyệt đối không animate `width/height/top/left` gây giật layout.
3. **AR/GPU Guard**: Khi mở `VirtualTryOnModal` hoặc `SkinScannerModal`, toàn bộ hiệu ứng trang trí nền tự động tạm dừng (`data-vto-active="true"`).
4. **Accessibility-First**: Bọc `<MotionConfig reducedMotion="user">` ở gốc ứng dụng.

---

## 🗺️ LỘ TRÌNH 5 GIAI ĐOẠN TRIỂN KHAI

### GIAI ĐOẠN 1: NỀN TẢNG CHUYỂN ĐỘNG TOÀN CỤC (GLOBAL MOTION CORE)
*Mục tiêu: Tạo cảm giác cao cấp ngay từ giây đầu tiên cuộn trang và chuyển giữa các màn hình.*

| Hạng mục | Mô tả hiệu ứng | File can thiệp | Tiêu chí kiểm chứng |
| :--- | :--- | :--- | :--- |
| **1.1 MotionConfig & Motion Tokens** | Chuẩn hóa hằng số easing lụa, spring presets, tôn trọng `prefers-reduced-motion` | `frontend/src/lib/motionTokens.js` (mới), `frontend/src/App.jsx` | Không cảnh báo console, hỗ trợ giảm chuyển động |
| **1.2 Luxury Champagne Scroll Progress** | Thanh chỉ báo cuộn mảnh `2.5px` ánh vàng champagne-hồng phấn chạy mượt sát mép trên Navbar bằng `useScroll` + `useSpring` | `frontend/src/components/ui/ScrollProgressBar.jsx` (mới), `frontend/src/App.jsx` | Thanh chạy mượt theo cuộn Lenis, không giật |
| **1.3 Silk Page Transition** | Chuyển cảnh `AnimatePresence mode="wait"` giữa các view (`home`, `catalog`, `product-detail`, `flash-sale`, `seller`, `admin`) với hiệu ứng mờ mượt + nhấc nhẹ `10px` | `frontend/src/App.jsx`, `frontend/src/components/BuyerZone.jsx` | Chuyển trang mượt, không màn hình trắng, giữ nguyên History Sync |
| **1.4 Smart Glass Navbar Morphing** | Khi cuộn > 50px, Navbar thu gọn độ cao nhẹ nhàng, tăng hiệu ứng kính mờ (`backdrop-filter`) và hiện viền vàng champagne mảnh | `frontend/src/components/Navbar.jsx` | Không gây nhảy layout nội dung bên dưới |

---

### GIAI ĐOẠN 2: VI TƯƠNG TÁC MUA SẮM "GÂY NGHIỆN" (SHOPPABLE MICRO-INTERACTIONS)
*Mục tiêu: Khiến mỗi cú chạm (Thêm giỏ, Thả tim, Hover sản phẩm, Chọn màu son) đều có phản hồi vật lý xúc giác sang trọng.*

| Hạng mục | Mô tả hiệu ứng | File can thiệp | Tiêu chí kiểm chứng |
| :--- | :--- | :--- | :--- |
| **2.1 Hiệu ứng Fly-to-Cart Arc** | Khi bấm "Thêm vào giỏ", ảnh thu nhỏ sản phẩm (hoặc giọt ánh vàng champagne) bay theo đường cong Bezier lên biểu tượng Giỏ hàng trên Navbar, kèm nhịp nảy lò xo ở số lượng giỏ | `frontend/src/components/ui/FlyToCartOverlay.jsx` (mới), `frontend/src/App.jsx`, `frontend/src/components/Navbar.jsx` | Bay mượt đúng tọa độ icon giỏ ở mọi độ phân giải, tự dọn DOM sau 650ms |
| **2.2 Wishlist Heart Burst** | Khi bấm nút Tim yêu thích, trái tim nảy spring + bung 6 hạt sáng Rose-Gold tinh tế xung quanh | `frontend/src/components/ui/LuxuryHeartButton.jsx` (mới), `CatalogView.jsx`, `HomeView.jsx`, `ProductDetailView.jsx` | Phản hồi tức thì, không cản click thẻ cha (`stopPropagation`) |
| **2.3 Thẻ sản phẩm Luxury Hover** | 1) Tự động **Cross-fade sang ảnh góc số 2** khi hover (nếu sản phẩm có $\ge 2$ ảnh)<br>2) **Specular Silk Sheen**: Dải ánh sáng lụa quét chéo mặt thẻ khi di chuột<br>3) Thanh Quick Action trượt lên theo nhịp stagger | `frontend/src/components/CatalogView.jsx`, `frontend/src/components/HomeView.jsx`, `frontend/src/index.css` | Không phá layout 4 cột, giá `đ` vẫn giữ `nowrap` |
| **2.4 Color Swatch Ripple** | Khi chọn màu son/phấn trên `VariantColorPicker`, vòng sáng lan tỏa đúng mã màu hex vừa chọn + chuyển ảnh PDP bằng hiệu ứng Cross-fade | `frontend/src/components/VariantColorPicker.jsx`, `frontend/src/components/ProductDetailView.jsx` | Đổi biến thể mượt mà, cập nhật giá/tồn kho chính xác |

---

### GIAI ĐOẠN 3: NGHỆ THUẬT TẠP CHÍ & CHIỀU SÂU KHÔNG GIAN (EDITORIAL & KINETIC REVEAL)
*Mục tiêu: Nâng tầm trang chủ và các khối trình diễn đạt chuẩn tạp chí Vogue / Harper's Bazaar.*

| Hạng mục | Mô tả hiệu ứng | File can thiệp | Tiêu chí kiểm chứng |
| :--- | :--- | :--- | :--- |
| **3.1 Masked Editorial Typography** | Tiêu đề lớn của từng phân khu trượt lên từ khung ẩn (`overflow-hidden`), kèm đường kẻ vàng champagne tự vẽ từ trái sang phải (`scaleX: 0 -> 1`) | `frontend/src/components/ui/PresentationStage.jsx`, `frontend/src/components/ui/EditorialReveal.jsx` (mới) | Chỉ chạy 1 lần (`viewport={{ once: true }}`), không lặp lại gây chóng mặt |
| **3.2 Curtain Image Reveal** | Ảnh banner & bài viết Skincare mở ra bằng hiệu ứng rèm lụa trượt nhẹ + zoom mượt `1.08 -> 1.0` | `frontend/src/components/HomeView.jsx`, `frontend/src/components/AuraSignatureShowcase.jsx` | Ảnh tải mượt, không giật khung |
| **3.3 Shared `layoutId` Active Pills** | Thanh tab danh mục, bộ lọc Catalog, tab Seller/Admin dùng pill nền trượt lò xo (`layoutId`) liền mạch thay vì đổi màu đột ngột | `frontend/src/components/Navbar.jsx`, `frontend/src/components/CatalogView.jsx`, `frontend/src/components/AdminZone.jsx` | Pill trượt mượt giữa các tab, không lỗi key trùng |
| **3.4 Magnetic Luxury CTA** | Nút CTA chính ở Hero & PDP hút nhẹ theo con trỏ chuột trong bán kính `6px` tạo cảm giác cao cấp | `frontend/src/components/ui/MagneticButton.jsx` (mới), `HomeView.jsx`, `ProductDetailView.jsx` | Tự trả về vị trí `0,0` mượt khi chuột rời đi; tự tắt trên màn hình cảm ứng |

---

### GIAI ĐOẠN 4: ĐÁNH BÓNG TRẠNG THÁI CHỜ & MODAL/DRAWER (POLISH & DELIGHT)
*Mục tiêu: Ngay cả khi đang tải dữ liệu hoặc thao tác Drawer/Modal, giao diện vẫn toát lên sự tinh xảo.*

| Hạng mục | Mô tả hiệu ứng | File can thiệp | Tiêu chí kiểm chứng |
| :--- | :--- | :--- | :--- |
| **4.1 Champagne Shimmer Skeleton** | Thay thế skeleton nhấp nháy xám bằng hiệu ứng vệt sáng champagne lướt ngang mượt mà cho 4 trạng thái UI | `frontend/src/index.css`, `CatalogView.jsx` | Mượt, dễ nhận biết trạng thái Loading |
| **4.2 Staggered Mega Menu & MiniCart** | Các mục con trong Mega Menu và các dòng sản phẩm trong `MiniCartDrawer` xuất hiện nối tiếp (`stagger: 0.03s`); xóa sản phẩm trượt thu gọn bằng `AnimatePresence` + `layout` | `frontend/src/components/Navbar.jsx`, `frontend/src/components/MiniCartDrawer.jsx` | Mở/đóng dứt khoát, không bị kẹt scroll |
| **4.3 Order Success Celebration** | Khi đặt đơn Split Order thành công trên `OrderResultView`, thêm hiệu ứng dấu tích vẽ nét SVG (`pathLength: 0 -> 1`) kèm hạt ánh vàng champagne rơi nhẹ 2 giây | `frontend/src/components/OrderResultView.jsx` | Tinh tế, sang trọng, tự dừng sạch sẽ |

---

### GIAI ĐOẠN 5: KIỂM ĐỊNH HIỆU NĂNG, TRỰC QUAN & ZERO-BREAKAGE (QA & VERIFY)
1. **Build Verification**: Chạy `npm --prefix frontend run build` xác nhận 0 lỗi cú pháp/import.
2. **GPU & AR Co-existence Audit**: Mở `VirtualTryOnModal` & `SkinScannerModal`, đảm bảo hiệu ứng trang trí tạm dừng và nút thoát `ESC` hoạt động bình thường.
3. **Visual QA (Chrome DevTools / Browser)**: Kiểm tra Desktop (1440px) & Mobile (390px) không vỡ layout, không xuất hiện thanh cuộn ngang, `CatalogView` 4 cột giá không xuống dòng `đ`.
4. **Clean Root Check**: Đảm bảo thư mục gốc giữ nguyên đúng 5 file whitelist.
