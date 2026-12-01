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
  ShinyText,
  PresentationStage
} from './ui';
import { AUTHORIZED_PARTNERS } from '../lib/brandUtils';
import { getEnrichedCatalog } from '../lib/submenuCatalogMapper';
import AuraSignatureShowcase from './AuraSignatureShowcase';
import ErrorBoundary from './ErrorBoundary';

const HeroProductShowcaseSection = React.lazy(() => import('../features/hero3d/HeroProductShowcaseSection'));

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
    ctaText: 'Thử màu son trực tiếp',
    action: 'tryOn',
    category: 'Son thỏi lì',
    price: 980000,
    originalPrice: 1176000,
    rating: 4.9,
    reviewsCount: '3.2k',
    bgGradient: 'linear-gradient(135deg, #2b0b12 0%, #541624 50%, #1a050b 100%)',
    image: '/products/PROD-CRW-020-transparent.png',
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

const HERO_EDITORIAL_SLIDES = [
  {
    id: 'slide-ysl-libre',
    productId: 'PROD-PERFUME-WOMEN-YSL-LIBRE-50ML',
    brand: 'Yves Saint Laurent',
    title: 'NƯỚC HOA YSL LIBRE',
    subtitle: 'Eau De Parfum',
    price: '3.150.000 đ',
    rating: '4.9 ★',
    badge: 'HOT DEAL',
    image: '/products/perfume-ysl-libre-transparent.png',
    bgCream: 'linear-gradient(135deg, #FAF3E8 0%, #F3E7D3 100%)',
    hasAr: true
  },
  {
    id: 'slide-dior-jadore',
    productId: 'PROD-PERFUME-WOMEN-DIOR-JADORE-50ML',
    brand: 'Dior Beauté Paris',
    title: "NƯỚC HOA DIOR J'ADORE",
    subtitle: 'Eau De Parfum Infinissime',
    price: '3.590.000 đ',
    rating: '4.98 ★',
    badge: 'BEST SELLER',
    image: '/products/perfume-dior-jadore-transparent.png',
    bgCream: 'linear-gradient(135deg, #FDF7ED 0%, #F5EADB 100%)',
    hasAr: false
  },
  {
    id: 'slide-ysl-rouge',
    productId: 'PROD-CRW-020',
    brand: 'Yves Saint Laurent Paris',
    title: 'SON THỎI ROUGE PUR COUTURE',
    subtitle: 'The Slim Velvet Radical Luxury Gold',
    price: '950.000 đ',
    rating: '4.95 ★',
    badge: 'HOT TREND',
    image: '/products/PROD-CRW-020-transparent.png',
    bgCream: 'linear-gradient(135deg, #FDF0F3 0%, #F7DFE4 100%)',
    hasAr: true
  },
  {
    id: 'slide-romand-tint',
    productId: 'PROD-CRW-002',
    brand: 'Romand Korea',
    title: 'SON BÓNG JUICY LASTING TINT',
    subtitle: '01 Ruby & FigFig Glowing Finish',
    price: '199.000 đ',
    rating: '4.9 ★',
    badge: 'THỬ MÀU NGAY',
    image: '/products/PROD-CRW-002-main.jpg',
    bgCream: 'linear-gradient(135deg, #F5ECEB 0%, #FCE8EC 100%)',
    hasAr: true
  },
  {
    id: 'slide-chanel-coco',
    productId: 'niche-frag-001',
    brand: 'Chanel Parfumeur Paris',
    title: 'NƯỚC HOA COCO MADEMOISELLE',
    subtitle: 'Eau De Parfum Intense 50ml',
    price: '3.850.000 đ',
    rating: '4.99 ★',
    badge: 'OFFICIAL MALL',
    image: '/products/CHANEL-COCO-50ML.webp',
    bgCream: 'linear-gradient(135deg, #EFE7DE 0%, #F7EFE6 100%)',
    hasAr: false
  }
];

const FEATURED_CATS = [
  { name: 'Serum & Tinh chất', icon: '💧', count: '124 sp', img: '/products/PROD-CRW-115-transparent.png' },
  { name: 'Sữa rửa mặt', icon: '🫧', count: '96 sp', img: '/products/SKU-SENKA-WHIP-120G.jpg' },
  { name: 'Chống nắng', icon: '☀️', count: '82 sp', img: '/products/SKU-ANESSA-MILK-60ML.jpg' },
  { name: 'Son môi lì', icon: '💄', count: '145 sp', img: '/products/PROD-CRW-020-transparent.png' },
  { name: 'Kem dưỡng ẩm', icon: '🧴', count: '110 sp', img: '/products/laneige-water-sleeping-mask.jpg' },
  { name: 'Trị mụn & Thâm', icon: '🌿', count: '78 sp', img: '/products/SKU-PC-BHA-118ML.jpg' },
  { name: 'Nước hoa Pháp', icon: '🌸', count: '65 sp', img: '/products/perfume-dior-jadore-transparent.png' },
  { name: 'TPCN Collagen', icon: '💊', count: '48 sp', img: '/products/DHC-COLLAGEN-360V.jpg' }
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
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const [isHeroHovered, setIsHeroHovered] = useState(false);

  useEffect(() => {
    if (isHeroHovered) return;
    const timer = setInterval(() => {
      setHeroSlideIndex((prev) => (prev + 1) % HERO_EDITORIAL_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isHeroHovered]);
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
      <PresentationStage
        id="act-01"
        actNumber="01"
        totalActs="05"
        actTag="HAUTE EDITORIAL & SIGNATURE MASTERPIECES"
        actTitle="Không Gian Haute Parfumerie & Kiệt Tác Biểu Tượng"
        actSubtitle="Hào quang tự do bất tận từ tinh hoa hương thơm Paris và nghệ thuật làm đẹp đương đại"
        theme="light"
        bgImage="https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=1920&auto=format&fit=crop&q=85"
        bgFallback="/products/perfume-ysl-libre.jpg"
        accentGlow="rgba(212, 175, 55, 0.28)"
      >
        {/* =========================================================================
          ACT I: EDITORIAL BENTO HERO (12 CỘT CHUẨN ẢNH MẪU AURA BEAUTY MALL)
          - Cột trái 8/12: Banner Tạp chí Yves Saint Laurent Libre + 2 nút MUA NGAY & THỬ MÀU AR
          - Cột phải 4/12: Ưu Đãi Đặc Biệt / Sản Phẩm Đăng Ký & CHỌN PHÂN LOẠI Swatches
          - 2 Cửa sổ kính nổi: GƯƠNG THỬ MÀU AR 60 FPS & AI SKIN SCANNER
         ========================================================================= */}
      <section className="mb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          
          {/* CỘT TRÁI (Col-span-8): HERO EDITORIAL BANNER KEM LỤA (Multi-Product Auto-Carousel với Hover-to-Pause) */}
          <div
            onMouseEnter={() => setIsHeroHovered(true)}
            onMouseLeave={() => setIsHeroHovered(false)}
            style={{
              background: HERO_EDITORIAL_SLIDES[heroSlideIndex].bgCream,
              border: '1px solid rgba(197, 160, 89, 0.20)',
              borderRadius: '24px',
              position: 'relative',
              overflow: 'hidden',
              minHeight: '450px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              padding: 'clamp(24px, 4vw, 48px)',
              boxShadow: '0 18px 40px rgba(0,0,0,0.04)',
              transition: 'background 600ms ease'
            }}
            className="lg:col-span-8 group cursor-default"
          >
            {/* Background luxury watermarks / floral glow */}
            <div
              style={{
                position: 'absolute',
                top: '-20%',
                right: '15%',
                width: '320px',
                height: '320px',
                background: 'radial-gradient(circle, rgba(255, 255, 255, 0.6) 0%, transparent 70%)',
                filter: 'blur(30px)',
                pointerEvents: 'none'
              }}
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={HERO_EDITORIAL_SLIDES[heroSlideIndex].id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 w-full"
              >
                <div className="max-w-[420px]">
                  <span
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '18px',
                      fontStyle: 'italic',
                      color: '#141416',
                      display: 'block',
                      marginBottom: '6px'
                    }}
                  >
                    {HERO_EDITORIAL_SLIDES[heroSlideIndex].brand}
                  </span>
                  <h1
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 'clamp(28px, 3.2vw, 42px)',
                      fontWeight: 800,
                      lineHeight: 1.1,
                      color: '#141416',
                      letterSpacing: '-0.02em',
                      marginBottom: '10px'
                    }}
                  >
                    {HERO_EDITORIAL_SLIDES[heroSlideIndex].title}
                  </h1>
                  <p
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 'clamp(17px, 1.9vw, 24px)',
                      fontStyle: 'italic',
                      color: '#524339',
                      marginBottom: '26px'
                    }}
                  >
                    {HERO_EDITORIAL_SLIDES[heroSlideIndex].subtitle}
                  </p>

                  {/* Action Buttons: MUA NGAY + THỬ MÀU AR ONLINE */}
                  <div className="flex items-center gap-3 flex-wrap">
                    <button
                      onClick={() => {
                        const slide = HERO_EDITORIAL_SLIDES[heroSlideIndex];
                        const catalog = getEnrichedCatalog(MOCK_PRODUCTS);
                        const prod =
                          catalog.find((p) => p.id === slide.productId) ||
                          catalog.find((p) => p.name?.toLowerCase().includes(slide.brand?.toLowerCase() || '')) ||
                          MOCK_PRODUCTS[0];
                        if (onSelectProduct) onSelectProduct(prod);
                      }}
                      style={{
                        background: 'linear-gradient(135deg, #E56B85 0%, #D44D6C 100%)',
                        color: '#ffffff',
                        padding: '12px 28px',
                        borderRadius: '9999px',
                        fontSize: '12.5px',
                        fontWeight: 750,
                        letterSpacing: '0.04em',
                        border: 'none',
                        boxShadow: '0 4px 14px rgba(229, 107, 133, 0.38)',
                        cursor: 'pointer',
                        transition: 'all 200ms ease'
                      }}
                      className="hover:scale-105 hover:brightness-105 shadow-md"
                    >
                      MUA NGAY
                    </button>

                    <button
                      onClick={() => {
                        const slide = HERO_EDITORIAL_SLIDES[heroSlideIndex];
                        const catalog = getEnrichedCatalog(MOCK_PRODUCTS);
                        const prod =
                          catalog.find((p) => p.id === slide.productId) ||
                          catalog.find((p) => p.name?.toLowerCase().includes(slide.brand?.toLowerCase() || '')) ||
                          MOCK_PRODUCTS[0];
                        if (onOpenTryOn) onOpenTryOn(prod);
                      }}
                      style={{
                        background: '#E56B85',
                        color: '#ffffff',
                        padding: '12px 26px',
                        borderRadius: '9999px',
                        fontSize: '12.5px',
                        fontWeight: 750,
                        letterSpacing: '0.04em',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        transition: 'all 200ms ease'
                      }}
                      className="hover:scale-105 hover:bg-[#d45873] shadow-md"
                    >
                      <Sparkles size={14} />
                      <span>THỬ MÀU TRỰC TIẾP</span>
                    </button>
                  </div>

                  {/* Mobile Product Visual (non-overlapping below CTA on < 640px) */}
                  <div className="flex sm:hidden justify-center mt-5 pointer-events-none">
                    <img
                      src={HERO_EDITORIAL_SLIDES[heroSlideIndex].image}
                      alt={HERO_EDITORIAL_SLIDES[heroSlideIndex].title}
                      style={{
                        height: '200px',
                        maxWidth: '85%',
                        objectFit: 'contain',
                        filter: 'drop-shadow(0 14px 22px rgba(0,0,0,0.16))'
                      }}
                    />
                  </div>
                </div>

                {/* Right Product Image with Elegant Drop Shadow */}
                <div
                  style={{
                    position: 'absolute',
                    right: '0',
                    top: '-30px',
                    bottom: '-30px',
                    width: '50%',
                    pointerEvents: 'none'
                  }}
                  className="hidden sm:flex items-center justify-end"
                >
                  <img
                    src={HERO_EDITORIAL_SLIDES[heroSlideIndex].image}
                    alt={HERO_EDITORIAL_SLIDES[heroSlideIndex].title}
                    style={{
                      height: '84%',
                      maxHeight: '380px',
                      objectFit: 'contain',
                      filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.18))',
                      marginRight: 'clamp(16px, 3vw, 40px)',
                      transform: 'scale(1.08)'
                    }}
                  />
                </div>

                {/* Floating Glass Pricing Card on the bottom-right */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: '4px',
                    right: '16px',
                    background: 'rgba(252, 250, 246, 0.92)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(197, 160, 89, 0.28)',
                    borderRadius: '16px',
                    padding: '10px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    boxShadow: '0 12px 30px rgba(0,0,0,0.08)',
                    zIndex: 20
                  }}
                >
                  <div>
                    <span style={{ fontSize: '14px', fontWeight: 800, color: '#141416', display: 'block' }}>
                      {HERO_EDITORIAL_SLIDES[heroSlideIndex].price}
                    </span>
                    <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                      ĐÁNH GIÁ ({HERO_EDITORIAL_SLIDES[heroSlideIndex].rating})
                    </span>
                  </div>
                  <span
                    style={{
                      background: '#F7D560',
                      color: '#141416',
                      fontSize: '10.5px',
                      fontWeight: 800,
                      padding: '3px 8px',
                      borderRadius: '6px',
                      letterSpacing: '0.04em'
                    }}
                  >
                    {HERO_EDITORIAL_SLIDES[heroSlideIndex].badge}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Slide Navigation Dots & Hover Pause Status */}
            <div className="absolute bottom-5 left-10 flex items-center gap-2 z-20">
              {HERO_EDITORIAL_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setHeroSlideIndex(idx);
                  }}
                  style={{
                    width: heroSlideIndex === idx ? '26px' : '8px',
                    height: '7px',
                    borderRadius: '9999px',
                    background: heroSlideIndex === idx ? '#E56B85' : 'rgba(229, 107, 133, 0.3)',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 300ms cubic-bezier(0.16, 1, 0.3, 1)'
                  }}
                  title={slide.title}
                />
              ))}
              {isHeroHovered && (
                <span className="text-[10px] font-semibold text-[#8A7968] ml-2 tracking-wider uppercase bg-white/70 px-2 py-0.5 rounded-full backdrop-blur-sm">
                  ⏸ Tạm dừng
                </span>
              )}
            </div>
          </div>

          {/* CỘT PHẢI (Col-span-4): ƯU ĐÃI ĐẶC BIỆT & CHỌN PHÂN LOẠI SWATCHES */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            
            {/* Box 1: Ưu Đãi Đặc Biệt / Sản Phẩm Đăng Ký */}
            <div
              style={{
                background: '#FCFAF6', border: '1px solid rgba(197, 160, 89, 0.25)', borderRadius: '24px', padding: '20px',
                boxShadow: '0 10px 25px rgba(180, 160, 140, 0.08)'
              }}
            >
              <h3 style={{ fontSize: '13px', fontWeight: 800, color: '#1C1815', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '14px' }}>
                Ưu Đãi Đặc Biệt / Sản Phẩm Đăng Ký
              </h3>
              
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'PROD-CRW-020', name: 'YSL The Slim', image: '/products/PROD-CRW-020-transparent.png', badge: 'BÁN CHẠY' },
                  { id: 'PROD-CRW-001', name: 'CeraVe Hydrating', image: '/products/PROD-CRW-001.jpg', badge: 'BÁN CHẠY' },
                  { id: 'PROD-CRW-022', name: 'Romand Juicy Tint', image: '/products/PROD-CRW-022-main.jpg', badge: 'ĐÃ ĐĂNG KÝ' }
                ].map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      const prod = MOCK_PRODUCTS.find((p) => p.id === item.id) || MOCK_PRODUCTS[idx];
                      if (onSelectProduct) onSelectProduct(prod);
                    }}
                    style={{
                      background: '#F5EFE6', borderRadius: '16px',
                      padding: '10px 8px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                      cursor: 'pointer',
                      border: '1px solid rgba(197, 160, 89, 0.20)',
                      transition: 'transform 200ms ease'
                    }}
                    className="hover:scale-105 shadow-sm"
                  >
                    <span
                      style={{
                        fontSize: '9.5px',
                        fontWeight: 800,
                        background: item.badge === 'ĐÃ ĐĂNG KÝ' ? '#E0E7FF' : '#FEF3C7',
                        color: item.badge === 'ĐÃ ĐĂNG KÝ' ? '#3730A3' : '#92400E',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        marginBottom: '6px'
                      }}
                    >
                      {item.badge}
                    </span>
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{ width: '48px', height: '52px', objectFit: 'contain', margin: '4px 0' }}
                    />
                    <span style={{ fontSize: '11px', fontWeight: 650, color: '#1C1815', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }}>
                      {item.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Box 2: CHỌN PHÂN LOẠI (Color Swatches) */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.85)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid rgba(255, 255, 255, 0.9)',
                borderRadius: '24px',
                padding: '20px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.04)'
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <span style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#1C1815' }}>CHỌN PHÂN LOẠI</span>
                <span style={{ fontSize: '11px', color: '#64748B' }}>5 màu có sẵn</span>
              </div>

              <div className="grid grid-cols-4 gap-2 mb-3">
                {[
                  { code: '01', name: '01 Đỏ Ruby', color: '#C8102E', img: '/products/PROD-CRW-020-main.jpg' },
                  { code: '02', name: '02 Đỏ Gạch', color: '#A03A2B', img: '/products/PROD-CRW-022-main.jpg' },
                  { code: '03', name: '03 Cam Đào', color: '#D96B43', img: '/products/PROD-CRW-020-main.jpg' },
                  { code: '...', name: 'Customize...', color: '#141416', isCustom: true }
                ].map((sw, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      if (onOpenTryOn) onOpenTryOn();
                    }}
                    style={{
                      background: '#F5EFE6', border: idx === 0 ? '1.5px solid #E56B85' : '1px solid rgba(197, 160, 89, 0.22)',
                      borderRadius: '12px',
                      padding: '6px 4px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      cursor: 'pointer',
                      transition: 'all 150ms'
                    }}
                    className="hover:border-rose-400"
                  >
                    {sw.img ? (
                      <img src={sw.img} alt="" style={{ width: '28px', height: '34px', objectFit: 'contain' }} />
                    ) : (
                      <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: sw.color, margin: '5px 0' }} />
                    )}
                    <span style={{ fontSize: '10px', fontWeight: 650, color: '#1C1815', textAlign: 'center', marginTop: '2px' }}>
                      {sw.code}
                    </span>
                  </div>
                ))}
              </div>

              {/* Swatch dots */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                {['#C8102E', '#A03A2B', '#D96B43', '#8B263E', '#B84A39'].map((hex, i) => (
                  <div
                    key={i}
                    onClick={() => onOpenTryOn && onOpenTryOn()}
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      background: hex,
                      cursor: 'pointer',
                      border: i === 0 ? '2px solid #141416' : '1px solid rgba(0,0,0,0.1)'
                    }}
                    title="Bấm để thử màu son trực tiếp"
                  />
                ))}
                <span style={{ fontSize: '11px', color: '#64748B', marginLeft: 'auto' }}>
                  + Thử màu ngay
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* =====================================================================
            2 CỬA SỔ KÍNH NỔI TIÊU BIỂU (FLOATING BEAUTY-TECH WIDGETS):
            1. GƯƠNG THỬ MÀU AR 60 FPS (Góc phải dưới)
            2. AI SKIN SCANNER (Góc giữa/trái dưới)
            ===================================================================== */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          
          {/* Widget 1: AI SKIN SCANNER */}
          <div
            style={{
              background: 'rgba(252, 250, 246, 0.92)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '1px solid rgba(197, 160, 89, 0.25)', boxShadow: '0 15px 35px rgba(180, 160, 140, 0.08)',
              borderRadius: '24px',
              padding: '20px 24px',
              display: 'flex',
              alignItems: 'center',
              gap: '20px'
            }}
          >
            {/* Model Face Scan Thumbnail */}
            <div
              style={{
                width: '100px',
                height: '115px',
                borderRadius: '16px',
                overflow: 'hidden',
                position: 'relative',
                flexShrink: 0,
                border: '1.5px solid #F6D8DF'
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80"
                alt="Phân Tích Làn Da"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to bottom, transparent 40%, rgba(229,107,133,0.4) 100%)'
                }}
              />
              <span
                style={{
                  position: 'absolute',
                  top: '6px',
                  left: '6px',
                  background: 'rgba(0,0,0,0.6)',
                  color: '#ffffff',
                  fontSize: '9.5px',
                  padding: '2px 5px',
                  borderRadius: '4px',
                  fontWeight: 700
                }}
              >
                Soi Da
              </span>
            </div>

            {/* Diagnostic Bars */}
            <div style={{ flex: 1 }}>
              <div className="flex items-center justify-between mb-2">
                <span style={{ fontSize: '13px', fontWeight: 800, color: '#1C1815', textTransform: 'uppercase' }}>PHÂN TÍCH LÀN DA</span>
                <span style={{ fontSize: '11px', color: '#64748B' }}>Chuẩn Da Liễu</span>
              </div>

              {/* Bar 1: Chỉ số bã nhờn */}
              <div className="mb-2">
                <div className="flex justify-between text-xs mb-1">
                  <span style={{ color: '#756B61' }}>Chỉ số bã nhờn:</span>
                  <span style={{ fontWeight: 700, color: '#E56B85' }}>82%</span>
                </div>
                <div style={{ height: '6px', background: '#EDE5D8', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{ width: '82%', height: '100%', background: '#E56B85', borderRadius: '999px' }} />
                </div>
              </div>

              {/* Bar 2: Độ ẩm */}
              <div className="mb-2">
                <div className="flex justify-between text-xs mb-1">
                  <span style={{ color: '#756B61' }}>Độ ẩm biểu bì:</span>
                  <span style={{ fontWeight: 700, color: '#0284C7' }}>68%</span>
                </div>
                <div style={{ height: '6px', background: '#EDE5D8', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{ width: '68%', height: '100%', background: '#0284C7', borderRadius: '999px' }} />
                </div>
              </div>

              {/* Status pill: Màng lipid */}
              <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100">
                <span style={{ fontSize: '11.5px', color: '#64748B' }}>Màng lipid tự nhiên:</span>
                <span style={{ fontSize: '11px', fontWeight: 750, background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: '999px' }}>
                  ✓ Khỏe & Đàn hồi tốt
                </span>
              </div>
            </div>
          </div>

          {/* Widget 2: GƯƠNG THỬ MÀU AR 60 FPS */}
          <div
            onClick={() => onOpenTryOn && onOpenTryOn()}
            style={{
              background: 'rgba(252, 250, 246, 0.92)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '1px solid rgba(197, 160, 89, 0.25)',
              borderRadius: '24px',
              padding: '20px 24px',
              boxShadow: '0 18px 40px rgba(180, 160, 140, 0.12)',
              display: 'flex',
              alignItems: 'center',
              gap: '20px',
              cursor: 'pointer'
            }}
            className="hover:scale-[1.01] transition-transform"
          >
            {/* Live Camera Face Mesh Thumbnail */}
            <div
              style={{
                width: '100px',
                height: '115px',
                borderRadius: '16px',
                overflow: 'hidden',
                position: 'relative',
                flexShrink: 0,
                border: '1.5px solid #F6D8DF'
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80"
                alt="Gương Thử Màu Trực Tuyến"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <span
                style={{
                  position: 'absolute',
                  top: '6px',
                  left: '6px',
                  background: '#E56B85',
                  color: '#ffffff',
                  fontSize: '9.5px',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontWeight: 750,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                Live Camera
              </span>
            </div>

            <div style={{ flex: 1 }}>
              <div className="flex items-center justify-between mb-2">
                <span style={{ fontSize: '13px', fontWeight: 800, color: '#1C1815', textTransform: 'uppercase' }}>GƯƠNG THỬ MÀU TRỰC TUYẾN</span>
                <span style={{ fontSize: '11px', color: '#E56B85', fontWeight: 700 }}>Bấm để mở</span>
              </div>

              {/* Shade Active Pill */}
              <div style={{ background: '#F5EFE6', border: '1px solid rgba(197, 160, 89, 0.22)', borderRadius: '10px', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#C8102E' }} />
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#1C1815' }}>Romand Juicy 01 Ruby</span>
              </div>

              {/* Shade dots selection */}
              <div className="flex items-center gap-1.5">
                <span style={{ fontSize: '11px', color: '#64748B', marginRight: '4px' }}>Chọn màu:</span>
                {['#C8102E', '#A03A2B', '#D96B43', '#8B263E'].map((c, i) => (
                  <div
                    key={i}
                    style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      background: c,
                      border: i === 0 ? '2px solid #141416' : 'none'
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          ACT I.5: DÒNG SẢN PHẨM NỔI BẬT & KIỆT TÁC BIỂU TƯỢNG (AURA SIGNATURE SHOWCASE)
          - Hiệu ứng Ensō Spinning Halo 3D lấy cảm hứng từ Shi Thai (https://shithai.com/)
          - Trình diễn 4 kiệt tác đinh (YSL Libre, Dior J'adore, YSL The Slim, Estée Lauder)
          - Đầy đủ tương tác: cuộn chuột lăn bánh xe, nút Next/Prev, đổi kiệt tác mượt mà
         ========================================================================= */}
      <ErrorBoundary>
        <AuraSignatureShowcase
          onSelectProduct={onSelectProduct}
          onAddToCart={onAddToCart}
          onOpenQuickView={onOpenQuickView}
          onOpenTryOn={onOpenTryOn}
          onToggleWishlist={onToggleWishlist}
          wishlistIds={wishlistIds}
        />
      </ErrorBoundary>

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
                <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#241A13', border: '1px solid rgba(212, 175, 55, 0.3)',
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
      </PresentationStage>

      {/* Lazy-loaded 3D PBR Lipstick Procedural Showcase */}
      <ErrorBoundary>
        <React.Suspense
          fallback={
            <div
              className="aura-shimmer-skeleton rounded-[28px] mb-12"
              style={{ minHeight: '500px', background: '#FAF8F5', border: '1px solid rgba(197, 160, 89, 0.22)' }}
            />
          }
        >
          <HeroProductShowcaseSection
            onAddToCart={onAddToCart}
            onOpenTryOn={onOpenTryOn}
            onAddToast={onAddToast}
          />
        </React.Suspense>
      </ErrorBoundary>

      <PresentationStage
        id="act-02"
        actNumber="02"
        totalActs="05"
        actTag="TRẢI NGHIỆM ĐỘC QUYỀN TẠI AURA"
        actTitle="Đặc Quyền Trải Nghiệm Làm Đẹp Tại Aura"
        actSubtitle="Thử sắc son trực tiếp, phân tích làn da chuyên sâu & gợi ý chu trình dưỡng da 28 ngày"
        theme="light"
        bgImage="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1920&auto=format&fit=crop&q=85"
        bgFallback="/products/PROD-CRW-102-main.jpg"
        accentGlow="rgba(2, 132, 199, 0.22)"
      >
        {/* =========================================================================
          ACT II: THE CURATED CAPSULE — BỘ SƯU TẬP GIỚI HẠN & BEAUTY-TECH
          ========================================================================= */}
      {/* VÙNG B2: BENTO GRID HỆ SINH THÁI CÔNG NGHỆ LÀM ĐẸP BEAUTY-TECH QUỐC TẾ */}
      <section style={{ marginBottom: '36px' }}>
        <BentoGrid className="auto-rows-[19rem]">
          {/* Card 1 (Col Span 2): AR Virtual Try-On Couture Studio */}
          <BentoCard
            name="Gương Thử Son, Má Hồng & Phấn Mắt"
            description="Thử 22 tông son, phấn má, phấn mắt & cushion chuẩn sắc độ với 4 phong cách trang điểm gợi ý và 3 chế độ ánh sáng."
            cta="Mở gương thử màu"
            badge="✨ Thử Màu Trực Tuyến"
            badgeClassName="bg-amber-200/15 text-amber-100 border-amber-300/40 font-bold"
            iconClassName="bg-gradient-to-br from-rose-600 via-rose-700 to-amber-600 text-white shadow-lg shadow-rose-900/50 border border-amber-200/35"
            titleClassName="text-white group-hover:text-amber-100"
            descriptionClassName="text-stone-200/90 font-normal max-w-[66%]"
            ctaClassName="text-amber-200 group-hover:text-white font-bold tracking-wider"
            Icon={Sparkles}
            onClick={() => onOpenTryOn && onOpenTryOn()}
            className="md:col-span-2 bg-gradient-to-br from-[#160b0f] via-[#260b16] to-[#11080b] border-amber-300/30 hover:border-amber-200/70 hover:shadow-2xl hover:shadow-rose-950/70"
            background={
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img
                  src="/models/model1_warm.jpg"
                  alt="Gương Thử Màu Aura"
                  className="absolute right-0 top-0 h-full w-[54%] object-cover object-top opacity-75 transition-transform duration-700 group-hover:scale-105"
                  style={{ maskImage: 'linear-gradient(to left, rgba(0,0,0,0.95) 45%, rgba(0,0,0,0) 100%)', WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,0.95) 45%, rgba(0,0,0,0) 100%)' }}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#14090c] via-[#1c0911]/85 to-transparent" />
                <div className="absolute top-4 right-5 hidden sm:flex items-center gap-2 rounded-full bg-black/55 backdrop-blur-md border border-amber-200/30 px-3 py-1.5">
                  <span className="h-3.5 w-3.5 rounded-full border border-white/70 shadow-sm" style={{ backgroundColor: '#A61124' }} />
                  <span className="h-3.5 w-3.5 rounded-full border border-white/70 shadow-sm" style={{ backgroundColor: '#EC6860' }} />
                  <span className="h-3.5 w-3.5 rounded-full border border-white/70 shadow-sm" style={{ backgroundColor: '#CFA03C' }} />
                  <span className="h-3.5 w-3.5 rounded-full border border-white/70 shadow-sm" style={{ backgroundColor: '#BA5B78' }} />
                  <span className="text-[10px] font-bold tracking-wider uppercase text-amber-100/90 ml-0.5">22 Tông Màu</span>
                </div>
              </div>
            }
          />

          {/* Card 2 (Col Span 1): AI Clinical Skin Scanner */}
          <BentoCard
            name="Phân Tích Da Chuyên Sâu"
            description="Đánh giá 5 chỉ số làn da chuyên sâu, tuổi da sinh học & gợi ý hoạt chất chăm sóc phù hợp."
            cta="Quét & chẩn đoán da"
            badge="🔬 Chuẩn Da Liễu"
            badgeClassName="bg-emerald-400/15 text-emerald-100 border-emerald-300/40 font-bold"
            iconClassName="bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-lg shadow-emerald-900/50 border border-emerald-200/35"
            titleClassName="text-white group-hover:text-emerald-200"
            descriptionClassName="text-emerald-50/85 font-normal"
            ctaClassName="text-emerald-300 group-hover:text-white font-bold tracking-wider"
            Icon={Camera}
            onClick={() => onOpenSkinScanner && onOpenSkinScanner()}
            className="md:col-span-1 bg-gradient-to-br from-[#061411] via-[#0a231c] to-[#05100d] border-emerald-400/35 hover:border-emerald-300/80 hover:shadow-2xl hover:shadow-emerald-950/70"
            background={
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img
                  src="/models/model2_fair.jpg"
                  alt="Phân Tích Làn Da Aura"
                  className="absolute right-0 top-0 h-full w-[65%] object-cover object-top opacity-45 transition-transform duration-700 group-hover:scale-105"
                  style={{ maskImage: 'linear-gradient(to left, rgba(0,0,0,0.9) 25%, rgba(0,0,0,0) 100%)', WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,0.9) 25%, rgba(0,0,0,0) 100%)' }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#05110e] via-[#061713]/75 to-transparent" />
                <div className="absolute top-4 right-4 flex items-center gap-1.5 rounded-full bg-emerald-950/80 backdrop-blur-md border border-emerald-400/35 px-2.5 py-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="text-[10px] font-extrabold text-emerald-200 tracking-wide">5 CHỈ SỐ DA</span>
                </div>
              </div>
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
      </PresentationStage>


      <section style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <div>
            <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#1C1815' }}>Danh Mục Nổi Bật</h3>
            <p style={{ fontSize: '13px', color: '#756B61' }}>Khám phá các dòng mỹ phẩm chăm sóc toàn diện</p>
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
              className="squircle-card" style={{ padding: '18px 12px', textAlign: 'center', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px', background: '#FCFAF6', border: '1px solid rgba(197, 160, 89, 0.22)', boxShadow: '0 4px 16px rgba(180, 160, 140, 0.06)' }}
            >
              <div
                style={{
                  width: '64px', height: '64px', borderRadius: '50%', overflow: 'hidden', background: '#FFFFFF',
                  border: '1.5px solid rgba(197, 160, 89, 0.35)', boxShadow: '0 4px 12px rgba(180, 160, 140, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '6px',
                  flexShrink: 0
                }}
              >
                <img
                  src={cat.img}
                  alt={cat.name}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = '/products/PROD-CRW-001-main.jpg';
                  }}
                />
              </div>
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: 650, lineHeight: 1.3 }}>{cat.name}</h4>
                <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>{cat.count}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <PresentationStage
        id="act-03"
        actNumber="03"
        totalActs="05"
        actTag="THE PRIVATE COLLECTION GALA"
        actTitle="Dạ Tiệc Độc Bản The Private Collection"
        actSubtitle="Phiên bản giới hạn mùa lễ hội với đặc quyền ký quỹ và ưu đãi độc quyền 24K"
        theme="light"
        bgImage="https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=1920&auto=format&fit=crop&q=85"
        bgFallback="/products/PROD-CRW-020-main.jpg"
        accentGlow="rgba(247, 213, 96, 0.35)"
      >
        {/* =========================================================================
          ACT III: THE CLINICAL CEREMONY — NGHI THỨC CHĂM SÓC & BỘ SƯU TẬP
          ========================================================================= */}
      <div style={{ textAlign: 'center', marginBottom: '28px', marginTop: '48px' }}>
        <span style={{ fontSize: '11px', letterSpacing: '0.22em', textTransform: 'uppercase', color: '#C5A059', fontWeight: 700 }}>
          ACT III ❖ THE CLINICAL CEREMONY
        </span>
        <h2 style={{ fontSize: '26px', fontWeight: 800, color: '#1C1815', letterSpacing: '-0.02em', marginTop: '6px' }}>
          Tuyển Tập Độc Bản & Nghi Thức Làm Đẹp Chuẩn Y Khoa
        </h2>
      </div>

      {/* VÙNG D: THE PRIVATE COLLECTION — TUYỂN TẬP ĐỘC BẢN GIỚI HẠN */}
      <section
        style={{
          background: 'var(--canvas-soft)',
          border: '1px solid var(--hairline-gold)',
          borderRadius: 'var(--radius-lg)',
          padding: '32px',
          marginBottom: '48px',
          boxShadow: '0 10px 30px -15px rgba(197, 160, 89, 0.08)'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '24px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ color: '#C5A059', fontSize: '20px' }}>✦</span>
              <h3 style={{ fontSize: '24px', fontWeight: 600, letterSpacing: '0.04em', fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}>
                THE PRIVATE COLLECTION
              </h3>
            </div>
            <span className="badge-pill" style={{ background: '#FAF5EB', color: '#C5A059', border: '1px solid rgba(197, 160, 89, 0.3)', fontSize: '11px', fontWeight: 600, letterSpacing: '0.05em' }}>
              Phiên Bản Giới Hạn Mùa Này
            </span>

            {/* Serene Luxury Countdown */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={15} style={{ color: '#C5A059' }} />
              <div style={{ display: 'flex', gap: '4px', fontSize: '12px', fontWeight: 600, fontFamily: 'monospace' }}>
                <span style={{ background: 'linear-gradient(135deg, #E56B85 0%, #D44D6C 100%)', color: '#FFFFFF', padding: '3px 8px', borderRadius: '4px', fontWeight: 700, boxShadow: '0 2px 6px rgba(229, 107, 133, 0.3)' }}>
                  {String(timeLeft.hours).padStart(2, '0')}
                </span>
                <span style={{ color: '#C5A059' }}>:</span>
                <span style={{ background: 'linear-gradient(135deg, #E56B85 0%, #D44D6C 100%)', color: '#FFFFFF', padding: '3px 8px', borderRadius: '4px', fontWeight: 700, boxShadow: '0 2px 6px rgba(229, 107, 133, 0.3)' }}>
                  {String(timeLeft.minutes).padStart(2, '0')}
                </span>
                <span style={{ color: '#C5A059' }}>:</span>
                <span style={{ background: 'linear-gradient(135deg, #E56B85 0%, #D44D6C 100%)', color: '#FFFFFF', padding: '3px 8px', borderRadius: '4px', fontWeight: 700, boxShadow: '0 2px 6px rgba(229, 107, 133, 0.3)' }}>
                  {String(timeLeft.seconds).padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>

          <button onClick={() => onNavigateCatalog()} className="btn-pill-soft" style={{ background: '#EDE5D8', border: '1px solid rgba(197, 160, 89, 0.35)', letterSpacing: '0.02em', fontSize: '12.5px' }}>
            Khám phá trọn bộ sưu tập →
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
                  className="squircle-card" onClick={() => onSelectProduct(prod)} style={{ background: '#FCFAF6', border: '1px solid rgba(197, 160, 89, 0.22)',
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
                  <p style={{ fontSize: '12.5px', fontWeight: 700, color: '#756B61', textTransform: 'uppercase' }}>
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

                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '8px' }}>
                    <span style={{ fontSize: '16px', fontWeight: 700, color: '#822437' }}>
                      {prod.flashSalePrice.toLocaleString('vi-VN')} đ
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                      {prod.flashSaleOriginal.toLocaleString('vi-VN')} đ
                    </span>
                  </div>

                  {/* Curated Availability Pill */}
                  <div style={{ marginBottom: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: '#66615B', marginBottom: '4px' }}>
                      <span>Hạn ngạch đặc quyền</span>
                      <span style={{ fontWeight: 600, color: '#C5A059' }}>Còn {Math.max(1, prod.flashSaleTotal - prod.flashSaleSold)} suất</span>
                    </div>
                    <div style={{ width: '100%', height: '3px', background: '#EDE5D8', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div style={{ width: `${soldPercent}%`, height: '100%', background: '#C5A059' }} />
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddToCart(prod, prod.variants?.[0] || { price: prod.price ?? 0, name: prod.name });
                    }}
                    disabled={isSoldOut}
                    className="btn-pill-primary"
                    style={{ width: '100%', padding: '8px', fontSize: '12px', letterSpacing: '0.02em' }}
                  >
                    {isSoldOut ? 'Hết hạn ngạch' : 'Sở hữu ngay'}
                  </button>
                </div>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerContainer>
    </section>
    </PresentationStage>

      <PresentationStage
        id="act-04"
        actNumber="04"
        totalActs="05"
        actTag="CURATED CATALOG & BESPOKE COLLECTION"
        actTitle="Tuyển Tập Danh Mục & Bộ Sưu Tập Tuyển Chọn"
        actSubtitle="Hơn 120 dòng mỹ phẩm chính hãng 100% có tem vàng kiểm định Bộ Y Tế CBMP"
        theme="light"
        bgImage="https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=1920&auto=format&fit=crop&q=85"
        bgFallback="/products/PROD-CRW-115-main.jpg"
        accentGlow="rgba(229, 107, 133, 0.25)"
      >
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
              background: '#EDE5D8', padding: '4px', borderRadius: '9999px', border: '1px solid rgba(197, 160, 89, 0.25)'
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
                    color: isActive ? '#FCFAF6' : '#756B61',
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
                        background: 'linear-gradient(135deg, #E56B85 0%, #D44D6C 100%)', boxShadow: '0 4px 12px rgba(229, 107, 133, 0.35)',
                        borderRadius: '9999px',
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
                    position: 'relative', background: '#FCFAF6', borderRadius: '16px', border: '1px solid rgba(197, 160, 89, 0.25)', boxShadow: '0 4px 18px rgba(180, 160, 140, 0.08)',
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
                        ✨ Thử Màu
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
                        background: 'linear-gradient(135deg, #E56B85 0%, #D44D6C 100%)',
                        color: '#ffffff',
                        border: 'none',
                        boxShadow: '0 4px 12px rgba(229, 107, 133, 0.35)'
                      }}
                    >
                      <ShoppingBag size={14} /> Thêm giỏ
                    </button>
                  </div>
                </div>

                <div style={{ padding: '16px' }}>
                  <p style={{ fontSize: '12.5px', fontWeight: 700, color: '#8F6B20', textTransform: 'uppercase', marginBottom: '4px' }}>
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
                    <span style={{ fontSize: '16px', fontWeight: 750, color: '#822437' }}>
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
      <section style={{ marginBottom: '48px', padding: '28px 0', borderTop: '1px solid rgba(197, 160, 89, 0.25)', borderBottom: '1px solid rgba(197, 160, 89, 0.25)', background: '#EDE5D8' }}>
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
            Làm bài trắc nghiệm nhanh 4 câu hỏi để phân tích tình trạng da, lọc bỏ các hoạt chất dễ gây kích ứng và đề xuất chu trình dưỡng da tối ưu nhất.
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

      {/* =========================================================================
          ACT IV: THE MAISON HERITAGE & PATRONS — DI SẢN KHOA HỌC & ĐÁNH GIÁ
          ========================================================================= */}
      <div style={{ textAlign: 'center', marginBottom: '28px', marginTop: '48px' }}>
        <span style={{ fontSize: '11px', letterSpacing: '0.22em', textTransform: 'uppercase', color: '#C5A059', fontWeight: 700 }}>
          ACT IV ❖ THE MAISON HERITAGE & PATRONS
        </span>
        <h2 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--ink)', letterSpacing: '-0.02em', marginTop: '6px' }}>
          Di Sản Y Khoa & Cảm Nhận Từ Giới Mộ Điệu
        </h2>
      </div>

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
                <img
                  src={combo.image}
                  alt={combo.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => {
                    e.currentTarget.src = '/products/PROD-CRW-001.jpg';
                  }}
                />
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
      </PresentationStage>

      <PresentationStage
        id="act-05"
        actNumber="05"
        totalActs="05"
        actTag="DERMO-SCIENCE JOURNAL & REAL COMMUNITY"
        actTitle="Cẩm Nang Skincare Khoa Học & Góc Khách Hàng"
        actSubtitle="Kho tàng kiến thức da liễu từ hội đồng chuyên gia và tiếng nói của hơn 50.000 tín đồ làm đẹp"
        theme="light"
        bgImage="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1920&auto=format&fit=crop&q=85"
        bgFallback="/products/prod-perfume-women-dior-jadore-50ml-real-1.jpg"
        accentGlow="rgba(245, 158, 11, 0.22)"
      >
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
                <img
                  src={post.image}
                  alt={post.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => {
                    e.currentTarget.src = '/products/PROD-CRW-102-main.jpg';
                  }}
                />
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
                <img
                  src={rev.photo}
                  alt=""
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => {
                    e.currentTarget.src = '/products/PROD-CRW-115-main.jpg';
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
      </PresentationStage>

      {/* FEED DETAIL MODAL */}
      {activeFeedItem && (
        <div className="modal-backdrop" data-lenis-prevent="true" onClick={() => setActiveFeedItem(null)}>
          <div className="modal-dialog" data-lenis-prevent="true" onWheel={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px', width: '92%', padding: '24px' }}>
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
        <div className="modal-backdrop" data-lenis-prevent="true" onClick={() => setSelectedBlogPost(null)} style={{ zIndex: 1100 }}>
          <div
            className="modal-dialog"
            data-lenis-prevent="true"
            onWheel={(e) => e.stopPropagation()}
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
        <div className="modal-backdrop" data-lenis-prevent="true" onClick={() => setIsAllPostsOpen(false)} style={{ zIndex: 1100 }}>
          <div
            className="modal-dialog"
            data-lenis-prevent="true"
            onWheel={(e) => e.stopPropagation()}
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
