# Task 1 Report: Design Tokens & CSS Foundations (`frontend/src/index.css`)

**Date:** 2026-11-17  
**Status:** DONE  
**Target File:** `frontend/src/index.css`  

---

## 1. Executive Summary

Task 1 of the UI/UX Design System Overhaul has been successfully implemented. It establishes modern, high-contrast, WCAG 4.5:1 accessible CSS design tokens and base layout geometry across the Aura Beauty Mall frontend.

---

## 2. Implemented Changes

### A. Layout Container Scale (`.container`)
- **Max Width:** Expanded from `1200px` to `1320px`.
- **Margin & Padding:** `margin: 0 auto; padding: 0 20px;`.
- **Responsive (Mobile $\le 768px$):** `padding: 0 16px;`.
- **Impact:** Provides a wide luxury viewport scale for desktop monitors while maintaining comfortable margins on tablet and mobile viewports.

### B. High-Contrast Button Tokens (`.btn-pill-*`)
- `.btn-pill-primary`:
  - `font-size: 14px; font-weight: 650; background-color: var(--ink); color: #ffffff; padding: 11px 22px; border-radius: var(--radius-full); box-shadow: 0 4px 14px rgba(15, 23, 42, 0.18);`
  - Hover: `background-color: var(--ink-soft); transform: translateY(-1px);`
- `.btn-pill-outline`:
  - `font-size: 14px; font-weight: 650; background-color: var(--canvas); color: var(--ink); border: 1.5px solid #cbd5e1; padding: 10px 22px; border-radius: var(--radius-full);`
  - Hover: `border-color: var(--ink); background-color: #f8fafc;`
- `.btn-pill-soft`:
  - `font-size: 13.5px; font-weight: 650; background-color: #f1f5f9; color: var(--ink); border: 1.5px solid #e2e8f0; padding: 9px 18px; border-radius: var(--radius-full);`
  - Hover: `background-color: #e2e8f0; border-color: #cbd5e1;`
- `.btn-pill-rose`:
  - `font-size: 14px; font-weight: 650; background-color: #e11d48; color: #ffffff; padding: 11px 22px; border-radius: var(--radius-full); box-shadow: 0 4px 14px rgba(225, 29, 72, 0.25);`
  - Hover: `background-color: #be185d;`

### C. Standardized Typography & Badge Scale Tokens (`.badge-pill*`)
- Base Rule: Interactive and badge captions adhere to a minimum of 12px with 650 weight for high legibility:
  - `.badge-pill`: `display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 9999px; font-size: 12px; font-weight: 650; line-height: 1.4;`
  - `.badge-pill-green`: `background-color: #ecfdf5; color: #047857; border: 1px solid #a7f3d0;`
  - `.badge-pill-blue`: `background-color: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe;`
  - `.badge-pill-rose`: `background-color: #fff1f2; color: #be185d; border: 1px solid #fecdd3;`
  - `.badge-pill-amber`: `background-color: #fffbeb; color: #b45309; border: 1px solid #fde68a;`
- Backward Compatibility: Updated legacy badge classes (`.badge-sale`, `.badge-blue`, `.badge-green`, `.badge-gold`, `.badge-ink`, `.badge-neutral`) with high-contrast text and crisp border lines.

### D. Product Card Hover Actions
- `.product-card-hover-actions button, .btn-pill-primary, .btn-pill-soft`:
  - Enforced `min-height: 38px !important; font-size: 13px !important; font-weight: 650 !important; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.16) !important;`
  - Ensures desktop hover actions ("Xem nhanh", "Thêm giỏ") remain legible and clearly clickable over product thumbnails.

---

## 3. Verification & Build Health

- **Command:** `npm --prefix frontend run build`
- **Result:** Build passed with **0 errors**.
  - `dist/index.html`: 0.78 kB
  - `dist/assets/index-aLpcgExq.css`: 49.68 kB
  - `dist/assets/index-DiYvaLY3.js`: 2,286.53 kB
  - Compilation Time: 8.81s
- **Zero-Breakage & Clean Root Check:** Root directory contains no unwanted files or build artifacts; all changes are contained within the designated subsystem.
