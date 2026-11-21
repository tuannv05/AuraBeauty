# BẢN THIẾT KẾ KỸ THUẬT PHẪU THUẬT: KIỂM TOÁN VÀ ĐỒNG BỘ ẢNH THẬT SẢN PHẨM 100% (PLAN.MD)
> **Mã quy trình**: QT-09 | **Phiên bản**: 2.0.0 | **Tiêu chuẩn**: Spec Kit SDD, Clean Root, Zero-Breakage
> **Mục tiêu**: Thiết kế kiến trúc phẫu thuật (Surgical Changes) kiểm toán toàn diện và đồng bộ 100% ảnh chụp thật chính hãng cho 154+ sản phẩm trên Aura Beauty Mall / WebBanMP.

---

## 1. PHẠM VI CAN THIỆP PHẪU THUẬT (SURGICAL BOUNDARIES)

Tuân thủ nguyên tắc **Surgical Changes** và **Clean Diff tuyệt đối**:
- **Chỉ can thiệp vào:**
  1. `ai/cosmetics-crawler/`: Script crawler, audit engine và file facets output (`ai/cosmetics-crawler/output/products_facets_full.json`).
  2. `frontend/public/products/`: Kho lưu trữ tĩnh hình ảnh sản phẩm định dạng JPEG/WEBP (> 8KB, không SVG, không duplicate hash).
  3. `backend/catalog-service/src/main/resources/products_seed.json`: File dữ liệu hạt giống MongoDB Seeder của catalog-service.
- **Vùng cấm tuyệt đối (Zero-Breakage):**
  - CẤM thay đổi logic nghiệp vụ API Backend (`backend/*/src/main/java`). Bảo toàn 100% Hexagonal Architecture (ArchUnit) và CAS Concurrency.
  - CẤM thay đổi component UI React (`frontend/src/components/*`, `frontend/src/pages/*`). Bảo toàn 100% 51 sub-menus Mega Menu, `useBrowserHistorySync`, và cam kết 0% màn hình trắng (Zero Blank-Screen).

---

## 2. THIẾT KẾ CHI TIẾT TỪNG PHÂN HỆ

### 2.1. Phân hệ Crawler & Audit Engine (`ai/cosmetics-crawler/`)
- **Tập lệnh nâng cấp/thêm mới**: `ai/cosmetics-crawler/src/exactProductImageAuditor.js`
  - **Logic giới hạn ảnh**: Mỗi sản phẩm sở hữu từ 1 đến tối đa 5 ảnh thật chính hãng (`1 <= images.length <= 5`). Áp dụng `images.slice(0, 5)`.
  - **MD5 Hash Buffer Gate**: Mọi ảnh tải về đều được đệm vào RAM Buffer, tính mã băm MD5 (`crypto.createHash('md5').update(buffer).digest('hex')`) và lưu vào cấu trúc `Set` toàn cục.
  - **Quy tắc duy nhất tuyệt đối**: Tuyệt đối không để 2 sản phẩm có cùng 1 URL ảnh hoặc trùng mã băm (`globalHashes.size === totalImages`).
  - **Dung lượng tối thiểu**: Mọi file ảnh phải đạt `size > 8192 bytes` (> 8KB). Loại bỏ toàn bộ file SVG và phôi giả.
  - **Đồng bộ đa lớp**: Cập nhật đồng thời dữ liệu cho `products_facets_full.json` và `products_seed.json`.

### 2.2. Phân hệ Lưu trữ Hình ảnh Tĩnh (`frontend/public/products/`)
- Lưu trữ các packshots và góc chụp thật thực tế:
  - Tên file chuẩn hóa theo SKU hoặc slug sản phẩm (ví dụ: `niche-body-011-real-1.jpg`, `dove-pomegranate-side-view.jpg`).
  - Dọn dẹp/loại bỏ triệt để các hash trùng lặp giữa các sản phẩm (cross-product duplicate hashes).
  - Loại bỏ các file rác < 8KB.

### 2.3. Phân hệ Dữ liệu Catalog Backend (`backend/catalog-service/`)
- File `backend/catalog-service/src/main/resources/products_seed.json` phản ánh chính xác thư viện ảnh mới nhất.
- Đảm bảo trường `images` của mỗi sản phẩm là mảng từ 1 đến 5 đường dẫn tĩnh hợp lệ `/products/...`.

---

## 3. RỦI RO & PHƯƠNG ÁN PHÒNG VỆ (RISKS & SAFEGUARDS)

| Rủi ro tiềm ẩn | Mức độ | Cơ chế phòng vệ tự động |
| :--- | :---: | :--- |
| Trùng hash giữa 2 sản phẩm tương đồng | Cao | Global MD5 Set đối chiếu chéo; loại bỏ ngay ảnh clone trước khi nạp vào JSON |
| File ảnh tải về bị hỏng hoặc < 8KB | Trung bình | Kiểm tra `buffer.length > 8192` và magic bytes JPEG/PNG/WEBP |
| Phá vỡ kiểm thử Hexagonal Backend | Nghiêm trọng | Không chạm vào mã nguồn Java; chỉ cập nhật file resource JSON; chạy ArchUnit kiểm chứng |
| Vỡ giao diện Frontend do thiếu ảnh | Nghiêm trọng | Kiểm tra tồn tại vật lý 100% file tĩnh trên đĩa trước khi ghi seed; chạy `npm run build` |

---

## 4. BỘ TIÊU CHÍ HỘI TỤ (CONVERGENCE CRITERIA)

1. `missingCount === 0`: 100% file ảnh tồn tại trên đĩa cứng `frontend/public/products/`.
2. `hashes.size === totalImages`: 100% ảnh có MD5 hash duy nhất trên toàn hệ thống (0% duplicate).
3. `invalidCount === 0`: 100% sản phẩm có từ 1 đến 5 ảnh (`1 <= images.length <= 5`).
4. `smallCount === 0`: 100% file ảnh có dung lượng > 8KB (> 8,192 bytes).
5. `ArchUnit & CAS Tests`: Đạt `BUILD SUCCESS` 100%.
6. `Vite Build`: Đạt `✓ built` thành công 100%.
7. `Clean Root`: Không có file rác phát sinh ngoài thư mục gốc.
