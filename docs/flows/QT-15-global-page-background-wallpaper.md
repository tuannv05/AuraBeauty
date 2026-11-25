# QT-15: QUY TRÌNH & ĐẶC TẢ HỆ THỐNG ẢNH NỀN TỔNG THỂ KHUNG TRANG (AURA GLOBAL WALLPAPER)
> **MÃ QUY TRÌNH**: `QT-15-global-page-background-wallpaper`  
> **PHÂN HỆ**: Frontend Core Layout / Visual Experience  
> **PHIÊN BẢN**: 1.0.0  

---

## 1. MỤC TIÊU NGHIỆP VỤ (BUSINESS GOAL)
Cung cấp trải nghiệm thẩm mỹ chuẩn Luxury Boutique cho khách hàng bằng hệ thống ảnh nền bao bọc khung trang (hai bên lề màn hình lớn), tạo cảm giác ấm cúng, sang trọng và quý phái, đồng thời giữ nguyên 100% tính khả dụng và khả năng đọc của tất cả các khối nội dung và thẻ sản phẩm.

## 2. QUY CHUẨN KỸ THUẬT & AN TOÀN TRỰC QUAN
- **Không đè lên thẻ (Zero-Occlusion)**: Lớp nền nằm tại tầng `z-index: 0`, nhận thuộc tính `pointer-events: none`.
- **Radial Feathering**: 
  - Vùng lề hai bên (viewport gutters): Hiển thị chi tiết cánh hoa mẫu đơn & bokeh rose-gold lấp lánh (độ tương phản 35-45%).
  - Vùng trung tâm (container nội dung): Mặt nạ mềm (soft mask) giảm độ rõ nét của ảnh nền xuống 10-15% hòa tan vào mã màu `--canvas` (`#F5EFE6`).
- **Parallax Motion**: Cuộn thị sai nhẹ với hệ số di chuyển $\le 0.08$, sử dụng GPU acceleration (`will-change: transform`).
