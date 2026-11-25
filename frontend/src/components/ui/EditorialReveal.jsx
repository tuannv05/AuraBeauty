import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * MaskedHeading — Editorial Vogue-style masked line reveal (slides up out of hidden horizon).
 */
export function MaskedHeading({ children, className = '', style = {}, delay = 0 }) {
  const shouldReduceMotion = useReducedMotion();
  return (
    <span style={{ display: 'block', overflow: 'hidden', paddingBottom: '2px' }}>
      <motion.span
        style={{ display: 'block', ...style }}
        className={className}
        initial={shouldReduceMotion ? false : { y: 18, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.58, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * ChampagneDividerLine — Self-drawing hairline rule from left to right.
 */
export function ChampagneDividerLine({ className = '', style = {}, delay = 0.15 }) {
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.div
      aria-hidden="true"
      className={className}
      initial={shouldReduceMotion ? false : { scaleX: 0, opacity: 0 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
      style={{
        height: '1px',
        width: '100%',
        transformOrigin: '0% 50%',
        background: 'linear-gradient(90deg, rgba(197, 160, 89, 0.6) 0%, rgba(229, 107, 133, 0.35) 55%, transparent 100%)',
        ...style
      }}
    />
  );
}

/**
 * CurtainImageReveal — Silk curtain wipe + soft 1.08 -> 1.0 optical zoom on scroll-in.
 */
export function CurtainImageReveal({ children, className = '', style = {}, delay = 0 }) {
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      style={{ position: 'relative', overflow: 'hidden', ...style }}
      initial={shouldReduceMotion ? false : { clipPath: 'inset(0 0 12% 0)', opacity: 0.2 }}
      whileInView={{ clipPath: 'inset(0 0 0% 0)', opacity: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.78, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        style={{ width: '100%', height: '100%' }}
        initial={shouldReduceMotion ? false : { scale: 1.07 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 1.05, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
