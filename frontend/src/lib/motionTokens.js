/**
 * Aura Beauty Mall — Silk & Champagne Motion Tokens
 * Centralized Framer Motion presets (GPU-only: transform, opacity, clip-path)
 * Zero Layout Shift (CLS = 0) & Reduced-Motion friendly.
 */

export const SILK_EASE = [0.22, 1, 0.36, 1];
export const EDITORIAL_EASE = [0.16, 1, 0.3, 1];

export const LUXURY_SPRING = {
  type: 'spring',
  stiffness: 320,
  damping: 28,
  mass: 0.9
};

export const TACTILE_SPRING = {
  type: 'spring',
  stiffness: 440,
  damping: 26
};

export const PILL_SPRING = {
  type: 'spring',
  stiffness: 380,
  damping: 32
};

export const PAGE_TRANSITION = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.32, ease: SILK_EASE }
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.2, ease: SILK_EASE }
  }
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.12
};

/**
 * Dispatch a global Fly-to-Cart animation event from any Add-to-Cart button.
 * Works cleanly across BuyerZone, CatalogView, HomeView, PDP, and Chat Cards without prop drilling.
 */
export function triggerFlyToCart(eventOrRect, imageUrl = null, accentColor = '#C5A059') {
  if (typeof window === 'undefined') return;
  try {
    let startX = window.innerWidth / 2;
    let startY = window.innerHeight / 2;

    if (eventOrRect) {
      if (typeof eventOrRect.clientX === 'number' && typeof eventOrRect.clientY === 'number') {
        startX = eventOrRect.clientX;
        startY = eventOrRect.clientY;
      } else if (eventOrRect.currentTarget?.getBoundingClientRect) {
        const r = eventOrRect.currentTarget.getBoundingClientRect();
        startX = r.left + r.width / 2;
        startY = r.top + r.height / 2;
      } else if (typeof eventOrRect.left === 'number') {
        startX = eventOrRect.left + (eventOrRect.width || 0) / 2;
        startY = eventOrRect.top + (eventOrRect.height || 0) / 2;
      }
    }

    window.dispatchEvent(
      new CustomEvent('aura:fly-to-cart', {
        detail: { startX, startY, imageUrl, accentColor, id: Date.now() + Math.random() }
      })
    );
  } catch {
    // Non-critical visual enhancement
  }
}
