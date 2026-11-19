import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Clock, ArrowRight, ShieldCheck, Truck, RefreshCw, Headphones,
  Star, Heart, ShoppingBag, Eye, ChevronLeft, ChevronRight, Check,
  Camera, Calendar, Crown, Flame, Tag, Zap, X
} from 'lucide-react';
import {
  MOCK_PRODUCTS, MOCK_COMBOS, MOCK_BLOG_POSTS, MOCK_CUSTOMER_FEED
} from '../api';
import {
  NumberTicker,
  AnimatedBadge,
  SpringButton,
  StaggerContainer,
  StaggerItem,
  ProductImage,
  Marquee,
  BentoGrid,
  BentoCard,
  ShinyText
} from './ui';
import { HeroProductShowcaseSection } from '../features/hero3d';
import { AUTHORIZED_PARTNERS } from '../lib/brandUtils';

const HERO_SLIDES = [
  {
    id: 1,
    productId: 'PROD-CRW-115',
    brand: 'Estée Lauder',
    title: 'Serum Phục Hồi Đêm Biểu Tượng Toàn Cầu',
    subtitle: 'Công nghệ Chronolux™ độc quyền giúp tối ưu hóa chu kỳ phục hồi đêm tự nhiên, tăng sinh collagen và tái tạo làn da săn chắc rạng rỡ.',
    ctaText: 'Khám phá sản phẩm',
    action: 'product',
    category: 'Serum & Tinh chất',
    price: 2650000,
    originalPrice: 2950000,
    rating: 4.95,
    reviewsCount: '2.8k',
    bgGradient: 'linear-gradient(135deg, #18120b 0%, #2f2113 50%, #120e08 100%)',
    image: '/products/PROD-CRW-115-main.jpg',
    badge: 'Bestseller No. 1 Toàn Cầu'
  },
  {
    id: 2,
    productId: 'PROD-PERFUME-WOMEN-DIOR-JADORE-50ML',
    brand: 'Dior',
    title: 'Dior J\'adore — Nốt Hương Hoàng Gia Pháp',
    subtitle: 'Bản hòa ca tinh tế của hoa ngọc lan tây Comoros, hoa hồng Damascena và hoa nhài Sambac, biểu tượng quyến rũ vượt thời gian.',
    ctaText: 'Khám phá hương thơm',
    action: 'product',
    category: 'Nước hoa Nữ',
    price: 3450000,
    originalPrice: 3850000,
    rating: 5.0,
    reviewsCount: '1.8k',
    bgGradient: 'linear-gradient(135deg, #22190a 0%, #443213 50%, #151006 100%)',
    image: '/products/prod-perfume-women-dior-jadore-50ml-real-1.jpg',
    badge: 'Kiệt Tác Nước Hoa Pháp'
  },
  {
    id: 3,
    productId: 'PROD-CRW-020',
    brand: 'YSL Beaute',
    title: 'YSL The Slim — Đẳng Cấp Thỏi Vàng Couture',
    subtitle: 'Đầu son vuông vắn đột phá giúp viền môi sắc nét, chất son matte mịn như nhung bám màu lâu trôi suốt 16H với độ che phủ đỉnh cao.',
    ctaText: 'Thử màu son AR 60 FPS',
    action: 'tryOn',
    category: 'Son thỏi lì',
    price: 980000,
    originalPrice: 1176000,
    rating: 4.9,
    reviewsCount: '3.2k',
    bgGradient: 'linear-gradient(135deg, #2b0b12 0%, #541624 50%, #1a050b 100%)',
    image: '/products/PROD-CRW-020-main.jpg',
    badge: 'Biểu Tượng Son Lì Paris'
  },
  {
    id: 4,
    productId: 'PROD-CRW-102',
    brand: 'Paula\'s Choice',
    title: 'Paula\'s Choice Clinical 20% Niacinamide',
    subtitle: 'Nồng độ 20% Niacinamide tinh khiết giúp siết chặt lỗ chân lông nở rộng, cải thiện bề mặt da thô sần và làm mờ thâm nám chuẩn y khoa.',
    ctaText: 'Xem chi tiết & Hoạt chất',
    action: 'product',
    category: 'Dược mỹ phẩm',
    price: 1550000,
    originalPrice: 1750000,
    rating: 4.85,
    reviewsCount: '1.4k',
    bgGradient: 'linear-gradient(135deg, #091724 0%, #122e48 50%, #061019 100%)',
    image: '/products/PROD-CRW-102-main.jpg',
    badge: 'Dược Mỹ Phẩm Chuẩn Y Khoa'
  }
];

const FEATURED_CATS = [
  { name: 'Serum & Tinh chất', icon: '💧', count: '124 sp', img: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=200&auto=format&fit=crop&q=80' },
  { name: 'Sữa rửa mặt', icon: '🫧', count: '96 sp', img: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=200&auto=format&fit=crop&q=80' },
  { name: 'Chống nắng', icon: '☀️', count: '82 sp', img: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=200&auto=format&fit=crop&q=80' },
  { name: 'Son môi lì', icon: '💄', count: '145 sp', img: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=200&auto=format&fit=crop&q=80' },
  { name: 'Kem dưỡng ẩm', icon: '🧴', count: '110 sp', img: 'https://images.unsplash.com/photo-1608248597359-33568c07d30f?w=200&auto=format&fit=crop&q=80' },
  { name: 'Trị mụn & Thâm', icon: '🌿', count: '78 sp', img: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=200&auto=format&fit=crop&q=80' },
  { name: 'Nước hoa Pháp', icon: '🌸', count: '65 sp', img: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=200&auto=format&fit=crop&q=80' },
  { name: 'TPCN Collagen', icon: '💊', count: '48 sp', img: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=200&auto=format&fit=crop&q=80' }
];

export default function HomeView({
  onSelectProduct,
  onAddToCart,
  onOpenQuickView,
  onToggleWishlist,
  wishlistIds = [],
  onAddToCompare,
  onNavigateCatalog,
  onNavigateBrandStore,
  onNavigateCategory,
  onNavigateCombos,
  onOpenQuiz,
  skinType = 'COMBINATION',
  onOpenTryOn,
  onOpenSkinScanner,
  onOpenBeautyPass,
  onNavigateRoutine,
  onAddToast
}) {
  // Hero Slider
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isSlidePaused, setIsSlidePaused] = useState(false);

  // Flash Sale Countdown
  const [timeLeft, setTimeLeft] = useState({ hours: 2, minutes: 14, seconds: 35 });

  // Tab Selection
  const [activeTab, setActiveTab] = useState('bestseller'); // 'new' | 'bestseller' | 'foryou'

  // Photo Review Modal
  const [activeFeedItem, setActiveFeedItem] = useState(null);

  // Skincare Guide Blog Modals
  const [selectedBlogPost, setSelectedBlogPost] = useState(null);
  const [isAllPostsOpen, setIsAllPostsOpen] = useState(false);
  const [blogFilterCategory, setBlogFilterCategory] = useState('Tất cả');

  // Slide autoplay
  useEffect(() => {
    if (isSlidePaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isSlidePaused]);

  // Flash sale clock tick
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 2, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const flashSaleItems = MOCK_PRODUCTS.filter((p) => p.isFlashSale);

  const tabbedProducts = (() => {
    if (activeTab === 'new') {
      return [...MOCK_PRODUCTS].reverse();
    }
    if (activeTab === 'foryou') {
      return MOCK_PRODUCTS.filter((p) => p.targetSkinTypes.includes(skinType));
    }
    return MOCK_PRODUCTS;
  })();

  return (
    <div style={{ marginTop: '16px' }}>
      {/* VÙNG A: HERO SLIDER (Staggered Reveal & Ken Burns Scale) */}
      <motion.section
        initial={{ opacity: 0, scale: 1.02 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        onMouseEnter={() => setIsSlidePaused(true)}
        onMouseLeave={() => setIsSlidePaused(false)}
        style={{
          position: 'relative',
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          marginBottom: '36px',
          boxShadow: 'var(--shadow-md)'
        }}
      >
        <div style={{ position: 'relative', minHeight: '460px', display: 'flex', alignItems: 'center' }}>
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = currentSlide === idx;
            return (
              <div
                key={slide.id}
                style={{
                  position: isActive ? 'relative' : 'absolute',
                  inset: 0,
                  opacity: isActive ? 1 : 0,
                  pointerEvents: isActive ? 'auto' : 'none',
                  transition: 'opacity 500ms ease',
                  background: slide.bgGradient,
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '44px 56px',
                  width: '100%'
                }}
              >
                <div style={{ flex: 1, zIndex: 2, maxWidth: '580px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
                    <span
                      className="badge-pill badge-neutral"
                      style={{
                        background: 'rgba(255,255,255,0.15)',
                        color: '#ffffff',
                        border: 'none'
                      }}
                    >
                      ✨ {slide.badge}
                    </span>
                  </div>

                  <h2
                    className="font-serif-luxury"
                    style={{
                      fontSize: '42px',
                      fontWeight: 700,
                      lineHeight: 1.15,
                      letterSpacing: '-0.02em',
                      marginBottom: '14px'
                    }}
                  >
                    {slide.title}
                  </h2>
                  <p
                    className="font-sans-luxury"
                    style={{
                      fontSize: '15px',
                      color: 'rgba(255,255,255,0.85)',
                      lineHeight: 1.5,
                      marginBottom: '22px',
                      fontWeight: 300
                    }}
                  >
                    {slide.subtitle}
                  </p>

                  {/* CTA */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '22px' }}>
                    <SpringButton
                      variant="rose"
                      size="md"
                      onClick={() => {
                        if (slide.action === 'tryOn' && onOpenTryOn) {
                          onOpenTryOn();
                        } else {
                          const prod = MOCK_PRODUCTS.find((p) => p.id === slide.productId);
                          if (prod && onSelectProduct) {
                            onSelectProduct(prod);
                          } else {
                            onNavigateCatalog();
                          }
                        }
                      }}
                      className="shadow-md font-bold"
                    >
                      <span>{slide.ctaText}</span>
                      <ArrowRight size={15} />
                    </SpringButton>

                    {slide.action === 'tryOn' && (
                      <button
                        type="button"
                        onClick={() => {
                          const prod = MOCK_PRODUCTS.find((p) => p.id === slide.productId);
                          if (prod && onSelectProduct) onSelectProduct(prod);
                        }}
                        style={{
                          background: 'rgba(255, 255, 255, 0.12)',
                          border: '1px solid rgba(255, 255, 255, 0.3)',
                          color: '#FFFFFF',
                          padding: '10px 18px',
                          borderRadius: '999px',
                          fontSize: '13px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}
                        className="hover:bg-white/20"
                      >
                        Xem chi tiết thỏi son
                      </button>
                    )}
                  </div>

                  {/* Trust Metrics Counter (Haute Couture Champagne Gold) */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '24px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.15)', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '20px', fontWeight: 800, color: '#C5A059' }}>
                        <NumberTicker value={154} suffix="+" />
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.95)', letterSpacing: '0.02em' }}>Sản phẩm chính hãng</span>
                    </div>
                    <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.15)' }} />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '20px', fontWeight: 800, color: '#C5A059' }}>
                        <NumberTicker value={100} suffix="%" />
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.95)', letterSpacing: '0.02em' }}>Kiểm định CBMP Bộ Y Tế</span>
                    </div>
                    <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.15)' }} />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '20px', fontWeight: 800, color: '#C5A059' }}>
                        <NumberTicker value={200} suffix="%" />
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.95)', letterSpacing: '0.02em' }}>Cam kết hoàn tiền</span>
                    </div>
                  </div>
                </div>

                {/* Hero Product Showcase Pedestal Card */}
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    position: 'relative'
                  }}
                  className="hero-image-wrap"
                >
                  <motion.div
                    key={slide.id}
                    initial={{ scale: 0.95, opacity: 0.7 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    onClick={() => {
                      const prod = MOCK_PRODUCTS.find((p) => p.id === slide.productId);
                      if (prod && onSelectProduct) onSelectProduct(prod);
                      else onNavigateCatalog();
                    }}
                    style={{
                      width: '350px',
                      height: '350px',
                      background: '#FFFFFF',
                      borderRadius: '24px',
                      padding: '22px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      cursor: 'pointer',
                      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(197, 160, 89, 0.35)'
                    }}
                    className="group/herocard hover:scale-[1.02] transition-transform duration-300"
                    title={`Bấm xem chi tiết ${slide.title}`}
                  >
                    {/* Header inside Card: Brand & Rating */}
                    <div
                      style={{
                        position: 'absolute',
                        top: '16px',
                        left: '18px',
                        right: '18px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        zIndex: 2
                      }}
                    >
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 800,
                          letterSpacing: '0.08em',
                          textTransform: 'uppercase',
                          color: '#121212',
                          background: 'rgba(242, 240, 235, 0.95)',
                          padding: '4px 10px',
                          borderRadius: '999px',
                          border: '1px solid rgba(0,0,0,0.06)'
                        }}
                      >
                        {slide.brand}
                      </span>
                      <span
                        style={{
                          fontSize: '12px',
                          fontWeight: 700,
                          color: '#C5A059',
                          background: '#121212',
                          padding: '4px 10px',
                          borderRadius: '999px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '3px'
                        }}
                      >
                        ★ {slide.rating}
                      </span>
                    </div>

                    {/* Centered Authentic Product Packshot */}
                    <img
                      src={slide.image}
                      alt={slide.title}
                      style={{
                        width: '230px',
                        height: '230px',
                        objectFit: 'contain',
                        filter: 'drop-shadow(0 15px 25px rgba(0,0,0,0.12))',
                        transition: 'transform 0.4s ease'
                      }}
                      className="group-hover/herocard:scale-105"
                    />

                    {/* Footer Price Pill at Bottom */}
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '16px',
                        background: 'linear-gradient(135deg, #121212 0%, #222222 100%)',
                        color: '#FAF9F6',
                        padding: '6px 16px',
                        borderRadius: '999px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        boxShadow: '0 8px 16px rgba(0,0,0,0.25)',
                        border: '1px solid rgba(197, 160, 89, 0.4)',
                        zIndex: 2
                      }}
                    >
                      <span style={{ fontSize: '13px', fontWeight: 800, color: '#E2C582' }}>
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(slide.price)}
                      </span>
                      {slide.originalPrice && (
                        <span style={{ fontSize: '11px', textDecoration: 'line-through', opacity: 0.6 }}>
                          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(slide.originalPrice)}
                        </span>
                      )}
                      <span style={{ fontSize: '11px', fontWeight: 600, color: '#FAF9F6', marginLeft: '2px' }}>
                        Xem ngay →
                      </span>
                    </div>
                  </motion.div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Controls */}
        <button
          onClick={() => setCurrentSlide((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1))}
          style={{
            position: 'absolute',
            top: '50%',
            left: '20px',
            transform: 'translateY(-50%)',
            background: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(4px)',
            color: '#ffffff',
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10,
            border: 'none',
            cursor: 'pointer'
          }}
        >
          <ChevronLeft size={22} />
        </button>

        <button
          onClick={() => setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
          style={{
            position: 'absolute',
            top: '50%',
            right: '20px',
            transform: 'translateY(-50%)',
            background: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(4px)',
            color: '#ffffff',
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10,
            border: 'none',
            cursor: 'pointer'
          }}
        >
          <ChevronRight size={22} />
        </button>

        {/* Dots */}
        <div style={{ position: 'absolute', bottom: '18px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '8px', zIndex: 10 }}>
          {HERO_SLIDES.map((_, i) => (
            <div
              key={i}
              onClick={() => setCurrentSlide(i)}
              style={{
                width: currentSlide === i ? '24px' : '8px',
                height: '8px',
                borderRadius: '9999px',
                background: currentSlide === i ? '#ffffff' : 'rgba(255,255,255,0.4)',
                cursor: 'pointer',
                transition: 'all 200ms ease'
              }}
            />
          ))}
        </div>
      </motion.section>

      {/* VÙNG B: DẢI CAM KẾT (USP BAR) */}
      <section style={{ marginBottom: '40px' }}>
        <StaggerContainer
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '16px'
          }}
        >
          {[
            { icon: <ShieldCheck size={20} style={{ color: '#C5A059' }} />, title: 'Hàng Chính Hãng 100%', desc: 'Cam kết 200% kiểm định Bộ Y Tế' },
            { icon: <Truck size={20} style={{ color: '#C5A059' }} />, title: 'Giao Nhanh Concierge 2H', desc: 'Đóng gói hộp quà thắt nơ lụa cao cấp' },
            { icon: <RefreshCw size={20} style={{ color: '#C5A059' }} />, title: 'Đặc Quyền Đổi Trả 7 Ngày', desc: 'Thủ tục hoàn tiền bảo mật & nhanh chóng' },
            { icon: <Headphones size={20} style={{ color: '#C5A059' }} />, title: 'Dược Sĩ Da Liễu Cao Cấp', desc: 'Phân tích hoạt chất INCI & Routine 28 ngày' }
          ].map((usp, idx) => (
            <StaggerItem key={idx}>
              <div
                className="squircle-card"
                style={{
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  background: 'var(--canvas-soft)',
                  border: '1px solid var(--hairline-soft)'
                }}
              >
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    background: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: 'var(--shadow-sm)',
                    flexShrink: 0
                  }}
                >
                  {usp.icon}
                </div>
                <div>
                  <h4 style={{ fontSize: '13px', fontWeight: 650, marginBottom: '2px' }}>{usp.title}</h4>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{usp.desc}</p>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* VÙNG B1.5: KIỆT TÁC 3D SON THỎI HOÀNG GIA (THREE.JS PBR 360°) */}
      <HeroProductShowcaseSection
        onAddToCart={onAddToCart}
        onOpenTryOn={onOpenTryOn}
        onAddToast={onAddToast}
      />

      {/* VÙNG B2: BENTO GRID HỆ SINH THÁI CÔNG NGHỆ LÀM ĐẸP BEAUTY-TECH QUỐC TẾ */}
      <section style={{ marginBottom: '48px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(236,72,153,0.1)', color: '#db2777', padding: '4px 12px', borderRadius: '14px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', marginBottom: '6px' }}>
              <Sparkles size={13} className="text-amber-500" /> Aura Beauty-Tech™ Innovation Suite
            </div>
            <h3 style={{ fontSize: '24px', fontWeight: 850, margin: 0, color: 'var(--ink)' }}>
              Trải Nghiệm Làm Đẹp Đột Phá Chuẩn Quốc Tế
            </h3>
          </div>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Bố cục Asymmetrical Bento Grid • MediaPipe 3D • AI Deep Learning
          </span>
        </div>

        <BentoGrid className="auto-rows-[19rem]">
          {/* Card 1 (Col Span 2): AR Virtual Try-On 60 FPS */}
          <BentoCard
            name="Buồng Thử Son & Cushion AR 60 FPS"
            description="Ứng dụng MediaPipe nhận diện 478 điểm lưới 3D khuôn mặt, tái hiện lớp son môi satin/lì và cushion căng bóng thời gian thực qua Webcam."
            cta="Thử màu trực tiếp trên gương AR"
            badge="✨ Độc Quyền 478 Mesh 3D"
            badgeClassName="bg-rose-500/25 text-rose-100 border-rose-400/50 font-bold"
            iconClassName="bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-500/40 border border-rose-300/40"
            titleClassName="text-white group-hover:text-rose-200"
            descriptionClassName="text-rose-50/90 font-normal"
            ctaClassName="text-rose-300 group-hover:text-white font-bold tracking-wider"
            Icon={Sparkles}
            onClick={() => onOpenTryOn && onOpenTryOn()}
            className="md:col-span-2 bg-gradient-to-br from-[#1b0512] via-[#2f0820] to-[#12020b] border-rose-500/50 hover:border-rose-400 hover:shadow-2xl hover:shadow-rose-950/60"
            background={
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-rose-500/35 via-rose-900/10 to-transparent opacity-90" />
            }
          />

          {/* Card 2 (Col Span 1): AI Skin Scanner */}
          <BentoCard
            name="AI Face Skin Scanner"
            description="Chụp ảnh phân tích 5 chỉ số biểu bì da liễu: bã nhờn, mụn ẩn, thâm sạm và hàng rào lipid chuẩn y khoa."
            cta="Quét & chấm điểm da"
            badge="🔍 AI Vision Scanner"
            badgeClassName="bg-emerald-500/25 text-emerald-100 border-emerald-400/50 font-bold"
            iconClassName="bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/40 border border-emerald-300/40"
            titleClassName="text-white group-hover:text-emerald-200"
            descriptionClassName="text-emerald-50/90 font-normal"
            ctaClassName="text-emerald-300 group-hover:text-white font-bold tracking-wider"
            Icon={Camera}
            onClick={() => onOpenSkinScanner && onOpenSkinScanner()}
            className="md:col-span-1 bg-gradient-to-br from-[#021811] via-[#062c20] to-[#01100b] border-emerald-500/50 hover:border-emerald-400 hover:shadow-2xl hover:shadow-emerald-950/60"
            background={
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-emerald-500/35 via-emerald-900/10 to-transparent opacity-90" />
            }
          />

          {/* Card 3 (Col Span 1): Beauty Pass VIP */}
          <BentoCard
            name="Aura Beauty Pass™ VIP"
            description="Hệ thống 4 hạng thẻ hội viên Silver, Gold, Platinum, Diamond. Hoàn tiền tích điểm và nhận hộp quà sinh nhật."
            cta="Xem đặc quyền hạng thẻ"
            badge="👑 VIP Loyalty Club"
            badgeClassName="bg-amber-500/25 text-amber-100 border-amber-400/50 font-bold"
            iconClassName="bg-gradient-to-br from-amber-500 to-yellow-600 text-white shadow-lg shadow-amber-500/40 border border-amber-300/40"
            titleClassName="text-white group-hover:text-amber-200"
            descriptionClassName="text-amber-50/90 font-normal"
            ctaClassName="text-amber-300 group-hover:text-white font-bold tracking-wider"
            Icon={Crown}
            onClick={() => onOpenBeautyPass && onOpenBeautyPass()}
            className="md:col-span-1 bg-gradient-to-br from-[#1a1102] via-[#2d1e05] to-[#100a01] border-amber-500/50 hover:border-amber-400 hover:shadow-2xl hover:shadow-amber-950/60"
            background={
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-amber-500/35 via-amber-900/10 to-transparent opacity-90" />
            }
          />

          {/* Card 4 (Col Span 2): Routine 28 Ngày & Cảnh Báo Xung Đột */}
          <BentoCard
            name="Lịch Trình Routine 28 Ngày & Cảnh Báo Xung Đột Hoạt Chất"
            description="Lập chu trình bôi thoa Sáng/Tối cá nhân hóa theo chu kỳ thay da sinh học, tự động phát hiện xung đột cấm kỵ giữa BHA, Retinol và Vitamin C."
            cta="Xem phác đồ chu trình da liễu"
            badge="🧬 Dermatology Science"
            badgeClassName="bg-sky-500/25 text-sky-100 border-sky-400/50 font-bold"
            iconClassName="bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/40 border border-sky-300/40"
            titleClassName="text-white group-hover:text-sky-200"
            descriptionClassName="text-sky-50/90 font-normal"
            ctaClassName="text-sky-300 group-hover:text-white font-bold tracking-wider"
            Icon={Calendar}
            onClick={() => onNavigateRoutine && onNavigateRoutine()}
            className="md:col-span-2 bg-gradient-to-br from-[#031229] via-[#08224d] to-[#020b18] border-sky-500/50 hover:border-sky-400 hover:shadow-2xl hover:shadow-sky-950/60"
            background={
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-sky-500/35 via-sky-900/10 to-transparent opacity-90" />
            }
          />
        </BentoGrid>
      </section>


      <section style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <div>
            <h3 style={{ fontSize: '20px', fontWeight: 700 }}>Danh Mục Nổi Bật</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Khám phá các dòng mỹ phẩm chăm sóc toàn diện</p>
          </div>
          <button onClick={() => onNavigateCatalog()} className="btn-pill-soft">
            Tất cả danh mục →
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
            gap: '16px'
          }}
          className="featured-cats-grid"
        >
          {FEATURED_CATS.map((cat, idx) => (
            <div
              key={idx}
              onClick={() => onNavigateCategory(cat.name)}
              className="squircle-card"
              style={{
                padding: '18px 12px',
                textAlign: 'center',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                background: 'var(--canvas)'
              }}
            >
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  background: 'var(--canvas-soft)',
                  border: '1px solid var(--hairline-soft)'
                }}
              >
                <img src={cat.img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: 650, lineHeight: 1.3 }}>{cat.name}</h4>
                <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>{cat.count}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* VÙNG D: FLASH SALE GIỜ VÀNG */}
      <section
        style={{
          background: 'var(--canvas-soft)',
          border: '1px solid var(--hairline)',
          borderRadius: 'var(--radius-lg)',
          padding: '28px',
          marginBottom: '40px'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '20px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '24px' }}>⚡</span>
              <h3 style={{ fontSize: '22px', fontWeight: 750, letterSpacing: '-0.01em' }}>
                FLASH SALE GIỜ VÀNG
              </h3>
            </div>
            <span className="badge-pill badge-neutral" style={{ background: '#ffffff', color: 'var(--ink)' }}>
              Khung giờ: 12:00 – 14:00
            </span>

            {/* Live Countdown Clock */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={16} style={{ color: '#f43f5e' }} />
              <div style={{ display: 'flex', gap: '4px', fontSize: '13px', fontWeight: 700 }}>
                <span style={{ background: 'var(--ink)', color: '#ffffff', padding: '3px 8px', borderRadius: '6px' }}>
                  {String(timeLeft.hours).padStart(2, '0')}
                </span>
                <span>:</span>
                <span style={{ background: 'var(--ink)', color: '#ffffff', padding: '3px 8px', borderRadius: '6px' }}>
                  {String(timeLeft.minutes).padStart(2, '0')}
                </span>
                <span>:</span>
                <span style={{ background: 'var(--ink)', color: '#ffffff', padding: '3px 8px', borderRadius: '6px' }}>
                  {String(timeLeft.seconds).padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>

          <button onClick={() => onNavigateCatalog()} className="btn-pill-soft" style={{ background: '#ffffff' }}>
            Xem tất cả ưu đãi →
          </button>
        </div>

        {/* Flash Sale Cards Grid */}
        <StaggerContainer
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '20px'
          }}
        >
          {flashSaleItems.map((prod) => {
            const soldPercent = Math.min(100, Math.round((prod.flashSaleSold / prod.flashSaleTotal) * 100));
            const isSoldOut = soldPercent >= 100;

            return (
              <StaggerItem key={prod.id}>
                <div
                  className="squircle-card"
                  onClick={() => onSelectProduct(prod)}
                  style={{
                    background: '#ffffff',
                    opacity: isSoldOut ? 0.6 : 1,
                    cursor: 'pointer'
                  }}
                >
                <div className="product-card-img-wrap" onClick={() => onSelectProduct(prod)} style={{ cursor: 'pointer' }}>
                  <ProductImage src={prod.images?.[0] || prod.image || prod.imageUrl} images={prod.images} alt={prod.name} brand={prod.brand} productName={prod.name} onClick={() => onSelectProduct(prod)} />
                  <span className="badge-pill badge-sale" style={{ position: 'absolute', top: '10px', left: '10px' }}>
                    -{Math.round(((prod.flashSaleOriginal - prod.flashSalePrice) / prod.flashSaleOriginal) * 100)}%
                  </span>
                  {isSoldOut && (
                    <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', fontWeight: 700 }}>
                      ĐÃ HẾT SUẤT
                    </div>
                  )}
                </div>

                <div style={{ padding: '16px' }}>
                  <p style={{ fontSize: '12.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>
                    {prod.brand}
                  </p>
                  <h4
                    onClick={() => onSelectProduct(prod)}
                    style={{
                      fontSize: '14px',
                      fontWeight: 650,
                      lineHeight: 1.35,
                      marginBottom: '8px',
                      cursor: 'pointer',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}
                  >
                    {prod.name}
                  </h4>

                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '10px' }}>
                    <span style={{ fontSize: '16px', fontWeight: 750, color: '#f43f5e' }}>
                      {prod.flashSalePrice.toLocaleString('vi-VN')} đ
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                      {prod.flashSaleOriginal.toLocaleString('vi-VN')} đ
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                      <span>Đã bán {prod.flashSaleSold}/{prod.flashSaleTotal}</span>
                      <span>{soldPercent}%</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: '#e5e7eb', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div style={{ width: `${soldPercent}%`, height: '100%', background: '#f43f5e' }} />
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddToCart(prod, prod.variants?.[0] || { price: prod.price ?? 0, name: prod.name });
                    }}
                    disabled={isSoldOut}
                    className="btn-pill-primary"
                    style={{ width: '100%', padding: '8px', fontSize: '12px' }}
                  >
                    {isSoldOut ? 'Hết hàng' : 'Mua ngay'}
                  </button>
                </div>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerContainer>
    </section>

      {/* VÙNG E: SẢN PHẨM THEO TAB */}
      <section style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '22px' }}>
          <div>
            <h3 style={{ fontSize: '22px', fontWeight: 750 }}>Bộ Sưu Tập Tuyển Chọn</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Cập nhật các sản phẩm hot nhất theo xu hướng làm đẹp</p>
          </div>

          {/* Spring Segmented Tab Control */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              position: 'relative',
              background: '#f1f5f9',
              padding: '4px',
              borderRadius: '9999px',
              border: '1px solid #e2e8f0'
            }}
          >
            {[
              { id: 'bestseller', label: 'Bán Chạy Nhất' },
              { id: 'new', label: 'Mới Về' },
              { id: 'foryou', label: '✨ Dành Cho Da Bạn' }
            ].map((t) => {
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  style={{
                    position: 'relative',
                    padding: '8px 20px',
                    fontSize: '13px',
                    fontWeight: 700,
                    borderRadius: '9999px',
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    userSelect: 'none',
                    outline: 'none',
                    color: isActive ? '#ffffff' : '#475569',
                    zIndex: 2,
                    transition: 'color 150ms ease'
                  }}
                >
                  {isActive && (
                    <motion.div
                      layoutId="home-curated-tab-indicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundColor: '#0f172a',
                        borderRadius: '9999px',
                        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.25)',
                        zIndex: -1
                      }}
                    />
                  )}
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4x2 Product Cards Grid with Spring AnimatePresence & 3D Lift */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '20px',
              marginBottom: '24px'
            }}
          >
            {tabbedProducts.slice(0, 16).map((prod) => {
              const isWish = wishlistIds.includes(prod.id);
              return (
                <motion.div
                  key={prod.id}
                  className="squircle-card"
                  onClick={() => onSelectProduct(prod)}
                  whileHover={{ y: -5, scale: 1.01 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 25 }}
                  style={{
                    position: 'relative',
                    background: '#ffffff',
                    borderRadius: '16px',
                    border: '1px solid #e2e8f0',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    cursor: 'pointer'
                  }}
                >
                <div className="product-card-img-wrap" onClick={() => onSelectProduct(prod)} style={{ cursor: 'pointer' }}>
                  <ProductImage
                    src={prod.images?.[0] || prod.image || prod.imageUrl}
                    images={prod.images}
                    alt={prod.name}
                    brand={prod.brand}
                    productName={prod.name}
                    onClick={() => onSelectProduct(prod)}
                  />

                  {/* Badges */}
                  <div style={{ position: 'absolute', top: '10px', left: '10px', display: 'flex', flexDirection: 'column', gap: '4px', zIndex: 2 }}>
                    {prod.badges?.slice(0, 2).map((b, bIdx) => (
                      <span
                        key={bIdx}
                        className={`badge-pill ${b.includes('%') ? 'badge-sale' : b === 'Mới' ? 'badge-blue' : 'badge-gold'}`}
                      >
                        {b}
                      </span>
                    ))}
                    {(prod.vtoConfig?.supported || (prod.category && (prod.category.toLowerCase().includes('son') || prod.category.toLowerCase().includes('má') || prod.category.toLowerCase().includes('nền') || prod.category.toLowerCase().includes('mắt') || prod.category.toLowerCase().includes('makeup')))) && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onOpenTryOn) onOpenTryOn(prod);
                        }}
                        className="badge-pill"
                        style={{
                          background: 'linear-gradient(135deg, #e11d48, #f43f5e)',
                          color: '#ffffff',
                          border: 'none',
                          cursor: 'pointer',
                          fontWeight: 700,
                          fontSize: '12px',
                          padding: '3px 8px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          boxShadow: '0 2px 8px rgba(225,29,72,0.35)'
                        }}
                      >
                        ✨ Thử Màu AR
                      </button>
                    )}
                  </div>

                  {/* Wishlist Heart */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist(prod.id);
                    }}
                    style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      background: 'rgba(255, 255, 255, 0.85)',
                      backdropFilter: 'blur(4px)',
                      color: isWish ? '#f43f5e' : 'var(--ink)',
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: 'var(--shadow-sm)'
                    }}
                  >
                    <Heart size={16} fill={isWish ? '#f43f5e' : 'none'} />
                  </button>

                  {/* Hover Quick Actions */}
                  <div className="product-card-hover-actions">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenQuickView(prod);
                      }}
                      className="btn-pill-soft"
                      style={{
                        flex: 1,
                        padding: '9px 12px',
                        fontSize: '13.5px',
                        fontWeight: 650,
                        background: '#ffffff',
                        color: '#0f172a',
                        border: '1.5px solid #cbd5e1'
                      }}
                    >
                      <Eye size={14} /> Xem nhanh
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToCart(prod, prod.variants?.[0] || { price: prod.price ?? 0, name: prod.name });
                      }}
                      className="btn-pill-primary"
                      style={{
                        flex: 1,
                        padding: '9px 12px',
                        fontSize: '13.5px',
                        fontWeight: 650,
                        background: '#0f172a',
                        color: '#ffffff'
                      }}
                    >
                      <ShoppingBag size={14} /> Thêm giỏ
                    </button>
                  </div>
                </div>

                <div style={{ padding: '16px' }}>
                  <p style={{ fontSize: '12.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '4px' }}>
                    {prod.brand}
                  </p>
                  <h4
                    onClick={() => onSelectProduct(prod)}
                    style={{
                      fontSize: '14px',
                      fontWeight: 650,
                      lineHeight: 1.35,
                      marginBottom: '8px',
                      cursor: 'pointer',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}
                  >
                    {prod.name}
                  </h4>

                  {/* Rating & Sold count */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', color: '#f59e0b' }}>
                      <Star size={12} fill="#f59e0b" />
                    </div>
                    <span style={{ fontSize: '12px', fontWeight: 600 }}>{prod.rating || 4.9}</span>
                    <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>({prod.reviewCount || 100})</span>
                    <span style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginLeft: 'auto' }}>
                      Đã bán {prod.soldCount > 1000 ? `${(prod.soldCount / 1000).toFixed(1)}k` : prod.soldCount}
                    </span>
                  </div>

                  {/* Price */}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                    <span style={{ fontSize: '16px', fontWeight: 750, color: 'var(--ink)' }}>
                      {(prod.variants?.[0]?.price ?? prod.price ?? 0).toLocaleString('vi-VN')} đ
                    </span>
                    {(prod.variants?.[0]?.originalPrice || prod.originalPrice) && (
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                        {(prod.variants?.[0]?.originalPrice || prod.originalPrice).toLocaleString('vi-VN')} đ
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
          </motion.div>
        </AnimatePresence>

        <div style={{ textAlign: 'center' }}>
          <button
            onClick={() => onNavigateCatalog()}
            className="btn-pill-outline"
            style={{ padding: '12px 32px', fontSize: '14px' }}
          >
            Xem tất cả {tabbedProducts.length} sản phẩm chính hãng →
          </button>
        </div>
      </section>

      {/* VÙNG F: MARQUEE THƯƠNG HIỆU HAUTE COUTURE */}
      <section style={{ marginBottom: '48px', padding: '28px 0', borderTop: '1px solid rgba(0,0,0,0.06)', borderBottom: '1px solid rgba(0,0,0,0.06)', background: '#FAF9F6' }}>
        <p style={{ textAlign: 'center', fontSize: '11px', fontWeight: 600, color: '#C5A059', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '16px' }} className="font-sans-luxury">
          HỆ THỐNG ĐỐI TÁC ỦY QUYỀN HAUTE BEAUTÉ PARIS & GLOBAL
        </p>
        <Marquee pauseOnHover repeat={4} className="py-2 [--duration:35s]">
          {AUTHORIZED_PARTNERS.map((partner, idx) => (
            <div
              key={idx}
              onClick={() => {
                if (onNavigateBrandStore) {
                  onNavigateBrandStore(partner.brand);
                } else if (onNavigateCatalog) {
                  onNavigateCatalog();
                }
              }}
              style={{
                fontSize: '15px',
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#66615B',
                opacity: 0.7,
                cursor: 'pointer',
                transition: 'all 240ms cubic-bezier(0.16, 1, 0.3, 1)',
                padding: '6px 16px',
                borderRadius: '9999px',
                display: 'inline-flex',
                alignItems: 'center'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '1';
                e.currentTarget.style.color = '#121212';
                e.currentTarget.style.background = '#ffffff';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.05)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '0.7';
                e.currentTarget.style.color = '#66615B';
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.boxShadow = 'none';
              }}
              title={`Xem gian hàng chính hãng ${partner.brand} (${partner.country})`}
            >
              {partner.label}
            </div>
          ))}
        </Marquee>
      </section>

      {/* VÙNG G: BANNER QUIZ TƯ VẤN DA */}
      <section
        style={{
          background: 'linear-gradient(135deg, #091e3a 0%, #173d6e 100%)',
          color: '#ffffff',
          borderRadius: 'var(--radius-lg)',
          padding: '40px',
          marginBottom: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '24px'
        }}
      >
        <div style={{ maxWidth: '540px' }}>
          <span className="badge-pill badge-neutral" style={{ background: 'rgba(255,255,255,0.15)', color: '#ffffff', border: 'none', marginBottom: '12px' }}>
            🔬 Trợ Lý Khoa Học Da Liễu
          </span>
          <h3 style={{ fontSize: '26px', fontWeight: 750, lineHeight: 1.25, marginBottom: '10px' }}>
            Tìm Routine Hợp Với Làn Da Của Bạn Trong 1 Phút
          </h3>
          <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.85)', lineHeight: 1.5, marginBottom: '20px' }}>
            Làm bài trắc nghiệm nhanh 4 câu hỏi để AI phân tích tình trạng da, lọc bỏ các hoạt chất dễ gây kích ứng và đề xuất chu trình dưỡng da tối ưu nhất.
          </p>
          <button
            onClick={onOpenQuiz}
            className="btn-pill-primary"
            style={{ background: '#ffffff', color: '#141414', padding: '12px 28px', fontSize: '14px' }}
          >
            Làm bài trắc nghiệm ngay <Sparkles size={16} />
          </button>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.08)', padding: '24px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.15)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <span style={{ fontSize: '24px' }}>✨</span>
            <div>
              <p style={{ fontSize: '13px', fontWeight: 700 }}>Hồ Sơ Hiện Tại Của Bạn</p>
              <p style={{ fontSize: '12px', color: '#93c5fd' }}>
                {skinType === 'OILY' ? 'Da Dầu' : skinType === 'DRY' ? 'Da Khô' : skinType === 'SENSITIVE' ? 'Da Nhạy Cảm' : 'Da Hỗn Hợp'}
              </p>
            </div>
          </div>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.4 }}>
            Đã lọc 14 thành phần có nguy cơ gây bít tắc lỗ chân lông cao.
          </p>
        </div>
      </section>

      {/* VÙNG H: BỘ SƯU TẬP / COMBO ROUTINE */}
      <section style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '22px', fontWeight: 750 }}>Combo Routine Toàn Diện</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Tiết kiệm hơn khi mua theo chu trình hoàn chỉnh</p>
          </div>
          <button onClick={onNavigateCombos} className="btn-pill-soft">
            Xem tất cả combo →
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          {MOCK_COMBOS.map((combo) => (
            <div
              key={combo.id}
              className="squircle-card"
              style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
            >
              <div style={{ position: 'relative', height: '200px' }}>
                <img src={combo.image} alt={combo.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <span className="badge-pill badge-sale" style={{ position: 'absolute', top: '12px', left: '12px' }}>
                  {combo.badge}
                </span>
              </div>

              <div style={{ padding: '20px' }}>
                <h4 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>{combo.name}</h4>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '14px', lineHeight: 1.4 }}>{combo.description}</p>

                <div style={{ marginBottom: '16px' }}>
                  <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '6px' }}>Gồm các sản phẩm:</p>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', color: 'var(--ink)' }}>
                    {combo.products.map((p, idx) => (
                      <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Check size={13} style={{ color: '#10b981' }} /> {p.name}
                      </li>
                    ))}
                  </ul>
                </div>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '16px' }}>
                  <span style={{ fontSize: '20px', fontWeight: 750, color: 'var(--ink)' }}>
                    {combo.comboPrice.toLocaleString('vi-VN')} đ
                  </span>
                  <span style={{ fontSize: '13px', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                    {combo.originalPrice.toLocaleString('vi-VN')} đ
                  </span>
                  <span style={{ fontSize: '12px', color: '#10b981', fontWeight: 650 }}>
                    ({combo.savingsText})
                  </span>
                </div>

                <button
                  onClick={onNavigateCombos}
                  className="btn-pill-primary"
                  style={{ width: '100%', padding: '10px', fontSize: '13px' }}
                >
                  Xem chi tiết combo & mua
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* VÙNG I: BÀI VIẾT LÀM ĐẸP & CHIA SẺ CHUYÊN GIA */}
      <section style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '22px', fontWeight: 750 }}>Cẩm Nang Skincare Khoa Học</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Kiến thức chăm sóc da từ các chuyên gia da liễu</p>
          </div>
          <button onClick={() => setIsAllPostsOpen(true)} className="btn-pill-soft" style={{ cursor: 'pointer' }}>
            Xem tất cả bài viết ({MOCK_BLOG_POSTS.length}) →
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          {MOCK_BLOG_POSTS.slice(0, 3).map((post) => (
            <div
              key={post.id}
              onClick={() => setSelectedBlogPost(post)}
              className="squircle-card"
              style={{
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                overflow: 'hidden'
              }}
            >
              <div style={{ height: '170px', overflow: 'hidden', position: 'relative' }}>
                <img src={post.image} alt={post.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <span
                  style={{
                    position: 'absolute',
                    bottom: '10px',
                    right: '10px',
                    background: 'rgba(0,0,0,0.65)',
                    color: '#fff',
                    fontSize: '11px',
                    padding: '3px 8px',
                    borderRadius: 'var(--radius-full)'
                  }}
                >
                  {post.readTime}
                </span>
              </div>
              <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12.5px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  <span className="badge-pill badge-neutral">{post.category}</span>
                  <span>{post.date}</span>
                </div>
                <h4 style={{ fontSize: '15px', fontWeight: 700, lineHeight: 1.35, marginBottom: '8px' }}>
                  {post.title}
                </h4>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.45, lineClamp: 2, WebkitLineClamp: 2, display: '-webkit-box', WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: '14px' }}>
                  {post.summary}
                </p>
                <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '10px', borderTop: '1px solid var(--hairline-soft)' }}>
                  {post.author?.avatar && (
                    <img src={post.author.avatar} alt="" style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }} />
                  )}
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--ink)' }}>{post.author?.name || 'Aura Medical Board'}</span>
                  <span style={{ marginLeft: 'auto', fontSize: '12px', color: 'var(--accent)', fontWeight: 650 }}>Đọc ngay →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* VÙNG J: ĐÁNH GIÁ THỰC TẾ & FEED ẢNH KHÁCH HÀNG */}
      <section style={{ marginBottom: '40px' }}>
        <div style={{ textAlign: 'center', maxWidth: '580px', margin: '0 auto 24px' }}>
          <h3 style={{ fontSize: '22px', fontWeight: 750, marginBottom: '6px' }}>Góc Trải Nghiệm Khách Hàng</h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Hơn 50.000 khách hàng tin chọn mỹ phẩm chính hãng tại Aura Beauty Mall mỗi tháng.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          {MOCK_CUSTOMER_FEED.map((rev) => (
            <div
              key={rev.id}
              onClick={() => setActiveFeedItem(rev)}
              className="squircle-card"
              style={{ padding: '20px', cursor: 'pointer' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <img src={rev.avatar} alt="" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                <div>
                  <h4 style={{ fontSize: '13px', fontWeight: 650 }}>{rev.author}</h4>
                  <span className="badge-pill badge-blue" style={{ fontSize: '12px', padding: '2px 8px' }}>{rev.skinType}</span>
                </div>
                <div style={{ marginLeft: 'auto', display: 'flex', color: '#f59e0b' }}>
                  {[...Array(rev.rating)].map((_, i) => <Star key={i} size={13} fill="#f59e0b" />)}
                </div>
              </div>

              <p style={{ fontSize: '13px', color: 'var(--ink)', lineHeight: 1.45, marginBottom: '14px', fontStyle: 'italic' }}>
                "{rev.quote}"
              </p>

              <div style={{ height: '140px', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                <img src={rev.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEED DETAIL MODAL */}
      {activeFeedItem && (
        <div className="modal-backdrop" onClick={() => setActiveFeedItem(null)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px', width: '92%', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <img src={activeFeedItem.avatar} alt="" style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover' }} />
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 700 }}>{activeFeedItem.author}</h4>
                  <span className="badge-pill badge-blue" style={{ fontSize: '12px', padding: '2px 8px' }}>{activeFeedItem.skinType}</span>
                </div>
              </div>
              <button onClick={() => setActiveFeedItem(null)} style={{ color: 'var(--text-muted)' }}><X size={20} /></button>
            </div>

            <div style={{ width: '100%', height: '320px', borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: '16px' }}>
              <img src={activeFeedItem.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>

            <p style={{ fontSize: '14px', lineHeight: 1.5, marginBottom: '18px' }}>
              "{activeFeedItem.quote}"
            </p>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--canvas-soft)', padding: '12px 16px', borderRadius: 'var(--radius-sm)' }}>
              <div>
                <p style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>Sản phẩm được sử dụng:</p>
                <p style={{ fontSize: '13px', fontWeight: 650 }}>{activeFeedItem.productName}</p>
              </div>
              <button onClick={() => { setActiveFeedItem(null); onNavigateCatalog(); }} className="btn-pill-primary" style={{ fontSize: '12px', padding: '6px 16px' }}>
                Xem sản phẩm →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CẨM NANG SKINCARE KHOA HỌC: MODAL ĐỌC BÀI VIẾT CHI TIẾT */}
      {selectedBlogPost && (
        <div className="modal-backdrop" onClick={() => setSelectedBlogPost(null)} style={{ zIndex: 1100 }}>
          <div
            className="modal-dialog"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '760px',
              width: '94%',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '32px',
              borderRadius: 'var(--radius-xl)'
            }}
          >
            {/* Top Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="badge-pill badge-neutral" style={{ fontSize: '12.5px', padding: '4px 12px' }}>
                  {selectedBlogPost.category}
                </span>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                  {selectedBlogPost.date} · {selectedBlogPost.readTime}
                </span>
              </div>
              <button
                onClick={() => setSelectedBlogPost(null)}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'var(--canvas-soft)',
                  border: '1px solid var(--hairline)',
                  cursor: 'pointer',
                  color: 'var(--ink)'
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Title */}
            <h2 style={{ fontSize: '24px', fontWeight: 800, lineHeight: 1.35, marginBottom: '16px', color: 'var(--ink)' }}>
              {selectedBlogPost.title}
            </h2>

            {/* Author Card */}
            {selectedBlogPost.author && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 16px',
                  background: 'var(--canvas-soft)',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '20px',
                  border: '1px solid var(--hairline-soft)'
                }}
              >
                <img
                  src={selectedBlogPost.author.avatar}
                  alt={selectedBlogPost.author.name}
                  style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, margin: 0 }}>{selectedBlogPost.author.name}</h4>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', margin: 0 }}>{selectedBlogPost.author.title}</p>
                </div>
                <span
                  style={{
                    marginLeft: 'auto',
                    fontSize: '11px',
                    color: '#059669',
                    background: 'rgba(16, 185, 129, 0.1)',
                    padding: '3px 8px',
                    borderRadius: 'var(--radius-full)',
                    fontWeight: 600
                  }}
                >
                  ✓ Thẩm định y khoa
                </span>
              </div>
            )}

            {/* Cover Image */}
            <div style={{ width: '100%', height: '300px', borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: '22px' }}>
              <img
                src={selectedBlogPost.image}
                alt={selectedBlogPost.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            {/* Summary Box */}
            <div
              style={{
                background: '#f8fafc',
                borderLeft: '4px solid var(--ink)',
                padding: '16px 20px',
                borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
                marginBottom: '24px',
                fontSize: '14px',
                lineHeight: 1.6,
                fontStyle: 'italic',
                color: 'var(--ink)'
              }}
            >
              <strong>Tóm tắt cốt lõi: </strong>
              {selectedBlogPost.summary}
            </div>

            {/* Article Sections */}
            <div style={{ fontSize: '14.5px', lineHeight: 1.7, color: 'var(--ink)', marginBottom: '32px' }}>
              {selectedBlogPost.sections ? (
                selectedBlogPost.sections.map((sec, idx) => (
                  <div key={idx} style={{ marginBottom: '22px' }}>
                    <h3 style={{ fontSize: '16.5px', fontWeight: 750, marginBottom: '8px', color: 'var(--ink)' }}>
                      {sec.heading}
                    </h3>
                    <p style={{ whiteSpace: 'pre-line', margin: 0, color: '#334155' }}>
                      {sec.text}
                    </p>
                  </div>
                ))
              ) : (
                <p>{selectedBlogPost.summary}</p>
              )}
            </div>

            {/* Recommended Products in this Guide */}
            {selectedBlogPost.recommendedProductIds && selectedBlogPost.recommendedProductIds.length > 0 && (
              <div
                style={{
                  background: 'var(--canvas-soft)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '20px',
                  marginBottom: '20px',
                  border: '1px solid var(--hairline-soft)'
                }}
              >
                <h4 style={{ fontSize: '15px', fontWeight: 750, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>🧴</span> Sản Phẩm Khuyên Dùng Trong Bài Viết
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                  {selectedBlogPost.recommendedProductIds.map((pId) => {
                    const prod = MOCK_PRODUCTS.find((p) => p.id === pId);
                    if (!prod) return null;
                    return (
                      <div
                        key={pId}
                        style={{
                          background: '#ffffff',
                          borderRadius: 'var(--radius-md)',
                          padding: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          border: '1px solid var(--hairline)',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
                        }}
                      >
                        <div style={{ width: '56px', height: '56px', flexShrink: 0, borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                          <ProductImage
                            src={prod.images?.[0] || prod.image}
                            alt={prod.name}
                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                          />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>{prod.brand}</p>
                          <h5
                            style={{
                              fontSize: '12.5px',
                              fontWeight: 650,
                              margin: '2px 0 4px',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis'
                            }}
                          >
                            {prod.name}
                          </h5>
                          <span style={{ fontSize: '13px', fontWeight: 750, color: 'var(--ink)' }}>
                            {prod.price?.toLocaleString('vi-VN')} đ
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            setSelectedBlogPost(null);
                            onSelectProduct(prod);
                          }}
                          className="btn-pill-primary"
                          style={{ fontSize: '11.5px', padding: '6px 12px', flexShrink: 0 }}
                        >
                          Xem →
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Footer Buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '16px', borderTop: '1px solid var(--hairline-soft)' }}>
              <button onClick={() => setSelectedBlogPost(null)} className="btn-pill-soft" style={{ padding: '8px 20px' }}>
                Đóng
              </button>
              <button
                onClick={() => {
                  setSelectedBlogPost(null);
                  setIsAllPostsOpen(true);
                }}
                className="btn-pill-primary"
                style={{ padding: '8px 20px' }}
              >
                Khám phá bài viết khác →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CẨM NANG SKINCARE KHOA HỌC: MODAL TẤT CẢ BÀI VIẾT */}
      {isAllPostsOpen && (
        <div className="modal-backdrop" onClick={() => setIsAllPostsOpen(false)} style={{ zIndex: 1100 }}>
          <div
            className="modal-dialog"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '920px',
              width: '94%',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '32px',
              borderRadius: 'var(--radius-xl)'
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h2 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 4px', color: 'var(--ink)' }}>
                  Cẩm Nang Skincare & Làm Đẹp Khoa Học
                </h2>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
                  Kho tàng kiến thức da liễu chuẩn y khoa được thẩm định bởi đội ngũ bác sĩ chuyên khoa Aura
                </p>
              </div>
              <button
                onClick={() => setIsAllPostsOpen(false)}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'var(--canvas-soft)',
                  border: '1px solid var(--hairline)',
                  cursor: 'pointer',
                  color: 'var(--ink)'
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Category Filter Chips */}
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '16px', marginBottom: '16px' }}>
              {['Tất cả', 'Kiến thức Skincare', 'Routine Chuẩn Y Khoa', 'Xu hướng Làm đẹp', 'Chăm sóc tóc & Da đầu', 'Nước hoa'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setBlogFilterCategory(cat)}
                  style={{
                    padding: '7px 16px',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '13px',
                    fontWeight: blogFilterCategory === cat ? 700 : 500,
                    background: blogFilterCategory === cat ? 'var(--ink)' : 'var(--canvas-soft)',
                    color: blogFilterCategory === cat ? '#ffffff' : 'var(--text-muted)',
                    border: '1px solid var(--hairline)',
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    transition: 'all 0.15s'
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Articles Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
              {MOCK_BLOG_POSTS.filter((p) => blogFilterCategory === 'Tất cả' || p.category === blogFilterCategory).map((post) => (
                <div
                  key={post.id}
                  onClick={() => {
                    setIsAllPostsOpen(false);
                    setSelectedBlogPost(post);
                  }}
                  className="squircle-card"
                  style={{
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    overflow: 'hidden'
                  }}
                >
                  <div style={{ height: '160px', overflow: 'hidden', position: 'relative' }}>
                    <img src={post.image} alt={post.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <span
                      style={{
                        position: 'absolute',
                        bottom: '8px',
                        right: '8px',
                        background: 'rgba(0,0,0,0.65)',
                        color: '#fff',
                        fontSize: '11px',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-full)'
                      }}
                    >
                      {post.readTime}
                    </span>
                  </div>
                  <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                      <span className="badge-pill badge-neutral">{post.category}</span>
                      <span>{post.date}</span>
                    </div>
                    <h4 style={{ fontSize: '14.5px', fontWeight: 700, lineHeight: 1.35, marginBottom: '8px' }}>
                      {post.title}
                    </h4>
                    <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', lineHeight: 1.45, lineClamp: 2, WebkitLineClamp: 2, display: '-webkit-box', WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: '12px' }}>
                      {post.summary}
                    </p>
                    <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '8px', borderTop: '1px solid var(--hairline-soft)' }}>
                      {post.author?.avatar && (
                        <img src={post.author.avatar} alt="" style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover' }} />
                      )}
                      <span style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--ink)' }}>{post.author?.name || 'Aura Medical'}</span>
                      <span style={{ marginLeft: 'auto', fontSize: '11.5px', color: 'var(--accent)', fontWeight: 650 }}>Xem →</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
