import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';

/**
 * MagneticButton — Subtle Haute Couture Magnetic Pull CTA (max ±6px).
 * Automatically disabled on touch devices and prefers-reduced-motion.
 */
export default function MagneticButton({
  children,
  strength = 0.22,
  maxPull = 6,
  className = '',
  style = {},
  onClick,
  disabled = false,
  type = 'button',
  ...props
}) {
  const ref = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 320, damping: 22, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 320, damping: 22, mass: 0.4 });

  const handleMouseMove = (e) => {
    if (disabled || shouldReduceMotion || !ref.current) return;
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const relY = (e.clientY - (rect.top + rect.height / 2)) * strength;
    x.set(Math.max(-maxPull, Math.min(maxPull, relX)));
    y.set(Math.max(-maxPull, Math.min(maxPull, relY)));
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={disabled ? undefined : { scale: 1.02 }}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      style={{
        x: shouldReduceMotion ? 0 : springX,
        y: shouldReduceMotion ? 0 : springY,
        ...style
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}
