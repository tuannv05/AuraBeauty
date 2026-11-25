// frontend/src/features/hero3d/HeroProductShowcaseSection.jsx
import React, { useState, useRef } from 'react';
import { ShoppingBag, Eye, Camera, Check, ShieldCheck, Truck, RefreshCw, Star, Flame, Focus } from 'lucide-react';
import HeroLipstick3DViewer from './HeroLipstick3DViewer';
import { BorderBeam } from '../../components/ui/border-beam';
import { gsap, useGSAP, ScrollTrigger, SplitText, prefersReducedMotion } from '../../lib/gsapStudio';

/**
 * Danh sách 5 Shade màu Son Thỏi Haute-Couture Masterpiece
 */
export const HERO_LIPSTICK_SHADES = [
  {
    id: 'SHADE-01',
    code: 'No. 01',
    name: 'Le Rouge',
    desc: 'Đỏ Thuần Quyền Lực',
    hex: '#B81D24',
    finish: 'satin',
    badge: 'Best Seller'
  },
  {
    id: 'SHADE-21',
    code: 'No. 21',
    name: 'Rouge Paradoxe',
    desc: 'Đỏ Ruby Kiêu Kỳ',
    hex: '#9F1239',
    finish: 'matte',
    badge: 'Trending 2026'
  },
  {
    id: 'SHADE-1966',
    code: 'No. 1966',
    name: 'Rouge Libre',
    desc: 'Đỏ Nâu Cháy Thượng Lưu',
    hex: '#882D26',
    finish: 'matte',
    badge: 'Iconic Hue'
  },
  {
    id: 'SHADE-12',
    code: 'No. 12',
    name: 'Corail Incandescent',
    desc: 'San Hô Ánh Kim',
    hex: '#E15554',
    finish: 'gloss',
    badge: 'Mới Nhất'
  },
  {
    id: 'SHADE-09',
    code: 'No. 09',
    name: 'Rose Stiletto',
    desc: 'Hồng Đất Quý Phái',
    hex: '#B85B6C',
    finish: 'satin',
    badge: 'Daily Elegance'
  }
];

const CAMERA_VIEWS = [
  { id: 'hero', label: 'Toàn Cảnh 360°' },
  { id: 'bullet', label: 'Cận Đầu Son' },
  { id: 'collar', label: 'Đai Vàng Khắc' }
];

export default function HeroProductShowcaseSection({
  onAddToCart,
  onOpenTryOn,
  onAddToast
}) {
  const [selectedShade, setSelectedShade] = useState(HERO_LIPSTICK_SHADES[0]);
  const [finishType, setFinishType] = useState('satin');
  const [isCapOpen, setIsCapOpen] = useState(true);
  const [cameraPreset, setCameraPreset] = useState('hero');
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const scrollProgressRef = useRef(0);

  // GSAP ScrollTrigger + SplitText Choreography synced with Lenis & Three.js
  useGSAP(() => {
    if (prefersReducedMotion()) return;

    // 1. SplitText editorial headline reveal
    let split = null;
    if (headingRef.current) {
      split = SplitText.create(headingRef.current, { type: 'words', mask: 'lines' });
      gsap.from(split.words, {
        y: 34,
        opacity: 0,
        duration: 0.85,
        stagger: 0.045,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 82%',
          once: true
        }
      });
    }

    // 2. Staggered reveal for right-column editorial cards & swatches
    gsap.from('.hero3d-stagger', {
      y: 26,
      opacity: 0,
      duration: 0.72,
      stagger: 0.08,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top 76%',
        once: true
      }
    });

    // 3. Scroll-driven Three.js turntable scrub + subtle ambient aura parallax
    ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top bottom',
      end: 'bottom top',
      scrub: 1.1,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
      }
    });

    gsap.to('.hero3d-aura-orb', {
      y: -48,
      ease: 'none',
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.2
      }
    });

    return () => {
      split?.revert();
    };
  }, { scope: sectionRef });

  const handleAddToCart = () => {
    setIsAddingToCart(true);

    const productPayload = {
      id: 'PROD-HERO-LIPSTICK-YSL-GOLD',
      name: `Son Thỏi YSL Rouge Pur Couture Gold Jewel - ${selectedShade.code} ${selectedShade.name}`,
      brand: 'YSL BEAUTÉ',
      price: 950000,
      originalPrice: 1150000,
      image: '/products/PROD-019-main.jpg',
      category: 'Trang Điểm',
      selectedVariant: {
        shade: selectedShade.code,
        colorName: selectedShade.name,
        hex: selectedShade.hex,
        finish: finishType
      }
    };

    setTimeout(() => {
      onAddToCart?.(productPayload, 1);
      onAddToast?.({
        type: 'success',
        message: `Đã thêm ${productPayload.name} vào giỏ hàng thành công!`
      });
      setIsAddingToCart(false);
    }, 380);
  };

  const handleOpenAR = () => {
    const productPayload = {
      id: 'PROD-HERO-LIPSTICK-YSL-GOLD',
      name: `Son Thỏi YSL Rouge Pur Couture Gold Jewel - ${selectedShade.code}`,
      brand: 'YSL BEAUTÉ',
      price: 950000,
      colorHex: selectedShade.hex,
      category: 'Son Môi'
    };

    if (onOpenTryOn) {
      onOpenTryOn(productPayload);
    } else {
      onAddToast?.({
        type: 'info',
        message: `Đang mở buồng soi gương AR thử màu son ${selectedShade.code}...`
      });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="aura-hero-3d-showcase"
      className="relative my-12 px-4 sm:px-6 lg:px-8 max-w-[1360px] mx-auto select-none rounded-3xl shadow-maison-soft border border-[#C5A059]/30 overflow-hidden bg-[#FAF9F6] text-[#121212]"
    >
      {/* Background Glow Atmospheric Aura (Scroll-Parallaxed by GSAP) */}
      <div className="hero3d-aura-orb absolute -top-12 -left-12 w-96 h-96 bg-[#C5A059]/14 rounded-full blur-3xl pointer-events-none" />
      <div className="hero3d-aura-orb absolute -bottom-12 -right-12 w-96 h-96 bg-[#D98880]/14 rounded-full blur-3xl pointer-events-none" />

      {/* Header Section */}
      <div className="pt-10 pb-4 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#121212] text-[#E8CFA0] text-[10.5px] font-bold uppercase tracking-[0.16em] mb-3">
          <span>Atelier 3D Interactive • GSAP × WebGL</span>
        </div>
        <h2
          ref={headingRef}
          className="text-2xl sm:text-3xl lg:text-4xl font-serif-luxury font-bold text-[#121212] tracking-tight"
        >
          Kiệt Tác Son Thỏi Mạ Vàng Hoàng Gia
        </h2>
        <p className="hero3d-stagger text-sm text-[#66615B] mt-2 max-w-2xl mx-auto font-sans-luxury">
          Cuộn trang hoặc kéo xoay 360° trực tiếp trên mô hình 3D thời gian thực, chuyển góc máy cận cảnh và đổi chất son tức thì.
        </p>
      </div>

      {/* Main Grid: Left 3D Stage | Right Editorial Customizer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center p-4 sm:p-6 lg:p-8">
        {/* CỘT TRÁI: BUỒNG TRÌNH CHIẾU 3D THREE.JS + GSAP CAMERA DOLLY */}
        <div className="lg:col-span-7 relative flex flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-white via-[#FDFBF7] to-[#F5EFE6] border border-[#C5A059]/25 p-2 sm:p-4 min-h-[470px] lg:min-h-[530px] shadow-sm overflow-hidden group">
          <BorderBeam size={260} duration={8} colorFrom="#C5A059" colorTo="#E8D5C4" borderWidth={1.5} />

          {/* Dynamic Shade Ambient Halo */}
          <div
            className="absolute inset-0 pointer-events-none transition-colors duration-700"
            style={{
              background: `radial-gradient(circle at 50% 48%, ${selectedShade.hex}22 0%, rgba(250, 249, 246, 0) 68%)`
            }}
          />

          {/* Top Left Floating Shade Status */}
          <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/92 border border-black/[0.08] text-xs font-semibold text-[#121212] shadow-sm backdrop-blur-md">
              <span className="w-2.5 h-2.5 rounded-full shadow-inner" style={{ backgroundColor: selectedShade.hex }} />
              <span>{selectedShade.code} • {selectedShade.name}</span>
            </span>
          </div>

          {/* Top Right Unboxing Cap Toggle */}
          <div className="absolute top-4 right-4 z-20">
            <button
              type="button"
              onClick={() => setIsCapOpen(!isCapOpen)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/92 hover:bg-white border border-[#C5A059]/45 text-[#121212] text-xs font-semibold transition-all shadow-sm backdrop-blur-md hover:border-[#C5A059] hover:scale-105 active:scale-95"
              title="Nhấn để mở hoặc đậy nắp son 3D bằng GSAP"
            >
              <Eye size={13} className="text-[#C5A059]" />
              <span>{isCapOpen ? 'Đậy Nắp Son' : 'Mở Nắp Son 3D'}</span>
            </button>
          </div>

          {/* Three.js + GSAP Interactive Canvas Viewer */}
          <div className="w-full h-[430px] sm:h-[470px] lg:h-[500px]">
            <HeroLipstick3DViewer
              activeColorHex={selectedShade.hex}
              isCapOpen={isCapOpen}
              finishType={finishType}
              cameraPreset={cameraPreset}
              scrollProgressRef={scrollProgressRef}
              className="w-full h-full"
            />
          </div>

          {/* Bottom Center Cinema Camera Angle Switcher (GSAP Dolly) */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 hidden sm:flex items-center gap-1 p-1 rounded-full bg-white/92 border border-[#C5A059]/30 backdrop-blur-md shadow-md">
            <Focus size={13} className="text-[#C5A059] ml-2 mr-0.5" />
            {CAMERA_VIEWS.map((view) => {
              const active = cameraPreset === view.id;
              return (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => {
                    setCameraPreset(view.id);
                    if (view.id === 'bullet' && !isCapOpen) setIsCapOpen(true);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all ${
                    active
                      ? 'bg-[#121212] text-[#F5E1B9] shadow-sm'
                      : 'text-[#66615B] hover:text-[#121212]'
                  }`}
                >
                  {view.label}
                </button>
              );
            })}
          </div>

          {/* Bottom Right AR Try-On Trigger */}
          <div className="absolute bottom-4 right-4 z-20 flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenAR}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#121212] hover:bg-[#262626] text-white text-xs font-medium transition-all shadow-md hover:scale-105 active:scale-95"
            >
              <Camera size={13} className="text-[#C5A059]" />
              <span>Thử Son AR</span>
            </button>
          </div>
        </div>

        {/* CỘT PHẢI: BẢNG CHỌN SHADE & ĐẶT HÀNG EDITORIAL */}
        <div className="lg:col-span-5 flex flex-col justify-center text-left">
          <div className="hero3d-stagger flex items-center justify-between mb-2">
            <span className="text-xs font-bold tracking-widest uppercase text-[#C5A059]">
              YSL BEAUTÉ PARIS × AURA MALL
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-[#66615B] font-semibold bg-white/80 px-2 py-0.5 rounded border border-black/[0.06]">
              <Star size={12} className="fill-[#C5A059] text-[#C5A059]" />
              <span>4.98 (1.4k đánh giá)</span>
            </span>
          </div>

          <h3 className="hero3d-stagger text-xl sm:text-2xl font-serif-luxury font-bold text-[#121212] leading-snug tracking-tight">
            Son Thỏi YSL Rouge Pur Couture Gold Jewel Edition
          </h3>
          <p className="hero3d-stagger text-xs text-[#66615B] mt-1.5 leading-relaxed font-sans-luxury">
            Thiết kế thân vỏ mạ vàng trứ danh phối khuyên đai khắc hoa văn tinh xảo. Lõi son vát cạnh giọt nước sắc nét bền màu 16 giờ với dưỡng chất ceramide bảo vệ môi.
          </p>

          <div className="hero3d-stagger flex items-baseline gap-3 my-3.5 p-3.5 rounded-xl bg-white border border-black/[0.06] shadow-sm">
            <span className="text-2xl sm:text-3xl font-bold text-[#121212] tracking-tight tabular-nums">
              950.000&nbsp;đ
            </span>
            <span className="text-sm text-[#9C9689] line-through tabular-nums">
              1.150.000&nbsp;đ
            </span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#FAF5EB] text-[#C5A059] border border-[#C5A059]/30">
              Tiết kiệm 17%
            </span>
          </div>

          {/* 1. Shade Palette Selection */}
          <div className="hero3d-stagger mb-4">
            <div className="flex items-center justify-between text-xs font-bold text-[#121212] mb-2">
              <span className="tracking-wider">BẢNG MÀU THỜI THƯỢNG (5 SHADES):</span>
              <span className="text-[#C5A059] font-medium">{selectedShade.code} • {selectedShade.name}</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {HERO_LIPSTICK_SHADES.map((shade) => {
                const isSelected = selectedShade.id === shade.id;
                return (
                  <button
                    key={shade.id}
                    type="button"
                    onClick={() => {
                      setSelectedShade(shade);
                      setFinishType(shade.finish);
                    }}
                    className={`relative flex flex-col items-center p-2 rounded-xl transition-all ${
                      isSelected
                        ? 'bg-white border-2 border-[#121212] shadow-md scale-105'
                        : 'bg-white/60 hover:bg-white border border-black/[0.08]'
                    }`}
                  >
                    <div
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full shadow-inner flex items-center justify-center border border-black/10"
                      style={{ backgroundColor: shade.hex }}
                    >
                      {isSelected && <Check size={14} className="text-white drop-shadow-md stroke-[3]" />}
                    </div>
                    <span className="text-[10px] font-bold text-[#121212] mt-1.5">{shade.code}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. PBR Finish Selection */}
          <div className="hero3d-stagger mb-5">
            <span className="block text-xs font-bold text-[#121212] mb-1.5 uppercase tracking-wider">
              HIỆU ỨNG CHẤT SON BỀ MẶT:
            </span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'satin', label: 'Satin Lụa', sub: 'Căng bóng tự nhiên' },
                { id: 'matte', label: 'Velvet Lì', sub: 'Mịn màng 16h' },
                { id: 'gloss', label: 'Gloss Mọng', sub: 'Dưỡng ẩm collagen' }
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFinishType(f.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-left transition-all ${
                    finishType === f.id
                      ? 'bg-white border-2 border-[#121212] text-[#121212] shadow-sm'
                      : 'bg-white/60 border border-black/[0.06] text-[#66615B] hover:bg-white'
                  }`}
                >
                  <div className="text-[11px] font-bold">{f.label}</div>
                  <div className="text-[9px] text-[#9C9689]">{f.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 3. CTAs */}
          <div className="hero3d-stagger flex flex-col sm:flex-row gap-2.5 mb-4">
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
                  <span>Thêm Vào Giỏ — 950.000&nbsp;đ</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleOpenAR}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white hover:bg-[#FAF5EB] border border-[#C5A059] text-[#121212] font-medium text-sm shadow-sm transition-all"
            >
              <Camera size={16} className="text-[#C5A059]" />
              <span>Thử Son AR 3D</span>
            </button>
          </div>

          {/* 4. Luxury Guarantees Footer */}
          <div className="hero3d-stagger grid grid-cols-3 gap-2 pt-3 border-t border-black/[0.06] text-[11px] text-[#66615B]">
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
              <span>Bảo Hành 7 Ngày</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
