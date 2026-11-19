# Task 1 Brief: Design Tokens & CSS Foundations (`frontend/src/index.css`)

## Files to Modify
- `frontend/src/index.css`

## Requirements
1. **Container Scale**:
   - Update `.container`:
     - `max-width: 1320px;` (expanded from 1200px)
     - `margin: 0 auto;`
     - `padding: 0 20px;`
     - Responsive: at `@media (max-width: 768px)`, `padding: 0 16px;`

2. **Button Tokens (High contrast WCAG 4.5:1, sharp borders, high legibility)**:
   - `.btn-pill-primary`:
     - `font-size: 14px; font-weight: 650; background-color: var(--ink); color: #ffffff; padding: 11px 22px; border-radius: var(--radius-full); box-shadow: 0 4px 14px rgba(15, 23, 42, 0.18);`
     - hover: `background-color: var(--ink-soft); transform: translateY(-1px);`
   - `.btn-pill-outline`:
     - `font-size: 14px; font-weight: 650; background-color: var(--canvas); color: var(--ink); border: 1.5px solid #cbd5e1; padding: 10px 22px; border-radius: var(--radius-full);`
     - hover: `border-color: var(--ink); background-color: #f8fafc;`
   - `.btn-pill-soft`:
     - `font-size: 13.5px; font-weight: 650; background-color: #f1f5f9; color: var(--ink); border: 1.5px solid #e2e8f0; padding: 9px 18px; border-radius: var(--radius-full);`
     - hover: `background-color: #e2e8f0; border-color: #cbd5e1;`
   - `.btn-pill-rose`:
     - `font-size: 14px; font-weight: 650; background-color: #e11d48; color: #ffffff; padding: 11px 22px; border-radius: var(--radius-full); box-shadow: 0 4px 14px rgba(225, 29, 72, 0.25);`
     - hover: `background-color: #be185d;`

3. **Typography & Badge Scale Tokens**:
   - Establish base rules so no interactive or caption text is below 12px:
     - `.badge-pill`: `display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 9999px; font-size: 12px; font-weight: 650; line-height: 1.4;`
     - `.badge-pill-green`: `background-color: #ecfdf5; color: #047857; border: 1px solid #a7f3d0;`
     - `.badge-pill-blue`: `background-color: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe;`
     - `.badge-pill-rose`: `background-color: #fff1f2; color: #be185d; border: 1px solid #fecdd3;`
     - `.badge-pill-amber`: `background-color: #fffbeb; color: #b45309; border: 1px solid #fde68a;`

4. **Product Card Hover Buttons**:
   - `.product-card-hover-actions`: Ensure buttons inside have minimum height 38px, font size 13px, font weight 650, sharp visibility.

5. **Verification**:
   - Run `npm --prefix frontend run build` to confirm zero compilation errors.

6. **Self-Review**:
   - Check that all CSS changes are clean, syntactically correct, and adhere to clean root rules.
