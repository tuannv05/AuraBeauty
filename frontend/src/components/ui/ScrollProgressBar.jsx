import React from 'react';
import { motion, useScroll, useSpring, useReducedMotion } from 'framer-motion';

/**
 * ScrollProgressBar — Ultra-thin 2.5px Champagne-Rose Silk Reading Progress Bar.
 * GPU-accelerated via scaleX transform; zero layout shift.
 */
export default function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const shouldReduceMotion = useReducedMotion();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001
  });

  if (shouldReduceMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '2.5px',
        transformOrigin: '0% 50%',
        scaleX,
        background: 'linear-gradient(90deg, #C5A059 0%, #E56B85 52%, #D4AF37 100%)',
        boxShadow: '0 0 10px rgba(229, 107, 133, 0.45)',
        zIndex: 9990,
        pointerEvents: 'none'
      }}
    />
  );
}
