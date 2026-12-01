# Đánh giá lỗi danh mục trắng sau khi chọn submenu

## Triệu chứng

Chọn một submenu làm trang danh mục chuyển sang màn phục hồi thay vì hiển thị thẻ sản phẩm.

## Nguyên nhân gốc

`frontend/src/components/CatalogView.jsx:1207` chỉ tạo `inciProfile` khi chế độ là `apothecary`; ở chế độ `lookbook` mặc định, giá trị là `null`. Nhánh thẻ Lookbook tại `:1232` lại đọc trực tiếp `inciProfile.imagePath`, gây `TypeError` và kích hoạt ErrorBoundary trên toàn danh mục.

## Hướng xử lý

Giữ ảnh Lookbook độc lập với hồ sơ INCI; đặt override ảnh đã đối chiếu vào đúng thẻ Apothecary, nơi hồ sơ INCI luôn được tạo.

## Tiêu chí xác nhận

CatalogView render được ở chế độ Lookbook; chọn các submenu không làm ErrorBoundary bật; ảnh ưu tiên theo mã sản phẩm vẫn dùng trong chế độ Soi hoạt chất.
