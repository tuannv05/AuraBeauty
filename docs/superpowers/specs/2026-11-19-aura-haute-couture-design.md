# 🏛️ ĐẶC TẢ THIẾT KẾ: AURA HAUTE COUTURE 6.0
> **HỆ THỐNG**: Sàn TMĐT Mỹ Phẩm Đa Người Bán — Aura Beauty Mall (WebBanMP)  
> **TÀI LIỆU**: `docs/superpowers/specs/2026-11-19-aura-haute-couture-design.md`  
> **PHIÊN BẢN**: 6.0 — Digital Flagship Maison

---

## 1. MỤC TIÊU & BỐI CẢNH (INTENT & WHY)
- **Lý do**: Thầy giáo hướng dẫn đánh giá trang web hiện tại vẫn chưa đẹp, chưa chuyên nghiệp, mang nặng tính "đồ án sinh viên chắp vá" do xung đột giữa các thành phần bình dân (bộ đếm stepper Shopee, badge giảm giá lòe loẹt), màu sắc tùy tiện (xanh điện, hồng neon), khối 3D hộp đen rời rạc và typography đơn điệu chỉ dùng font `Inter`.
- **Mục tiêu**: Nâng cấp toàn diện giao diện và trải nghiệm thị giác lên chuẩn **Digital Flagship Store** đẳng cấp quốc tế (như Chanel Beauty, Dior Parfums, Sephora Collection, Aesop). Áp dụng triết lý *Quiet Luxury*: tiết chế, tỷ lệ vàng 8pt grid, khung ảnh 4:5 editorial, ánh sáng Studio ngọc trai/đá cẩm thạch liền mạch và nghi thức mua hàng concierge.

---

## 2. GOALS, NON-GOALS & ANTI-GOALS
### Goals
1. **Design Tokens & Typography Haute Couture**: Tích hợp cặp font đối ngẫu Google Fonts `Playfair Display` (Headings) và `Plus Jakarta Sans` / `Inter` (Functional UI). Đồng bộ hóa màu sắc sang Obsidian Black (`#111111`), Champagne Gold (`#C5A059`), Cashmere Rose (`#D98880`) và Carrara Silk (`#FAF9F6`).
2. **Photorealistic 3D PBR Studio**: Xóa bỏ nền đen tím `#1C0715`. Đặt buồng 3D trong ánh sáng Studio ấm áp liền mạch với trang chủ. Tinh chỉnh đầu son thành dáng vát giọt nước (*Teardrop Cut*) chuẩn Haute Parfumerie và vỏ vàng chải phản xạ môi trường.
3. **Thanh lọc Trang Chủ (HomeView)**: Áp dụng tỷ lệ ảnh 4:5, loại bỏ 80% badge giảm giá lòe loẹt, tinh giản Marquee đối tác thành đơn sắc xám khói, bố cục Bento Grid hài hòa.
4. **Đại phẫu thuật Trang Chi Tiết Sản Phẩm (PDP)**: Thay stepper vuông Shopee bằng Concierge Pill Stepper, thêm kính lúp 3X soi vân chất son, bộ chọn 3 tông da thực tế, và thanh mua hàng nổi Sticky Concierge Bar.
5. **Zero-Breakage & Clean Root**: Biên dịch `npm --prefix frontend run build` 100% không lỗi, bảo toàn kết nối Backend Quarkus 8080 và giữ Clean Root.

### Non-Goals
- Không thay đổi nghiệp vụ Backend Quarkus, API cổng 8080, sơ đồ cơ sở dữ liệu PostgreSQL / MongoDB.
- Không thay đổi logic giỏ hàng Split Order hay kiến trúc Hexagonal Architecture.

### Anti-Goals
- Không thêm các hiệu ứng hạt bay, neon RGB, hoặc các thành phần lòe loẹt gây phân tâm hoặc giảm FPS camera AR.
- Không tạo các file rác ở thư mục gốc của dự án.

---

## 3. RÀNG BUỘC KỸ THUẬT (CONSTRAINTS)
- **GPU Protection**: Khi mở modal Gương AR (`VirtualTryOnModal`), tự động ngắt các hiệu ứng làm mờ nền để nhường 100% GPU cho camera 60 FPS.
- **Windows 11 Safety**: Cấm các lệnh phá hủy (`rm -rf`, `git reset --hard`, `taskkill` theo tên).
- **Clean Root Whitelist**: Chỉ cho phép các file được quy định trong Hiến pháp tại root (`AGENTS.md`, `GEMINI.md`, `pom.xml`, v.v.).

---

## 4. CÁC PHƯƠNG ÁN ĐÃ XEM XÉT (APPROACHES)
1. **Phương án 1 (Vertical Slices — Được chọn)**: Triển khai theo từng phân hệ hoàn chỉnh từ Design Tokens/Typography $\rightarrow$ Buồng 3D Studio & Trang chủ $\rightarrow$ Trang chi tiết sản phẩm PDP & Concierge Bar. Đảm bảo tính nhất quán tuyệt đối, kiểm chứng build sau mỗi phân hệ.
2. **Phương án 2 (Hero First Spike)**: Chỉ làm buồng 3D và Header. Bị loại vì khi duyệt vào trang con PDP vẫn còn tàn tích giao diện cũ khiến thầy giáo không hài lòng.

---

## 5. PHẠM VI TÁC ĐỘNG MÃ NGUỒN (FILES TO BE SURGICALLY MODIFIED)
1. `frontend/src/index.css`: Cập nhật font chữ Google Fonts `Playfair Display`, `Plus Jakarta Sans`, token màu Quiet Luxury, classes `glass-panel-luxury`, `font-serif-luxury`.
2. `frontend/src/features/hero3d/HeroLipstick3DViewer.jsx`: Thay thế hình học nón `ConeGeometry` thành đầu son vát giọt nước, tinh chỉnh vật liệu PBR vàng chải kim loại và bóng đổ tiếp xúc Studio.
3. `frontend/src/features/hero3d/HeroProductShowcaseSection.jsx`: Chuyển nền đen `#1C0715` sang nền Studio đá cẩm thạch `#FAF9F6`, tinh giản badge và nút bấm Concierge.
4. `frontend/src/components/HomeView.jsx`: Tinh giản huy hiệu, chuyển đổi dải đối tác sang đơn sắc xám khói, tối ưu tỷ lệ ảnh 4:5 và khoảng thở lề.
5. `frontend/src/components/ProductDetailView.jsx`: Thay thế stepper Shopee bằng Pill Stepper bo tròn sang trọng, bổ sung kính lúp Texture Zoom 3X, bộ chọn 3 tông da, và Floating Sticky Concierge Bar.
