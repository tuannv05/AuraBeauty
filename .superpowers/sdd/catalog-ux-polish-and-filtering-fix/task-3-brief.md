# Task 3 Brief: Cấu hình Sticky & Cuộn Độc Lập cho Bộ Lọc Chi Tiết (`frontend/src/components/CatalogView.jsx`)

## Files to Modify
- `frontend/src/components/CatalogView.jsx`

## Exact Requirements
1. **Sticky & Scroll Containment for Filter Sidebar:**
   Find the desktop sidebar element in `CatalogView.jsx`:
   ```javascript
   <aside
     style={{ width: '260px', flexShrink: 0 }}
     className="desktop-filter-sidebar"
   >
   ```
   Update to:
   ```javascript
   <aside
     style={{
       width: '260px',
       flexShrink: 0,
       position: 'sticky',
       top: '84px',
       alignSelf: 'flex-start',
       maxHeight: 'calc(100vh - 100px)',
       overflowY: 'auto',
       overscrollBehavior: 'contain'
     }}
     className="desktop-filter-sidebar custom-scrollbar"
   >
   ```
2. **Behavioral outcome:**
   When the user scrolls the mouse wheel while hovering over the filter sidebar, only the sidebar content scrolls smoothly inside its bounds. The main page and product grid remain undisturbed.
3. **Verification:**
   Run `npm --prefix frontend run build` to confirm zero compilation errors.
