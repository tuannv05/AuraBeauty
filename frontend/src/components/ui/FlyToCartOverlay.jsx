import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

/**
 * FlyToCartOverlay — Luxury Silk Arc Fly-to-Cart Micro-Interaction.
 * Listens for 'aura:fly-to-cart' custom events and flies a subtle glowing product droplet
 * along a curved trajectory to the Navbar cart icon ([data-aura-cart-target="true"]).
 */
export default function FlyToCartOverlay() {
  const [particles, setParticles] = useState([]);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) return;

    let lastPointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const trackPointer = (ev) => {
      if (typeof ev.clientX === 'number' && typeof ev.clientY === 'number') {
        lastPointer = { x: ev.clientX, y: ev.clientY };
      }
    };
    window.addEventListener('pointerdown', trackPointer, { passive: true });

    const handleFly = (e) => {
      const detail = e.detail || {};
      const targetEl = document.querySelector('[data-aura-cart-target="true"]');
      if (!targetEl) return;

      const targetRect = targetEl.getBoundingClientRect();
      const endX = targetRect.left + targetRect.width / 2;
      const endY = targetRect.top + targetRect.height / 2;
      const startX = detail.startX ?? lastPointer.x;
      const startY = detail.startY ?? lastPointer.y;
      const midX = (startX + endX) / 2;
      const midY = Math.min(startY, endY) - 90;

      const id = detail.id || Date.now() + Math.random();
      const newParticle = {
        id,
        startX,
        startY,
        midX,
        midY,
        endX,
        endY,
        imageUrl: detail.imageUrl,
        accentColor: detail.accentColor || '#C5A059'
      };

      setParticles((prev) => [...prev.slice(-4), newParticle]);

      setTimeout(() => {
        setParticles((prev) => prev.filter((p) => p.id !== id));
      }, 720);
    };

    window.addEventListener('aura:fly-to-cart', handleFly);
    return () => {
      window.removeEventListener('pointerdown', trackPointer);
      window.removeEventListener('aura:fly-to-cart', handleFly);
    };
  }, [shouldReduceMotion]);

  if (shouldReduceMotion || particles.length === 0 || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 99990,
        overflow: 'hidden'
      }}
    >
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{
              x: p.startX - 22,
              y: p.startY - 22,
              scale: 1,
              opacity: 1
            }}
            animate={{
              x: [p.startX - 22, p.midX - 18, p.endX - 10],
              y: [p.startY - 22, p.midY - 18, p.endY - 10],
              scale: [1, 0.85, 0.25],
              opacity: [1, 0.95, 0.15]
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 0.62,
              ease: [0.22, 1, 0.36, 1]
            }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              background: '#FCFAF6',
              border: `2px solid ${p.accentColor}`,
              boxShadow: `0 8px 24px rgba(229, 107, 133, 0.45), 0 0 12px ${p.accentColor}`,
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              willChange: 'transform, opacity'
            }}
          >
            {p.imageUrl ? (
              <img
                src={p.imageUrl}
                alt=""
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <span
                style={{
                  width: '14px',
                  height: '14px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #E56B85, #C5A059)'
                }}
              />
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>,
    document.body
  );
}
