import React from 'react';

/**
 * BorderBeam — Hiệu ứng chùm tia sáng lướt quanh viền container (MagicUI style)
 * Tối ưu hóa GPU chuyển động, sử dụng gradient vàng kim / hồng thạch anh xa xỉ.
 */
export function BorderBeam({
  className = '',
  size = 200,
  duration = 12,
  borderWidth = 1.5,
  anchor = 90,
  colorFrom = '#d97706',
  colorTo = '#f43f5e',
  delay = 0
}) {
  return (
    <div
      style={{
        '--size': `${size}px`,
        '--duration': `${duration}s`,
        '--anchor': `${anchor}%`,
        '--border-width': `${borderWidth}px`,
        '--color-from': colorFrom,
        '--color-to': colorTo,
        '--delay': `-${delay}s`
      }}
      className={`pointer-events-none absolute inset-0 rounded-[inherit] [border:calc(var(--border-width)*1px)_solid_transparent] ![mask-clip:padding-box,border-box] ![mask-composite:intersect] [mask:linear-gradient(transparent,transparent),linear-gradient(white,white)] ${className}`}
    >
      <div
        className="absolute aspect-square w-[calc(var(--size)*1px)] animate-border-beam [animation-delay:var(--delay)] [background:radial-gradient(ellipse_at_center,var(--color-from),var(--color-to),transparent)] [offset-anchor:calc(var(--anchor)*1%)_50%] [offset-path:rect(0_auto_auto_0_round_calc(var(--size)*1px))]"
        style={{
          animationDuration: `${duration}s`,
          animationIterationCount: 'infinite',
          animationTimingFunction: 'linear'
        }}
      />
    </div>
  );
}

export default BorderBeam;
