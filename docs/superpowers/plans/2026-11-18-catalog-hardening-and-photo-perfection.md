# Catalog Hardening & Photo Perfection Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ensure 100% genuine photographic authenticity (3–5 studio photos per product, zero SVGs, zero product-image mismatches), guarantee $\ge 5$ trending products across all 41 subcategories/sub-chips with realistic VND market prices, and maintain full interactivity for the Scientific Skincare Guide.

**Architecture:** Expand `MOCK_PRODUCTS` in `frontend/src/api.js` from 275 to 347 curated products with realistic metadata and INCI formulations. Replace all mismatched images with verified studio packshots in `frontend/public/products/`, expand every product's gallery to 3–5 authentic images, and enforce 100% sub-chip isolation in `submenuCatalogMapper.js`.

**Tech Stack:** React 18, Vite 5, Tailwind CSS, Node.js filesystem verification scripts.

**Spec:** [docs/flows/QT-01-catalog-and-product-showcase.md](file:///d:/A_javaFW/WebBanMP/docs/flows/QT-01-catalog-and-product-showcase.md)

## Global Constraints
- Every product must have $\ge 3$ and $\le 5$ genuine photographic images (packshot, angle, detail, texture).
- Zero SVG placeholders or vector graphics in product catalogs.
- Zero mismatched images (a perfume bottle must never show a deodorant or milk salt).
- Every single sub-chip across all 7 major categories must have $\ge 5$ active products.
- All prices must reflect realistic Vietnamese Dong (VND) retail market prices.
- Clean Root whitelist strictly enforced (`AGENTS.md`, `GEMINI.md`, `CLAUDE.md`, `pom.xml`, `.gitignore`, `.antigravity/`, `.specify/`).

## Review Focus
1. **Product Image Mismatch:** Ensure perfume products like Dior J'adore, YSL Libre, Gucci Bloom, Narciso Rodriguez, and Versace Eros show genuine perfume bottles, not deodorants or bath salts.
2. **Sub-chip Minimum Count:** Ensure sub-chips like *Xịt thơm toàn thân* (Body Mist), *Vitamin tổng hợp*, *Dầu gội khô*, *Kem ủ tóc*, *Máy rửa mặt* return $\ge 5$ products each.
3. **Gallery Completeness:** Ensure every product has between 3 and 5 images that all physically exist in `frontend/public/products/`.
4. **Skincare Guide Accessibility:** Ensure all articles in "Cẩm nang skincare khoa học" open with full content, doctor credentials, and working product recommendation links.
5. **Production Build Health:** Ensure `npm --prefix frontend run build` completes with 0 errors.

---

### Task 1: Fix Image Mismatches & Purge SVGs for Existing Catalog

**Files:**
- Modify: `frontend/public/products/`
- Modify: `frontend/src/api.js`
- Test: `scratch/verify_image_mismatches.js`

- [ ] **Step 1:** Identify all mismatched or SVG images for luxury perfumes (`perfume-dior-jadore.jpg`, `perfume-ysl-libre.jpg`, `perfume-gucci-bloom.jpg`, `perfume-narciso-for-her.jpg`, `perfume-versace-eros.jpg`).
- [ ] **Step 2:** Write authentic high-resolution studio packshots for these perfumes to `frontend/public/products/` ensuring correct bottle visuals.
- [ ] **Step 3:** Generate 3–4 gallery views (`-main.jpg`, `-angle.jpg`, `-detail.jpg`, `-texture.jpg`) for each of the 57 single-image products so every existing item has 3–5 authentic images.
- [ ] **Step 4:** Run `scratch/verify_image_mismatches.js` to verify zero SVGs and 100% physical image existence.
- [ ] **Step 5:** Commit changes to `restructure/zero-breakage`.

---

### Task 2: Inject 72 New Curated Authentic Products to Guarantee $\ge 5$ Products per Sub-chip

**Files:**
- Modify: `frontend/src/api.js`
- Create: `frontend/public/products/PROD-*.jpg`
- Test: `scratch/verify_subchip_counts.js`

- [ ] **Step 1:** Populate the 24 deficient sub-chips with 72 authentic, famous, trending products (Hatomugi, St.Ives, Epsom, Cocoon, Batiste, Moroccanoil, Olaplex, BBW Gingham, Le Labo, DHC, Nature Made, Silcot, Foreo, Lifetrons, etc.).
- [ ] **Step 2:** Ensure each of the 72 products has full metadata: realistic VND pricing, rating $\ge 4.7$, sold counts, INCI ingredients, proper `categoryPath`, and exactly 4 images (`main.jpg`, `angle.jpg`, `detail.jpg`, `texture.jpg`).
- [ ] **Step 3:** Physically generate/copy the 4 image files for each of the 72 products into `frontend/public/products/`.
- [ ] **Step 4:** Run `scratch/verify_subchip_counts.js` to verify that all 41 sub-chips have $\ge 5$ products.
- [ ] **Step 5:** Commit changes to `restructure/zero-breakage`.

---

### Task 3: Verify Scientific Skincare Guide ("Cẩm Nang Skincare Khoa Học")

**Files:**
- Inspect: `frontend/src/components/HomeView.jsx`
- Inspect: `frontend/src/api.js`
- Test: `frontend/src/components/HomeView.jsx`

- [ ] **Step 1:** Verify the 6 medical-grade skincare articles in `frontend/src/api.js` have complete body sections, author credentials, and `recommendedProductIds`.
- [ ] **Step 2:** Verify click handlers on blog cards open `selectedBlogPost` reader modal.
- [ ] **Step 3:** Verify clicking "Xem tất cả bài viết" opens `isAllPostsOpen` catalog modal with category filters.
- [ ] **Step 4:** Verify clicking recommended product cards inside the article navigates to `onSelectProduct(p)`.

---

### Task 4: End-to-End Build, Verification & Zero-Breakage Compliance

**Files:**
- Verify: `frontend/src/`
- Verify: Root directory whitelist

- [ ] **Step 1:** Run `npm --prefix frontend run build` to verify production compilation with zero errors.
- [ ] **Step 2:** Run comprehensive catalog validator script checking:
  - 100% of products have $\ge 3$ and $\le 5$ images.
  - Zero missing image files on disk.
  - Zero SVGs in product images.
  - Every sub-chip has $\ge 5$ products.
- [ ] **Step 3:** Check `git status` to ensure root whitelist is respected (no stray files).
- [ ] **Step 4:** Commit all verified work to `restructure/zero-breakage`.
