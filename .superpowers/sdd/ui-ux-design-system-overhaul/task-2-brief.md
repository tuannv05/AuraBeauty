# Task 2 Brief: Buyer Zone - Navbar & Global Header (`frontend/src/components/Navbar.jsx`)

## Files to Modify
- `frontend/src/components/Navbar.jsx`

## Requirements
1. **TopBar & Header Links**:
   - Upgrade TopBar items (`Tra cứu đơn hàng`, `Kênh Người Bán`, `Cam kết 100%`) from `11px` to `12.5px`, font-weight 650, ensuring crisp white/accent contrast on `#0f172a`.
2. **Search Input & Suggestions**:
   - Change "Gợi ý:" label from `fontSize: '11px', color: '#94a3b8'` to `fontSize: '12.5px', color: '#475569', fontWeight: 600`.
   - Change suggested search tag chips (`Serum B5...`, `BHA 2%...`) from `11px` with faint text to `12.5px` with `#334155` and hover `#0f172a`.
   - Search Dropdown:
     - Search history & Trending beauty keywords header: change from `11px` `#94a3b8` to `12px` `#475569`, font-weight 750.
     - Product suggestions brand & prices: change from `11px` `#64748b` to `12.5px` `#334155`.
3. **Cart & Notification Badges**:
   - Cart item count badge: change from `10px` to `11.5px`, `font-extrabold`, size `18px x 18px`, display flex centered on red/rose background.
   - User account dropdown: "Tài khoản" label upgrade from `11px` to `12px` `#64748b`; user role badge upgrade from `10px` to `11.5px` with clear padding.
4. **Mega Menu & Navigation Dropdowns**:
   - Category badges (`-50%`, `HOT`, `NEW`): upgrade from `10px` to `11.5px - 12px`, bold with high contrast (`#e11d48` text on `#ffe4e6` bg).
   - Beauty guide descriptions & INCI callout text: upgrade from `11px` to `12.5px`, line-height 1.45 for effortless reading.
   - Brand origins and badges: upgrade from `10px - 11px` to `12px` `#475569`.
5. **Verification**:
   - Run: `npm --prefix frontend run build` to ensure zero compilation or syntax errors.
   - Check with regex: `Select-String -Path frontend/src/components/Navbar.jsx -Pattern "fontSize:\s*'1[01]px'|text-\[1[01]px\]"` to ensure sub-12px occurrences are eliminated from user-facing text.
