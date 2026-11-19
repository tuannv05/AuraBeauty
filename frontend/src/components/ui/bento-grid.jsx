import React from 'react';
import { ArrowRight } from 'lucide-react';

/**
 * BentoGrid & BentoCard — Bố cục lưới bất đối xứng tỷ lệ vàng (MagicUI style)
 * Dùng cho các khối tính năng nổi bật, buồng thử 3D, giải thưởng và video chiến dịch.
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
  onClick
}) {
  return (
    <div
      key={name}
      onClick={onClick}
      className={`group relative col-span-3 flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm transition-all duration-300 hover:shadow-xl hover:border-amber-400/50 cursor-pointer ${className}`}
    >
      {/* Background visual container */}
      <div className="absolute inset-0 z-0 overflow-hidden">{background}</div>

      {/* Subtle overlay gradient */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-white/95 via-white/50 to-transparent transition-opacity duration-300 group-hover:from-white/90" />

      {/* Top badge / tag if any */}
      {badge && (
        <div className="relative z-20 p-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-black/5 backdrop-blur-md text-neutral-800 border border-black/10">
            {badge}
          </span>
        </div>
      )}

      {/* Bottom info content */}
      <div className="relative z-20 flex flex-col gap-2 p-6 transition-transform duration-300 group-hover:-translate-y-1">
        {Icon && (
          <div className="w-10 h-10 rounded-xl bg-neutral-900 text-white flex items-center justify-center shadow-md mb-1">
            <Icon className="w-5 h-5 text-amber-400" />
          </div>
        )}
        <h3 className="text-xl font-bold tracking-tight text-neutral-900 group-hover:text-amber-700 transition-colors">
          {name}
        </h3>
        <p className="text-sm text-neutral-600 line-clamp-2 max-w-lg">
          {description}
        </p>
        {cta && (
          <div className="mt-2 inline-flex items-center gap-2 text-xs font-bold tracking-wider text-neutral-900 uppercase group-hover:text-amber-600 transition-colors">
            <span>{cta}</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </div>
        )}
      </div>
    </div>
  );
}

export default BentoGrid;
