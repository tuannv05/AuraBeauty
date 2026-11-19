import React from 'react';

/**
 * Marquee — Dải trượt vô tận không giật lag (MagicUI style)
 * Thay thế hoàn hảo cho dải trượt thương hiệu / sản phẩm đối tác chính hãng.
 */
export function Marquee({
  className = '',
  reverse = false,
  pauseOnHover = true,
  children,
  vertical = false,
  repeat = 4,
  ...props
}) {
  return (
    <div
      {...props}
      className={`group flex overflow-hidden p-2 [--duration:35s] [--gap:1.5rem] [gap:var(--gap)] ${
        vertical ? 'flex-col' : 'flex-row'
      } ${className}`}
    >
      {Array(repeat)
        .fill(0)
        .map((_, i) => (
          <div
            key={i}
            className={`flex shrink-0 justify-around [gap:var(--gap)] ${
              vertical
                ? 'animate-marquee-vertical flex-col'
                : 'animate-marquee flex-row'
            } ${reverse ? '[animation-direction:reverse]' : ''} ${
              pauseOnHover ? 'group-hover:[animation-play-state:paused]' : ''
            }`}
          >
            {children}
          </div>
        ))}
    </div>
  );
}

export default Marquee;
