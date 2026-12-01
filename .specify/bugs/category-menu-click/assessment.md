# Đánh giá lỗi hiển thị mega-menu danh mục

## Triệu chứng

Rê chuột lên nút **DANH MỤC SẢN PHẨM** trên thanh menu desktop không làm mega-menu hiện ra.

## Nguyên nhân gốc

Trạng thái mega-menu đã được mở bởi `onMouseEnter` tại `frontend/src/components/Navbar.jsx:1098`, nhưng panel được đặt tuyệt đối bên dưới thanh nav (`:1289`) trong khi chính nav có `overflow: hidden` (`:1079`). Thanh nav cắt panel nên người dùng không nhìn thấy. Nút trước đây cũng điều hướng catalog khi click; click đã được đổi sang mở menu.

## Hướng xử lý

Bỏ `overflow: hidden` khỏi thanh nav để panel không bị cắt; giữ mở khi rê chuột và khi click, cùng nút Danh mục trên thanh điều hướng di động.

## Tiêu chí xác nhận

Bấm hoặc rê chuột lên nút menu desktop đều làm hiện mega-menu; các liên kết danh mục con tiếp tục điều hướng; nút Danh mục di động vẫn mở ngăn kéo.
