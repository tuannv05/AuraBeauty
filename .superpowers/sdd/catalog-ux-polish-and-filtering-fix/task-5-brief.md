# Task 5 Brief: Bổ sung Catalog Mặt Nạ Chuẩn & Sửa Triệt Để Thuật Toán Lọc Danh Mục (`frontend/src/api.js` & `frontend/src/lib/submenuCatalogMapper.js`)

## Target Files
1. `frontend/src/api.js`
2. `frontend/src/lib/submenuCatalogMapper.js`

## Exact Requirements

### 1. In `frontend/src/api.js`
Add 6 authentic facial mask products to `MOCK_PRODUCTS` (at the beginning of `MOCK_PRODUCTS` or right after the first item):
1. **`PROD-FACIAL-MASK-INNISFREE-CLAY-100ML`**:
   - `name`: "Mặt Nạ Đất Sét Innisfree Super Volcanic Pore Clay Mask 2X 100ml"
   - `brand`: "Innisfree"
   - `category`: "Chăm sóc da mặt"
   - `subCategory`: "Mặt nạ"
   - `categoryPath`: ["skincare", "facial_care", "mask"]
   - `price`: 289000, `originalPrice`: 340000, `rating`: 4.9, `soldCount`: 8600, `reviewCount`: 2140, `inStock`: true
   - `badges`: ["Chính hãng", "Đất sét Jeju", "Hút bã nhờn", "Top 1 Bán Chạy"]
   - `images`: ["/products/innisfree-volcanic-clay-mask.jpg"]
   - `variants`: [{ sku: "INNISFREE-CLAY-100ML", title: "Hũ 100ml", price: 289000, originalPrice: 340000, onHand: 150 }]
   - `targetSkinTypes`: ["OILY", "COMBINATION"]
   - `skinConcerns`: ["PORES", "SEBUM", "BLACKHEADS"]
2. **`PROD-FACIAL-MASK-NARUKO-TEA-TREE-8PCS`**:
   - `name`: "Mặt Nạ Tràm Trà Kiểm Soát Dầu & Giảm Mụn Naruko Tea Tree Shine Control (Hộp 8 miếng)"
   - `brand`: "Naruko"
   - `category`: "Chăm sóc da mặt"
   - `subCategory`: "Mặt nạ"
   - `categoryPath`: ["skincare", "facial_care", "mask"]
   - `price`: 199000, `originalPrice`: 260000, `rating`: 4.8, `soldCount`: 12400, `reviewCount`: 3500, `inStock`: true
   - `badges`: ["Chính hãng", "Tràm Trà", "Giảm mụn sưng"]
   - `images`: ["/products/naruko-tea-tree-mask.jpg"]
   - `variants`: [{ sku: "NARUKO-TEA-TREE-8PCS", title: "Hộp 8 miếng", price: 199000, originalPrice: 260000, onHand: 200 }]
   - `targetSkinTypes`: ["ACNE_PRONE", "OILY"]
   - `skinConcerns`: ["ACNE", "BLEMISH"]
3. **`PROD-FACIAL-MASK-LANEIGE-SLEEPING-70ML`**:
   - `name`: "Mặt Nạ Ngủ Cấp Ẩm Phục Hồi Da Laneige Water Sleeping Mask EX 70ml"
   - `brand`: "Laneige"
   - `category`: "Chăm sóc da mặt"
   - `subCategory`: "Mặt nạ"
   - `categoryPath`: ["skincare", "facial_care", "mask"]
   - `price`: 620000, `originalPrice`: 750000, `rating`: 4.9, `soldCount`: 9800, `reviewCount`: 2800, `inStock`: true
   - `badges`: ["Chính hãng", "Mặt nạ ngủ", "Cấp ẩm sâu"]
   - `images`: ["/products/laneige-water-sleeping-mask.jpg"]
   - `variants`: [{ sku: "LANEIGE-SLEEPING-70ML", title: "Hũ 70ml", price: 620000, originalPrice: 750000, onHand: 110 }]
   - `targetSkinTypes`: ["DRY", "DEHYDRATED", "COMBINATION"]
   - `skinConcerns`: ["DRYNESS", "DULLNESS"]
4. **`PROD-FACIAL-MASK-BANOBAGI-JELLY-HYDRATING`**:
   - `name`: "Mặt Nạ Giấy Banobagi Vita Genic Jelly Mask Hydrating Cấp Ẩm Chuyên Sâu (Hộp 10 miếng)"
   - `brand`: "Banobagi"
   - `category`: "Chăm sóc da mặt"
   - `subCategory`: "Mặt nạ"
   - `categoryPath`: ["skincare", "facial_care", "mask"]
   - `price`: 220000, `originalPrice`: 300000, `rating`: 4.9, `soldCount`: 21000, `reviewCount`: 5400, `inStock`: true
   - `badges`: ["Chính hãng", "Vitamin E", "Cấp nước tức thì"]
   - `images`: ["/products/banobagi-jelly-mask.jpg"]
   - `variants`: [{ sku: "BANOBAGI-JELLY-10PCS", title: "Hộp 10 miếng", price: 220000, originalPrice: 300000, onHand: 240 }]
   - `targetSkinTypes`: ["ALL", "DRY"]
5. **`PROD-FACIAL-MASK-MEDIHEAL-B5-AMPOULE`**:
   - `name`: "Mặt Nạ Dưỡng Phục Hồi Da Nhạy Cảm Mediheal Derma Ampoule Mask B5 (Hộp 10 miếng)"
   - `brand`: "Mediheal"
   - `category`: "Chăm sóc da mặt"
   - `subCategory`: "Mặt nạ"
   - `categoryPath`: ["skincare", "facial_care", "mask"]
   - `price`: 239000, `originalPrice`: 320000, `rating`: 4.9, `soldCount`: 15200, `reviewCount`: 4100, `inStock`: true
   - `badges`: ["Chính hãng", "B5 Panthenol", "Phục hồi da"]
   - `images`: ["/products/mediheal-b5-mask.jpg"]
   - `variants`: [{ sku: "MEDIHEAL-B5-10PCS", title: "Hộp 10 miếng", price: 239000, originalPrice: 320000, onHand: 180 }]
   - `targetSkinTypes`: ["SENSITIVE", "ALL"]
6. **`PROD-FACIAL-MASK-KIEHLS-RARE-EARTH-125ML`**:
   - `name`: "Mặt Nạ Đất Sét Thu Nhỏ Lỗ Chân Lông Kiehl's Rare Earth Deep Pore Cleansing Masque 125ml"
   - `brand`: "Kiehl's"
   - `category`: "Chăm sóc da mặt"
   - `subCategory`: "Mặt nạ"
   - `categoryPath`: ["skincare", "facial_care", "mask"]
   - `price`: 850000, `originalPrice`: 950000, `rating`: 4.9, `soldCount`: 6700, `reviewCount`: 1900, `inStock`: true
   - `badges`: ["Chính hãng", "Đất sét trắng Amazon", "Sạch sâu lỗ chân lông"]
   - `images`: ["/products/kiehls-rare-earth-mask.jpg"]
   - `variants`: [{ sku: "KIEHLS-RARE-EARTH-125ML", title: "Hũ 125ml", price: 850000, originalPrice: 950000, onHand: 85 }]
   - `targetSkinTypes`: ["OILY", "COMBINATION"]

### 2. In `frontend/src/lib/submenuCatalogMapper.js`
1. **Isolate Shiseido Fino Hair Mask (`niche-hair-003`)**:
   Ensure `category: 'Chăm sóc tóc & Da đầu'`, `subCategory: 'Kem ủ tóc & Mặt nạ tóc'`, `categoryPath: ['haircare', 'hair_treatment', 'hair_mask']`.
2. **Bidirectional Category Guardrails in `searchAndFilterProducts`**:
   - In lines ~4405-4415:
     If `meta.parent` is `'Chăm sóc da mặt'`, products that are Haircare (`pPaths.includes('hair')` or `pCat.includes('tóc')` or `pCat.includes('da đầu')`) or Makeup (`pPaths.includes('makeup')` or `pPaths.includes('lip')` or `pCat.includes('trang điểm')` or `pCat.includes('son')` or `pCat.includes('nền')`) must return `false`!
3. **Eliminate Cross-Category Padding (Lines 4448-4478)**:
   - When a query or subcategory filter (`qClean`) matches a specific subcategory (e.g., `meta` exists or `qClean` is specific):
     Do NOT inject unrelated products from other subcategories (e.g. no moisturizers into "Mặt nạ").
   - NEVER inject `generalFiller` (lines 4475-4478) that grabs random products (like Gilaa lipstick, L'Oréal foundation) across categories! If there are matching products, return only matching products.

## Verification
- Run a targeted node script to verify `searchAndFilterProducts(MOCK_PRODUCTS, 'Mặt nạ', 'Chăm sóc da mặt')`:
  - Must return at least 6 products.
  - 100% of returned products must be masks (`category: 'Chăm sóc da mặt'`, `subCategory: 'Mặt nạ'` or mask in name).
  - 0 products of lipstick, foundation, or hair care.
- Run `npm --prefix frontend run build` to confirm 0 compilation errors.
- Write report to `.superpowers/sdd/catalog-ux-polish-and-filtering-fix/task-5-report.md`.
