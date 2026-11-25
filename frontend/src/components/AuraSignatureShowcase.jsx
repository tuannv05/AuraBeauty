import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Truck,
  Heart,
  ChevronLeft,
  ChevronRight,
  Eye,
  Star,
  Award,
  Flame,
  CheckCircle2
} from 'lucide-react';
import { MOCK_PRODUCTS } from '../api';

const MASTERPIECES = [
  {
    id: 'mp-ysl-libre',
    productId: 'niche-frag-001',
    fallbackProductId: 'PROD-PERFUME-WOMEN-DIOR-JADORE-50ML',
    indexStr: '01',
    brand: 'Yves Saint Laurent Paris',
    title: 'Nước Hoa YSL Libre Eau De Parfum',
    subtitle: 'Hào quang tự do bất tận từ tinh hoa hoa oải hương Pháp & hoa cam Morocco',
    categoryTag: 'HAUTE PARFUMERIE',
    badgeText: 'BIỂU TƯỢNG HƯƠNG PHÁP',
    price: 3150000,
    originalPrice: 3600000,
    rating: 4.95,
    reviewsCount: '2.4k',
    volume: '50ml EDP',
    image: '/products/perfume-ysl-libre-transparent.png',
    haloColor: 'rgba(212, 175, 55, 0.45)', // Champagne gold
    haloAccent: '#D4AF37',
    tagline: 'Quyến rũ • Kiêu kỳ • Vượt thời gian',
    olfactoryNotes: [
      { step: 'Tầng đầu (Top)', desc: 'Hoa oải hương Pháp, Quýt Mandarin Calabria' },
      { step: 'Tầng giữa (Heart)', desc: 'Hoa cam Morocco, Hoa nhài Sambac ngát hương' },
      { step: 'Tầng cuối (Base)', desc: 'Vani Madagascar, Tuyết tùng & Long diên hương' }
    ],
    highlights: ['Lưu hương thượng đỉnh 8–12H', 'Chính hãng 100% Tem Vàng CBMP', 'Giao Concierge 2H Nơ Lụa'],
    hasAr: true,
    arActionText: '✨ Khám Phá Nốt Hương AR'
  },
  {
    id: 'mp-dior-jadore',
    productId: 'PROD-PERFUME-WOMEN-DIOR-JADORE-50ML',
    fallbackProductId: 'niche-frag-002',
    indexStr: '02',
    brand: 'Dior Beauté Paris',
    title: "Nước Hoa Dior J'adore Eau De Parfum",
    subtitle: 'Bản giao hưởng lộng lẫy từ ngọc lan tây Comoros và hoa hồng Grasse kiêu sa',
    categoryTag: 'ROYAL COUTURE FRAGRANCE',
    badgeText: 'BESTSELLER TOÀN CẦU',
    price: 3450000,
    originalPrice: 3850000,
    rating: 5.0,
    reviewsCount: '3.1k',
    volume: '50ml EDP',
    image: '/products/perfume-dior-jadore-transparent.png',
    haloColor: 'rgba(247, 213, 96, 0.5)', // Pure golden radiance
    haloAccent: '#F59E0B',
    tagline: 'Quý phái • Nữ tính • Kiệt tác hoàng gia',
    olfactoryNotes: [
      { step: 'Tầng đầu (Top)', desc: 'Hoa mộc lan, Dưa lê, Quả đào, Cam Bergamot' },
      { step: 'Tầng giữa (Heart)', desc: 'Hoa ngọc lan tây Comoros, Hoa hồng Damascena' },
      { step: 'Tầng cuối (Base)', desc: 'Gỗ tuyết tùng, Mâm xôi đen, Xạ hương trắng' }
    ],
    highlights: ['Kiệt tác giọt nước pha lê mạ vàng', 'Chuẩn nhập khẩu Dior Pháp', 'Hộp quà thắt nơ nhung cao cấp'],
    hasAr: false,
    arActionText: 'Khám Phá Chi Tiết'
  },
  {
    id: 'mp-ysl-the-slim',
    productId: 'PROD-CRW-020',
    fallbackProductId: 'PROD-CRW-022',
    indexStr: '03',
    brand: 'YSL Beaute Paris',
    title: 'Son Thỏi Lì YSL Rouge Pur Couture The Slim',
    subtitle: 'Đầu son vuông Couture độc bản, chất son mịn lì như nhung lụa Parisienne',
    categoryTag: 'HAUTE COUTURE LIPSTICK',
    badgeText: 'HOT TREND MÙA LỄ HỘI',
    price: 980000,
    originalPrice: 1180000,
    rating: 4.96,
    reviewsCount: '4.8k',
    volume: 'Thỏi 2.2g Mạ Vàng',
    image: '/products/PROD-CRW-020-transparent.png',
    haloColor: 'rgba(229, 107, 133, 0.45)', // Rose Quartz & Crimson
    haloAccent: '#E56B85',
    tagline: 'Mịn lì 16H • Sắc son quyền lực • Dưỡng ẩm nhẹ tênh',
    olfactoryNotes: [
      { step: 'Chất son', desc: 'Velvet Matte siêu mịn, bám môi không lộ rãnh' },
      { step: 'Thiết kế', desc: 'Vỏ thỏi vàng khối thanh mảnh, cắt vát vuông sắc nét' },
      { step: 'Màu sắc', desc: 'Sắc đỏ thuần tôn da, chuẩn xác ngay lần lướt đầu tiên' }
    ],
    highlights: ['Thử màu trực tiếp trên Gương AR 60 FPS', '100% Chống lem trôi bền màu', 'Tặng bao da YSL cao cấp'],
    hasAr: true,
    arActionText: '✨ Thử Màu Son AR 60 FPS'
  },
  {
    id: 'mp-estee-lauder',
    productId: 'PROD-CRW-115',
    fallbackProductId: 'PROD-CRW-102',
    indexStr: '04',
    brand: 'Estée Lauder USA',
    title: 'Serum Phục Hồi Đêm Biểu Tượng Toàn Cầu',
    subtitle: 'Công nghệ Chronolux™ Power Signal tối ưu hóa chu kỳ phục hồi đêm sinh học',
    categoryTag: 'ADVANCED DERMO-SCIENCE',
    badgeText: 'NO. 1 TOÀN CẦU PHỤC HỒI',
    price: 2650000,
    originalPrice: 2950000,
    rating: 4.98,
    reviewsCount: '5.2k',
    volume: 'Chai 50ml Nâu Thủy Tinh',
    image: '/products/PROD-CRW-115-transparent.png',
    haloColor: 'rgba(217, 119, 6, 0.45)', // Amber elixir
    haloAccent: '#D97706',
    tagline: 'Tái tạo tế bào • Cấp ẩm sâu 72H • Chống lão hóa',
    olfactoryNotes: [
      { step: 'Hoạt chất chính', desc: 'Bifida Ferment Lysate (Men vi sinh phục hồi DNA)' },
      { step: 'Công nghệ', desc: 'Chronolux™ kích hoạt collagen tự nhiên ban đêm' },
      { step: 'Kết cấu', desc: 'Tinh chất lỏng sánh, thẩm thấu tức thì không nhờn rít' }
    ],
    highlights: ['Hiệu quả phục hồi sau 1 đêm', 'Không hương liệu, phù hợp mọi loại da', 'Đầy đủ kiểm định da liễu Hoa Kỳ'],
    hasAr: false,
    arActionText: 'Khám Phá Phác Đồ INCI'
  }
];

export default function AuraSignatureShowcase({
  onSelectProduct,
  onAddToCart,
  onOpenQuickView,
  onOpenTryOn,
  onToggleWishlist,
  wishlistIds = []
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [scrollCooldown, setScrollCooldown] = useState(false);
  const containerRef = useRef(null);

  const current = MASTERPIECES[activeIndex];
  const targetProduct = MOCK_PRODUCTS.find((p) => p.id === current.productId) ||
    MOCK_PRODUCTS.find((p) => p.id === current.fallbackProductId) ||
    MOCK_PRODUCTS[0];

  const isWish = wishlistIds.includes(targetProduct?.id);

  // Auto-slide when idle
  useEffect(() => {
    if (isHovered) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % MASTERPIECES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isHovered]);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % MASTERPIECES.length);
  }, []);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + MASTERPIECES.length) % MASTERPIECES.length);
  }, []);

  // Scroll wheel interaction (Shi Thai inspired: subtle wheel transition)
  const handleWheel = (e) => {
    if (scrollCooldown) return;
    if (Math.abs(e.deltaY) > 40) {
      if (e.deltaY > 0) {
        handleNext();
      } else {
        handlePrev();
      }
      setScrollCooldown(true);
      setTimeout(() => setScrollCooldown(false), 800);
    }
  };

  return (
    <section
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onWheel={handleWheel}
      id="aura-signature-showcase"
      className="relative mb-14 overflow-hidden rounded-[28px] border border-[rgba(197,160,89,0.32)] bg-gradient-to-b from-[#FAF6F0] via-[#F5EFE6] to-[#FAF6F0] p-5 sm:p-8 lg:p-10 shadow-[0_20px_50px_rgba(180,160,140,0.12)] scroll-mt-28 text-[#1C1815]"
      style={{
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        scrollMarginTop: '110px'
      }}
    >
      {/* Decorative ambient background glows */}
      <div
        className="pointer-events-none absolute -left-20 -top-20 h-96 w-96 rounded-full blur-3xl opacity-40 transition-colors duration-700"
        style={{ background: current.haloColor }}
      />
      <div
        className="pointer-events-none absolute -right-20 -bottom-20 h-96 w-96 rounded-full blur-3xl opacity-30 transition-colors duration-700"
        style={{ background: 'rgba(252, 232, 236, 0.8)' }}
      />

      {/* HEADER SECTION: "Dòng Sản Phẩm Nổi Bật / Kiệt Tác Biểu Tượng" */}
      <div className="relative z-10 mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#F6D8DF]/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest"
              style={{
                background: '#FAF5EB',
                color: '#C5A059',
                border: '1px solid rgba(197, 160, 89, 0.35)'
              }}
            >
              <Sparkles size={12} className="text-[#C5A059]" />
              Haute Beauty Masterpieces
            </span>
            <span className="hidden sm:inline-block text-xs text-[#94A3B8]">|</span>
            <span className="hidden sm:inline-block text-xs font-medium text-[#64748B]">
              Ensō Halo Interactive Showcase
            </span>
          </div>
          <h2
            className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#1C1815]"
            style={{ fontFamily: "var(--font-serif, 'Playfair Display', serif)" }}
          >
            Dòng Sản Phẩm Nổi Bật & Kiệt Tác
          </h2>
        </div>

        {/* Top Controls: Prev / Next buttons + Pagination indicator */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 rounded-full bg-[#FCFAF6] px-3 py-1.5 shadow-sm border border-[rgba(197,160,89,0.28)]">
            <span className="text-xs font-bold text-[#1C1815] tabular-nums">{current.indexStr}</span>
            <span className="text-[11px] text-slate-400">/</span>
            <span className="text-xs text-slate-500 tabular-nums">04</span>
          </div>

          <button
            type="button"
            onClick={handlePrev}
            aria-label="Kiệt tác trước"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FCFAF6] text-[#1C1815] shadow-sm border border-[rgba(197,160,89,0.3)] transition-all hover:bg-[#E56B85] hover:text-white hover:border-[#E56B85] hover:scale-105 active:scale-95"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Kiệt tác kế tiếp"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FCFAF6] text-[#1C1815] shadow-sm border border-[rgba(197,160,89,0.3)] transition-all hover:bg-[#E56B85] hover:text-white hover:border-[#E56B85] hover:scale-105 active:scale-95"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* =========================================================================
          MAIN INTERACTIVE STAGE (3 COLUMNS: Editorial Bio | Ensō Halo 3D | Glass Console)
          ========================================================================= */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[440px]">

        {/* CỘT TRÁI (Lg: 4/12) - EDITORIAL NARRATIVE & OLFACTORY / INCI NOTES */}
        <div className="lg:col-span-4 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Category Pill & Series Number */}
              <div className="flex items-center gap-3 mb-2">
                <span
                  className="text-[10.5px] font-extrabold uppercase tracking-widest text-[#E56B85]"
                  style={{ letterSpacing: '0.14em' }}
                >
                  {current.categoryTag}
                </span>
                <span className="inline-block h-1 w-1 rounded-full bg-[#E56B85]" />
                <span className="text-[11px] font-semibold text-slate-500">
                  {current.volume}
                </span>
              </div>

              {/* Brand & Masterpiece Title */}
              <p
                className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#756B61] mb-1"
                style={{ letterSpacing: '0.08em' }}
              >
                {current.brand}
              </p>
              <h3
                className="text-2xl sm:text-3xl font-extrabold text-[#1C1815] tracking-tight"
                style={{ fontFamily: "var(--font-serif, 'Playfair Display', serif)" }}
              >
                {current.title}
              </h3>

              <p className="text-sm text-[#756B61] leading-relaxed mb-5 italic" style={{ fontFamily: "var(--font-serif, serif)" }}>
                "{current.subtitle}"
              </p>

              {/* Olfactory / INCI Formula Notes Accordion / Box */}
              <div className="rounded-2xl border border-[rgba(197,160,89,0.25)] bg-[#FCFAF6]/90 p-4 backdrop-blur-md shadow-sm mb-5 text-[#1C1815]">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1C1815]">
                    Cấu Trúc Tầng Hương & Hoạt Chất
                  </span>
                  <span className="text-[10px] font-bold text-[#D4AF37]">
                    ★ Tuyệt Tác Pháp
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  {current.olfactoryNotes.map((note, nIdx) => (
                    <div key={nIdx} className="flex items-start gap-2 text-[#3D352F]">
                      <span className="font-bold text-[#E56B85] whitespace-nowrap text-[11px]">
                        • {note.step}:
                      </span>
                      <span className="text-[#756B61] leading-tight">
                        {note.desc}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tagline Badge */}
              <div className="inline-flex items-center gap-2 rounded-full bg-[#FDE8ED] border border-[#E56B85]/30 px-3.5 py-1 text-xs font-bold text-[#E56B85]">
                <Flame size={13} className="text-[#E56B85]" />
                {current.tagline}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* CỘT GIỮA (Lg: 4/12) - ENSŌ HALO & 3D FLOATING PRODUCT CENTERPIECE */}
        <div className="lg:col-span-4 relative flex items-center justify-center py-6 sm:py-8">
          
          {/* 1. Outer Ensō Spinning Halo (Shi Thai inspired, golden champagne + crystal petals) */}
          <div
            className="absolute h-72 w-72 sm:h-80 sm:w-80 rounded-full border border-dashed border-[#D4AF37]/50 animate-[spin_32s_linear_infinite] pointer-events-none"
            style={{
              boxShadow: `0 0 50px ${current.haloColor}`
            }}
          />

          {/* 2. Middle Ensō Solid Halo Ring */}
          <div
            className="absolute h-60 w-60 sm:h-64 sm:w-64 rounded-full border-2 border-[#C5A059]/40 bg-gradient-to-tr from-[#FDE8ED]/50 via-white/80 to-[#EDE5D8]/60 backdrop-blur-sm pointer-events-none transition-all duration-700"
            style={{
              boxShadow: 'inset 0 0 30px rgba(197, 160, 89, 0.20), 0 10px 40px rgba(229, 107, 133, 0.12)'
            }}
          />

          {/* 3. Orbiting Sparkle Star Jewels */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="absolute h-80 w-80 pointer-events-none"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full bg-[#D4AF37] shadow-[0_0_12px_#D4AF37] border-2 border-white" />
            <div className="absolute bottom-6 right-8 h-2.5 w-2.5 rounded-full bg-[#E56B85] shadow-[0_0_10px_#E56B85] border border-white" />
          </motion.div>

          {/* 4. Center 3D Floating Product Image */}
          <div className="relative z-10 flex flex-col items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, scale: 0.88, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: -20 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="relative group cursor-pointer"
                onClick={() => {
                  if (onSelectProduct && targetProduct) {
                    onSelectProduct(targetProduct);
                  }
                }}
              >
                {/* Floating gentle bounce motion */}
                <motion.div
                  animate={{ y: [-6, 6, -6] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative flex items-center justify-center"
                >
                  {/* Subtle soft ambient back-glow for depth */}
                  <div
                    className="absolute -inset-4 rounded-full blur-2xl opacity-60 pointer-events-none -z-10 transition-all duration-700"
                    style={{
                      background: `radial-gradient(circle, ${current.haloColor} 0%, transparent 72%)`
                    }}
                  />

                  <img
                    src={current.image}
                    alt={current.title}
                    className="h-68 sm:h-76 lg:h-84 w-auto max-w-[260px] sm:max-w-[290px] object-contain drop-shadow-[0_24px_40px_rgba(20,20,22,0.22)] transition-transform duration-500 group-hover:scale-108 select-none"
                    onError={(e) => {
                      e.currentTarget.src = '/products/PROD-CRW-020-transparent.png';
                    }}
                  />

                  {/* Hot Badge over product */}
                  <div className="absolute -top-3 right-0 rounded-full bg-[#141416] px-3 py-1 text-[10.5px] font-black uppercase tracking-wider text-[#F7D560] shadow-md border border-[#F7D560]/40">
                    {current.badgeText}
                  </div>
                </motion.div>

                {/* Soft ground reflection shadow */}
                <div
                  className="mx-auto mt-2 h-4 w-44 rounded-full blur-[6px] opacity-40 transition-opacity"
                  style={{
                    background: 'radial-gradient(ellipse at center, rgba(20, 20, 22, 0.6) 0%, transparent 75%)'
                  }}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* CỘT PHẢI (Lg: 4/12) - GLASS CONSOLE & DIRECT SHOPPING ACTIONS */}
        <div className="lg:col-span-4 flex flex-col justify-center">
          <div
            className="rounded-[24px] border border-[rgba(197,160,89,0.28)] bg-[#FCFAF6]/92 p-6 backdrop-blur-xl shadow-[0_15px_35px_rgba(180,160,140,0.12)] transition-all text-[#1C1815]"
          >
            {/* Price & Rating Badge */}
            <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-4">
              <div>
                <span className="text-[11px] font-medium text-[#756B61] uppercase tracking-wider block">
                  Giá Niêm Yết Chính Hãng
                </span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#822437] tabular-nums">
                    {current.price.toLocaleString('vi-VN')} đ
                  </span>
                  <span className="text-xs text-slate-400 line-through tabular-nums">
                    {current.originalPrice.toLocaleString('vi-VN')} đ
                  </span>
                </div>
              </div>

              {/* Star Rating Pill */}
              <div className="flex items-center gap-1.5 rounded-full bg-[#FAF5EB] px-3 py-1.5 border border-[#D4AF37]/30">
                <Star size={14} className="fill-[#D4AF37] text-[#D4AF37]" />
                <span className="text-xs font-bold text-[#1C1815] tabular-nums">
                  {current.rating}
                </span>
                <span className="text-[10px] text-slate-400">
                  ({current.reviewsCount})
                </span>
              </div>
            </div>

            {/* 3 Cam kết độc quyền */}
            <div className="space-y-2.5 mb-6">
              {current.highlights.map((item, hIdx) => (
                <div key={hIdx} className="flex items-center gap-2 text-xs text-[#3D352F]">
                  <CheckCircle2 size={15} className="text-[#E56B85] flex-shrink-0" />
                  <span className="font-medium">{item}</span>
                </div>
              ))}
            </div>

            {/* Dual Action Buttons: MUA NGAY & THỬ AR / CHI TIẾT */}
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (onSelectProduct && targetProduct) {
                    onSelectProduct(targetProduct);
                  }
                }}
                className="w-full flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E56B85] to-[#D44D6C] py-3.5 px-6 text-sm font-bold text-white shadow-lg shadow-rose-300/40 transition-all hover:brightness-105 hover:scale-[1.02] active:scale-[0.98]"
              >
                MUA NGAY
                <ArrowRight size={16} />
              </button>

              <div className="grid grid-cols-2 gap-2">
                {current.hasAr ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (onOpenTryOn) {
                        onOpenTryOn(targetProduct);
                      }
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-full py-2.5 px-3 text-xs font-bold text-white shadow-sm transition-all hover:opacity-95 active:scale-95"
                    style={{
                      background: 'linear-gradient(135deg, #E56B85 0%, #D84D6C 100%)'
                    }}
                  >
                    <Sparkles size={13} />
                    Thử AR Online
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (onOpenQuickView && targetProduct) {
                        onOpenQuickView(targetProduct);
                      }
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-full border border-[rgba(197,160,89,0.3)] bg-[#F5EFE6] py-2.5 px-3 text-xs font-bold text-[#1C1815] shadow-sm transition-all hover:bg-[#EDE5D8] active:scale-95"
                  >
                    <Eye size={13} />
                    Xem Nhanh
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (onAddToCart && targetProduct) {
                      onAddToCart(targetProduct, targetProduct.variants?.[0] || { price: current.price, name: current.title });
                    }
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-full border border-[rgba(197,160,89,0.3)] bg-[#F5EFE6] py-2.5 px-3 text-xs font-bold text-[#1C1815] shadow-sm transition-all hover:bg-[#EDE5D8] active:scale-95"
                >
                  <ShoppingBag size={13} />
                  Thêm Giỏ
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* FOOTER STRIP: 4 MINI THUMBNAILS (Clickable to switch like Shi Thai Pagination) */}
      <div className="relative z-10 mt-8 pt-5 border-t border-[rgba(212,175,55,0.25)]">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#756B61] uppercase tracking-wider">
              Chọn nhanh kiệt tác:
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 w-full sm:w-auto">
            {MASTERPIECES.map((item, idx) => {
              const isSelected = activeIndex === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-all ${
                    isSelected
                      ? 'bg-[#FCFAF6] shadow-md border-2 border-[#C5A059] scale-105 text-[#1C1815]'
                      : 'bg-[#F5EFE6] hover:bg-[#EDE5D8] border border-[rgba(197,160,89,0.2)] text-[#756B61] hover:text-[#1C1815] opacity-80 hover:opacity-100'
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-8 w-8 object-contain"
                    onError={(e) => {
                      e.currentTarget.src = '/products/prod-perfume-women-dior-jadore-50ml-real-1.jpg';
                    }}
                  />
                  <div className="overflow-hidden">
                    <span className="block text-[10px] font-bold text-slate-400 tabular-nums">
                      {item.indexStr}
                    </span>
                    <span className="block text-xs font-extrabold text-[#1C1815] truncate max-w-[110px]">
                      {item.brand.split(' ')[0]}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
