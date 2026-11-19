// frontend/src/features/hero3d/HeroProductShowcaseSection.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ShoppingBag, Eye, Camera, Check, ShieldCheck, Truck, RefreshCw, Star, Flame } from 'lucide-react';
import HeroLipstick3DViewer from './HeroLipstick3DViewer';
import { BorderBeam } from '../../components/ui/border-beam';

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

export default function HeroProductShowcaseSection({
  onAddToCart,
  onOpenTryOn,
  onSelectProduct,
  onAddToast
}) {
  const [selectedShade, setSelectedShade] = useState(HERO_LIPSTICK_SHADES[0]);
  const [finishType, setFinishType] = useState('satin');
  const [isCapOpen, setIsCapOpen] = useState(true);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  // Xử lý thêm vào giỏ hàng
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
      if (onAddToCart) {
        onAddToCart(productPayload, 1);
      }
      if (onAddToast) {
        onAddToast({
          type: 'success',
          message: `Đã thêm ${productPayload.name} vào giỏ hàng thành công!`
        });
      }
      setIsAddingToCart(false);
    }, 400);
  };

  // Xử lý mở AR Virtual Try-On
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
    } else if (onAddToast) {
      onAddToast({
        type: 'info',
        message: `Đang mở buồng soi gương AR thử màu son ${selectedShade.code}...`
      });
    }
  };

  return (
    <section
      id="aura-hero-3d-showcase"
      className="relative my-12 px-4 sm:px-6 lg:px-8 max-w-[1360px] mx-auto select-none rounded-3xl shadow-maison-soft border border-[#C5A059]/25 overflow-hidden bg-[#FAF9F6] text-[#121212]"
    >
      {/* Background Glow Atmospheric Aura */}
      <div className="absolute -top-12 -left-12 w-96 h-96 bg-[#C5A059]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -right-12 w-96 h-96 bg-[#D98880]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Section Badge */}
      <div className="pt-8 pb-4 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 border border-[#C5A059]/30 text-[#121212] text-xs font-semibold tracking-widest uppercase mb-3 shadow-sm backdrop-blur-md">
          <Sparkles size={14} className="text-[#C5A059] animate-pulse" />
          <span>Aura Haute-Couture Masterpiece</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#121212] text-white font-bold">3D PBR</span>
        </div>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif-luxury font-bold text-[#121212] tracking-tight">
          Kiệt Tác Son Thỏi Mạ Vàng Hoàng Gia
        </h2>
        <p className="text-sm text-[#66615B] mt-1.5 max-w-2xl mx-auto font-sans-luxury">
          Trải nghiệm buồng trình diễn 3D thời gian thực độc quyền. Tương tác xoay 360°, đổi màu chất son tức thì và mở nắp khám phá chi tiết trước khi sở hữu.
        </p>
      </div>

      {/* Main Grid: Left 3D Stage | Right Editorial Customizer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center p-4 sm:p-6 lg:p-8">
        
        {/* ========================================================================= */}
        {/* CỘT TRÁI: BUỒNG TRÌNH CHIẾU 3D THREE.JS (7 COLS) */}
        {/* ========================================================================= */}
        <div className="lg:col-span-7 relative flex flex-col items-center justify-center rounded-2xl bg-white border border-black/[0.06] p-2 sm:p-4 min-h-[460px] lg:min-h-[520px] shadow-sm overflow-hidden group">
          
          {/* MagicUI Border Beam - Viền sáng vàng Champagne lướt quanh buồng 3D */}
          <BorderBeam size={260} duration={8} colorFrom="#C5A059" colorTo="#E8D5C4" borderWidth={1.5} />
          
          {/* Subtle Ambient Radial Lighting in Canvas Background */}
          <div
            className="absolute inset-0 pointer-events-none transition-colors duration-700"
            style={{
              background: `radial-gradient(circle at 50% 50%, ${selectedShade.hex}15 0%, rgba(250, 249, 246, 0) 70%)`
            }}
          />

          {/* Top Left Floating Status Badge */}
          <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-black/[0.08] text-xs font-semibold text-[#121212] shadow-sm backdrop-blur-md">
              <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: selectedShade.hex }} />
              <span>{selectedShade.code} • {selectedShade.name}</span>
            </span>
          </div>

          {/* Top Right Unboxing Toggle Button */}
          <div className="absolute top-4 right-4 z-20">
            <button
              onClick={() => setIsCapOpen(!isCapOpen)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-white border border-[#C5A059]/40 text-[#121212] text-xs font-medium transition-all shadow-sm backdrop-blur-md hover:border-[#C5A059] hover:scale-105 active:scale-95"
              title="Nhấn để nhấc mở hoặc đậy nắp son 3D"
            >
              <Eye size={13} className="text-[#C5A059]" />
              <span>{isCapOpen ? 'Đậy Nắp Son' : 'Mở Nắp Son 3D'}</span>
            </button>
          </div>

          {/* Three.js 3D Interactive Canvas Viewer */}
          <div className="w-full h-[420px] sm:h-[460px] lg:h-[490px]">
            <HeroLipstick3DViewer
              activeColorHex={selectedShade.hex}
              isCapOpen={isCapOpen}
              finishType={finishType}
              className="w-full h-full"
            />
          </div>

          {/* Bottom Floating Control Bar */}
          <div className="absolute bottom-4 right-4 z-20 flex items-center gap-2">
            <button
              onClick={handleOpenAR}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#121212] hover:bg-[#262626] text-white text-xs font-medium transition-all shadow-md hover:scale-105 active:scale-95"
            >
              <Camera size={13} className="text-[#C5A059]" />
              <span>Thử Son AR Ngay</span>
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* CỘT PHẢI: BẢNG CHỌN SHADE & ĐẶT HÀNG EDITORIAL (5 COLS) */}
        {/* ========================================================================= */}
        <div className="lg:col-span-5 flex flex-col justify-center text-left">
          
          {/* Brand & Badge */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold tracking-widest uppercase text-[#C5A059]">
              YSL BEAUTÉ PARIS × AURA MALL
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-[#66615B] font-semibold bg-white/80 px-2 py-0.5 rounded border border-black/[0.06]">
              <Star size={12} className="fill-[#C5A059] text-[#C5A059]" />
              <span>4.98 (1.4k đánh giá)</span>
            </span>
          </div>

          {/* Product Title */}
          <h3 className="text-xl sm:text-2xl font-serif-luxury font-bold text-[#121212] leading-snug tracking-tight">
            Son Thỏi YSL Rouge Pur Couture Gold Jewel Edition
          </h3>
          <p className="text-xs text-[#66615B] mt-1.5 leading-relaxed font-sans-luxury">
            Thiết kế thân vỏ mạ vàng trứ danh phối khuyên đai khắc hoa văn tinh xảo. Lõi son vát cạnh giọt nước sắc nét bền màu 16 giờ với dưỡng chất ceramide bảo vệ môi.
          </p>

          {/* Price Box */}
          <div className="flex items-baseline gap-3 my-3.5 p-3.5 rounded-xl bg-white border border-black/[0.06] shadow-sm">
            <span className="text-2xl sm:text-3xl font-bold text-[#121212] tracking-tight">
              950.000 đ
            </span>
            <span className="text-sm text-[#9C9689] line-through">
              1.150.000 đ
            </span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#FAF5EB] text-[#C5A059] border border-[#C5A059]/30">
              Tiết kiệm 17%
            </span>
          </div>

          {/* 1. Shade Palette Selection (5 Màu Son) */}
          <div className="mb-4">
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
                    {/* Color Swatch Circle */}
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

          {/* 2. Texture Finish Selection */}
          <div className="mb-5">
            <span className="block text-xs font-bold text-[#121212] mb-1.5 uppercase tracking-wider">
              HIỆU ỨNG BỀ MẶT VẬT LIỆU (PBR FINISH):
            </span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'satin', label: 'Satin Lụa', sub: 'Căng bóng tự nhiên' },
                { id: 'matte', label: 'Velvet Lì', sub: 'Mịn màng 16h' },
                { id: 'gloss', label: 'Gloss Căng Mọng', sub: 'Dưỡng ẩm collagen' }
              ].map((f) => (
                <button
                  key={f.id}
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

          {/* 3. Action Call to Actions */}
          <div className="flex flex-col sm:flex-row gap-2.5 mb-4">
            <button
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
                  <span>Thêm Vào Giỏ — 950.000 đ</span>
                </>
              )}
            </button>

            <button
              onClick={handleOpenAR}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white hover:bg-[#FAF5EB] border border-[#C5A059] text-[#121212] font-medium text-sm shadow-sm transition-all"
            >
              <Camera size={16} className="text-[#C5A059]" />
              <span>Thử Son AR 60 FPS</span>
            </button>
          </div>

          {/* 4. Luxury Guarantees Footer */}
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-black/[0.06] text-[11px] text-[#66615B]">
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
