# DANH SÁCH TÁC VỤ THỰC THI (TASKS.MD): KIỂM TOÁN VÀ ĐỒNG BỘ ẢNH THẬT SẢN PHẨM 100%
> **Mã quy trình**: QT-09 | **Phiên bản**: 2.0.0 | **Tiêu chuẩn**: Spec Kit SDD, Clean Root, Zero-Breakage
> **Mục tiêu**: Chia nhỏ các tác vụ kỹ thuật nguyên tử kèm câu lệnh kiểm chứng (Verify) tự động.

---

## DANH SÁCH TÁC VỤ NGUYÊN TỬ (ATOMIC TASKS)

### Task 1: Nâng cấp / Viết mới Script Crawler & Image Auditor Engine
- **Mục tiêu**: Xây dựng `ai/cosmetics-crawler/src/exactProductImageAuditor.js` thực hiện:
  - Quét danh mục sản phẩm trong `products_facets_full.json` và `products_seed.json`.
  - Giới hạn $1 \le \text{images.length} \le 5$.
  - Tính MD5 Hash qua Buffer RAM, phát hiện và loại bỏ triệt để mọi ảnh trùng lặp cross-product (`hashes.size === totalImages`).
  - Kiểm tra dung lượng file vật lý $> 8192\text{ bytes}$ (> 8KB), cấm file SVG.
- **Verify**:
  ```bash
  node ai/cosmetics-crawler/src/exactProductImageAuditor.js --audit
  ```

### Task 2: Thực thi Làm Sạch Dữ liệu & Khử Trùng Lặp Ảnh Tĩnh
- **Mục tiêu**:
  - Khử triệt để 14 nhóm hash trùng lặp đã được phân tích.
  - Cập nhật bộ ảnh thật độc lập cho `niche-body-011` (`niche-body-011-real-1.jpg`, `dove-pomegranate-side-view.jpg`, `dove-pomegranate-model.jpg`, `dove-pomegranate-barcode.jpg`).
  - Lọc bỏ các ảnh phụ trùng hash tại `PROD-CRW-142`, `PROD-CRW-051`, `PROD-CRW-152`, `PROD-CRW-092`, `PROD-CRW-098`, `PROD-CRW-133`, `PROD-CRW-149`, `PROD-CRW-VMN-02`.
  - Cập nhật đồng bộ vào `ai/cosmetics-crawler/output/products_facets_full.json`.
- **Verify**:
  ```bash
  node -e "
    const fs = require('fs');
    const path = require('path');
    const crypto = require('crypto');
    const data = require('./ai/cosmetics-crawler/output/products_facets_full.json');
    const hashes = new Set();
    let missingCount = 0;
    let totalImages = 0;
    let invalidCount = 0;

    for (const p of data) {
      const images = Array.isArray(p.images) && p.images.length > 0 ? p.images : (p.imageUrl || p.image ? [p.imageUrl || p.image] : []);
      if (images.length === 0 || images.length > 5) invalidCount++;

      for (const imgUrl of images) {
        totalImages++;
        const localPath = path.join('./frontend/public', imgUrl.replace(/^https?:\/\/[^/]+/, ''));
        if (!fs.existsSync(localPath)) { missingCount++; continue; }
        
        const stat = fs.statSync(localPath);
        if (stat.size <= 8192) { missingCount++; continue; }

        const buf = fs.readFileSync(localPath);
        hashes.add(crypto.createHash('md5').update(buf).digest('hex'));
      }
    }

    console.log({ totalProducts: data.length, totalImagesExpected: totalImages, uniqueHashes: hashes.size, missingOrSmallCount: missingCount, invalidImageArrayCount: invalidCount });
    if (missingCount > 0 || hashes.size !== totalImages || invalidCount > 0) process.exit(1);
  "
  ```

### Task 3: Đồng bộ Dữ liệu MongoDB Seed & Kiểm định Backend Architecture
- **Mục tiêu**:
  - Cập nhật thư viện ảnh 100% chuẩn xác vào `backend/catalog-service/src/main/resources/products_seed.json`.
  - Loại bỏ các ảnh $< 8\text{ KB}$ và các hash trùng lặp.
  - Chạy bộ kiểm thử kiến trúc lục giác ArchUnit và kiểm thử tồn kho nguyên tử CAS.
- **Verify**:
  ```bash
  mvn test -pl backend/account-service,backend/catalog-service -Dtest=HexagonalArchitectureTest
  mvn test -pl backend/inventory-service -Dtest=AtomicStockConcurrencyTest
  ```

### Task 4: Kiểm định Bản dựng Frontend React 18 + Vite 5
- **Mục tiêu**:
  - Đảm bảo toàn bộ tài nguyên tĩnh và cấu hình frontend biên dịch không lỗi.
  - Bảo đảm nguyên tắc Zero Blank-Screen Guarantee.
- **Verify**:
  ```bash
  npm --prefix frontend run build
  ```

### Task 5: Kiểm định Hội tụ Toàn diện & Kỷ luật Clean Root
- **Mục tiêu**:
  - Kiểm tra trạng thái Git, đảm bảo không có file rác phát sinh tại thư mục gốc.
  - Xác nhận 100% tiêu chí nghiệm thu của Spec Kit QT-09 đạt chuẩn.
- **Verify**:
  ```bash
  git status --short
  ```
