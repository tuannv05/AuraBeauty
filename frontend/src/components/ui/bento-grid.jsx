import React from 'react';
import { ArrowRight } from 'lucide-react';

/**
 * BentoGrid & BentoCard — Bố cục lưới bất đối xứng tỷ lệ vàng (MagicUI style)
 * Thiết kế Haute Couture độ tương phản cao, chữ nổi bật, sang trọng và dễ đọc 100%.
 */
export function BentoGrid({ children, className = '' }) {
  return (
    <div
      className={`grid w-full auto-rows-[22rem] grid-cols-1 md:grid-cols-3 gap-5 ${className}`}
    >
      {children}
    </div>
  );
}

export function BentoCard({
  name,
  className = '',
  background,
  Icon,
  description,
  href,
  cta = 'Khám phá ngay',
  badge,
  badgeClassName = '',
  iconClassName = '',
  titleClassName = '',
  descriptionClassName = '',
  ctaClassName = '',
  onClick
}) {
  return (
    <div
      key={name}
      onClick={onClick}
      className={`group relative col-span-3 flex flex-col justify-between overflow-hidden rounded-2xl border transition-all duration-300 hover:shadow-2xl cursor-pointer ${className}`}
    >
      {/* Background visual container */}
      <div className="absolute inset-0 z-0 overflow-hidden">{background}</div>

      {/* High-contrast dark vignette overlay ensuring perfect text legibility */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/85 via-black/40 to-transparent transition-opacity duration-300 group-hover:from-black/75" />

      {/* Top badge / tag if any */}
      {badge && (
        <div className="relative z-20 p-5">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-bold tracking-wider uppercase backdrop-blur-md shadow-sm border ${
              badgeClassName || 'bg-white/15 text-white border-white/25'
            }`}
          >
            {badge}
          </span>
        </div>
      )}

      {/* Bottom info content with crystal clear contrast */}
      <div className="relative z-20 flex flex-col gap-2 p-6 transition-transform duration-300 group-hover:-translate-y-1">
        {Icon && (
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shadow-lg mb-1 transition-transform duration-300 group-hover:scale-110 ${
              iconClassName || 'bg-white/10 text-white border border-white/15 backdrop-blur-md'
            }`}
          >
            <Icon className="w-5 h-5 text-current" />
          </div>
        )}

        <h3
          className={`text-xl md:text-2xl font-bold tracking-tight text-white drop-shadow-md transition-colors ${
            titleClassName || 'group-hover:text-amber-300'
          }`}
        >
          {name}
        </h3>

        <p
          className={`text-sm md:text-[14.5px] text-slate-100 font-normal leading-relaxed line-clamp-2 max-w-xl drop-shadow-sm ${
            descriptionClassName || ''
          }`}
        >
          {description}
        </p>

        {cta && (
          <div
            className={`mt-2 inline-flex items-center gap-2 text-xs md:text-sm font-bold tracking-wider uppercase transition-all duration-300 ${
              ctaClassName || 'text-amber-300 group-hover:text-white'
            }`}
          >
            <span className="underline-offset-4 group-hover:underline">{cta}</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
          </div>
        )}
      </div>
    </div>
  );
}

export default BentoGrid;
