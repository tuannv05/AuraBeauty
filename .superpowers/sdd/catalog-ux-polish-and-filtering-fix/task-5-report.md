# Task 5 Report: Bổ sung Catalog Mặt Nạ Chuẩn & Sửa Triệt Để Thuật Toán Lọc Danh Mục

## 1. Overview
- **Task**: Task 5 of `catalog-ux-polish-and-filtering-fix`
- **Files Modified**:
  - `frontend/src/api.js`
  - `frontend/src/lib/submenuCatalogMapper.js`
- **Status**: Completed & Verified 100%

---

## 2. Changes Implemented

### 2.1. Added 6 Authentic Facial Mask Products in `frontend/src/api.js`
Added 6 authentic facial mask products to `MOCK_PRODUCTS` with complete, rich schema (ratings, soldCount, reviewCount, inStock, images, variants with prices, safetyEthicsBadges, inciIngredients, categoryPath, category: 'Chăm sóc da mặt', subCategory: 'Mặt nạ'):
1. `PROD-FACIAL-MASK-INNISFREE-CLAY-100ML`: Mặt Nạ Đất Sét Innisfree Super Volcanic Pore Clay Mask 2X 100ml (289.000đ, Rating 4.9, 8.600 đã bán)
2. `PROD-FACIAL-MASK-NARUKO-TEA-TREE-8PCS`: Mặt Nạ Tràm Trà Kiểm Soát Dầu & Giảm Mụn Naruko Tea Tree Shine Control (Hộp 8 miếng) (199.000đ, Rating 4.8, 12.400 đã bán)
3. `PROD-FACIAL-MASK-LANEIGE-SLEEPING-70ML`: Mặt Nạ Ngủ Cấp Ẩm Phục Hồi Da Laneige Water Sleeping Mask EX 70ml (620.000đ, Rating 4.9, 9.800 đã bán)
4. `PROD-FACIAL-MASK-BANOBAGI-JELLY-HYDRATING`: Mặt Nạ Giấy Banobagi Vita Genic Jelly Mask Hydrating Cấp Ẩm Chuyên Sâu (Hộp 10 miếng) (220.000đ, Rating 4.9, 21.000 đã bán)
5. `PROD-FACIAL-MASK-MEDIHEAL-B5-AMPOULE`: Mặt Nạ Dưỡng Phục Hồi Da Nhạy Cảm Mediheal Derma Ampoule Mask B5 (Hộp 10 miếng) (239.000đ, Rating 4.9, 15.200 đã bán)
6. `PROD-FACIAL-MASK-KIEHLS-RARE-EARTH-125ML`: Mặt Nạ Đất Sét Thu Nhỏ Lỗ Chân Lông Kiehl's Rare Earth Deep Pore Cleansing Masque 125ml (850.000đ, Rating 4.9, 6.700 đã bán)

### 2.2. Isolated Shiseido Fino Hair Mask (`niche-hair-003`)
In both `CURATED_NICHE_PRODUCTS` and `MOCK_PRODUCTS`:
- `category`: 'Chăm sóc tóc & Da đầu'
- `subCategory`: 'Kem ủ tóc & Mặt nạ tóc'
- `categoryPath`: `['haircare', 'hair_treatment', 'hair_mask']`

### 2.3. Bidirectional Category Guardrails & Subcategory Isolation in `frontend/src/lib/submenuCatalogMapper.js`
- **Bidirectional Guardrails in `searchAndFilterProducts`**:
  - When filtering for Skincare (`meta.parent` is 'Chăm sóc da mặt' or `category` is 'Chăm sóc da mặt'), products from Haircare (`pPaths.includes('hair')` or `pCat.includes('tóc')` or `pCat.includes('da đầu')`), Makeup (`pPaths.includes('makeup')` or `pPaths.includes('lip')` or `pCat.includes('trang điểm')` or `pCat.includes('son')` or `pCat.includes('nền')`), and Bodycare immediately return `false`.
  - Conversely, Skincare/Makeup products are blocked when target is Haircare, and Skincare/Haircare products are blocked when target is Bodycare or Makeup.
- **Strict Subcategory Isolation**:
  - When query/filter is 'Mặt nạ' (`meta.slug === 'mat-na'`), only products whose names, subcategories, or categoryPaths identify as masks are accepted. This prevents moisturizers (such as Vichy cream containing "volcanic water") from matching the keyword "volcanic".
- **Eliminated Cross-Category Padding**:
  - Completely removed `generalFiller` (which previously injected unrelated items like Gilaa lipstick or L'Oréal foundation).
  - Ensured that when a query/subcategory filter matches items, no unrelated subcategory filler is injected.

---

## 3. Verification Results

1. **Free RAM Check**:
   - Free Physical Memory: 4.2 GB (> 2 GB and > 3 GB required).
2. **Targeted Node Verification (`searchAndFilterProducts(MOCK_PRODUCTS, 'Mặt nạ', 'Chăm sóc da mặt')`)**:
   - Total returned products: 6 (>= 6 required).
   - 100% of returned products are facial masks (`category === 'Chăm sóc da mặt'`, `subCategory === 'Mặt nạ'`).
   - 0 products of lipstick, foundation, or hair care.
   - Shiseido Fino hair mask (`niche-hair-003`): 100% isolated, 0 occurrences in facial mask filter.
   - Shiseido Fino hair mask correctly found under Haircare (`'Kem ủ / Mặt nạ tóc'`, `'Chăm sóc tóc & Da đầu'`).
3. **Frontend Build Verification (`npm --prefix frontend run build`)**:
   - 1973 modules transformed.
   - Build succeeded with 0 compilation errors (Vite v5.4.21).
4. **Repository Cleanliness**:
   - No un-whitelisted files in repository root. Temporary test script was safely unlinked after execution.
