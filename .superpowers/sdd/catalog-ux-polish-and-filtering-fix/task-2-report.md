# Task 2 Implementation Report: Chống che khuất tuyệt đối cho 2 thanh Floating Side Banners

## Status
DONE

## Summary of Changes
- **Target File**: `frontend/src/components/FloatingSideBanners.jsx`
- **Container Alignment (1320px) & Safe Margin Threshold (220px)**:
  - Updated `sideSpace` calculation: `(windowWidth - 1320) / 2` and `isWideScreen = sideSpace >= 220`.
  - Initialized `isLeftExpanded` and `isRightExpanded` lazily based on initial viewport check (`(initialWindowWidth - 1320) / 2 >= 220`) to eliminate initial layout flash on narrower screens.
  - In `handleResize` effect, auto-collapses both banners when `sideSpace < 220` (`setIsRightExpanded(false)`, `setIsLeftExpanded(false)`) and expands when `sideSpace >= 220`.
- **Safe Positioning (Zero Overlapping Guarantee)**:
  - In Left Banner container (`.floating-ad-left`):
    - `right: isWideScreen ? 'calc(50% + 672px)' : 'auto'`
    - `left: !isWideScreen ? '0px' : 'auto'`
  - In Right Banner container (`.floating-ad-right`):
    - `left: isWideScreen ? 'calc(50% + 672px)' : 'auto'`
    - `right: !isWideScreen ? '0px' : 'auto'`
  - In collapsed state, both ribbon tabs attach cleanly to screen edges (`0px`) without overflowing or covering any elements within the central 1320px content area.

## Verification
- Command: `npm --prefix frontend run build`
- Output: Build passed with 0 errors (built in 8.68s, exit code 0).
