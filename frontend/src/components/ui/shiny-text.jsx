import React from 'react';

/**
 * ShinyText — Hiệu ứng chữ ánh kim lướt sáng (React-Bits / MagicUI style)
 * Sử dụng cho các tiêu đề Haute-Couture, Masterpiece hoặc thương hiệu chính hãng.
 */
export function ShinyText({
  children,
  className = '',
  shimmerWidth = 100,
  speed = 5
}) {
  return (
    <span
      style={{
        '--shiny-width': `${shimmerWidth}px`,
        backgroundImage:
          'linear-gradient(120deg, rgba(255, 255, 255, 0) 40%, rgba(255, 255, 255, 0.8) 50%, rgba(255, 255, 255, 0) 60%)',
        backgroundSize: '200% 100%',
        WebkitBackgroundClip: 'text',
        animationDuration: `${speed}s`
      }}
      className={`inline-block animate-shiny-text bg-clip-text text-transparent ${className}`}
    >
      {children}
    </span>
  );
}

export default ShinyText;
