# Hero Lipstick 3D PBR Showcase Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a world-class, 60 FPS interactive 3D PBR showcase for flagship luxury lipsticks on the Aura Beauty Mall homepage, featuring real-time 360° orbit rotation, smooth unboxing cap twist & lift, dynamic shade switching across 5 shades, and direct integration with Cart and AR Virtual Try-On.

**Architecture:** Apply Domain-Driven Design (DDD) to isolate the `Hero3DShowcase` supporting subdomain from the core `CatalogDomain`. The 3D canvas is built using lightweight procedural Three.js geometries and physically based shaders (`MeshPhysicalMaterial`), automatically pausing its render loop when out of viewport via `IntersectionObserver` to guarantee zero memory leaks and 60 FPS performance on all devices.

**Tech Stack:** React 18, Three.js, Framer Motion, Tailwind CSS, Lucide Icons, Vite 5.

**Spec:** [docs/flows/QT-13-hero-products-3d-showcase.md](file:///d:/A_javaFW/WebBanMP/docs/flows/QT-13-hero-products-3d-showcase.md)

## Global Constraints
- Only applied to flagship/hero products (Lipstick flagship), preserving 2D catalog speed for all 347+ standard SKUs.
- Lightweight procedural 3D construction (< 80 KB) with zero heavy 20MB external mesh downloads.
- Render loop MUST automatically pause when scrolled off-screen via `IntersectionObserver`.
- Full disposal of Three.js resources (`geometry.dispose()`, `material.dispose()`, `renderer.dispose()`) on component unmount.
- Zero blank screens, 4 UI states supported, Clean Root whitelist strictly enforced (`AGENTS.md`, `GEMINI.md`).

## Review Focus
1. **Interactive Orbit Controls:** Ensure smooth drag to rotate 360° on both desktop mouse and mobile touch with momentum damping.
2. **Dynamic Shade Transition:** Ensure clicking shade swatches instantly updates the lipstick bullet color without reinitializing the 3D scene or dropping frames.
3. **Unboxing Cap Animation:** Ensure clicking "Mở/Đóng Nắp" smoothly translates and rotates the lipstick cap on the Y-axis.
4. **Cart & AR Integration:** Ensure "Thêm Vào Giỏ Hàng" adds the selected shade SKU to cart with toast feedback, and "Thử Son AR" triggers the Virtual Try-On modal.
5. **Build & Resource Health:** Ensure `npm --prefix frontend run build` completes with 0 errors.

---

### Task 1: Create the Procedural 3D Lipstick Canvas (`HeroLipstick3DViewer.jsx`)

**Files:**
- Create: `frontend/src/features/hero3d/HeroLipstick3DViewer.jsx`
- Test: `scratch/test-lipstick-3d.js`

- [ ] **Step 1:** Implement `HeroLipstick3DViewer.jsx` with Three.js scene, perspective camera, ambient & directional studio lights, and procedural geometry (base casing, gold engraved collar, inner sleeve, beveled bullet tip, and detachable cap).
- [ ] **Step 2:** Add mouse/touch 360° rotation with damping, subtle auto-rotation breath effect, and smooth cap twist/lift animation based on `isCapOpen` prop.
- [ ] **Step 3:** Add dynamic color updates for the lipstick bullet when `activeColorHex` changes.
- [ ] **Step 4:** Integrate `IntersectionObserver` to pause animation loop when canvas is off-screen, and complete resource cleanup on unmount.
- [ ] **Step 5:** Write test script `scratch/test-lipstick-3d.js` to verify WebGL context creation and canvas snapshot.

---

### Task 2: Create the Flagship Showcase Editorial Section (`HeroProductShowcaseSection.jsx`)

**Files:**
- Create: `frontend/src/features/hero3d/HeroProductShowcaseSection.jsx`
- Create: `frontend/src/features/hero3d/index.js`
- Test: `scratch/test-showcase-section.js`

- [ ] **Step 1:** Create `HeroProductShowcaseSection.jsx` containing:
  - Left pane: 3D interactive viewer with floating badge, 360° drag hint, zoom controls, and Cap open/close toggle.
  - Right pane: Haute-Couture brand header, product title, luxury price & installment tag, 5 shade swatch buttons (Le Rouge, Ruby Star, Nude Rose, Brick Velvet, Deep Wine), texture finish toggle, "Thêm Vào Giỏ Hàng" button with spinner, and "Thử Son AR" quick-action button.
- [ ] **Step 2:** Wire up state management: active shade, cap state, quantity, and toast feedback.
- [ ] **Step 3:** Export module from `frontend/src/features/hero3d/index.js`.
- [ ] **Step 4:** Run verification script to test component rendering.

---

### Task 3: Integrate Hero Showcase into `HomeView.jsx` and Product Navigation

**Files:**
- Modify: `frontend/src/components/HomeView.jsx`
- Modify: `frontend/src/components/Navbar.jsx` (optional quick jump or badge)
- Test: `scratch/test-home-hero3d.js`

- [ ] **Step 1:** Import `HeroProductShowcaseSection` into `frontend/src/components/HomeView.jsx`.
- [ ] **Step 2:** Position the section right below the Flash Sale / Top Banners section with luxury editorial framing and ambient rose-gold background.
- [ ] **Step 3:** Pass `onAddToCart`, `onOpenTryOn`, `onSelectProduct`, and `onAddToast` props seamlessly.
- [ ] **Step 4:** Verify seamless integration with the rest of the homepage.

---

### Task 4: End-to-End Verification & Production Build

**Files:**
- Run: `npm --prefix frontend run build`
- Run: `scratch/verify-hero-3d-full.js`

- [ ] **Step 1:** Execute `npm --prefix frontend run build` to confirm zero Vite/JSX/Three.js compile errors.
- [ ] **Step 2:** Use Puppeteer headless Chrome to capture full-page and zoomed screenshots of the 3D Lipstick Showcase in both closed and opened cap states.
- [ ] **Step 3:** Verify 60 FPS performance and zero console errors.
- [ ] **Step 4:** Git commit changes to `restructure/zero-breakage`.
