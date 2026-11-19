# Task 3 Brief: Buyer Zone - HomeView & Product Grid (`frontend/src/components/HomeView.jsx`)

## Files to Modify
- `frontend/src/components/HomeView.jsx`

## Requirements
1. **Banner Hero & Quality Trust Bar**:
   - Upgrade trust badges (`Sản phẩm chính hãng`, `Kiểm định CBMP Bộ Y Tế`, `Cam kết hoàn tiền`) from `11px` to `13px` with crisp `rgba(255,255,255,0.95)` and `fontWeight: 650`.
   - Upgrade Innovation Suite badge from `11px` to `12.5px`.
2. **Section Spacing Balance**:
   - Reduce large section bottom margins: change `marginBottom: '64px'` and `'80px'` to balanced `marginBottom: '36px'` to `'44px'` across Hero, Flash Sale, Categories, and Recommendations so the page feels rich and connected without huge empty gaps.
3. **Product Card Hover Action Buttons**:
   - Update quick-action buttons on product cards:
     - "Xem nhanh" (`.btn-pill-soft`): change from `fontSize: '11px', background: 'rgba(255,255,255,0.95)'` to `fontSize: '13.5px', fontWeight: 650, padding: '9px 12px'`, solid `#0f172a` text with `1.5px solid #cbd5e1` border.
     - "Thêm giỏ" (`.btn-pill-primary`): change from `fontSize: '11px'` to `fontSize: '13.5px', fontWeight: 650, padding: '9px 12px'`, background `#0f172a`, text `#ffffff`.
4. **Product Metadata & Flash Sale**:
   - Upgrade brand label from `fontSize: '11px', color: 'var(--text-muted)'` to `fontSize: '12.5px', fontWeight: 700, color: '#475569'`.
   - Upgrade sold counts (`Đã bán...`), review counts, and category item counts from `11px` to `12.5px`.
   - Upgrade customer feedback skin type badges (`rev.skinType`) from `10px` to `12px`.
5. **Verification**:
   - Run `npm --prefix frontend run build` to ensure zero compilation or syntax errors.
