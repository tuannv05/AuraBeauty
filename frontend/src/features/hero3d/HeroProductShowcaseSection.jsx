// frontend/src/features/hero3d/HeroProductShowcaseSection.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag, Star, ShieldCheck, Truck, RefreshCw, Flame,
  ZoomIn, Eye, Clock, Wind, Sparkles, RotateCw, Box, Image as ImageIcon
} from 'lucide-react';
import { MOCK_PRODUCTS } from '../../api';
import { BorderBeam } from '../../components/ui/border-beam';
import { gsap, useGSAP, SplitText, prefersReducedMotion } from '../../lib/gsapStudio';
import HeroPerfume3DViewer from './HeroPerfume3DViewer';

// Backward-compatible export for features/hero3d/index.js
export const HERO_LIPSTICK_SHADES = [];

const YSL_LIBRE_GALLERY = [
  {
    id: 'sunlit',
    label: 'Ánh Nắng Paris',
    src: '/products/prod-perfume-women-ysl-libre-50ml-real-1.jpg',
    caption: 'Chai pha lê vát cạnh ôm trọn biểu tượng Cassandra mạ vàng dưới nắng Paris'
  },
  {
    id: 'botanical',
    label: 'Hương Hoa Tươi',
    src: '/products/prod-perfume-women-ysl-libre-50ml-real-3.jpg',
    caption: 'Chiết xuất hoa Oải hương Pháp nồng nàn & hoa Cam Morocco tinh khiết'
  },
  {
    id: 'le-parfum',
    label: 'Bản Le Parfum & Hộp',
    src: '/products/prod-perfume-women-ysl-libre-50ml-real-2.jpg',
    caption: 'Phiên bản tinh chất hổ phách cô đặc kèm hộp quà dập nổi vàng kim chính hãng'
  }
];

const VOLUME_VARIANTS = [
  {
    id: 'YSL-LIBRE-30ML',
    label: '30ml EDP',
    tag: 'Nhỏ gọn',
    price: 2350000,
    originalPrice: 2650000,
    galleryIdx: 0
  },
  {
    id: 'YSL-LIBRE-50ML',
    label: '50ml EDP',
    tag: 'Bán chạy nhất',
    price: 3200000,
    originalPrice: 3600000,
    galleryIdx: 1
  },
  {
    id: 'YSL-LIBRE-90ML',
    label: '90ml Le Parfum',
    tag: 'Đậm đặc',
    price: 4150000,
    originalPrice: 4650000,
    galleryIdx: 2
  }
];

const OLFACTORY_NOTES = [
  {
    id: 'top',
    title: 'Hương Đầu',
    sub: 'Tươi mát, thanh lịch',
    notes: 'Hoa Oải Hương Pháp, Quýt Mandarin, Lý Chua Đen',
    accent: '#C5A059'
  },
  {
    id: 'heart',
    title: 'Hương Giữa',
    sub: 'Nữ tính, rạng rỡ',
    notes: 'Hoa Cam Morocco, Hoa Nhài Sambac',
    accent: '#D4846A'
  },
  {
    id: 'base',
    title: 'Hương Cuối',
    sub: 'Ấm áp, quyến rũ lâu phai',
    notes: 'Vani Madagascar, Xạ Hương Trắng, Gỗ Tuyết Tùng',
    accent: '#8B5E3C'
  }
];

export default function HeroProductShowcaseSection({
  onAddToCart,
  onSelectProduct,
  onAddToast
}) {
  const [viewMode, setViewMode] = useState('3d'); // '3d' | 'photo'
  const [cameraPreset, setCameraPreset] = useState('hero');
  const [capOpen, setCapOpen] = useState(false);
  const [autoRotate3D, setAutoRotate3D] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(VOLUME_VARIANTS[1]);
  const [activeNoteId, setActiveNoteId] = useState('top');
  const [isHovered, setIsHovered] = useState(false);
  const [isLoupeEnabled, setIsLoupeEnabled] = useState(false);
  const [pointerPos, setPointerPos] = useState({ x: 50, y: 50, rx: 0, ry: 0, inside: false });
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const sectionRef = useRef(null);
  const headingRef = useRef(null);

  // Subtle editorial headline & card reveal
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    let split = null;
    if (headingRef.current) {
      split = SplitText.create(headingRef.current, { type: 'words', mask: 'lines' });
      gsap.from(split.words, {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.045,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 82%',
          once: true
        }
      });
    }
    gsap.from('.hero-real-stagger', {
      y: 22,
      opacity: 0,
      duration: 0.7,
      stagger: 0.07,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top 78%',
        once: true
      }
    });
    return () => {
      split?.revert();
    };
  }, { scope: sectionRef });

  // Auto cycle gallery gently when idle and loupe is off
  useEffect(() => {
    if (isHovered || isLoupeEnabled) return;
    const timer = setInterval(() => {
      setActiveImageIdx((prev) => (prev + 1) % YSL_LIBRE_GALLERY.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isHovered, isLoupeEnabled]);

  const handleStageMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setPointerPos({
      x: nx * 100,
      y: ny * 100,
      rx: (0.5 - ny) * 7,
      ry: (nx - 0.5) * 9,
      inside: true
    });
  };

  const handleStageMouseLeave = () => {
    setIsHovered(false);
    setPointerPos({ x: 50, y: 50, rx: 0, ry: 0, inside: false });
  };

  const targetCatalogProduct =
    MOCK_PRODUCTS.find((p) => p.id === 'PROD-PERFUME-WOMEN-YSL-LIBRE-50ML') || MOCK_PRODUCTS[1] || MOCK_PRODUCTS[0];

  const handleAddToCart = () => {
    setIsAddingToCart(true);
    const activePhoto = YSL_LIBRE_GALLERY[activeImageIdx] || YSL_LIBRE_GALLERY[0];
    const payload = {
      ...(targetCatalogProduct || {}),
      id: targetCatalogProduct?.id || 'PROD-PERFUME-WOMEN-YSL-LIBRE-50ML',
      name: `Nước Hoa Nữ YSL Libre (${selectedVariant.label})`,
      brand: 'Yves Saint Laurent',
      price: selectedVariant.price,
      originalPrice: selectedVariant.originalPrice,
      image: activePhoto.src,
      category: 'Nước hoa',
      selectedVariant: {
        sku: selectedVariant.id,
        title: selectedVariant.label,
        price: selectedVariant.price
      }
    };

    setTimeout(() => {
      onAddToCart?.(payload, { sku: selectedVariant.id, title: selectedVariant.label, price: selectedVariant.price, image: activePhoto.src }, 1);
      onAddToast?.({
        type: 'success',
        message: `Đã thêm YSL Libre (${selectedVariant.label}) vào giỏ hàng!`
      });
      setIsAddingToCart(false);
    }, 320);
  };

  const handleViewProductDetail = () => {
    if (onSelectProduct && targetCatalogProduct) {
      onSelectProduct(targetCatalogProduct);
    } else {
      onAddToast?.({
        type: 'info',
        message: 'Đang mở trang chi tiết Nước Hoa Nữ YSL Libre...'
      });
    }
  };

  const currentPhoto = YSL_LIBRE_GALLERY[activeImageIdx] || YSL_LIBRE_GALLERY[0];
  const discountPct = Math.round(((selectedVariant.originalPrice - selectedVariant.price) / selectedVariant.originalPrice) * 100);
  const activeNote = OLFACTORY_NOTES.find((n) => n.id === activeNoteId) || OLFACTORY_NOTES[0];

  return (
    <section
      ref={sectionRef}
      id="aura-hero-3d-showcase"
      className="relative my-12 px-4 sm:px-6 lg:px-8 max-w-[1360px] mx-auto select-none rounded-3xl shadow-maison-soft border border-[#C5A059]/30 overflow-hidden bg-[#FAF9F6] text-[#121212]"
    >
      {/* Ambient Warm Gold Glow */}
      <div className="absolute -top-16 -left-16 w-96 h-96 bg-[#C5A059]/12 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 -right-16 w-96 h-96 bg-[#E5C185]/14 rounded-full blur-3xl pointer-events-none" />

      {/* Header Section — Pure Luxury Brand Copy (Zero Tech Jargon) */}
      <div className="pt-9 pb-3 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#9E7B34] mb-2">
          YVES SAINT LAURENT PARIS • HAUTE PARFUMERIE
        </p>
        <h2
          ref={headingRef}
          className="text-2xl sm:text-3xl lg:text-4xl font-serif-luxury font-bold text-[#121212] tracking-tight"
        >
          Nước Hoa YSL Libre — Tuyên Ngôn Tự Do Paris
        </h2>
        <p className="hero-real-stagger text-sm text-[#66615B] mt-2 max-w-2xl mx-auto font-sans-luxury">
          Vẻ đẹp kiêu sa từ tinh chất hoa oải hương Pháp hòa quyện hoa cam Morocco rực rỡ, lưu giữ dấu ấn quyến rũ suốt 12 giờ.
        </p>
      </div>

      {/* Main Editorial Split Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-center p-4 sm:p-6 lg:p-8">
        {/* LEFT COLUMN (7/12): AUTHENTIC HIGH-RES CAMPAIGN STAGE WITH PARALLAX + LOUPE ZOOM */}
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseMove={handleStageMouseMove}
          onMouseLeave={handleStageMouseLeave}
          className="lg:col-span-7 relative rounded-2xl bg-gradient-to-b from-white via-[#FBF7F0] to-[#F2E9DB] border border-[#C5A059]/30 shadow-sm overflow-hidden min-h-[470px] lg:min-h-[540px] flex flex-col justify-between"
          style={{ perspective: '1200px' }}
        >
          <BorderBeam size={260} duration={9} colorFrom="#C5A059" colorTo="#F0DFC2" borderWidth={1.5} />

          {/* Top Bar inside Stage: Authenticity Pill + 3D/Photo Switch + Action */}
          <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/92 backdrop-blur-md border border-[#C5A059]/30 text-[11px] font-bold text-[#1C1815] shadow-sm">
              <Sparkles size={12} className="text-[#C5A059]" />
              <span>Chính Hãng Pháp • Nhập Khẩu Official</span>
            </span>

            <div className="pointer-events-auto flex items-center gap-1.5">
              {/* Toggle 3D 360° vs Ảnh Thực Tế */}
              <div className="inline-flex items-center bg-white/92 backdrop-blur-md p-0.5 rounded-full border border-[#C5A059]/35 shadow-sm">
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                    viewMode === '3d'
                      ? 'bg-[#121212] text-[#F5E1B9]'
                      : 'text-[#66615B] hover:text-[#121212]'
                  }`}
                >
                  <Box size={12} />
                  <span>Xem 3D 360°</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('photo')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                    viewMode === 'photo'
                      ? 'bg-[#121212] text-[#F5E1B9]'
                      : 'text-[#66615B] hover:text-[#121212]'
                  }`}
                >
                  <ImageIcon size={12} />
                  <span>Ảnh Thực Tế</span>
                </button>
              </div>

              {viewMode === '3d' ? (
                <button
                  type="button"
                  onClick={() => setCapOpen((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all shadow-sm backdrop-blur-md ${
                    capOpen
                      ? 'bg-[#121212] text-[#F5E1B9] border-[#121212]'
                      : 'bg-white/92 text-[#121212] border-[#C5A059]/40 hover:bg-white'
                  }`}
                  title="Mở hoặc đóng nắp chai để xem chi tiết đầu xịt mạ vàng"
                >
                  <span>{capOpen ? 'Đóng Nắp' : 'Mở Nắp'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsLoupeEnabled((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all shadow-sm backdrop-blur-md ${
                    isLoupeEnabled
                      ? 'bg-[#121212] text-[#F5E1B9] border-[#121212]'
                      : 'bg-white/92 text-[#121212] border-[#C5A059]/40 hover:bg-white'
                  }`}
                  title="Di chuột trên ảnh để phóng đại 2.2x từng chi tiết chai nước hoa"
                >
                  <ZoomIn size={12} className={isLoupeEnabled ? 'text-[#F5E1B9]' : 'text-[#C5A059]'} />
                  <span>{isLoupeEnabled ? 'Đang Soi 2.2x' : 'Soi Chi Tiết'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Center Interactive 3D Stage OR Photographic Stage */}
          {viewMode === '3d' ? (
            <div
              className="relative flex-1 w-full h-[470px] lg:h-[540px] overflow-hidden"
              style={{
                background:
                  'radial-gradient(circle at 50% 38%, #FFFFFF 0%, #FBF7F0 48%, #EFE5D6 100%)'
              }}
            >
              <HeroPerfume3DViewer
                variantId={selectedVariant.id}
                cameraPreset={cameraPreset}
                capOpen={capOpen}
                autoRotate={autoRotate3D}
              />
            </div>
          ) : (
            <div
              className={`relative flex-1 w-full h-[470px] lg:h-[540px] overflow-hidden ${
                isLoupeEnabled ? 'cursor-zoom-in' : 'cursor-pointer'
              }`}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentPhoto.id}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full h-full flex items-center justify-center"
                  style={{
                    transform: isLoupeEnabled
                      ? 'none'
                      : `rotateX(${pointerPos.rx}deg) rotateY(${pointerPos.ry}deg) scale(1.02)`,
                    transition: 'transform 220ms ease-out'
                  }}
                >
                  <img
                    src={currentPhoto.src}
                    alt={currentPhoto.label}
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Warm Sunlight Specular Glare Sweep */}
              {!isLoupeEnabled && (
                <div
                  className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                  style={{
                    opacity: pointerPos.inside ? 0.65 : 0.25,
                    background: `radial-gradient(circle at ${pointerPos.x}% ${pointerPos.y}%, rgba(255, 248, 232, 0.42) 0%, rgba(255, 255, 255, 0) 48%)`
                  }}
                />
              )}

              {/* 2.2x Optical Magnifying Loupe Lens */}
              {isLoupeEnabled && pointerPos.inside && (
                <div
                  className="pointer-events-none absolute z-30 w-44 h-44 rounded-full border-2 border-[#C5A059] shadow-[0_14px_38px_rgba(18,18,18,0.42)] bg-no-repeat"
                  style={{
                    left: `calc(${pointerPos.x}% - 88px)`,
                    top: `calc(${pointerPos.y}% - 88px)`,
                    backgroundImage: `url(${currentPhoto.src})`,
                    backgroundSize: '220% 220%',
                    backgroundPosition: `${pointerPos.x}% ${pointerPos.y}%`
                  }}
                />
              )}

              {/* Soft Bottom Gradient Scrim for Thumbnails */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/55 via-black/20 to-transparent" />
            </div>
          )}

          {/* Bottom Controls: 3D Angle Presets OR Photo Thumbnails */}
          {viewMode === '3d' ? (
            <div className="absolute bottom-3.5 inset-x-4 z-20 flex flex-col sm:flex-row items-center justify-between gap-2.5 pointer-events-none">
              <span className="text-[11px] font-semibold text-[#4A4138] bg-white/88 backdrop-blur-md px-3 py-1 rounded-full border border-[#C5A059]/30 shadow-sm">
                Kéo xoay 360° • Cuộn để phóng to góc cạnh
              </span>

              <div className="pointer-events-auto flex items-center gap-1 bg-white/92 backdrop-blur-md p-1 rounded-2xl border border-[#C5A059]/30 shadow-lg shrink-0">
                {[
                  { id: 'hero', label: 'Chính Diện' },
                  { id: 'emblem', label: 'Logo YSL Vàng' },
                  { id: 'collar', label: 'Cổ Xích & Nắp' }
                ].map((preset) => {
                  const isAct = cameraPreset === preset.id && !autoRotate3D;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setCameraPreset(preset.id);
                        setAutoRotate3D(false);
                      }}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all ${
                        isAct
                          ? 'bg-[#121212] text-[#F5E1B9] shadow-sm'
                          : 'text-[#475569] hover:text-[#121212] hover:bg-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setCameraPreset('orbit');
                    setAutoRotate3D((v) => !v);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all ${
                    autoRotate3D
                      ? 'bg-[#121212] text-[#F5E1B9] shadow-sm'
                      : 'text-[#475569] hover:text-[#121212] hover:bg-white'
                  }`}
                >
                  <RotateCw size={11} className={autoRotate3D ? 'animate-spin' : ''} style={autoRotate3D ? { animationDuration: '5s' } : undefined} />
                  <span>Xoay 360°</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="absolute bottom-3.5 inset-x-4 z-20 flex flex-col sm:flex-row items-center justify-between gap-2.5">
              <span className="text-[11px] font-medium text-white/95 bg-black/45 backdrop-blur-md px-3 py-1 rounded-full border border-white/15 line-clamp-1">
                {currentPhoto.caption}
              </span>

              <div className="flex items-center gap-1.5 bg-white/92 backdrop-blur-md p-1 rounded-2xl border border-[#C5A059]/30 shadow-lg shrink-0">
                {YSL_LIBRE_GALLERY.map((item, idx) => {
                  const isActive = activeImageIdx === idx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all ${
                        isActive
                          ? 'bg-[#121212] text-[#F5E1B9] shadow-sm'
                          : 'text-[#475569] hover:text-[#121212] hover:bg-white'
                      }`}
                    >
                      <img src={item.src} alt={item.label} className="w-5 h-5 rounded-md object-cover" />
                      <span className="hidden md:inline">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (5/12): FRAGRANCE PYRAMID, VOLUME SELECTOR & LUXURY CTAS */}
        <div className="lg:col-span-5 flex flex-col justify-center text-left">
          <div className="hero-real-stagger flex items-center justify-between mb-2">
            <span className="text-xs font-bold tracking-widest uppercase text-[#B08938]">
              EAU DE PARFUM • FRANCE
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-[#66615B] font-semibold bg-white/90 px-2.5 py-0.5 rounded-full border border-black/[0.06]">
              <Star size={12} className="fill-[#C5A059] text-[#C5A059]" />
              <span>4.9 (1.2k đánh giá)</span>
            </span>
          </div>

          <h3 className="hero-real-stagger text-xl sm:text-2xl font-serif-luxury font-bold text-[#121212] leading-snug tracking-tight">
            Yves Saint Laurent Libre Eau De Parfum
          </h3>
          <p className="hero-real-stagger text-xs text-[#66615B] mt-1.5 leading-relaxed font-sans-luxury">
            Thiết kế chai thủy tinh góc cạnh kết hợp dây xích vàng mạ tinh tế và nắp vát bất đối xứng đen tuyền sang trọng. Mùi hương phóng khoáng, sang trọng cho mọi khoảnh khắc.
          </p>

          {/* Price Block */}
          <div className="hero-real-stagger flex items-baseline gap-3 my-3.5 p-3.5 rounded-xl bg-white border border-black/[0.06] shadow-sm">
            <span className="text-2xl sm:text-3xl font-bold text-[#121212] tracking-tight tabular-nums">
              {selectedVariant.price.toLocaleString('vi-VN')}&nbsp;đ
            </span>
            <span className="text-sm text-[#9C9689] line-through tabular-nums">
              {selectedVariant.originalPrice.toLocaleString('vi-VN')}&nbsp;đ
            </span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#FAF5EB] text-[#B08938] border border-[#C5A059]/30">
              Tiết kiệm {discountPct}%
            </span>
          </div>

          {/* 1. Volume / Edition Selector */}
          <div className="hero-real-stagger mb-4">
            <div className="flex items-center justify-between text-xs font-bold text-[#121212] mb-2">
              <span className="tracking-wider uppercase">CHỌN DUNG TÍCH &amp; PHIÊN BẢN:</span>
              <span className="text-[#B08938] font-semibold">{selectedVariant.label}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {VOLUME_VARIANTS.map((variant) => {
                const isSelected = selectedVariant.id === variant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariant(variant);
                      setActiveImageIdx(variant.galleryIdx);
                    }}
                    className={`p-2.5 rounded-xl text-left transition-all ${
                      isSelected
                        ? 'bg-white border-2 border-[#121212] shadow-md'
                        : 'bg-white/65 border border-black/[0.08] hover:bg-white'
                    }`}
                  >
                    <div className="text-xs font-extrabold text-[#121212]">{variant.label}</div>
                    <div className="text-[10px] text-[#9C9689] mt-0.5">{variant.tag}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Interactive 3-Layer Fragrance Notes */}
          <div className="hero-real-stagger mb-5 p-3.5 rounded-2xl bg-white/85 border border-[#C5A059]/25 space-y-2.5">
            <div className="flex items-center justify-between gap-1">
              {OLFACTORY_NOTES.map((note) => {
                const active = activeNoteId === note.id;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => {
                      setActiveNoteId(note.id);
                      if (note.id === 'heart') setActiveImageIdx(1);
                    }}
                    className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all ${
                      active ? 'bg-[#121212] text-[#F5E1B9]' : 'bg-slate-100/80 text-[#66615B] hover:text-[#121212]'
                    }`}
                  >
                    {note.title}
                  </button>
                );
              })}
            </div>
            <div className="text-xs">
              <div className="font-bold text-[#121212]">{activeNote.notes}</div>
              <div className="text-[11px] text-[#66615B] mt-0.5">{activeNote.sub}</div>
            </div>
            <div className="flex items-center gap-4 pt-1.5 border-t border-black/[0.05] text-[11px] text-[#66615B]">
              <span className="inline-flex items-center gap-1">
                <Clock size={12} className="text-[#C5A059]" /> Lưu hương: <strong>8–12 giờ</strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Wind size={12} className="text-[#C5A059]" /> Tỏa hương: <strong>Gần 2m</strong>
              </span>
            </div>
          </div>

          {/* 3. Shopping CTAs */}
          <div className="hero-real-stagger flex flex-col sm:flex-row gap-2.5 mb-4">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isAddingToCart}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#121212] hover:bg-[#262626] text-white font-medium text-sm shadow-md transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60"
            >
              {isAddingToCart ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  <span>Đang Thêm...</span>
                </>
              ) : (
                <>
                  <ShoppingBag size={17} className="text-[#C5A059]" />
                  <span>Thêm Vào Giỏ — {selectedVariant.price.toLocaleString('vi-VN')}&nbsp;đ</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleViewProductDetail}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white hover:bg-[#FAF5EB] border border-[#C5A059] text-[#121212] font-medium text-sm shadow-sm transition-all"
            >
              <Eye size={16} className="text-[#C5A059]" />
              <span>Xem Chi Tiết</span>
            </button>
          </div>

          {/* 4. Luxury Guarantees */}
          <div className="hero-real-stagger grid grid-cols-3 gap-2 pt-3 border-t border-black/[0.06] text-[11px] text-[#66615B]">
            <div className="flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-emerald-600 flex-shrink-0" />
              <span>100% Chính Hãng</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Truck size={14} className="text-[#C5A059] flex-shrink-0" />
              <span>Freeship Hỏa Tốc</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Flame size={14} className="text-[#D98880] flex-shrink-0" />
              <span>Gói Quà Nơ Lụa</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
