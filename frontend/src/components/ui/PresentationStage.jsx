import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

/**
 * PresentationStage - Sân khấu thuyết trình nghệ thuật đỉnh cao (Shi Thai Cinematic Deck).
 * - Watermark khổng lồ chìm nghệ thuật (01, 02, 03, 04, 05)
 * - Hệ thống background đa tầng chỗ mờ chỗ rõ (Vignette + Radial Soft Mask + Parallax Image)
 * - Dải sáng phản chiếu mạ vàng champagne (Border Beam Shimmer)
 * - Tiêu đề Act hoành tráng & câu đề từ triết lý phong cách tạp chí Vogue / Harper's Bazaar
 */
export default function PresentationStage({
  actNumber = '01',
  totalActs = '05',
  actTag = 'CHAPTER',
  actTitle,
  actSubtitle,
  bgImage,
  bgFallback = '/products/prod-perfume-women-dior-jadore-50ml-real-1.jpg',
  accentGlow = 'rgba(212, 175, 55, 0.28)',
  theme = 'light', // 'light' | 'dark'
  children,
  className = '',
  id,
  style = {}
}) {
  const isDark = theme === 'dark';
  const stageId = id || `act-${actNumber}`;

  return (
    <section
      id={stageId}
      className={`relative mb-20 sm:mb-28 overflow-hidden rounded-[36px] transition-all duration-700 ${className}`}
      style={{
        background: isDark
          ? 'linear-gradient(180deg, #0c0907 0%, #16100c 50%, #0c0907 100%)'
          : 'linear-gradient(180deg, rgba(246, 240, 234, 0.84) 0%, rgba(242, 234, 226, 0.92) 50%, rgba(246, 240, 234, 0.84) 100%)',
        border: isDark
          ? '1px solid rgba(212, 175, 55, 0.35)'
          : '1px solid rgba(197, 160, 89, 0.28)',
        boxShadow: isDark
          ? '0 25px 60px -15px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(212, 175, 55, 0.25)'
          : '0 25px 60px -15px rgba(80, 60, 45, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.5)',
        scrollMarginTop: '110px',
        ...style
      }}
    >
      {/* =========================================================================
          LỚP 1: ATMOSPHERIC BACKDROP IMAGE (Ảnh nghệ thuật mỹ phẩm góc macro sống động)
         ========================================================================= */}
      {bgImage && (
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <motion.img
            initial={{ scale: 1.08, opacity: 0 }}
            whileInView={{ scale: 1, opacity: isDark ? 0.38 : 0.32 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
            src={bgImage}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover object-center transition-transform duration-1000"
            onError={(e) => {
              if (bgFallback && e.currentTarget.src !== bgFallback) {
                e.currentTarget.src = bgFallback;
              }
            }}
          />
        </div>
      )}

      {/* =========================================================================
          LỚP 2: VIGNETTE & 4-CHIỀU FEATHERED MASKS ("CHỖ MỜ CHỖ RÕ" ĐẲNG CẤP)
         ========================================================================= */}
      <div className="pointer-events-none absolute inset-0 z-[1]">
        {/* Nối mềm viền trên */}
        <div
          className="absolute inset-x-0 top-0 h-32 sm:h-44"
          style={{
            background: isDark
              ? 'linear-gradient(to bottom, var(--canvas, #F5EFE6) 0%, transparent 100%)'
              : 'linear-gradient(to bottom, var(--canvas, #F6F0EA) 0%, transparent 100%)'
          }}
        />

        {/* Nối mềm viền dưới */}
        <div
          className="absolute inset-x-0 bottom-0 h-32 sm:h-44"
          style={{
            background: isDark
              ? 'linear-gradient(to top, var(--canvas, #F5EFE6) 0%, transparent 100%)'
              : 'linear-gradient(to top, var(--canvas, #F6F0EA) 0%, transparent 100%)'
          }}
        />

        {/* Radial Soft Mask ở trung tâm (Che chắn nội dung với độ mờ dịu mắt) */}
        <div
          className="absolute inset-0"
          style={{
            background: isDark
              ? 'radial-gradient(ellipse at 50% 50%, rgba(245, 239, 230, 0.92) 25%, rgba(240, 232, 220, 0.70) 65%, transparent 100%)'
              : 'radial-gradient(ellipse at 50% 50%, rgba(246, 240, 234, 0.88) 25%, rgba(242, 234, 226, 0.65) 65%, transparent 100%)'
          }}
        />

        {/* Quả cầu ánh sáng quang sai 3D xoay nhẹ ở góc */}
        <div
          className="absolute -right-28 -top-28 h-[480px] w-[480px] rounded-full blur-[100px] opacity-45 transition-colors duration-1000"
          style={{ background: accentGlow }}
        />
        <div
          className="absolute -left-28 -bottom-28 h-[480px] w-[480px] rounded-full blur-[100px] opacity-35 transition-colors duration-1000"
          style={{ background: isDark ? 'rgba(247, 213, 96, 0.20)' : 'rgba(252, 232, 236, 0.75)' }}
        />

      </div>

      {/* =========================================================================
          LỚP 3: CINEMATIC PRESENTATION HEADER CARD (RÕ RÀNG & HOÀNH TRÁNG)
         ========================================================================= */}
      <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12 pt-8 sm:pt-10">
        
        {/* Top Masthead Ribbon */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-6"
          style={{
            borderColor: 'rgba(197, 160, 89, 0.35)'
          }}
        >
          {/* Chapter Indicator + Title */}
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-black uppercase tracking-widest shadow-sm"
                style={{
                  background: isDark
                    ? 'linear-gradient(135deg, #FAF5EB 0%, #F5EFE6 100%)'
                    : 'linear-gradient(135deg, #FAF5EB 0%, #F5ECE0 100%)',
                  color: isDark ? '#F7D560' : '#C5A059',
                  border: isDark ? '1px solid rgba(247, 213, 96, 0.45)' : '1px solid rgba(197, 160, 89, 0.4)'
                }}
              >
                <Sparkles size={12} className={isDark ? 'text-[#F7D560]' : 'text-[#C5A059]'} />
                CHƯƠNG {actNumber} / {totalActs}
              </span>

              <span
                className="text-[12px] font-extrabold uppercase tracking-widest"
                style={{
                  color: isDark ? '#D4AF37' : '#E56B85',
                  letterSpacing: '0.15em'
                }}
              >
                ❖ {actTag}
              </span>
            </div>

            {actTitle && (
              <h2
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight mt-1"
                style={{
                  color: '#1C1815',
                  fontFamily: "var(--font-serif, 'Playfair Display', serif)"
                }}
              >
                {actTitle}
              </h2>
            )}

            {actSubtitle && (
              <p
                className="text-xs sm:text-sm italic mt-1.5 max-w-2xl"
                style={{
                  color: '#756B61',
                  fontFamily: "var(--font-serif, serif)"
                }}
              >
                "{actSubtitle}"
              </p>
            )}
          </div>

          {/* Right Presentation Deck Status */}
          <div className="flex items-center gap-2.5 self-start sm:self-center">
            <span
              className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full"
              style={{
                background: '#EDE5D8', color: '#756B61'
              }}
            >
              Curtain Unroll • 60 FPS
            </span>
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E56B85] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#E56B85]" />
            </span>
          </div>
        </motion.div>

        {/* Nội dung sân khấu trồi lên với hiệu ứng Kinetic Stage Lift */}
        <motion.div
          initial={{ opacity: 0, y: 45, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="w-full pb-8 sm:pb-12"
        >
          {children}
        </motion.div>

      </div>
    </section>
  );
}
