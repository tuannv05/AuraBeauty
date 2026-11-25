# KẾ HOẠCH TRIỂN KHAI: HỆ THỐNG ẢNH NỀN TỔNG THỂ KHUNG TRANG (GLOBAL PAGE BACKGROUND WALLPAPER)
> **TÀI LIỆU**: `docs/superpowers/plans/2026-11-22-global-page-background-wallpaper.md`  
> **PHIÊN BẢN**: 1.0.0 | **TRẠNG THÁI**: Draft Approved by User  
> **TECH STACK**: React 18, Vite 5, Tailwind CSS, Framer Motion, Lenis Smooth Scroll

---

## 1. MỤC TIÊU & YÊU CẦU NGHIỆP VỤ (SPEC & GOALS)
- **Vấn đề cần giải quyết**: Nền tổng thể của trang web (vùng lề trái và phải của khung nội dung) hiện tại là màu be đơn sắc (`#F5EFE6`), thiếu chiều sâu thị giác sang trọng.
- **Yêu cầu của người dùng**:
  1. Bổ sung ảnh nền phù hợp cho **Nền tổng thể / Nền khung trang** (vùng lề 2 bên "Nền này").
  2. Màu sắc hài hòa 100% với tông màu ấm hiện tại của web (`#F5EFE6` Cashmere Silk, `#F8F4ED` Carrara, `#C5A059` Champagne Gold, `#E56B85` Rose Velvet).
  3. **Quy tắc bất khả xâm phạm (Zero-Occlusion)**: Ảnh nền KHÔNG được đè lên hoặc làm giảm độ tương phản của bất kỳ thẻ sản phẩm hay thành phần nội dung nào.
  4. **Phong cách nghệ thuật đã chọn**: *Cánh Hoa Mẫu Đơn & Rose-Gold Bokeh (Atelier Floral Petals & Warm Bokeh)* - Nữ tính, quý phái, thanh thoát.
  5. **Cơ chế chuyển động đã chọn**: *Cuộn thị sai nhẹ (Subtle Parallax Scroll)* - Trượt nhẹ theo cuộn chuột tạo chiều sâu không gian 3D.

---

## 2. THIẾT KẾ KIẾN TRÚC KỸ THUẬT (ARCHITECTURAL BLUEPRINT)

```
+-------------------------------------------------------------------------+
| VIEWPORT BROWSER (WINDOW)                                               |
|                                                                         |
|  [LỚP 0 - FIXED GLOBAL WALLPAPER]                                       |
|  - z-index: 0, pointer-events: none                                      |
|  - Ảnh: /backgrounds/aura-floral-bokeh-wallpaper.webp                    |
|  - Parallax Transform: translateY(scrollY * 0.08)                       |
|  - Mask: 2 lề lộ rõ cánh hoa bokeh (35-45%), trung tâm làm dịu (10-15%)|
|                                                                         |
|  [LỚP 10 - NỘI DUNG TƯƠNG TÁC CHÍNH]                                    |
|  +-------------------------------------------------------------------+  |
|  | <Navbar /> (Sticky / Glass Studio Backdrop)                       |  |
|  +-------------------------------------------------------------------+  |
|  | <main className="container max-w-[1320px] mx-auto">              |  |
|  |   - Thẻ sản phẩm: nền #FCFAF6 vững chãi, tương phản 100%          |  |
|  |   - Sân khấu Act: nền ngà cao cấp, viền mạ vàng champagne        |  |
|  |   - Chữ & Giá tiền: tương phản sắc nét, không bị nhiễu ảnh nền    |  |
|  | </main>                                                           |  |
|  +-------------------------------------------------------------------+  |
|  | <Footer /> (Màu nền Champagne Soft ấm áp)                         |  |
|  +-------------------------------------------------------------------+  |
+-------------------------------------------------------------------------+
```

### 2.1 File & Module can thiệp
1. **Asset ảnh mới**: `frontend/public/backgrounds/aura-floral-bokeh-wallpaper.webp` (và fallback `.jpg`).
2. **Component mới**: `frontend/src/components/ui/GlobalWallpaper.jsx`:
   - Quản lý hiệu ứng Parallax trượt chậm qua `framer-motion` hoặc `window.addEventListener('scroll')` tối ưu với `requestAnimationFrame`.
   - Kết hợp lớp mặt nạ Gradient mềm 4 chiều và trung tâm (Center Soft Radial Mask) che chắn vùng đọc sách.
3. **Cập nhật Layout**: `frontend/src/App.jsx`:
   - Gắn `<GlobalWallpaper />` vào đầu cây component.
4. **CSS Tinh chỉnh**: `frontend/src/index.css`:
   - Bổ sung class `.aura-global-wallpaper-mask` và đảm bảo `.container` hiển thị nổi khối rõ nét.

---

## 3. KẾ HOẠCH HÀNH ĐỘNG TUẦN TỰ (TASK BREAKDOWN)

- [ ] **Task 1: Chuẩn bị Asset Ảnh Nền Đẳng Cấp**
  - Khởi tạo thư mục `frontend/public/backgrounds/`.
  - Sinh/chuẩn bị ảnh nền hoa mẫu đơn & bokeh ấm áp độ phân giải cao, tối ưu kích thước file (nén WebP chuẩn web performance).
  - *Verify*: File tồn tại trên đĩa, kích thước `< 300KB`, load được từ trình duyệt.

- [ ] **Task 2: Xây dựng Component `GlobalWallpaper.jsx`**
  - Viết component React với cơ chế Parallax cuộn mượt không gây giật lag (sử dụng CSS `transform: translate3d` tăng tốc phần cứng GPU).
  - Tích hợp lớp phủ Radial Gradient che mờ vùng nội dung giữa và làm nổi bật 2 bên lề khung trang.
  - *Verify*: Component render không lỗi, không bắt sự kiện chuột (`pointer-events: none`).

- [ ] **Task 3: Tích hợp vào `App.jsx` và Cấu hình CSS**
  - Thêm `<GlobalWallpaper />` vào `App.jsx`.
  - Kiểm tra các viewport: Desktop 1920px, Laptop 1440px, Tablet 1024px, Mobile 375px.
  - *Verify*: `npm --prefix frontend run build` pass 100% `0 error`.

- [ ] **Task 4: Kiểm chứng Trực quan bằng Puppeteer & Thẩm định Toàn diện**
  - Viết script chụp ảnh màn hình trang chủ ở các độ phân giải khác nhau.
  - Kiểm tra xác nhận:
    + 2 bên lề hiện rõ hoa mẫu đơn và hạt bokeh lãng mạn.
    + Các thẻ sản phẩm và chữ đọc rõ nét 100%, không bị ảnh đè lên.
  - *Verify*: Chụp ảnh artifact minh chứng và kiểm tra trực quan.
