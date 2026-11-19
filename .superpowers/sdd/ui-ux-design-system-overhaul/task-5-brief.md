# Task 5 Brief: Seller Zone - Dashboard & Management Tables

## Files to Modify
- `frontend/src/components/SellerZone.jsx`
- `frontend/src/features/seller/OrderManagementViews.jsx`
- `frontend/src/components/WholesaleDashboard.jsx`

## Requirements
1. **SellerZone Navigation & Floating Dock (`SellerZone.jsx`)**:
   - Upgrade shop switcher dropdown text from `text-[10px]` to `text-xs` (12px).
   - Upgrade badge counter on Floating Dock from `text-[10px]` to `text-xs font-extrabold` (12px).
   - Upgrade report descriptions and action buttons from `text-[11px]` to `text-xs font-bold` (12px-13px).
2. **Order Management Tables (`OrderManagementViews.jsx`)**:
   - Replace all `text-[10px]` and `text-[11px]` across customer rows, tracking codes, and commission labels with `text-xs` (12px) or `text-sm` (14px).
   - Order Status Badges (`Chờ xác nhận`, `Đang giao`, `Hoàn tất`, `Khiếu nại`): Ensure high contrast with `text-xs font-bold px-3 py-1 rounded-full`.
   - Action buttons ("In vận đơn", "Xác nhận gửi", "Xem chi tiết"): Upgrade to `text-xs font-bold px-3 py-1.5` with clear borders and high contrast.
3. **Wholesale Channel & Pipeline (`WholesaleDashboard.jsx`)**:
   - Upgrade wholesale pricing tiers, MOQ labels, and lead time indicators from `text-[10px]`/`text-[11px]` to `text-xs font-semibold` (12px-13px).
   - Upgrade action buttons (Duyệt chiết khấu, Tạo hợp đồng) to `text-xs font-bold px-3.5 py-1.5`.
4. **Verification**:
   - Run `npm --prefix frontend run build` to ensure zero compilation or syntax errors.
