import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Heart } from 'lucide-react';

const SPARKLES = [
  { angle: 0, color: '#E56B85', dist: 18 },
  { angle: 60, color: '#C5A059', dist: 20 },
  { angle: 120, color: '#F43F5E', dist: 17 },
  { angle: 180, color: '#D4AF37', dist: 19 },
  { angle: 240, color: '#E56B85', dist: 18 },
  { angle: 300, color: '#C5A059', dist: 20 }
];

/**
 * LuxuryHeartButton — Tactile Wishlist Heart with Rose-Gold Sparkle Burst.
 */
export default function LuxuryHeartButton({
  active = false,
  onClick,
  size = 15,
  style = {},
  className = '',
  title = 'Yêu thích',
  ...props
}) {
  const [burstKey, setBurstKey] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  const handleClick = (e) => {
    e.stopPropagation();
    if (!active && !shouldReduceMotion) {
      setBurstKey((k) => k + 1);
    }
    if (onClick) onClick(e);
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      whileHover={{ scale: 1.12 }}
      whileTap={{ scale: 0.85 }}
      transition={{ type: 'spring', stiffness: 460, damping: 20 }}
      title={title}
      aria-label={title}
      className={className}
      style={{
        position: 'relative',
        background: 'rgba(255, 255, 255, 0.92)',
        backdropFilter: 'blur(6px)',
        color: active ? '#e11d48' : '#121212',
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: active
          ? '0 4px 14px rgba(225, 29, 72, 0.25)'
          : '0 2px 8px rgba(0,0,0,0.1)',
        border: active
          ? '1px solid rgba(225, 29, 72, 0.35)'
          : '1px solid rgba(197, 160, 89, 0.22)',
        cursor: 'pointer',
        ...style
      }}
      {...props}
    >
      <motion.span
        key={active ? 'liked' : 'unliked'}
        initial={active ? { scale: 0.6 } : false}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 520, damping: 16 }}
        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Heart size={size} fill={active ? '#e11d48' : 'none'} />
      </motion.span>

      {/* 6 Rose-Gold Sparkle Burst */}
      <AnimatePresence>
        {burstKey > 0 && active && !shouldReduceMotion && (
          <span
            key={burstKey}
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {SPARKLES.map((sp, i) => {
              const rad = (sp.angle * Math.PI) / 180;
              const tx = Math.cos(rad) * sp.dist;
              const ty = Math.sin(rad) * sp.dist;
              return (
                <motion.span
                  key={i}
                  initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  animate={{ x: tx, y: ty, scale: 0, opacity: 0 }}
                  transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    position: 'absolute',
                    width: '4.5px',
                    height: '4.5px',
                    borderRadius: '50%',
                    background: sp.color
                  }}
                />
              );
            })}
          </span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
