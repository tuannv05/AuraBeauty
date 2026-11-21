import React from 'react';

/**
 * AuraBrandLogo2D — Official 2026 Sovereign Brand Identity
 * 
 * Features:
 * - Sacred Golden Lotus Star Icon with metallic champagne & rose-gold gradient
 * - Imperial Serif Typography "AURA BEAUTY MALL"
 * - High-resolution Retina support, Dark & Light theme adaptability
 * - Zero raster artifacts, zero clipping, smooth hover micro-interaction
 */
export default function AuraBrandLogo2D({
  theme = 'dark', // 'dark' (on light canvas) | 'light' (on dark canvas)
  size = 'md',    // 'sm' | 'md' | 'lg'
  compact = false,
  height,
  className = '',
  onClick
}) {
  const isLight = theme === 'light';

  // Standard heights based on size or numeric prop
  let pixelHeight = 36;
  if (typeof height === 'number') {
    pixelHeight = height;
  } else if (size === 'sm') {
    pixelHeight = 28;
  } else if (size === 'lg') {
    pixelHeight = 44;
  } else {
    pixelHeight = 36;
  }

  // 1. COMPACT MODE: Just the Sacred Lotus Star Icon
  if (compact) {
    return (
      <div
        onClick={onClick}
        className={`inline-flex items-center justify-center cursor-pointer select-none group transition-transform duration-300 hover:scale-105 ${className}`}
        title="AURA BEAUTY MALL"
      >
        <img
          src="/aura-logo-lotus-star.png"
          alt="Aura Lotus Star"
          className="object-contain transition-transform duration-300 group-hover:scale-105"
          style={{
            height: `${pixelHeight}px`,
            width: 'auto',
            filter: 'drop-shadow(0 2px 8px rgba(212, 175, 55, 0.28))'
          }}
        />
      </div>
    );
  }

  // 2. FULL HORIZONTAL LOCKUP: Lotus Icon + "AURA BEAUTY MALL" Serif Typography
  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center cursor-pointer select-none group py-1 transition-transform duration-300 hover:scale-[1.02] ${className}`}
      title="AURA BEAUTY MALL — Haute-Couture Parfumerie & Skincare"
    >
      <img
        src={isLight ? '/aura-logo-horizontal-light.png' : '/aura-logo-horizontal.png'}
        alt="AURA BEAUTY MALL"
        className="object-contain transition-all duration-300"
        style={{
          height: `${pixelHeight}px`,
          width: 'auto',
          filter: isLight
            ? 'drop-shadow(0 2px 10px rgba(255, 255, 255, 0.25))'
            : 'drop-shadow(0 2px 8px rgba(0, 0, 0, 0.05))'
        }}
      />
    </div>
  );
}
