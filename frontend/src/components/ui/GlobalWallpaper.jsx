import React, { useState, useEffect } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

/**
 * GlobalWallpaper - Hệ thống ảnh nền bao bọc toàn khung trang (Aura Luxury Wallpaper).
 * - Chuẩn nghệ thuật: Cánh hoa mẫu đơn & hạt bụi vàng Rose-Gold Bokeh
 * - Chuyển động Parallax nhẹ nhàng (0.08 factor) mượt mà 60 FPS
 * - Mặt nạ Radial Vignette thông minh: Che mờ 85% ở trung tâm để bảo vệ 100% độ rõ của thẻ sản phẩm,
 *   lộ rõ 80% ở 2 bên lề màn hình lớn (khung trang "Nền này" của người dùng).
 * - Zero-Occlusion: Toàn bộ nằm ở z-index: 0 và pointer-events: none.
 */
export default function GlobalWallpaper({
  src = '/backgrounds/aura-floral-bokeh-wallpaper.jpg',
  fallbackSrc = '/backgrounds/aura-floral-bokeh-wallpaper.jpg',
  className = ''
}) {
  const [imgError, setImgError] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);
  const shouldReduceMotion = useReducedMotion();

  // Scroll listener qua Framer Motion
  const { scrollY } = useScroll();
  // Di chuyển nhẹ 120px trong dải cuộn 2000px (~6% parallax)
  const yParallax = useTransform(scrollY, [0, 2400], [0, 140]);
  const y = shouldReduceMotion ? 0 : yParallax;

  const handleError = () => {
    if (currentSrc !== fallbackSrc && fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    } else {
      setImgError(true);
    }
  };

  return (
    <div
      className={`fixed inset-0 pointer-events-none z-0 overflow-hidden select-none ${className}`}
      aria-hidden="true"
      style={{
        backgroundColor: 'var(--canvas, #F5EFE6)'
      }}
    >
      {/* =========================================================================
          LỚP 1: ẢNH NỀN CUỘN THỊ SAI NHẸ (SUBTLE PARALLAX WALLPAPER)
         ========================================================================= */}
      {!imgError && currentSrc && (
        <motion.div
          style={{
            y,
            willChange: 'transform'
          }}
          className="absolute -top-[8%] -left-[4%] -right-[4%] -bottom-[8%] w-[108%] h-[116%]"
        >
          <img
            src={currentSrc}
            alt=""
            onError={handleError}
            loading="eager"
            className="w-full h-full object-cover object-center opacity-85 transition-opacity duration-1000"
          />
        </motion.div>
      )}

      {/* =========================================================================
          LỚP 2: PATTERN HOA MẪU ĐƠN & BOKEH DỰ PHÒNG KHI ĐANG LOAD HOẶC LỖI
         ========================================================================= */}
      {imgError && (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 10% 20%, rgba(229, 107, 133, 0.08) 0%, transparent 40%), ' +
              'radial-gradient(circle at 90% 30%, rgba(212, 175, 55, 0.10) 0%, transparent 45%), ' +
              'radial-gradient(circle at 15% 80%, rgba(212, 175, 55, 0.09) 0%, transparent 50%), ' +
              'radial-gradient(circle at 85% 85%, rgba(229, 107, 133, 0.08) 0%, transparent 45%)'
          }}
        />
      )}

      {/* =========================================================================
          LỚP 3: MẶT NẠ RADIAL FEATHERING (BẢO VỆ 100% ĐỘ RÕ RÀNG CỦA THẺ NỘI DUNG)
          - Trung tâm (nơi các thẻ sản phẩm và chữ hiển thị): mờ mịn 80-85% với màu nền kem ngà
          - Hai bên lề ngoài (vùng lề chỉ định): trong suốt 15-25% để lộ rõ cánh hoa và bokeh
         ========================================================================= */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 950px 75% at 50% 40%, rgba(245, 239, 230, 0.88) 0%, rgba(245, 239, 230, 0.72) 45%, rgba(245, 239, 230, 0.22) 80%, rgba(245, 239, 230, 0.08) 100%)'
        }}
      />

      {/* =========================================================================
          LỚP 4: HÒA MỀM ĐỈNH & ĐÁY KHUNG HÌNH (HEADER / FOOTER SMOOTH BLENDING)
         ========================================================================= */}
      <div
        className="absolute inset-x-0 top-0 h-44 pointer-events-none"
        style={{
          background: 'linear-gradient(180deg, var(--canvas, #F5EFE6) 0%, rgba(245, 239, 230, 0.75) 40%, transparent 100%)'
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-48 pointer-events-none"
        style={{
          background: 'linear-gradient(0deg, var(--canvas, #F5EFE6) 0%, rgba(245, 239, 230, 0.80) 50%, transparent 100%)'
        }}
      />
    </div>
  );
}
