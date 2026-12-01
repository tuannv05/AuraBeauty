// frontend/src/features/hero3d/HeroProductShowcaseSection.jsx
import React, { useState, useRef } from 'react';
import {
  ShoppingBag,
  Eye,
  Camera,
  Check,
  ShieldCheck,
  Truck,
  RefreshCw,
  Star,
  Flame,
  Focus,
  Sun,
  Image as ImageIcon,
  Box,
  Film,
  ZoomIn,
  ZoomOut,
  RotateCcw
} from 'lucide-react';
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

const LIGHTING_PRESETS = [
  { id: 'studio', label: 'Paris' },
  { id: 'golden', label: 'Hoàng Hôn' },
  { id: 'obsidian', label: 'Gala' }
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
  const [lightingPreset, setLightingPreset] = useState('studio');
  const [twistLevel, setTwistLevel] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [viewMode, setViewMode] = useState('3d'); // '3d' | 'studio'
  const [studioShot, setStudioShot] = useState('full'); // 'full' | 'macro'
  const [modelSource, setModelSource] = useState('pbr');
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const scrollProgressRef = useRef(0);

  // Safe IntersectionObserver + GSAP Reveal (never stuck at opacity: 0)
  useGSAP(() => {
    const root = sectionRef.current;
    if (!root || prefersReducedMotion()) return;

    let split = null;
    let hasRevealed = false;
    const staggerNodes = root.querySelectorAll('.hero3d-stagger');

    const triggerReveal = () => {
      if (hasRevealed) return;
      hasRevealed = true;
      if (headingRef.current) {
        try {
          split = SplitText.create(headingRef.current, { type: 'words', mask: 'lines' });
          gsap.fromTo(
            split.words,
            { y: 26, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.75, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' }
          );
        } catch {
          gsap.set(headingRef.current, { opacity: 1, y: 0 });
        }
      }
      if (staggerNodes.length > 0) {
        gsap.fromTo(
          staggerNodes,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, stagger: 0.035, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
      }
    };

    let io = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            triggerReveal();
            io?.disconnect();
          }
        },
        { threshold: 0.05 }
      );
      io.observe(root);
    } else {
      triggerReveal();
    }

    ScrollTrigger.create({
      trigger: root,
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
        trigger: root,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.2
      }
    });

    return () => {
      io?.disconnect();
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
      image: '/products/ysl-rouge-pur-couture-studio.jpg',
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
    }, 360);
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
        message: `Đang mở gương thử màu son ${selectedShade.code}...`
      });
    }
  };

  const handleReplayIntro = () => {
    window.dispatchEvent(new CustomEvent('aura:replay-intro'));
  };

  const isDarkStage = viewMode === '3d' && lightingPreset !== 'studio';

  return (
    <section
      ref={sectionRef}
      id="aura-hero-3d-showcase"
      className="relative my-12 px-4 sm:px-6 lg:px-8 max-w-[1360px] mx-auto select-none rounded-3xl shadow-maison-soft border border-[#C5A059]/30 overflow-hidden bg-[#FAF9F6] text-[#121212]"
    >
      <div className="hero3d-aura-orb absolute -top-12 -left-12 w-96 h-96 bg-[#C5A059]/14 rounded-full blur-3xl pointer-events-none" />
      <div className="hero3d-aura-orb absolute -bottom-12 -right-12 w-96 h-96 bg-[#D98880]/14 rounded-full blur-3xl pointer-events-none" />

      {/* Header Section */}
      <div className="pt-9 pb-4 text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#121212] text-[#E8CFA0] text-[10.5px] font-bold uppercase tracking-[0.16em] mb-3">
          <span>Tuyển Tập Độc Quyền • YSL Beauté</span>
        </div>
        <h2
          ref={headingRef}
          className="text-2xl sm:text-3xl lg:text-4xl font-serif-luxury font-bold text-[#121212] tracking-tight"
        >
          Kiệt Tác Son Thỏi Vuông Mạ Vàng 18K
        </h2>
        <p className="hero3d-stagger text-sm text-[#66615B] mt-2 max-w-2xl mx-auto font-sans-luxury">
          Chiêm ngưỡng trọn vẹn thiết kế thân vuông vát cạnh mạ vàng 18K, chất sáp mịn lì và đối chiếu trực tiếp với ảnh chụp cận cảnh.
        </p>
      </div>

      {/* Main Grid: Left 3D / HD Photo Stage | Right Editorial Customizer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center p-4 sm:p-6 lg:p-8">
        {/* CỘT TRÁI: BUỒNG TRÌNH CHIẾU 3D STUDIO PBR HOẶC ẢNH STUDIO HD */}
        <div
          className={`lg:col-span-7 relative flex flex-col items-center justify-center rounded-2xl border p-2 sm:p-4 min-h-[480px] lg:min-h-[540px] shadow-sm overflow-hidden transition-colors duration-500 ${
            isDarkStage
              ? 'bg-[#0D0B0C] border-[#C5A059]/45'
              : 'bg-[#F4EFE6] border-[#C5A059]/25'
          }`}
        >
          <BorderBeam size={280} duration={8} colorFrom="#C5A059" colorTo="#E8D5C4" borderWidth={1.5} />

          {/* Top Bar: View Mode Toggle (3D 360° <-> Studio HD Photo) & Shade Pill */}
          <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/95 border border-black/[0.08] shadow-sm backdrop-blur-md">
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold transition-all ${
                  viewMode === '3d'
                    ? 'bg-[#121212] text-[#F5E1B9] shadow-sm'
                    : 'text-[#262626] hover:text-[#121212]'
                }`}
              >
                <Box size={12} />
                <span>Xoay 360°</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('studio')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold transition-all ${
                  viewMode === 'studio'
                    ? 'bg-[#121212] text-[#F5E1B9] shadow-sm'
                    : 'text-[#262626] hover:text-[#121212]'
                }`}
              >
                <ImageIcon size={12} />
                <span>Ảnh Cận Cảnh</span>
              </button>
            </div>

            {viewMode === '3d' ? (
              <div className="flex items-center gap-1.5">
                {/* Lighting Preset Selector */}
                <div className="hidden sm:inline-flex items-center gap-0.5 p-1 rounded-full bg-white/95 border border-black/[0.08] shadow-sm backdrop-blur-md">
                  <Sun size={12} className="text-[#C5A059] ml-2 mr-0.5" />
                  {LIGHTING_PRESETS.map((lt) => (
                    <button
                      key={lt.id}
                      type="button"
                      onClick={() => setLightingPreset(lt.id)}
                      className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold transition-all ${
                        lightingPreset === lt.id
                          ? 'bg-[#121212] text-[#F5E1B9]'
                          : 'text-[#66615B] hover:text-[#121212]'
                      }`}
                    >
                      {lt.label}
                    </button>
                  ))}
                </div>

                {/* Unboxing Cap Toggle */}
                <button
                  type="button"
                  onClick={() => setIsCapOpen(!isCapOpen)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 hover:bg-white border border-[#C5A059]/45 text-[#121212] text-xs font-semibold transition-all shadow-sm backdrop-blur-md hover:border-[#C5A059] hover:scale-105 active:scale-95"
                >
                  <Eye size={13} className="text-[#C5A059]" />
                  <span>{isCapOpen ? 'Đậy Nắp Son' : 'Mở Nắp Son'}</span>
                </button>
              </div>
            ) : (
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/95 border border-black/[0.08] text-xs font-semibold text-[#121212] shadow-sm backdrop-blur-md">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: selectedShade.hex }} />
                <span>{selectedShade.code} • {selectedShade.name}</span>
              </span>
            )}
          </div>

          {/* Stage Content */}
          {viewMode === '3d' ? (
            <div className="w-full h-[450px] sm:h-[490px] lg:h-[520px]">
              <HeroLipstick3DViewer
                activeColorHex={selectedShade.hex}
                isCapOpen={isCapOpen}
                finishType={finishType}
                cameraPreset={cameraPreset}
                lightingPreset={lightingPreset}
                twistLevel={twistLevel}
                zoomLevel={zoomLevel}
                scrollProgressRef={scrollProgressRef}
                onModelSourceChange={setModelSource}
                className="w-full h-full"
              />
            </div>
          ) : (
            <div className="w-full h-[450px] sm:h-[490px] lg:h-[520px] flex flex-col items-center justify-center p-6 pt-14 pb-16 relative">
              <div className="relative w-full h-full flex items-center justify-center rounded-xl overflow-hidden bg-[#161312]/5">
                <img
                  src={
                    studioShot === 'macro'
                      ? '/products/ysl-rouge-pur-couture-macro.jpg'
                      : '/products/ysl-rouge-pur-couture-studio.jpg'
                  }
                  alt={
                    studioShot === 'macro'
                      ? 'Ảnh Cận Chất Son YSL Rouge Pur Couture'
                      : 'Ảnh Toàn Cảnh Son Thỏi YSL Rouge Pur Couture 18K'
                  }
                  className="max-h-full max-w-full object-contain rounded-xl shadow-lg transition-transform duration-700 hover:scale-105"
                />
                {/* Subtle shade swatch tag */}
                <div className="absolute top-3 left-3 px-3 py-1.5 rounded-lg bg-[#121212]/80 text-white text-[11px] backdrop-blur-md border border-[#C5A059]/35">
                  Bộ Sưu Tập YSL • Thân Vuông Vàng 18K
                </div>
              </div>
            </div>
          )}

          {/* Bottom Controls */}
          {viewMode === '3d' ? (
            <div className="absolute bottom-3.5 left-3.5 right-3.5 z-20 flex flex-wrap md:flex-nowrap items-center justify-between gap-1.5">
              {/* Tactile Hand-Inspection Controls: Twist-Up Bullet + Zoom */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 border border-black/[0.08] text-[10.5px] font-semibold text-[#121212] backdrop-blur-md shadow-sm shrink-0">
                <label className="inline-flex items-center gap-1.5 cursor-pointer" title="Vặn thỏi son lên / xuống như cầm tay thật">
                  <span className="text-[#66615B] whitespace-nowrap">Vặn son</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={Math.round(twistLevel * 100)}
                    onChange={(e) => {
                      const val = Number(e.target.value) / 100;
                      setTwistLevel(val);
                      if (val > 0.05 && !isCapOpen) setIsCapOpen(true);
                    }}
                    className="w-11 sm:w-12 accent-[#C5A059] cursor-pointer h-1"
                  />
                </label>
                <span className="w-[1px] h-3.5 bg-black/10" aria-hidden="true" />
                <div className="inline-flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
                    className="p-1 rounded-full hover:bg-black/5 text-[#57524C] hover:text-[#121212]"
                    title="Thu nhỏ"
                  >
                    <ZoomOut size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.min(1.55, +(z + 0.15).toFixed(2)))}
                    className="p-1 rounded-full hover:bg-black/5 text-[#57524C] hover:text-[#121212]"
                    title="Phóng to soi vân sáp"
                  >
                    <ZoomIn size={12} />
                  </button>
                  {zoomLevel !== 1 && (
                    <button
                      type="button"
                      onClick={() => setZoomLevel(1)}
                      className="p-1 rounded-full hover:bg-black/5 text-[#C5A059]"
                      title="Đặt lại thu phóng"
                    >
                      <RotateCcw size={11} />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-0.5 p-1 rounded-full bg-white/95 border border-[#C5A059]/30 backdrop-blur-md shadow-md shrink-0">
                <Focus size={12} className="text-[#C5A059] ml-1.5 mr-0.5 hidden sm:inline" />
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
                      className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold whitespace-nowrap transition-all ${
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

              <button
                type="button"
                onClick={handleOpenAR}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#121212] hover:bg-[#262626] text-white text-[11px] font-medium whitespace-nowrap transition-all shadow-md hover:scale-105 active:scale-95 shrink-0"
              >
                <Camera size={12} className="text-[#C5A059]" />
                <span>Thử Màu Son</span>
              </button>
            </div>
          ) : (
            <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 p-1 rounded-full bg-white/95 border border-[#C5A059]/30 backdrop-blur-md shadow-md">
              {[
                { id: 'full', label: 'Toàn Cảnh Vỏ Vuông 18K' },
                { id: 'macro', label: 'Cận Chất Sáp Son' }
              ].map((shot) => (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => setStudioShot(shot.id)}
                  className={`px-3.5 py-1 rounded-full text-[11px] font-semibold transition-all ${
                    studioShot === shot.id
                      ? 'bg-[#121212] text-[#F5E1B9] shadow-sm'
                      : 'text-[#66615B] hover:text-[#121212]'
                  }`}
                >
                  {shot.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* CỘT PHẢI: BẢNG CHỌN SHADE & ĐẶT HÀNG EDITORIAL */}
        <div className="lg:col-span-5 flex flex-col justify-center text-left">
          <div className="hero3d-stagger flex items-center justify-between mb-2">
            <span className="text-xs font-bold tracking-widest uppercase text-[#C5A059]">
              YSL BEAUTÉ PARIS × AURA MALL
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReplayIntro}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#66615B] hover:text-[#121212] bg-white/90 px-2.5 py-0.5 rounded border border-black/[0.08] transition-colors"
                title="Phát lại màn mở đầu thương hiệu"
              >
                <Film size={11} className="text-[#C5A059]" />
                <span>Xem Lại Mở Màn</span>
              </button>
              <span className="inline-flex items-center gap-1 text-xs text-[#66615B] font-semibold bg-white/80 px-2 py-0.5 rounded border border-black/[0.06]">
                <Star size={12} className="fill-[#C5A059] text-[#C5A059]" />
                <span>4.98 (1.4k)</span>
              </span>
            </div>
          </div>

          <h3 className="hero3d-stagger text-xl sm:text-2xl font-serif-luxury font-bold text-[#121212] leading-snug tracking-tight">
            Son Thỏi YSL Rouge Pur Couture Gold Jewel Edition
          </h3>
          <p className="hero3d-stagger text-xs text-[#66615B] mt-1.5 leading-relaxed font-sans-luxury">
            Thân vuông vát cạnh mạ vàng 18K phối đai đen khắc nổi họa tiết trứ danh. Đầu son vát giọt nước chuẩn xác với dưỡng chất ceramide khóa ẩm 16 giờ.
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
              <span>Thử Màu Trực Tiếp</span>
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
