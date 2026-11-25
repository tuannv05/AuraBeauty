import React from 'react';
import { motion } from 'framer-motion';
import { MaskedHeading, ChampagneDividerLine } from './EditorialReveal';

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
      className={`relative mb-12 sm:mb-16 overflow-hidden rounded-[32px] transition-all duration-700 ${className}`}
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
      <div className="relative z-10 w-full px-4 sm:px-8 lg:px-10 pt-6 sm:pt-7">
        
        {/* Top Masthead Ribbon — 2-Column Balanced Couture Header (Compact & High Readability) */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 pb-4"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 lg:gap-8">
            {/* Cột trái: Nhãn phân khu + Tiêu đề chính lớn sắc nét */}
            <div className="min-w-0">
              {actTag && (
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className="text-[11.5px] font-extrabold uppercase tracking-widest"
                    style={{
                      color: isDark ? '#D4AF37' : '#C84B68',
                      letterSpacing: '0.14em'
                    }}
                  >
                    ❖ {actTag}
                  </span>
                </div>
              )}

              {actTitle && (
                <h2
                  className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug"
                  style={{
                    color: '#1C1815',
                    fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                    margin: 0
                  }}
                >
                  <MaskedHeading>{actTitle}</MaskedHeading>
                </h2>
              )}
            </div>

            {/* Cột phải: Mô tả lớn rõ ràng, cân đối không gian ngang */}
            {actSubtitle && (
              <p
                className="text-[14.5px] sm:text-[15.5px] leading-relaxed lg:text-right max-w-xl"
                style={{
                  color: '#4A4138',
                  fontFamily: "var(--font-sans, 'Plus Jakarta Sans', sans-serif)",
                  fontWeight: 500,
                  margin: 0
                }}
              >
                {actSubtitle}
              </p>
            )}
          </div>
          <ChampagneDividerLine style={{ marginTop: '14px' }} delay={0.12} />
        </motion.div>

        {/* Nội dung sân khấu trồi lên với hiệu ứng Kinetic Stage Lift */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.99 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="w-full pb-6 sm:pb-8"
        >
          {children}
        </motion.div>

      </div>
    </section>
  );
}
