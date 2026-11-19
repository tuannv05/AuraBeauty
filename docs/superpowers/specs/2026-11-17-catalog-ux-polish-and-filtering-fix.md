# Đặc Tả Kỹ Thuật: Sửa Lỗi Danh Mục, Bộ Lọc, Banners Và Trải Nghiệm Mua Hàng

> **Dự án:** Sàn TMĐT Mỹ Phẩm Đa Người Bán Aura Beauty Mall (WebBanMP)  
> **Nhánh Git:** `restructure/zero-breakage`  
> **Mục tiêu:** Khắc phục 5 điểm nghẽn UX cốt lõi do người dùng phản ánh, đảm bảo chuẩn e-commerce hiện đại, mượt mà và không che khuất nội dung.

---

## 1. Bối Cảnh & Vấn Đề Cần Giải Quyết

1. **Vấn đề 1 (Banners đè giao diện):**
   - 2 thanh nổi "Hot Deals Mall" (bên trái) và "Flash Sale Giờ Vàng" (bên phải) trong `FloatingSideBanners.jsx` đang ép vị trí `left: 12px` / `right: 12px` trên màn hình laptop tiêu chuẩn (1366px - 1600px), che khuất các phần tử ở hai bên sườn của Hero Slider, Trust metrics và danh sách sản phẩm.
   - *Yêu cầu:* Tính toán lề an toàn chuẩn xác theo container 1320px (`sideSpace = (windowWidth - 1320) / 2`). Chỉ bung Skyscraper khi `sideSpace >= 220px` (màn hình $\ge 1760\text{px}$). Khi màn hình nhỏ hơn, tự động chuyển về Tab nam châm siêu mỏng (Ribbon) bám sát mép viền, 0% che khuất nội dung.

2. **Vấn đề 2 (Lỗi phân loại & tìm kiếm danh mục - Sai lệch "Mặt nạ"):**
   - Khi khách chọn danh mục con "Mặt nạ", hệ thống trả về kết quả gồm: Kem Dưỡng Phục Hồi Vichy, Son Kem Lì Gilaa, Kem Nền L'Oréal...
   - *Nguyên nhân:* Kho dữ liệu mẫu `MOCK_PRODUCTS` thiếu sản phẩm mặt nạ da mặt (chỉ có 1 mặt nạ tóc), khiến số lượng $< 6$. Khi đó, hàm `searchAndFilterProducts` trong `submenuCatalogMapper.js` kích hoạt cơ chế đệm filler lấy đại sản phẩm bất kỳ nhồi vào kết quả.
   - *Yêu cầu:* 
     - Bổ sung bộ sưu tập sản phẩm Mặt Nạ Da Mặt chính hãng chuẩn CBMP (Mặt nạ giấy Innisfree, Mặt nạ đất sét tro núi lửa Super Volcanic, Mặt nạ tràm trà Naruko, Mặt nạ Banobagi Jelly, Mặt nạ ngủ Laneige...).
     - Phân định rõ mặt nạ tóc thuộc danh mục tóc, không lẫn vào mặt nạ da mặt.
     - Sửa triệt để hàm `searchAndFilterProducts` và logic lọc trong `CatalogView.jsx`: Tuyệt đối không đệm chéo sản phẩm không liên quan (son môi, kem nền) vào bộ lọc danh mục.

3. **Vấn đề 3 (Phần Intro xuất hiện lặp lại):**
   - Intro xuất hiện nhiều lần khi quay lại trang chủ hoặc chuyển đổi view.
   - *Yêu cầu:* Chỉ xuất hiện đúng 1 lần duy nhất khi vừa mới vào website trong phiên duyệt web (sử dụng `sessionStorage.getItem('aura_intro_shown')`). Khi đã xem hoặc bỏ qua, không bao giờ xuất hiện lại trong suốt phiên làm việc đó.

4. **Vấn đề 4 (Cuộn chuột trong Bộ lọc chi tiết làm trôi cả trang):**
   - Khi người dùng lăn chuột trong thanh Bộ Lọc Chi Tiết (bên trái trang Catalog), cả trang web bị cuộn xuống thay vì thanh lọc cuộn độc lập.
   - *Yêu cầu:* Cấu hình `position: sticky; top: 84px; maxHeight: calc(100vh - 100px); overflowY: auto; overscrollBehavior: contain` cho `desktop-filter-sidebar`, kèm thanh cuộn mềm `custom-scrollbar`.

5. **Vấn đề 5 (Tương tác click trên thẻ sản phẩm):**
   - Hiện tại khách hàng phải click đúng vào ảnh hoặc nút xem nhanh mới mở được chi tiết sản phẩm.
   - *Yêu cầu:* Cho phép click vào bất kỳ vị trí nào trên thẻ sản phẩm (ảnh, tiêu đề, vùng giá, khoảng trống) để điều hướng đến trang chi tiết (`ProductDetailView`). Các nút chức năng cục bộ (Wishlist heart, Thử màu AR, Thêm giỏ) dùng `e.stopPropagation()` để xử lý riêng mà không bị xung đột.

---

## 2. Danh Sách File Can Thiệp Phẫu Thuật
- `frontend/src/App.jsx`: Quản lý cờ `sessionStorage` cho Intro.
- `frontend/src/components/FloatingSideBanners.jsx`: Định vị chuẩn container 1320px, tự động thu gọn ribbon khi lề $< 220\text{px}$.
- `frontend/src/components/CatalogView.jsx`: Sticky independent scroll cho sidebar bộ lọc, mở rộng click toàn thẻ sản phẩm.
- `frontend/src/components/HomeView.jsx`: Mở rộng click toàn thẻ sản phẩm.
- `frontend/src/api.js`: Bổ sung dữ liệu sản phẩm Mặt nạ dưỡng da đa dạng, chuẩn CBMP.
- `frontend/src/lib/submenuCatalogMapper.js`: Sửa logic phân loại và triệt tiêu cơ chế filler chéo danh mục.

---

## 3. Tiêu Chí Nghiệm Thu (Acceptance Criteria)
1. **Banners:** Trên màn hình 1366px, 1440px, 1536px, 2 banner thu gọn thành thanh tab mỏng sát viền, không che khuất Hero banner hoặc lưới sản phẩm.
2. **Bộ lọc danh mục:** Chọn "Mặt nạ" -> 100% kết quả là các loại Mặt nạ (giấy, đất sét, ngủ, lột), 0% lẫn son môi, kem nền, phấn má.
3. **Intro:** Khi chuyển trang hoặc reload trong cùng tab, Intro không tự động chạy lại.
4. **Sidebar Scroll:** Lăn chuột trong bộ lọc chi tiết, chỉ có thanh bộ lọc cuộn, nội dung lưới sản phẩm đứng yên.
5. **Card Click:** Click vào bất kỳ vị trí nào trên thẻ sản phẩm đều mở trang chi tiết sản phẩm mượt mà.
6. **Vite Build:** Chạy `npm --prefix frontend run build` đạt 0 lỗi, thời gian $< 10\text{s}$.
