# Đánh giá lỗi lọc Soi hoạt chất

## Triệu chứng

Một số sản phẩm không xuất hiện khi lọc theo hoạt chất; các sản phẩm khác có thể bị gán hoạt chất dựa trên tên, mô tả, nhãn tiếp thị hoặc nhóm hàng.

## Nguyên nhân gốc

- `frontend/src/lib/inciQuickAnalyzer.js` trước đây trộn INCI từ nhiều trường dữ liệu với tên/mô tả/nhãn và có nhánh tự thêm hoạt chất dự phòng. Từ khóa SPF/chống nắng cũng có thể bị hiểu thành bằng chứng về màng lọc UV.
- Danh mục sản phẩm có nhiều bản ghi hoạt chất chưa kèm nguồn công bố của hãng. Không thể dùng các bản ghi đó làm bằng chứng chính xác tuyệt đối.
- `frontend/src/components/CatalogView.jsx:436` dùng bộ phân tích này để lọc kết quả Soi hoạt chất.

## Phạm vi đã đối chiếu

Đã kiểm tra các ứng viên trong danh mục và ảnh theo mã sản phẩm, sau đó chỉ đưa vào allowlist các cặp sản phẩm/thành phần có trang hãng hỗ trợ. Các mã đã xác minh: `PROD-CRW-101` (Salicylic Acid), `113` (Hyaluronic Acid, Panthenol), `076` (Ceramide, Hyaluronic Acid), `114` (Retinol), `121` (L-Ascorbic Acid), `110` (Centella Asiatica Extract), `126` (màng lọc UV, Centella, Niacinamide, Hyaluronic Acid) và `116` (Panthenol, Centella, Madecassoside). Ảnh sản phẩm theo mã đã được xem lại; không cần thêm sản phẩm mới để phủ các nhóm được yêu cầu.

## Hướng xử lý

- Chỉ cho phép sản phẩm có trong `frontend/src/lib/verifiedIngredientEvidence.js`; bộ lọc nhận diện tên INCI trong danh sách đối chiếu và mở được nguồn hãng.
- Gỡ nhãn an toàn, độ bít tắc, độ phù hợp da và công dụng suy diễn khỏi phần Soi hoạt chất.
- Ẩn nút hamburger cạnh logo; giữ menu desktop trong vùng sticky và thu hẹp khi cuộn. Trên màn hình nhỏ dùng thanh điều hướng nổi gọn có nút Danh mục.

## Tiêu chí xác nhận

Mỗi kết quả lọc phải có mã sản phẩm, tên INCI khớp công bố hãng và liên kết nguồn; sản phẩm không có bằng chứng bị loại khỏi chế độ Soi hoạt chất. Không thêm sản phẩm hay ảnh mới trong đợt này.
