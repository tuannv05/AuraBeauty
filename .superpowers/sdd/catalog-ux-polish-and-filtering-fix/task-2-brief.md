# Task 2 Brief: Chống che khuất tuyệt đối cho 2 thanh Floating Side Banners (`frontend/src/components/FloatingSideBanners.jsx`)

## Files to Modify
- `frontend/src/components/FloatingSideBanners.jsx`

## Exact Requirements
1. **Container Alignment (1320px):**
   - Update `sideSpace` calculation:
     ```javascript
     const sideSpace = (windowWidth - 1320) / 2;
     const isWideScreen = sideSpace >= 220;
     ```
   - In `useEffect` on resize:
     ```javascript
     if (sideSpace < 220) {
       setIsRightExpanded(false);
       setIsLeftExpanded(false);
     }
     ```
2. **Safe Positioning (Zero Overlapping Guarantee):**
   - **Left Banner Container (`.floating-ad-left`):**
     ```javascript
     right: isWideScreen ? 'calc(50% + 672px)' : 'auto',
     left: !isWideScreen ? '0px' : 'auto',
     ```
   - **Right Banner Container (`.floating-ad-right`):**
     ```javascript
     left: isWideScreen ? 'calc(50% + 672px)' : 'auto',
     right: !isWideScreen ? '0px' : 'auto',
     ```
   - When not in wide screen mode (`!isWideScreen`), the banners must remain in their collapsed vertical ribbon tab state (bám sát viền mép `0px`), with a clear close / collapse button and zero intrusion into the central 1320px container.
3. **Verification:**
   Run `npm --prefix frontend run build` to confirm zero compilation errors.
