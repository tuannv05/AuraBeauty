# Task 1 Brief: Cố định Intro Overlay chỉ chạy 1 lần duy nhất trong phiên (`frontend/src/App.jsx`)

## Files to Modify
- `frontend/src/App.jsx`

## Exact Requirements
1. **Initialize `showIntro` with `sessionStorage` guard:**
   ```javascript
   const [showIntro, setShowIntro] = useState(() => {
     try {
       return !sessionStorage.getItem('aura_intro_shown');
     } catch (e) {
       return false;
     }
   });
   ```
2. **Mark `sessionStorage` in `onComplete` of `AuraIntroOverlay`:**
   When `onComplete` fires:
   ```javascript
   onComplete={() => {
     setShowIntro(false);
     try {
       sessionStorage.setItem('aura_intro_shown', 'true');
     } catch (e) {}
   }}
   ```
3. **Remove repetitive view switch effect:**
   Ensure `prevViewRef` and the `useEffect` that triggers `setShowIntro(true)` when `activeView === 'home'` are completely removed, so switching tabs or returning to Home never re-triggers the intro overlay.
4. **Verification:**
   Run `npm --prefix frontend run build` to confirm zero compilation errors.
