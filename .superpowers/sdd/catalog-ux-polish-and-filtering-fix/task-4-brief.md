# Task 4 Brief: Cho phép click vào bất kỳ vị trí nào trên thẻ sản phẩm (`frontend/src/components/CatalogView.jsx` & `frontend/src/components/HomeView.jsx`)

## Target Files
1. `frontend/src/components/CatalogView.jsx`
2. `frontend/src/components/HomeView.jsx`

## Exact Requirements

### 1. In `frontend/src/components/CatalogView.jsx`
- Locate the main product card wrapper in the grid (`paginatedProducts.map((prod) => ...)`):
  ```jsx
  <motion.div
    key={prod.id}
    className="squircle-card"
    whileHover={{ y: -5, scale: 1.01 }}
    transition={{ type: 'spring', stiffness: 380, damping: 25 }}
  >
  ```
  Update to:
  ```jsx
  <motion.div
    key={prod.id}
    className="squircle-card"
    onClick={() => onSelectProduct(prod)}
    style={{ cursor: 'pointer' }}
    whileHover={{ y: -5, scale: 1.01 }}
    transition={{ type: 'spring', stiffness: 380, damping: 25 }}
  >
  ```
- Ensure inner interactive buttons call `e.stopPropagation()` so clicking them does not trigger navigating to product detail:
  - Wishlist Heart button:
    ```jsx
    onClick={(e) => {
      e.stopPropagation();
      onToggleWishlist(prod.id);
    }}
    ```
  - Quick View button:
    ```jsx
    onClick={(e) => {
      e.stopPropagation();
      onOpenQuickView(prod);
    }}
    ```
  - Add to cart button:
    ```jsx
    onClick={(e) => {
      e.stopPropagation();
      onAddToCart(prod, prod.variants?.[0]);
    }}
    ```
  - Notice AR Try-On button already has `e.stopPropagation()`.

### 2. In `frontend/src/components/HomeView.jsx`
- **Flash Sale Cards** (around line 730):
  ```jsx
  <div
    className="squircle-card"
    onClick={() => onSelectProduct(prod)}
    style={{
      background: '#ffffff',
      opacity: isSoldOut ? 0.6 : 1,
      cursor: 'pointer'
    }}
  >
  ```
  And in the "Mua ngay" button:
  ```jsx
  onClick={(e) => {
    e.stopPropagation();
    onAddToCart(prod, prod.variants[0]);
  }}
  ```

- **Best Sellers / Standard Product Cards** (around line 894):
  In the `<motion.div>` wrapper:
  Add `onClick={() => onSelectProduct(prod)}`
  Add `cursor: 'pointer'` to its `style` object.
  Ensure inner buttons stop propagation:
  - Wishlist button:
    ```jsx
    onClick={(e) => {
      e.stopPropagation();
      onToggleWishlist(prod.id);
    }}
    ```
  - Quick View button:
    ```jsx
    onClick={(e) => {
      e.stopPropagation();
      onOpenQuickView(prod);
    }}
    ```
  - Add to cart button:
    ```jsx
    onClick={(e) => {
      e.stopPropagation();
      onAddToCart(prod, prod.variants[0]);
    }}
    ```

## Verification
- Run `npm --prefix frontend run build` to confirm 0 compilation errors.
- Write report to `.superpowers/sdd/catalog-ux-polish-and-filtering-fix/task-4-report.md`.
