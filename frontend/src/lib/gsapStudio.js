// frontend/src/lib/gsapStudio.js
/**
 * Reusable GSAP 3.15+ & Three.js Motion Studio Module
 * - Registers core free GSAP plugins once (ScrollTrigger, Flip, SplitText, Observer, useGSAP)
 * - Syncs cleanly with Lenis smooth scrolling
 * - Automatically respects `prefers-reduced-motion`
 */

import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { SplitText } from 'gsap/SplitText';
import { Observer } from 'gsap/Observer';

let registered = false;

export function initGsapStudio() {
  if (registered || typeof window === 'undefined') return;
  gsap.registerPlugin(useGSAP, ScrollTrigger, Flip, SplitText, Observer);
  gsap.defaults({ ease: 'power3.out', duration: 0.75 });
  registered = true;
}

initGsapStudio();

/**
 * Sync an active Lenis smooth-scroll instance with GSAP ScrollTrigger + ticker.
 * Returns a cleanup function for React useEffect.
 */
export function syncLenisWithGsap(lenis) {
  if (!lenis) return () => {};
  initGsapStudio();

  const onScroll = () => ScrollTrigger.update();
  const onTick = (time) => lenis.raf(time * 1000);

  lenis.on('scroll', onScroll);
  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    lenis.off('scroll', onScroll);
    gsap.ticker.remove(onTick);
  };
}

/**
 * Checks whether user prefers reduced motion
 */
export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Editorial SplitText mask reveal (chars / words / lines)
 */
export function animateSplitHeadline(target, options = {}) {
  if (!target || prefersReducedMotion()) return null;
  const {
    type = 'lines,words',
    y = 32,
    stagger = 0.045,
    duration = 0.85,
    delay = 0,
    scrollTrigger = null
  } = options;

  const split = SplitText.create(target, { type, mask: 'lines' });
  const targets = split.words || split.lines;
  const tween = gsap.fromTo(
    targets,
    { y, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration,
      stagger,
      delay,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      ...(scrollTrigger ? { scrollTrigger } : {})
    }
  );

  return { split, tween, revert: () => { tween.kill(); split.revert(); } };
}

/**
 * Smoothly scrub a Three.js camera or mesh rotation with ScrollTrigger
 */
export function animateThreeOnScroll({ trigger, targetProps, toValues, start = 'top bottom', end = 'bottom top', scrub = 1 }) {
  if (!trigger || !targetProps || prefersReducedMotion()) return null;
  return gsap.to(targetProps, {
    ...toValues,
    ease: 'none',
    scrollTrigger: {
      trigger,
      start,
      end,
      scrub
    }
  });
}

export { gsap, useGSAP, ScrollTrigger, Flip, SplitText, Observer };
