# QT-12: THIẾT KẾ & TRIỂN KHAI LOGO 3D LUXURY ROSE & HIỆU ỨNG INTRO 5 CẢNH (60 FPS)

> **MÃ QUY TRÌNH**: `QT-12-aura-brand-logo-3d`  
> **PHÂN HỆ**: Frontend Design System / Brand Identity / Visual Experience  
> **FRAMEWORK**: React 18 + Framer Motion (Hardware-accelerated 3D transforms) + SVG Filters & Linear/Radial Gradients  

---

## 1. MỤC TIÊU NGHIỆP VỤ & THẨM MỸ
1. **Bản sắc thương hiệu phái đẹp cao cấp**: Nâng tầm biểu tượng Aura Beauty Mall với phong cách Luxury Rose Quartz & Deep Berry Pink, kết hợp viền vát Rose-Gold 3D (`#D4AF37` -> `#FFF0F5` -> `#FF8DA1`).
2. **Chiều sâu thị giác (Volumetric Depth & Specular Highlights)**:
   - Bộ lọc đổ bóng 3D đa tầng (`feDropShadow` hồng berry `#C84B6B` và hồng ngọc `#FFABB9`).
   - Lớp đế Extrusion phía sau tạo độ dày khối pha lê hồng.
   - Nụ hồng / Giọt tinh chất 3D đặt tại tâm viên kim cương.
   - Ngôi sao 4 cánh Rose Sparkle xoay và đập nhịp quang học (`scale: [1, 1.2, 1]`).
3. **Phối cảnh 3D tương tác 60 FPS (Framer Motion)**:
   - `perspective: 1200`, `transformStyle: 'preserve-3d'`.
   - Di chuột trên Header tạo góc nghiêng động (`rotateY: 10deg`, `rotateX: -6deg`, `scale: 1.04`).
   - Tối ưu GPU rendering, không giật lag, zero layout shift.

---

## 2. KỊCH BẢN CHUYỂN ĐỘNG 5 CẢNH (SCENE CHOREOGRAPHY)
```mermaid
flowchart TD
    S1["Cảnh 1: Lớp đế 3D Extrusion phóng to và xoay -45° (t = 0.38s)"] --> S2["Cảnh 2: Khối kim cương hồng #iso vát cạnh Rose-Gold bung nở (t = 0.42s)"]
    S2 --> S3["Cảnh 3: 3 đường quỹ đạo Ellipse 3D quét qua mặt nạ cắt (t = 0.45s - 0.78s)"]
    S3 --> S4["Cảnh 4: 3 hạt nhân tinh chất & Nụ hồng trung tâm kích hoạt (t = 0.85s - 1.05s)"]
    S4 --> S5["Cảnh 5: Cụm chữ A-U-R-A đổ bóng 3D, Ngôi sao lấp lánh & Tagline (t = 0.95s - 1.30s)"]
```

---

## 3. CÁC ĐIỂM TÍCH HỢP HỆ THỐNG
1. `frontend/src/components/ui/AuraBrandLogo3D.jsx`: Component logo 3D độc lập, hỗ trợ `theme="dark" | "light"`, `animated={true | false}`, `compact={true | false}`.
2. `frontend/src/components/ui/AuraIntroOverlay.jsx`: Màn hình Intro khởi động hiển thị logo 3D 5 cảnh hoành tráng với độ trễ tối ưu 3.1s.
3. `frontend/src/components/Navbar.jsx`:
   - Main Header (Desktop): Logo 3D tương tác vật lý nghiêng đa góc độ khi hover chuột.
   - Mobile Drawer: Logo 3D nhỏ gọn, sắc nét trên mọi thiết bị di động.
4. `frontend/src/components/Footer.jsx`: Logo 3D phiên bản `theme="light"` trên nền tối `#141414`.
5. `frontend/src/components/AdminZone.jsx` & `SellerZone.jsx`: Biểu tượng 3D `compact={true}` cho thanh điều hướng quản trị và người bán.

---

## 4. TIÊU CHUẨN NGHIỆM THU
- [x] Compilation: `npm --prefix frontend run build` đạt 100% không lỗi cú pháp.
- [x] Responsive & Clean Root: Giữ vững whitelist cấu trúc thư mục theo Hiến pháp.
- [x] Frame Rate: Đảm bảo 60 FPS khi hover và chạy timeline intro.
