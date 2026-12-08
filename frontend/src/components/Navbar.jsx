import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Heart, ShoppingBag, User, Menu, X, ChevronRight, ChevronDown, ArrowLeft,
  Sparkles, Camera, Mic, Trash2, ArrowUpRight, Flame, ShieldCheck, Grid, Zap,
  PhoneCall, MapPin, PackageCheck, Globe, BookOpen, Gift, Award, Home, Store, Building2
} from 'lucide-react';
import { MOCK_PRODUCTS } from '../api';
import { searchCatalogProducts } from '../lib/searchEngine';
import { getEnrichedCatalog } from '../lib/submenuCatalogMapper';
import { AuraBrandLogo, AuraBrandLogo2D, AuraBrandLogo3D } from './ui';

const TOP_BAR_ANNOUNCEMENTS = [
  '✦ L\'ART DE LA BEAUTÉ — MIỄN PHÍ GIAO HÀNG ĐẶC QUYỀN CHO ĐƠN TỪ 500.000 ₫',
  '🛡️ BẢO CHỨNG 100% CHÍNH HÃNG — BỒI HOÀN 200% VÀ ĐỔI TRẢ 30 NGÀY',
  '✨ TUYỂN TẬP HAUTE PARFUMERIE & CLINICAL DERMATOLOGY CAO CẤP'
];

const TRENDING_KEYWORDS = [
  'Son dưỡng có màu', 'Kem chống nắng kiềm dầu', 'Serum B5 phục hồi',
  'Niacinamide 10%', 'Sữa rửa mặt CeraVe', 'Retinol tái tạo da', 'BHA 2% Paula\'s Choice'
];

const RECENT_SEARCHES_KEY = 'aura_recent_searches';

// 8 danh mục chi tiết theo đúng tiêu chuẩn sàn mỹ phẩm cao cấp
export const MEGA_MENU_CATEGORIES = [
  {
    id: 'skincare',
    name: 'Chăm sóc da mặt',
    slug: 'skincare',
    icon: '✨',
    badge: 'Hot',
    banner: {
      title: 'Routine Phục Hồi & Cấp Ẩm Chuyên Sâu',
      desc: 'Giảm đến 40% tinh chất Hyaluronic và kem dưỡng Ceramide lành tính.',
      img: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&auto=format&fit=crop&q=80',
      actionText: 'Xem bộ sưu tập'
    },
    columns: [
      {
        title: 'Làm sạch da',
        items: ['Tẩy trang (Nước/Dầu/Sáp)', 'Sữa rửa mặt', 'Tẩy tế bào chết (Vật lý/Hóa học)']
      },
      {
        title: 'Cân bằng & Điều trị',
        items: ['Toner / Nước hoa hồng', 'Serum / Tinh chất đặc trị', 'Kem dưỡng ẩm', 'Dầu dưỡng da']
      },
      {
        title: 'Bảo vệ & Phục hồi',
        items: ['Mặt nạ (Giấy/Đất sét/Ngủ)', 'Kem chống nắng', 'Xịt khoáng làm dịu']
      }
    ]
  },
  {
    id: 'makeup',
    name: 'Trang điểm',
    slug: 'makeup',
    icon: '💄',
    banner: {
      title: 'BST Son Kem Mịn Lì & Cushion Căng Bóng',
      desc: 'Sắc son xu hướng mùa mới cùng lớp nền trong trẻo chuẩn Hàn Quốc.',
      img: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=500&auto=format&fit=crop&q=80',
      actionText: 'Mua ngay'
    },
    columns: [
      {
        title: 'Trang điểm Mặt',
        items: ['Kem lót (Primer)', 'Kem nền (Foundation)', 'Cushion', 'Che khuyết điểm', 'Phấn phủ', 'Má hồng', 'Tạo khối / Highlight']
      },
      {
        title: 'Trang điểm Mắt',
        items: ['Kẻ mắt (Eyeliner)', 'Mascara', 'Phấn mắt', 'Kẻ mày']
      },
      {
        title: 'Trang điểm Môi',
        items: ['Son thỏi', 'Son kem / Tint', 'Son bóng', 'Son dưỡng', 'Tẩy da chết môi']
      }
    ]
  },
  {
    id: 'bodycare',
    name: 'Chăm sóc cơ thể',
    slug: 'bodycare',
    icon: '🧴',
    banner: {
      title: 'Dưỡng Thể Trắng Mịn & Lưu Hương',
      desc: 'Sữa tắm và dưỡng thể Niacinamide dưỡng sáng da toàn diện.',
      img: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&auto=format&fit=crop&q=80',
      actionText: 'Khám phá'
    },
    columns: [
      {
        title: 'Làm sạch cơ thể',
        items: ['Sữa tắm', 'Tẩy da chết toàn thân', 'Muối tắm thư giãn']
      },
      {
        title: 'Dưỡng thể & Vệ sinh',
        items: ['Sữa dưỡng thể (Body Lotion)', 'Lăn / Xịt khử mùi', 'Kem dưỡng da tay / chân', 'Triệt lông']
      }
    ]
  },
  {
    id: 'haircare',
    name: 'Chăm sóc tóc & Da đầu',
    slug: 'haircare',
    icon: '💇‍♀️',
    banner: {
      title: 'Giải Pháp Ngừa Rụng & Phục Hồi Tóc',
      desc: 'Dầu gội bưởi và tinh dầu argan nuôi dưỡng tóc bồng bềnh bóng mượt.',
      img: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=500&auto=format&fit=crop&q=80',
      actionText: 'Xem sản phẩm'
    },
    columns: [
      {
        title: 'Làm sạch & Xả tóc',
        items: ['Dầu gội', 'Dầu xả', 'Dầu gội khô']
      },
      {
        title: 'Đặc trị & Dưỡng tóc',
        items: ['Kem ủ / Mặt nạ tóc', 'Tinh dầu dưỡng tóc', 'Xịt mọc tóc', 'Thuốc nhuộm tóc']
      }
    ]
  },
  {
    id: 'fragrance',
    name: 'Nước hoa',
    slug: 'fragrance',
    icon: '🌸',
    banner: {
      title: 'Hương Thơm Đẳng Cấp & Quyến Rũ',
      desc: 'Nước hoa chính hãng từ các thương hiệu hàng đầu thế giới.',
      img: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=500&auto=format&fit=crop&q=80',
      actionText: 'Thử mùi ngay'
    },
    columns: [
      {
        title: 'Nước hoa theo giới tính',
        items: ['Nước hoa Nữ', 'Nước hoa Nam', 'Nước hoa Unisex']
      },
      {
        title: 'Xịt thơm & Khác',
        items: ['Xịt thơm toàn thân (Body Mist)', 'Nước hoa vùng kín', 'Nước hoa chiết mini 10ml']
      }
    ]
  },
  {
    id: 'supplements',
    name: 'Thực phẩm chức năng',
    slug: 'supplements',
    icon: '💊',
    banner: {
      title: 'Inner Beauty - Khỏe Đẹp Từ Bên Trong',
      desc: 'Collagen thủy phân và viên uống chống nắng bảo vệ làn da.',
      img: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=80',
      actionText: 'Tư vấn'
    },
    columns: [
      {
        title: 'Dưỡng da & Trẻ hóa',
        items: ['Collagen', 'Viên uống trắng da', 'Viên uống trị mụn / nội tiết']
      },
      {
        title: 'Sức khỏe tổng thể',
        items: ['Vitamin tổng hợp', 'Viên uống cấp nước Hyaluronic', 'Viên uống kẽm giảm nhờn']
      }
    ]
  },
  {
    id: 'beauty-tools',
    name: 'Phụ kiện làm đẹp',
    slug: 'beauty-tools',
    icon: '🪞',
    banner: {
      title: 'Phụ Kiện Chuyên Nghiệp Cho Nàng',
      desc: 'Bông tẩy trang organic, cọ trang điểm và máy rửa mặt cao cấp.',
      img: 'https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=500&auto=format&fit=crop&q=80',
      actionText: 'Xem thêm'
    },
    columns: [
      {
        title: 'Phụ kiện Makeup',
        items: ['Bông tẩy trang', 'Bộ cọ trang điểm', 'Mút tán nền', 'Kẹp bấm mi']
      },
      {
        title: 'Thiết bị & Chăm sóc',
        items: ['Máy rửa mặt', 'Máy massage nâng cơ', 'Nhíp / Dao cạo mày']
      }
    ]
  }
];

// Dữ liệu Vấn đề da (Shop by Skin Concern)
export const SKIN_CONCERNS_DATA = {
  skinTypes: [
    { title: 'Da Dầu (Oily Skin)', desc: 'Kiềm dầu, thông thoáng lỗ chân lông', query: 'Da Dầu' },
    { title: 'Da Khô (Dry Skin)', desc: 'Cấp ẩm sâu, chống bong tróc', query: 'Da Khô' },
    { title: 'Da Hỗn Hợp (Combination)', desc: 'Cân bằng ẩm - dầu vùng T-zone', query: 'Da Hỗn Hợp' },
    { title: 'Da Nhạy Cảm (Sensitive)', desc: 'Làm dịu kích ứng, củng cố màng bảo vệ', query: 'Da Nhạy Cảm' }
  ],
  concerns: [
    { title: 'Trị mụn & Mờ thâm', desc: 'Mụn viêm, mụn ẩn, thâm đỏ/đen', query: 'Mụn' },
    { title: 'Chống lão hóa & Nếp nhăn', desc: 'Tăng sinh collagen, mờ rãnh nhăn', query: 'Chống lão hóa' },
    { title: 'Dưỡng trắng & Đều màu da', desc: 'Cải thiện sạm nám, đốm nâu', query: 'Dưỡng trắng' },
    { title: 'Thu nhỏ lỗ chân lông', desc: 'Kiểm soát bã nhờn, làm mịn bề mặt', query: 'Lỗ chân lông' },
    { title: 'Phục hồi da hư tổn', desc: 'Phục hồi sau treatment, peel, kem trộn', query: 'Phục hồi' }
  ],
  ingredients: [
    { name: 'BHA / AHA', desc: 'Tẩy tế bào chết, sạch lỗ chân lông', query: 'BHA' },
    { name: 'Retinol', desc: 'Trẻ hóa tế bào, mờ nếp nhăn', query: 'Retinol' },
    { name: 'Vitamin C', desc: 'Chống oxy hóa, sáng da mờ thâm', query: 'Vitamin C' },
    { name: 'Niacinamide', desc: 'Kiềm dầu, thu nhỏ lỗ chân lông, phục hồi', query: 'Niacinamide' },
    { name: 'Hyaluronic Acid (HA)', desc: 'Cấp nước đa tầng, căng mọng da', query: 'Hyaluronic Acid' },
    { name: 'Rau má (Centella)', desc: 'Làm dịu khẩn cấp, kháng viêm mụn', query: 'Centella' }
  ]
};

// Dữ liệu Thương hiệu (Brands)
export const BRANDS_DATA = {
  hotBrands: [
    { name: 'Innisfree', country: 'Hàn Quốc', badge: 'Best Seller' },
    { name: 'La Roche-Posay', country: 'Pháp', badge: 'Dược mỹ phẩm' },
    { name: 'Cosrx', country: 'Hàn Quốc', badge: 'Trend' },
    { name: 'CeraVe', country: 'Mỹ', badge: 'Bác sĩ khuyên dùng' },
    { name: 'Paula\'s Choice', country: 'Mỹ', badge: 'Khoa học' },
    { name: 'Klairs', country: 'Hàn Quốc', badge: 'Dịu nhẹ' },
    { name: 'Some By Mi', country: 'Hàn Quốc', badge: 'Trị mụn' },
    { name: 'Anua', country: 'Hàn Quốc', badge: 'Trending' }
  ],
  categories: [
    { title: 'Dược mỹ phẩm (Derma Cosmetics)', desc: 'Được bác sĩ da liễu khuyên dùng cho da mụn, nhạy cảm' },
    { title: 'Mỹ phẩm cao cấp (High-end)', desc: 'Trải nghiệm xa xỉ, công nghệ độc quyền đẳng cấp' },
    { title: 'Mỹ phẩm thiên nhiên (Vegan / Clean)', desc: 'Thành phần thuần chay, không cồn hương liệu paraben' }
  ]
};

export default function Navbar({
  activeRole,
  setActiveRole,
  cartCount,
  onOpenCart,
  onOpenSkinProfile,
  onOpenSkinScanner,
  onOpenAuthModal,
  onLogout,
  onNavigateHome,
  onNavigateCatalog,
  onNavigateCategory,
  onNavigateTracking,
  onNavigateCombos,
  onNavigateProfile,
  onNavigateAdmin,
  onNavigateSeller,
  onSelectProduct,
  onSearchSubmit,
  onOpenTopBarModal,
  onNavigateFlashSale,
  onCurrencyChange,
  onReplayIntro,
  onOpenTryOn,
  wishlistCount = 0,
  user
}) {
  // 1. Top Bar state
  const [topBarIndex, setTopBarIndex] = useState(0);
  const [currency, setCurrency] = useState(() => localStorage.getItem('aura_currency') || 'VND');
  const [lang, setLang] = useState(() => localStorage.getItem('aura_lang') || 'vi');

  const handleCurrencyChange = (curr) => {
    setCurrency(curr);
    localStorage.setItem('aura_currency', curr);
    window.dispatchEvent(new Event('currency_change'));
    if (onCurrencyChange) onCurrencyChange(curr);
  };

  const handleLangChange = (l) => {
    setLang(l);
    localStorage.setItem('aura_lang', l);
    window.dispatchEvent(new Event('lang_change'));
  };

  // 2. Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const searchContainerRef = useRef(null);

  // 3. Navigation Dropdown States
  const [hoveredNav, setHoveredNav] = useState(null); // 'categories' | 'concerns' | 'brands' | null
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);
  const navDropdownTimeoutRef = useRef(null);

  // 4. Mobile Drawer & Navigation
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileActiveTab, setMobileActiveTab] = useState('categories'); // 'categories' | 'concerns' | 'brands'
  const [mobileSubDrawer, setMobileSubDrawer] = useState(null);

  // 5. Account Menu
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const accountRef = useRef(null);

  // 6. Sticky on Scroll
  const [isScrolled, setIsScrolled] = useState(false);

  // Top Bar Carousel
  useEffect(() => {
    const timer = setInterval(() => {
      setTopBarIndex((prev) => (prev + 1) % TOP_BAR_ANNOUNCEMENTS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  // Load Recent Searches
  useEffect(() => {
    try {
      const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
      if (stored) setRecentSearches(JSON.parse(stored));
    } catch (e) {}
  }, []);

  // Sticky Scroll Listener
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Click outside to close search and account dropdowns
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setIsSearchFocused(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setIsAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (term) => {
    const query = term !== undefined ? term : searchTerm;
    if (!query.trim()) return;

    const updated = [query, ...recentSearches.filter((s) => s.toLowerCase() !== query.toLowerCase())].slice(0, 6);
    setRecentSearches(updated);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));

    setIsSearchFocused(false);
    setHoveredNav(null);
    setIsMobileMenuOpen(false);
    onSearchSubmit(query);
  };

  const handleClearRecents = () => {
    setRecentSearches([]);
    localStorage.removeItem(RECENT_SEARCHES_KEY);
  };

  const openNavDropdown = (navKey) => {
    clearTimeout(navDropdownTimeoutRef.current);
    setHoveredNav(navKey);
  };

  const closeNavDropdownDelayed = () => {
    clearTimeout(navDropdownTimeoutRef.current);
    navDropdownTimeoutRef.current = setTimeout(() => {
      setHoveredNav(null);
    }, 220);
  };

  const allCatalogProducts = useMemo(() => {
    return getEnrichedCatalog(MOCK_PRODUCTS);
  }, []);

  // Matched products for auto-suggest in search bar (token-based & multi-field)
  const matchedProducts = useMemo(() => {
    if (!searchTerm.trim()) return [];
    return searchCatalogProducts(allCatalogProducts, searchTerm).slice(0, 6);
  }, [allCatalogProducts, searchTerm]);

  const isSearchActive = isSearchFocused || Boolean(searchTerm.trim());

  return (
    <motion.div
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 900,
        background: isScrolled ? 'rgba(248, 244, 237, 0.86)' : 'var(--canvas, #F5EFE6)',
        backdropFilter: isScrolled ? 'blur(22px) saturate(165%)' : 'none',
        WebkitBackdropFilter: isScrolled ? 'blur(22px) saturate(165%)' : 'none',
        boxShadow: isScrolled ? '0 10px 30px -10px rgba(28, 24, 21, 0.12), 0 1px 0 rgba(197, 160, 89, 0.32)' : 'none',
        transition: 'background 260ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1)'
      }}
    >
      
      {/* =========================================================================
          TẦNG 2: MAIN HEADER (Tầng giữa - Trọng tâm)
          - Logo thương hiệu (bên trái)
          - Search Bar (ở giữa 40-50%, Auto-suggest, Trending Keywords)
          - Utility Icons: Yêu thích, Tài khoản, Giỏ hàng có badge
         ========================================================================= */}
      <div
        className="main-header-wrapper"
        style={{
          borderBottom: '1px solid rgba(212, 175, 55, 0.22)',
          padding: isScrolled ? '6px 0' : '11px 0',
          transition: 'padding 260ms cubic-bezier(0.22, 1, 0.36, 1)',
          background: 'var(--canvas, #0c0907)'
        }}
      >
        <div
          className="header-fluid-container"
          style={{
            maxWidth: isScrolled ? '1240px' : '1400px',
            width: '100%',
            margin: '0 auto',
            padding: '0 clamp(16px, 2.5vw, 32px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'clamp(16px, 2vw, 28px)',
            transition: 'max-width 260ms cubic-bezier(0.22, 1, 0.36, 1), gap 260ms ease'
          }}
        >
          {/* Logo & Mobile Menu Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="mobile-hamburger-btn"
              style={{
                display: 'none',
                background: 'none',
                border: 'none',
                padding: '6px',
                cursor: 'pointer',
                color: '#1C1815'
              }}
              aria-label="Mở Menu Danh Mục"
            >
              <Menu size={24} />
            </button>

            <AuraBrandLogo2D
              theme="dark"
              size="md"
              onClick={onNavigateHome}
            />
          </div>

          {/* Search Bar (Thu gọn khi chưa dùng, mở rộng mượt khi focus/nhập liệu) */}
          <div
            ref={searchContainerRef}
            className="search-bar-center"
            style={{
              flex: 1,
              minWidth: 0,
              maxWidth: isSearchActive ? '620px' : '520px',
              position: 'relative',
              transition: 'max-width 240ms cubic-bezier(0.22, 1, 0.36, 1)'
            }}
          >
            <div
              className="navbar-search-inner"
              style={{
                display: 'flex',
                alignItems: 'center',
                overflow: 'hidden',
                background: 'var(--canvas-soft, #1a130e)',
                border: isSearchFocused ? '1.5px solid #F7D560' : '1.5px solid rgba(212, 175, 55, 0.35)',
                borderRadius: '9999px',
                padding: isScrolled ? '3px 6px 3px 16px' : '4px 6px 4px 16px',
                transition: 'all 200ms ease',
                boxShadow: isSearchFocused ? '0 0 0 3px rgba(229,107,133,0.15)' : 'none'
              }}
            >
              <Search size={17} style={{ color: isSearchFocused ? '#E56B85' : '#94a3b8', marginRight: '8px', flexShrink: 0 }} />
              <input
                type="text"
                placeholder="Tìm hoạt chất, mỹ phẩm..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSearchSubmit();
                }}
                style={{
                  border: 'none',
                  background: 'transparent',
                  padding: isScrolled ? '6px 0' : '8px 0',
                  fontSize: '13px',
                  flex: 1,
                  minWidth: 0,
                  width: '100%',
                  outline: 'none',
                  color: '#1C1815'
                }}
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', padding: '4px 8px', cursor: 'pointer', flexShrink: 0 }}
                >
                  <X size={15} />
                </button>
              )}
              <button
                className="navbar-search-submit-btn"
                onClick={() => handleSearchSubmit()}
                style={{
                  background: 'linear-gradient(135deg, #E56B85 0%, #D44D6C 100%)',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '9999px',
                  padding: isScrolled ? '6px 15px' : '7px 16px',
                  fontSize: '13px',
                  fontWeight: 650,
                  cursor: 'pointer',
                  letterSpacing: '0.02em',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(229, 107, 133, 0.35)',
                  transition: 'all 200ms ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, #D44D6C 0%, #C23855 100%)';
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(229, 107, 133, 0.45)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, #E56B85 0%, #D44D6C 100%)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(229, 107, 133, 0.35)';
                }}
              >
                <span className="search-btn-label">Tìm kiếm</span>
                <Search size={14} className="search-btn-icon-mobile" />
              </button>
            </div>

            {/* Auto-suggest & Recent Searches Popover (Chỉ hiện khi khách hàng click vào ô tìm kiếm) */}
            {isSearchFocused && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  left: 0,
                  right: 0,
                  background: '#FAF8F5',
                  border: '1px solid #E8E4DC',
                  borderRadius: '16px',
                  boxShadow: '0 20px 40px -15px rgba(20, 20, 20, 0.12), 0 0 1px rgba(20, 20, 20, 0.08)',
                  padding: '18px 20px',
                  zIndex: 950
                }}
              >
                {!searchTerm.trim() ? (
                  <div>
                    {/* Gợi ý tìm kiếm thịnh hành */}
                    <div style={{ marginBottom: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                        <Sparkles size={14} style={{ color: '#C5A059' }} />
                        <span style={{ fontSize: '11px', fontWeight: 700, color: '#121212', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Gợi ý tìm kiếm phổ biến
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {['Kem chống nắng kiềm dầu', 'Serum B5 phục hồi', 'BHA 2%', 'Son dưỡng màu', 'Niacinamide'].map((tag, idx) => (
                          <button
                            key={idx}
                            onClick={() => { setSearchTerm(tag); handleSearchSubmit(tag); }}
                            style={{
                              background: '#ffffff',
                              border: '1px solid #E8E4DC',
                              color: '#262626',
                              borderRadius: '9999px',
                              padding: '5px 14px',
                              fontSize: '12px',
                              fontWeight: 500,
                              cursor: 'pointer',
                              transition: 'all 150ms ease'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.borderColor = '#C5A059';
                              e.currentTarget.style.background = '#FAF5EB';
                              e.currentTarget.style.color = '#C5A059';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.borderColor = '#E8E4DC';
                              e.currentTarget.style.background = '#ffffff';
                              e.currentTarget.style.color = '#262626';
                            }}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>

                    {recentSearches.length > 0 && (
                      <div style={{ marginBottom: '14px', borderTop: '1px solid #E8E4DC', paddingTop: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <span style={{ fontSize: '11px', fontWeight: 700, color: '#66615B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            Lịch sử tìm kiếm
                          </span>
                          <button
                            onClick={handleClearRecents}
                            style={{ background: 'none', border: 'none', fontSize: '11.5px', fontWeight: 600, color: '#66615B', cursor: 'pointer', textDecoration: 'underline' }}
                          >
                            Xóa hết
                          </button>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {recentSearches.map((kw, idx) => (
                            <div
                              key={idx}
                              onClick={() => { setSearchTerm(kw); handleSearchSubmit(kw); }}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                background: '#ffffff',
                                border: '1px solid #E8E4DC',
                                borderRadius: '9999px',
                                padding: '4px 12px',
                                fontSize: '12px',
                                cursor: 'pointer'
                              }}
                            >
                              <span>{kw}</span>
                              <span
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const updated = recentSearches.filter((_, i) => i !== idx);
                                  setRecentSearches(updated);
                                  localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
                                }}
                                style={{ color: '#94a3b8', display: 'flex' }}
                              >
                                <X size={12} />
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div style={{ borderTop: '1px solid #E8E4DC', paddingTop: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                        <span style={{ color: '#C5A059', fontSize: '13px' }}>✦</span>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: '#66615B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          Từ khóa xu hướng làm đẹp
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {TRENDING_KEYWORDS.map((tag, idx) => (
                          <button
                            key={idx}
                            onClick={() => { setSearchTerm(tag); handleSearchSubmit(tag); }}
                            style={{
                              background: '#ffffff',
                              border: '1px solid #E8E4DC',
                              color: '#121212',
                              borderRadius: '9999px',
                              padding: '5px 12px',
                              fontSize: '12px',
                              fontWeight: 500,
                              cursor: 'pointer',
                              transition: 'all 150ms ease'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.borderColor = '#C5A059';
                              e.currentTarget.style.background = '#FAF5EB';
                              e.currentTarget.style.color = '#C5A059';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.borderColor = '#E8E4DC';
                              e.currentTarget.style.background = '#ffffff';
                              e.currentTarget.style.color = '#121212';
                            }}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    {matchedProducts.length > 0 ? (
                      <div>
                        <span style={{ fontSize: '12px', fontWeight: 750, color: '#475569', textTransform: 'uppercase', marginBottom: '8px', display: 'block' }}>
                          Gợi ý sản phẩm phù hợp
                        </span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '10px' }}>
                          {matchedProducts.map((p) => (
                            <div
                              key={p.id}
                              onClick={() => { onSelectProduct(p); setIsSearchFocused(false); }}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '6px 8px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                transition: 'background 120ms ease'
                              }}
                              onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                            >
                              <img
                                src={p.images?.[0] || '/products/PROD-CRW-001.jpg'}
                                alt={p.name}
                                style={{ width: '42px', height: '42px', borderRadius: '6px', objectFit: 'contain', background: '#f8fafc', padding: '2px' }}
                              />
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={{ fontSize: '13px', fontWeight: 600, color: '#1C1815', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {p.name}
                                </p>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  {p.brand && <span style={{ fontSize: '12.5px', color: '#334155', fontWeight: 500 }}>{p.brand}</span>}
                                  <span style={{ fontSize: '12.5px', color: '#e11d48', fontWeight: 700 }}>
                                    {((p.variants?.[0]?.price ?? p.price) || 0).toLocaleString('vi-VN')} đ
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        <button
                          onClick={() => handleSearchSubmit()}
                          style={{
                            width: '100%',
                            textAlign: 'center',
                            fontSize: '12.5px',
                            color: '#e11d48',
                            fontWeight: 600,
                            padding: '8px',
                            borderTop: '1px solid #f1f5f9',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer'
                          }}
                        >
                          Xem tất cả kết quả cho "{searchTerm}" →
                        </button>
                      </div>
                    ) : (
                      <p style={{ fontSize: '13px', color: '#64748b', textAlign: 'center', padding: '12px' }}>
                        Nhấn <strong>Enter</strong> để tìm kiếm kết quả cho "{searchTerm}"
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Utility Icons (Yêu thích, Tài khoản, Giỏ hàng có badge) */}
          <div className="top-bar-right navbar-utility-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
            {/* Wishlist */}
            <button
              className="navbar-wishlist-btn"
              onClick={() => onNavigateCatalog()}
              style={{ background: 'none', border: 'none', cursor: 'pointer', position: 'relative', padding: '6px', color: '#1C1815', flexShrink: 0 }}
              title="Sản phẩm yêu thích"
            >
              <Heart size={22} />
              {wishlistCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '2px',
                    right: '2px',
                    background: '#f43f5e',
                    color: '#ffffff',
                    fontSize: '11.5px',
                    fontWeight: 800,
                    borderRadius: '50%',
                    minWidth: '18px',
                    height: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 4px'
                  }}
                >
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Account Profile Dropdown / Login Button */}
            <div ref={accountRef} className="navbar-account-wrap" style={{ position: 'relative', flexShrink: 0 }}>
              {user ? (
                /* KHI ĐÃ ĐĂNG NHẬP: Hiện như trên ảnh của bạn:
                   (Icon User) Tài khoản
                               [Tên tài khoản]
                */
                <button
                  onClick={() => setIsAccountMenuOpen(!isAccountMenuOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#1C1815',
                    padding: '5px 7px',
                    borderRadius: '8px',
                    whiteSpace: 'nowrap',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: '#fdf2f8', border: '1.5px solid #fbcfe8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <User size={18} style={{ color: '#ec4899' }} />
                  </div>
                  <div className="account-text-desktop" style={{ textAlign: 'left', lineHeight: 1.25, whiteSpace: 'nowrap' }}>
                    <span style={{ fontSize: '12px', color: '#64748b', display: 'block', fontWeight: 600, whiteSpace: 'nowrap' }}>Tài khoản</span>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#1C1815', whiteSpace: 'nowrap' }}>{user.name || user.fullName || user.email}</span>
                  </div>
                </button>
              ) : (
                /* KHI CHƯA ĐĂNG NHẬP: Chỉ hiện nút Đăng nhập / Đăng ký */
                <button
                  onClick={onOpenAuthModal}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                    background: '#FCFAF6', border: '1.5px solid rgba(197, 160, 89, 0.28)', cursor: 'pointer', color: '#1C1815',
                    padding: '5px 7px',
                    borderRadius: '10px',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#fdf2f8';
                    e.currentTarget.style.borderColor = '#fbcfe8';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#f8fafc';
                    e.currentTarget.style.borderColor = '#e2e8f0';
                  }}
                >
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#F5EFE6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <User size={18} style={{ color: '#ec4899' }} />
                  </div>
                  <div className="account-text-desktop" style={{ textAlign: 'left', lineHeight: 1.25, whiteSpace: 'nowrap' }}>
                    <span style={{ fontSize: '12px', color: '#64748b', display: 'block', fontWeight: 600, whiteSpace: 'nowrap' }}>Tài khoản</span>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#ec4899', whiteSpace: 'nowrap' }}>Đăng nhập / Đăng ký</span>
                  </div>
                </button>
              )}

              {isAccountMenuOpen && user && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    right: 0,
                    width: '240px',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                    padding: '8px',
                    zIndex: 950
                  }}
                >
                  <div style={{ padding: '8px 10px', borderBottom: '1px solid #f1f5f9' }}>
                    <p style={{ fontSize: '13px', fontWeight: 700, color: '#1C1815' }}>{user?.name || 'Khách Vãng Lai'}</p>
                    <p style={{ fontSize: '12px', color: '#64748b' }}>{user?.email || 'Chưa đăng nhập'}</p>
                    <div style={{ marginTop: '6px' }}>
                      <span
                        style={{
                          background: user?.role === 'ADMIN' ? '#fef3c7' : user?.role === 'SELLER' ? '#eff6ff' : '#fdf2f8',
                          color: user?.role === 'ADMIN' ? '#92400e' : user?.role === 'SELLER' ? '#1d4ed8' : '#be185d',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          padding: '3px 10px',
                          borderRadius: '9999px',
                          display: 'inline-block'
                        }}
                      >
                        Quyền: {user?.role === 'ADMIN' ? 'Quản Trị Viên (Admin)' : user?.role === 'SELLER' ? 'Người Bán (Seller)' : 'Khách Mua (Buyer)'}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', padding: '6px 0' }}>
                    {onNavigateProfile && (
                      <button
                        onClick={() => { setIsAccountMenuOpen(false); onNavigateProfile(); }}
                        style={{ padding: '8px 10px', fontSize: '13px', textAlign: 'left', border: 'none', background: '#fdf2f8', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', color: '#db2777', fontWeight: 700 }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = '#fce7f3')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = '#fdf2f8')}
                      >
                        <User size={16} style={{ color: '#ec4899' }} /> Hồ sơ & Quản lý tài khoản
                      </button>
                    )}
                    {user?.role === 'ADMIN' && (
                      <button
                        onClick={() => { setIsAccountMenuOpen(false); if (onNavigateAdmin) onNavigateAdmin(); }}
                        style={{ padding: '8px 10px', fontSize: '13px', textAlign: 'left', border: 'none', background: '#fef3c7', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', color: '#b45309', fontWeight: 700 }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = '#fde68a')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = '#fef3c7')}
                      >
                        <ShieldCheck size={16} style={{ color: '#d97706' }} /> Kênh Quản Trị Hệ Thống
                      </button>
                    )}
                    {user?.role === 'SELLER' && (
                      <>
                      <button
                        onClick={() => { setIsAccountMenuOpen(false); if (onNavigateSeller) onNavigateSeller(); }}
                        style={{ padding: '8px 10px', fontSize: '13px', textAlign: 'left', border: 'none', background: '#eff6ff', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', color: '#1d4ed8', fontWeight: 700 }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = '#dbeafe')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = '#eff6ff')}
                      >
                        <Store size={16} style={{ color: '#2563eb' }} /> Kênh Người Bán (Shop)
                      </button>
                      <button
                        onClick={() => { setIsAccountMenuOpen(false); if (onNavigateSeller) onNavigateSeller('wholesale'); }}
                        style={{ padding: '8px 10px', fontSize: '13px', textAlign: 'left', border: 'none', background: '#fff1f2', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', color: '#e11d48', fontWeight: 700 }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = '#ffe4e6')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = '#fff1f2')}
                      >
                        <Building2 size={16} style={{ color: '#f43f5e' }} /> Kênh Bán Sỉ Lumelle (B2B)
                      </button>
                    </>
                    )}
                    <button
                      onClick={() => { setIsAccountMenuOpen(false); if (onNavigateHome) onNavigateHome(); }}
                      style={{ padding: '8px 10px', fontSize: '13px', textAlign: 'left', border: 'none', background: '#f8fafc', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', color: '#1C1815', fontWeight: 650 }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = '#f1f5f9')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = '#f8fafc')}
                    >
                      <Home size={16} style={{ color: '#ec4899' }} /> Về Trang Chủ Mua Sắm
                    </button>
                    <button
                      onClick={() => { setIsAccountMenuOpen(false); onOpenAuthModal(); }}
                      style={{ padding: '8px 10px', fontSize: '13px', textAlign: 'left', border: 'none', background: '#ffffff', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', fontWeight: 600 }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = '#ffffff')}
                    >
                      <User size={16} style={{ color: '#94a3b8' }} /> Đổi tài khoản / Đăng nhập
                    </button>
                    {user?.role === 'BUYER' && (
                      <>
                        <button
                          onClick={() => { setIsAccountMenuOpen(false); if (onOpenSkinScanner) onOpenSkinScanner(); else onOpenSkinProfile(); }}
                          style={{ padding: '8px 10px', fontSize: '13px', textAlign: 'left', border: 'none', background: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', color: '#1C1815' }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                        >
                          <Sparkles size={16} style={{ color: '#ec4899' }} /> Hồ sơ & Phân tích da
                        </button>
                        <button
                          onClick={() => { setIsAccountMenuOpen(false); onNavigateTracking(); }}
                          style={{ padding: '8px 10px', fontSize: '13px', textAlign: 'left', border: 'none', background: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', color: '#1C1815' }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                        >
                          <PackageCheck size={16} style={{ color: '#3b82f6' }} /> Lịch sử đơn hàng
                        </button>
                        <button
                          onClick={() => { setIsAccountMenuOpen(false); onNavigateCombos(); }}
                          style={{ padding: '8px 10px', fontSize: '13px', textAlign: 'left', border: 'none', background: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', color: '#1C1815' }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                        >
                          <Gift size={16} style={{ color: '#10b981' }} /> Combo tiết kiệm
                        </button>
                      </>
                    )}
                    {onLogout && (
                      <button
                        onClick={() => { setIsAccountMenuOpen(false); onLogout(); }}
                        style={{ padding: '8px 10px', fontSize: '12px', textAlign: 'left', border: 'none', background: 'none', borderRadius: '6px', cursor: 'pointer', color: '#ef4444', borderTop: '1px solid #f1f5f9', marginTop: '4px' }}
                      >
                        Đăng xuất
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Cart Button */}
            <button
              className="navbar-cart-btn"
              data-aura-cart-target="true"
              onClick={onOpenCart}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                background: '#ec4899',
                color: '#ffffff',
                border: 'none',
                borderRadius: '9999px',
                padding: isScrolled ? '7px 14px' : '8px 16px',
                fontSize: '13px',
                fontWeight: 650,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                boxShadow: '0 4px 12px rgba(236,72,153,0.35)',
                transition: 'all 150ms ease'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = '#db2777')}
              onMouseLeave={(e) => (e.currentTarget.style.background = '#ec4899')}
            >
              <ShoppingBag size={18} />
              <span className="cart-label-desktop">Giỏ hàng</span>
              {cartCount > 0 && (
                <span
                  style={{
                    background: '#ffffff',
                    color: '#e11d48',
                    fontSize: '11.5px',
                    fontWeight: 800,
                    borderRadius: '9999px',
                    minWidth: '18px',
                    height: '18px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 6px',
                    marginLeft: '4px'
                  }}
                >
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 1.5, rotate: -10 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 18 }}
                    className="tabular-nums"
                    style={{ display: 'inline-block' }}
                  >
                    {cartCount > 99 ? '99+' : cartCount}
                  </motion.span>
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          TẦNG 3: MAIN NAVIGATION (Thanh Menu chính ghim Sticky)
          Gồm 7 mục chuẩn ảnh mẫu:
          1. ☰ DANH MỤC SẢN PHẨM (Mega Menu tràn viền 5 cột)
          2. TRANG ĐIỂM
          3. CHĂM SÓC DA
          4. ⚡ FLASH SALE
          5. THƯƠNG HIỆU
          6. GƯƠNG AR VTO
          7. SOI DA AI
         ========================================================================= */}
      <nav
        className="main-navigation-bar"
        style={{
          width: isScrolled ? 'min(calc(100% - 32px), 1240px)' : '100%',
          margin: '0 auto',
          borderRadius: isScrolled ? '9999px' : '0',
          borderBottom: '1px solid rgba(197, 160, 89, 0.24)',
          background: 'rgba(252, 249, 244, 0.94)',
          backdropFilter: 'blur(24px) saturate(160%)',
          WebkitBackdropFilter: 'blur(24px) saturate(160%)',
          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.85)',
          position: 'relative',
          overflow: 'visible',
          transition: 'width 260ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 260ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1)'
        }}
      >
        <div
          className="nav-fluid-container"
          style={{
            maxWidth: isScrolled ? '1160px' : '1400px',
            width: '100%',
            margin: '0 auto',
            padding: isScrolled ? '0 20px' : '0 clamp(16px, 2.5vw, 32px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: isScrolled ? '10px' : '16px',
            height: isScrolled ? '40px' : '44px',
            transition: 'max-width 260ms cubic-bezier(0.22, 1, 0.36, 1), height 220ms ease, padding 220ms ease'
          }}
        >
          {/* ZONE 1: ANCHOR MEGA MENU BUTTON */}
          <div style={{ display: 'flex', alignItems: 'center', height: '100%', gap: isScrolled ? '10px' : '14px', flexShrink: 0 }}>
            <div
              onMouseEnter={() => openNavDropdown('categories')}
              onMouseLeave={closeNavDropdownDelayed}
              style={{ height: '100%', display: 'flex', alignItems: 'center' }}
            >
              <button
                type="button"
                aria-haspopup="true"
                aria-expanded={hoveredNav === 'categories'}
                aria-controls="main-category-mega-menu"
                onClick={() => openNavDropdown('categories')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  background: hoveredNav === 'categories'
                    ? 'linear-gradient(135deg, #1C1815 0%, #2D251F 100%)'
                    : '#FFFFFF',
                  color: hoveredNav === 'categories' ? '#F5E6C8' : '#1C1815',
                  border: hoveredNav === 'categories'
                    ? '1px solid rgba(212, 175, 55, 0.55)'
                    : '1px solid rgba(197, 160, 89, 0.36)',
                  borderRadius: '9999px',
                  padding: isScrolled ? '5px 12px' : '6px 14px',
                  fontSize: isScrolled ? '11px' : '11.5px',
                  fontWeight: 750,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  letterSpacing: '0.06em',
                  boxShadow: hoveredNav === 'categories'
                    ? '0 8px 20px -6px rgba(28, 24, 21, 0.32)'
                    : '0 2px 8px rgba(28, 24, 21, 0.04)',
                  transition: 'all 220ms cubic-bezier(0.22, 1, 0.36, 1)'
                }}
              >
                <Menu size={14} style={{ color: hoveredNav === 'categories' ? '#E2C582' : '#B58E43', transition: 'color 200ms ease' }} />
                <span>DANH MỤC SẢN PHẨM</span>
                <ChevronDown size={13} style={{ opacity: 0.75, transform: hoveredNav === 'categories' ? 'rotate(180deg)' : 'none', transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)' }} />
              </button>
            </div>

            {/* Subtle Couture Vertical Hairline */}
            <div style={{ width: '1px', height: '18px', background: 'linear-gradient(180deg, transparent, rgba(197, 160, 89, 0.42), transparent)' }} />
          </div>

          {/* ZONE 2: CENTER NAV HUB */}
          <div
            className="nav-center-hub"
            style={{
              display: 'flex',
              alignItems: 'center',
              height: '100%',
              gap: isScrolled ? 'clamp(6px, 0.9vw, 12px)' : 'clamp(8px, 1.15vw, 16px)',
              flexWrap: 'nowrap',
              minWidth: 0,
              overflow: 'hidden',
              transition: 'gap 220ms ease'
            }}
          >
            {/* 1. Trang điểm */}
            <button
              onClick={() => onNavigateCategory('Trang điểm')}
              className="main-nav-link aura-nav-item"
            >
              TRANG ĐIỂM
            </button>

            {/* 2. Chăm sóc da */}
            <button
              onClick={() => onNavigateCategory('Chăm sóc da mặt')}
              className="main-nav-link aura-nav-item"
            >
              CHĂM SÓC DA
            </button>

            {/* 3. Nước hoa & Body */}
            <button
              onClick={() => onNavigateCategory('Nước hoa')}
              className="main-nav-link aura-nav-item"
            >
              NƯỚC HOA &amp; BODY
            </button>

            {/* 4. Flash Sale */}
            <button
              onClick={() => {
                if (onNavigateFlashSale) onNavigateFlashSale();
                else { onSearchSubmit('Sale'); onNavigateCatalog(); }
              }}
              className="main-nav-link aura-nav-item aura-nav-item--sale"
              style={{ gap: '5px', fontWeight: 800 }}
            >
              <Zap size={13} style={{ color: '#D14768', fill: '#D14768' }} />
              <span>FLASH SALE</span>
            </button>

            {/* 5. Thương hiệu */}
            <div
              onMouseEnter={() => openNavDropdown('brands')}
              onMouseLeave={closeNavDropdownDelayed}
              style={{ height: '100%', display: 'flex', alignItems: 'center' }}
            >
              <button
                onClick={() => onNavigateCatalog()}
                data-active={hoveredNav === 'brands' ? 'true' : 'false'}
                className="main-nav-link aura-nav-item"
              >
                <span>THƯƠNG HIỆU</span>
              </button>
            </div>

            {/* 6. Gương AR VTO */}
            <button
              onClick={() => {
                if (onOpenTryOn) onOpenTryOn();
                else onNavigateCatalog();
              }}
              className="main-nav-link aura-nav-item"
              style={{ gap: '6px' }}
            >
              <span>THỬ MÀU SON</span>
              <span
                style={{
                  fontSize: '9px',
                  fontWeight: 800,
                  padding: '1.5px 6px',
                  borderRadius: '999px',
                  background: 'linear-gradient(135deg, #FFF1F4 0%, #FCE4EA 100%)',
                  color: '#C84B68',
                  border: '1px solid rgba(200, 75, 104, 0.28)',
                  letterSpacing: '0.06em',
                  lineHeight: 1.2
                }}
              >
                MỚI
              </span>
            </button>

            {/* 7. Soi Da AI */}
            <button
              onClick={() => {
                if (onOpenSkinScanner) onOpenSkinScanner(); else if (onOpenSkinProfile) onOpenSkinProfile();
                else onNavigateCatalog();
              }}
              className="main-nav-link aura-nav-item"
              style={{ gap: '6px' }}
            >
              <span>SOI DA</span>
              <span
                style={{
                  fontSize: '9px',
                  fontWeight: 800,
                  padding: '1.5px 6px',
                  borderRadius: '999px',
                  background: 'linear-gradient(135deg, #FCF6E8 0%, #F6E9C9 100%)',
                  color: '#8F6B20',
                  border: '1px solid rgba(197, 160, 89, 0.38)',
                  letterSpacing: '0.06em',
                  lineHeight: 1.2
                }}
              >
                FREE
              </span>
            </button>
          </div>

          {/* ZONE 3: RIGHT SERVICE GUARANTEES */}
          <div className="nav-trust-guarantees" style={{ display: isScrolled ? 'none' : 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#4A4138', fontWeight: 650, letterSpacing: '0.015em', flexShrink: 0, whiteSpace: 'nowrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <ShieldCheck size={13} style={{ color: '#B58E43' }} />
              <span>100% Chính Hãng CBMP</span>
            </div>
            <span style={{ color: 'rgba(197, 160, 89, 0.45)', fontSize: '10px' }}>•</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#5A5047' }}>
              <PackageCheck size={13} style={{ color: '#0F766E' }} />
              <span>Freeship Đơn Từ 299K</span>
            </div>
          </div>
        </div>

        {/* =========================================================================
            DROPDOWN 1: MEGA MENU 51 SUB-MENUS KHÔI PHỤC CHUẨN NGUYÊN BẢN (Editorial Blush Glass Panel)
            - Cột trái: 7 Ngành hàng lớn (Chăm sóc da, Trang điểm, Cơ thể, Tóc, Nước hoa, TPCN, Phụ kiện)
            - Cột giữa: Toàn bộ các cột danh mục con chi tiết (51 submenus)
            - Cột phải: Visual Banner sang trọng theo ngành hàng tương ứng
           ========================================================================= */}
        <AnimatePresence>
        {hoveredNav === 'categories' && (
          <motion.div
            id="main-category-mega-menu"
            initial={{ opacity: 0, y: 10, scale: 0.992 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.995 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => openNavDropdown('categories')}
            onMouseLeave={closeNavDropdownDelayed}
            style={{
              position: 'absolute',
              top: '100%',
              left: 'clamp(16px, 2.5vw, 32px)',
              right: 'clamp(16px, 2.5vw, 32px)',
              maxWidth: '1400px',
              margin: '10px auto 0',
              background: 'rgba(255, 253, 250, 0.98)',
              backdropFilter: 'blur(28px) saturate(160%)',
              WebkitBackdropFilter: 'blur(28px) saturate(160%)',
              border: '1px solid rgba(197, 160, 89, 0.28)',
              borderRadius: '24px',
              boxShadow: '0 30px 70px -18px rgba(28, 24, 21, 0.18), 0 8px 24px -8px rgba(197, 160, 89, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
              zIndex: 950,
              overflow: 'hidden'
            }}
          >
            <div style={{ display: 'flex', minHeight: '436px' }}>
              {/* Cột trái: Danh sách các ngành hàng chính */}
              <div
                style={{
                  width: '268px',
                  background: 'linear-gradient(180deg, #FAF6F0 0%, #F6EFE6 100%)',
                  borderRight: '1px solid rgba(197, 160, 89, 0.2)',
                  padding: '14px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  flexShrink: 0
                }}
              >
                {MEGA_MENU_CATEGORIES.map((cat, idx) => {
                  const isActive = activeCategoryIndex === idx;
                  return (
                    <div
                      key={cat.id}
                      onMouseEnter={() => setActiveCategoryIndex(idx)}
                      onClick={() => {
                        onNavigateCategory(cat.name);
                        setHoveredNav(null);
                      }}
                      style={{
                        position: 'relative',
                        padding: '11px 14px',
                        borderRadius: '13px',
                        fontSize: '13px',
                        fontWeight: isActive ? 750 : 550,
                        color: isActive ? '#1C1815' : '#4A4138',
                        background: isActive ? '#FFFFFF' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        boxShadow: isActive ? '0 4px 14px rgba(28, 24, 21, 0.06), inset 0 0 0 1px rgba(197, 160, 89, 0.25)' : 'none',
                        transition: 'all 180ms cubic-bezier(0.22, 1, 0.36, 1)'
                      }}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          style={{
                            position: 'absolute',
                            left: '4px',
                            top: '22%',
                            bottom: '22%',
                            width: '3px',
                            borderRadius: '9999px',
                            background: 'linear-gradient(180deg, #C5A059 0%, #E56B85 100%)'
                          }}
                        />
                      )}
                      <span style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingLeft: isActive ? '6px' : '2px', transition: 'padding-left 180ms ease' }}>
                        <span>{cat.icon}</span>
                        <span>{cat.name}</span>
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {cat.badge && (
                          <span style={{ fontSize: '10px', background: '#FFF1F4', color: '#C84B68', border: '1px solid rgba(200, 75, 104, 0.25)', padding: '1.5px 7px', borderRadius: '9999px', fontWeight: 800, letterSpacing: '0.03em' }}>
                            {cat.badge}
                          </span>
                        )}
                        <ChevronRight size={13} style={{ color: isActive ? '#C5A059' : '#B8ACA0', transform: isActive ? 'translateX(2px)' : 'none', transition: 'all 180ms ease' }} />
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Phần giữa: Các cột danh mục con chi tiết (51 submenus) */}
              <motion.div
                key={activeCategoryIndex}
                initial={{ opacity: 0.4, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  flex: 1,
                  padding: '28px 36px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '28px',
                  background: '#FFFFFF'
                }}
              >
                {MEGA_MENU_CATEGORIES[activeCategoryIndex]?.columns?.map((col, cIdx) => (
                  <div key={cIdx}>
                    <h4
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 800,
                        color: '#8F6B20',
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        marginBottom: '14px',
                        paddingBottom: '9px',
                        borderBottom: '1px solid rgba(197, 160, 89, 0.22)'
                      }}
                    >
                      {col.title}
                    </h4>
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '7px' }}>
                      {col.items.map((subItem, sIdx) => (
                        <li key={sIdx}>
                          <button
                            onClick={() => {
                              onSearchSubmit(subItem);
                              setHoveredNav(null);
                            }}
                            className="group relative flex items-center gap-2 py-1 text-left w-full text-[13px] font-medium text-[#3D352F] hover:text-[#B8425E] transition-all duration-200 outline-none"
                            style={{
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer'
                            }}
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 flex-shrink-0"
                              style={{ background: 'linear-gradient(135deg, #C5A059, #E56B85)' }}
                            />
                            <span className="group-hover:translate-x-1 transition-transform duration-200">
                              {subItem}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </motion.div>

              {/* Cột phải: Visual Banner sản phẩm nổi bật theo ngành hàng */}
              {MEGA_MENU_CATEGORIES[activeCategoryIndex]?.banner && (
                <div
                  style={{
                    width: '316px',
                    padding: '24px',
                    borderLeft: '1px solid rgba(197, 160, 89, 0.2)',
                    background: 'linear-gradient(155deg, #FCF9F4 0%, #F7EDE6 60%, #FBEAEF 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    flexShrink: 0
                  }}
                >
                  <div>
                    <div
                      style={{
                        borderRadius: '16px',
                        overflow: 'hidden',
                        marginBottom: '16px',
                        border: '1px solid rgba(197, 160, 89, 0.24)',
                        boxShadow: '0 14px 30px -10px rgba(28, 24, 21, 0.16)'
                      }}
                    >
                      <img
                        src={MEGA_MENU_CATEGORIES[activeCategoryIndex].banner.img}
                        alt="Campaign Banner"
                        className="hover:scale-105 transition-transform duration-700"
                        style={{
                          width: '100%',
                          height: '168px',
                          objectFit: 'cover',
                          display: 'block'
                        }}
                      />
                    </div>
                    <h5
                      style={{
                        fontFamily: "var(--font-serif, 'Playfair Display', Georgia, serif)",
                        fontSize: '16px',
                        fontWeight: 700,
                        color: '#1C1815',
                        lineHeight: 1.35,
                        marginBottom: '6px'
                      }}
                    >
                      {MEGA_MENU_CATEGORIES[activeCategoryIndex].banner.title}
                    </h5>
                    <p style={{ fontSize: '12px', color: '#645A51', lineHeight: 1.55 }}>
                      {MEGA_MENU_CATEGORIES[activeCategoryIndex].banner.desc}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      onNavigateCategory(MEGA_MENU_CATEGORIES[activeCategoryIndex].name);
                      setHoveredNav(null);
                    }}
                    style={{
                      marginTop: '16px',
                      background: 'linear-gradient(135deg, #1C1815 0%, #302822 100%)',
                      color: '#F5E6C8',
                      border: '1px solid rgba(212, 175, 55, 0.45)',
                      borderRadius: '9999px',
                      padding: '10px 18px',
                      fontSize: '12px',
                      fontWeight: 750,
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      boxShadow: '0 10px 24px -8px rgba(28, 24, 21, 0.35)'
                    }}
                    className="hover:scale-[1.02] transition-transform"
                  >
                    <span>{MEGA_MENU_CATEGORIES[activeCategoryIndex].banner.actionText || 'Khám phá ngay'}</span>
                    <ArrowUpRight size={14} style={{ color: '#E2C582' }} />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
        </AnimatePresence>

        {/* =========================================================================
            DROPDOWN 2: VẤN ĐỀ DA & HOẠT CHẤT (Shop by Skin Concern)
            - Theo loại da: Dầu, Khô, Nhạy cảm, Hỗn hợp
            - Theo vấn đề: Mụn, Lão hóa, Dưỡng trắng, Lỗ chân lông, Phục hồi
            - Theo hoạt chất (Ingredients): BHA, Retinol, Vitamin C, Niacinamide...
           ========================================================================= */}
        {hoveredNav === 'concerns' && (
          <div
            onMouseEnter={() => openNavDropdown('concerns')}
            onMouseLeave={closeNavDropdownDelayed}
            style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              background: '#ffffff',
              borderBottom: '2px solid #e2e8f0',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              padding: '28px 0',
              zIndex: 890
            }}
          >
            <div style={{ maxWidth: '1400px', width: '100%', margin: '0 auto', padding: '0 clamp(16px, 2.5vw, 32px)', display: 'grid', gridTemplateColumns: '1fr 1fr 1.2fr', gap: '36px' }}>
              {/* Cột 1: Phân loại theo loại da */}
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 800, color: '#1C1815', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>🧴</span> THEO LOẠI DA (SKIN TYPE)
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {SKIN_CONCERNS_DATA.skinTypes.map((st, i) => (
                    <div
                      key={i}
                      onClick={() => { onSearchSubmit(st.query); setHoveredNav(null); }}
                      style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #f1f5f9', cursor: 'pointer', transition: 'all 120ms ease' }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#ec4899'; e.currentTarget.style.background = '#fdf2f8'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#f1f5f9'; e.currentTarget.style.background = 'transparent'; }}
                    >
                      <p style={{ fontSize: '13px', fontWeight: 650, color: '#1C1815' }}>{st.title}</p>
                      <p style={{ fontSize: '12.5px', color: '#475569', lineHeight: 1.45 }}>{st.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cột 2: Phân loại theo tình trạng da */}
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 800, color: '#1C1815', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>🎯</span> THEO TÌNH TRẠNG / VẤN ĐỀ
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {SKIN_CONCERNS_DATA.concerns.map((sc, i) => (
                    <div
                      key={i}
                      onClick={() => { onSearchSubmit(sc.query); setHoveredNav(null); }}
                      style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #f1f5f9', cursor: 'pointer', transition: 'all 120ms ease' }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#ec4899'; e.currentTarget.style.background = '#fdf2f8'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#f1f5f9'; e.currentTarget.style.background = 'transparent'; }}
                    >
                      <p style={{ fontSize: '13px', fontWeight: 650, color: '#1C1815' }}>{sc.title}</p>
                      <p style={{ fontSize: '12.5px', color: '#475569', lineHeight: 1.45 }}>{sc.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cột 3: Phân loại theo hoạt chất INCI vàng */}
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 800, color: '#1C1815', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>🔬</span> HOẠT CHẤT CHUYÊN SÂU (INCI)
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  {SKIN_CONCERNS_DATA.ingredients.map((ing, i) => (
                    <div
                      key={i}
                      onClick={() => { onSearchSubmit(ing.query); setHoveredNav(null); }}
                      style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fafafa', cursor: 'pointer' }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#ec4899'; e.currentTarget.style.background = '#fdf2f8'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = '#fafafa'; }}
                    >
                      <strong style={{ fontSize: '12px', color: '#ec4899', display: 'block' }}>{ing.name}</strong>
                      <span style={{ fontSize: '12.5px', color: '#475569', lineHeight: 1.45 }}>{ing.desc}</span>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: '14px', background: '#eff6ff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #dbeafe' }}>
                  <p style={{ fontSize: '12.5px', color: '#1e40af', lineHeight: 1.45 }}>
                    💡 <strong>Cần tư vấn hoạt chất?</strong> Hãy dùng chuyên gia tư vấn ở góc dưới màn hình để kiểm tra độ an toàn và thành phần gây bít tắc chân lông!
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            DROPDOWN 3: THƯƠNG HIỆU (Brands)
            - Bảng chữ cái A - Z
            - Hot Brands
            - Phân khúc: Dược mỹ phẩm, Mỹ phẩm cao cấp, Mỹ phẩm thiên nhiên
           ========================================================================= */}
        <AnimatePresence>
        {hoveredNav === 'brands' && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.992 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.995 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => openNavDropdown('brands')}
            onMouseLeave={closeNavDropdownDelayed}
            style={{
              position: 'absolute',
              top: '100%',
              left: 'clamp(16px, 2.5vw, 32px)',
              right: 'clamp(16px, 2.5vw, 32px)',
              maxWidth: '1400px',
              margin: '10px auto 0',
              background: 'rgba(255, 253, 250, 0.98)',
              backdropFilter: 'blur(28px) saturate(160%)',
              WebkitBackdropFilter: 'blur(28px) saturate(160%)',
              border: '1px solid rgba(197, 160, 89, 0.28)',
              borderRadius: '24px',
              boxShadow: '0 30px 70px -18px rgba(28, 24, 21, 0.18), 0 8px 24px -8px rgba(197, 160, 89, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
              padding: '24px 32px',
              zIndex: 950
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Lọc A-Z nhanh */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', borderBottom: '1px solid rgba(197, 160, 89, 0.2)', paddingBottom: '14px', overflowX: 'auto' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#8F6B20', letterSpacing: '0.09em', marginRight: '8px', whiteSpace: 'nowrap' }}>LỌC A-Z:</span>
                {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((char) => (
                  <button
                    key={char}
                    onClick={() => { onSearchSubmit(char); setHoveredNav(null); }}
                    style={{
                      background: '#FAF6F0',
                      border: '1px solid rgba(197, 160, 89, 0.24)',
                      borderRadius: '8px',
                      width: '28px',
                      height: '28px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      color: '#3D352F',
                      cursor: 'pointer',
                      flexShrink: 0,
                      transition: 'all 160ms cubic-bezier(0.22, 1, 0.36, 1)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#1C1815';
                      e.currentTarget.style.color = '#F5E6C8';
                      e.currentTarget.style.borderColor = '#C5A059';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#FAF6F0';
                      e.currentTarget.style.color = '#3D352F';
                      e.currentTarget.style.borderColor = 'rgba(197, 160, 89, 0.24)';
                    }}
                  >
                    {char}
                  </button>
                ))}
              </div>

              {/* Lưới các thương hiệu nổi bật */}
              <div>
                <h4 style={{ fontSize: '11.5px', fontWeight: 800, color: '#8F6B20', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '12px' }}>
                  ⭐ THƯƠNG HIỆU HÀNG ĐẦU ĐÃ ĐƯỢC KIỂM ĐỊNH
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '12px' }}>
                  {BRANDS_DATA.hotBrands.map((b, i) => (
                    <div
                      key={i}
                      onClick={() => { onSearchSubmit(b.name); setHoveredNav(null); }}
                      style={{
                        padding: '12px 15px',
                        borderRadius: '14px',
                        border: '1px solid rgba(197, 160, 89, 0.22)',
                        background: '#FCFAF6',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        transition: 'all 180ms cubic-bezier(0.22, 1, 0.36, 1)'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = '#C5A059';
                        e.currentTarget.style.background = '#FFFFFF';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 10px 22px -10px rgba(28, 24, 21, 0.14)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'rgba(197, 160, 89, 0.22)';
                        e.currentTarget.style.background = '#FCFAF6';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: '13px', color: '#1C1815', letterSpacing: '0.01em' }}>{b.name}</strong>
                        <p style={{ fontSize: '11.5px', color: '#756B61', marginTop: '2px' }}>Xuất xứ: {b.country}</p>
                      </div>
                      <span style={{ fontSize: '10.5px', background: '#FAF5EB', color: '#8F6B20', border: '1px solid rgba(197, 160, 89, 0.3)', padding: '2.5px 8px', borderRadius: '9999px', fontWeight: 700 }}>
                        {b.badge}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Phân khúc thương hiệu */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', borderTop: '1px solid rgba(197, 160, 89, 0.2)', paddingTop: '16px' }}>
                {BRANDS_DATA.categories.map((c, i) => (
                  <div
                    key={i}
                    onClick={() => { onSearchSubmit(c.title); setHoveredNav(null); }}
                    style={{
                      padding: '13px 16px',
                      background: 'linear-gradient(135deg, #FAF6F0 0%, #FDFBF8 100%)',
                      border: '1px solid rgba(197, 160, 89, 0.2)',
                      borderRadius: '14px',
                      cursor: 'pointer',
                      transition: 'all 180ms ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#C5A059';
                      e.currentTarget.style.background = '#FFFFFF';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(197, 160, 89, 0.2)';
                      e.currentTarget.style.background = 'linear-gradient(135deg, #FAF6F0 0%, #FDFBF8 100%)';
                    }}
                  >
                    <h5 style={{ fontSize: '13px', fontWeight: 750, color: '#B8425E', marginBottom: '4px' }}>{c.title}</h5>
                    <p style={{ fontSize: '12px', color: '#645A51', lineHeight: 1.45 }}>{c.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </nav>

      

      {/* =========================================================================
          MOBILE DRAWER (Ngăn kéo trượt khi bấm Hamburger trên điện thoại)
          - Chuyển toàn bộ danh mục thành Accordion phân cấp mượt mà
         ========================================================================= */}
      {isMobileMenuOpen && (
        <div
          className="mobile-drawer-overlay"
          onClick={() => setIsMobileMenuOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 9999,
            display: 'flex'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '85%',
              maxWidth: '360px',
              height: '100%',
              background: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '4px 0 20px rgba(0,0,0,0.2)'
            }}
          >
            {/* Drawer Header */}
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <AuraBrandLogo2D
                theme="dark"
                size="sm"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  if (onNavigateHome) onNavigateHome();
                }}
              />
              <button onClick={() => setIsMobileMenuOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={22} />
              </button>
            </div>

            {/* Sub Drawer Level 2 */}
            {mobileSubDrawer ? (
              <div style={{ flex: 1, overflowY: 'auto' }}>
                <button
                  onClick={() => setMobileSubDrawer(null)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '12px 20px',
                    fontSize: '13px',
                    fontWeight: 650,
                    color: '#ec4899',
                    border: 'none',
                    borderBottom: '1px solid #EAE2D7',
                    background: '#fdf2f8',
                    width: '100%',
                    cursor: 'pointer'
                  }}
                >
                  <ArrowLeft size={16} /> Quay lại danh mục
                </button>
                <div style={{ padding: '16px 20px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '14px', color: '#1C1815' }}>{mobileSubDrawer.name}</h3>
                  {mobileSubDrawer.columns?.map((col, cIdx) => (
                    <div key={cIdx} style={{ marginBottom: '18px' }}>
                      <h4 style={{ fontSize: '12px', fontWeight: 750, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '8px' }}>{col.title}</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {col.items.map((sub, sIdx) => (
                          <button
                            key={sIdx}
                            onClick={() => {
                              onSearchSubmit(sub);
                              setIsMobileMenuOpen(false);
                            }}
                            style={{
                              textAlign: 'left',
                              fontSize: '13px',
                              padding: '6px 0',
                              border: 'none',
                              background: 'none',
                              color: '#1e293b',
                              cursor: 'pointer'
                            }}
                          >
                            {sub}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* Main Drawer Navigation Tabs */
              <div style={{ flex: 1, overflowY: 'auto' }}>
                {/* 3 tabs chọn phân loại */}
                <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                  <button
                    onClick={() => setMobileActiveTab('categories')}
                    style={{
                      flex: 1,
                      padding: '10px 4px',
                      fontSize: '12px',
                      fontWeight: 700,
                      border: 'none',
                      background: mobileActiveTab === 'categories' ? '#ffffff' : 'transparent',
                      color: mobileActiveTab === 'categories' ? '#ec4899' : '#64748b',
                      borderBottom: mobileActiveTab === 'categories' ? '2px solid #ec4899' : 'none'
                    }}
                  >
                    Danh Mục
                  </button>
                  <button
                    onClick={() => setMobileActiveTab('concerns')}
                    style={{
                      flex: 1,
                      padding: '10px 4px',
                      fontSize: '12px',
                      fontWeight: 700,
                      border: 'none',
                      background: mobileActiveTab === 'concerns' ? '#ffffff' : 'transparent',
                      color: mobileActiveTab === 'concerns' ? '#ec4899' : '#64748b',
                      borderBottom: mobileActiveTab === 'concerns' ? '2px solid #ec4899' : 'none'
                    }}
                  >
                    Vấn Đề Da
                  </button>
                  <button
                    onClick={() => setMobileActiveTab('brands')}
                    style={{
                      flex: 1,
                      padding: '10px 4px',
                      fontSize: '12px',
                      fontWeight: 700,
                      border: 'none',
                      background: mobileActiveTab === 'brands' ? '#ffffff' : 'transparent',
                      color: mobileActiveTab === 'brands' ? '#ec4899' : '#64748b',
                      borderBottom: mobileActiveTab === 'brands' ? '2px solid #ec4899' : 'none'
                    }}
                  >
                    Thương Hiệu
                  </button>
                </div>

                {/* Tab content: Danh mục */}
                {mobileActiveTab === 'categories' && (
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {MEGA_MENU_CATEGORIES.map((cat) => (
                      <div
                        key={cat.id}
                        onClick={() => setMobileSubDrawer(cat)}
                        style={{
                          padding: '14px 20px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          borderBottom: '1px solid #EAE2D7',
                          fontSize: '14px',
                          fontWeight: 600,
                          color: '#1C1815',
                          cursor: 'pointer'
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span>{cat.icon}</span> {cat.name}
                        </span>
                        <ChevronRight size={16} style={{ color: '#94a3b8' }} />
                      </div>
                    ))}
                  </div>
                )}

                {/* Tab content: Vấn đề da */}
                {mobileActiveTab === 'concerns' && (
                  <div style={{ padding: '16px 20px' }}>
                    <h4 style={{ fontSize: '12px', fontWeight: 750, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '8px' }}>Theo Loại Da</h4>
                    {SKIN_CONCERNS_DATA.skinTypes.map((st, i) => (
                      <button
                        key={i}
                        onClick={() => { onSearchSubmit(st.query); setIsMobileMenuOpen(false); }}
                        style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 0', border: 'none', background: 'none', fontSize: '13px', fontWeight: 600, color: '#1C1815' }}
                      >
                        {st.title}
                      </button>
                    ))}
                    <h4 style={{ fontSize: '12px', fontWeight: 750, color: '#94a3b8', textTransform: 'uppercase', marginTop: '16px', marginBottom: '8px' }}>Hoạt Chất INCI</h4>
                    {SKIN_CONCERNS_DATA.ingredients.map((ing, i) => (
                      <button
                        key={i}
                        onClick={() => { onSearchSubmit(ing.query); setIsMobileMenuOpen(false); }}
                        style={{ display: 'block', width: '100%', textAlign: 'left', padding: '6px 0', border: 'none', background: 'none', fontSize: '13px', color: '#db2777' }}
                      >
                        • {ing.name}
                      </button>
                    ))}
                  </div>
                )}

                {/* Tab content: Thương hiệu */}
                {mobileActiveTab === 'brands' && (
                  <div style={{ padding: '16px 20px' }}>
                    <h4 style={{ fontSize: '12px', fontWeight: 750, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '8px' }}>Top Thương Hiệu</h4>
                    {BRANDS_DATA.hotBrands.map((b, i) => (
                      <button
                        key={i}
                        onClick={() => { onSearchSubmit(b.name); setIsMobileMenuOpen(false); }}
                        style={{ display: 'flex', justifyContent: 'space-between', width: '100%', textAlign: 'left', padding: '8px 0', border: 'none', background: 'none', fontSize: '13px', fontWeight: 600, color: '#1C1815' }}
                      >
                        <span>{b.name}</span>
                        <span style={{ fontSize: '12px', color: '#64748b' }}>{b.country}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Bottom info in Drawer */}
            <div style={{ padding: '16px 20px', borderTop: '1px solid #e2e8f0', background: '#f8fafc' }}>
              <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>Hotline CSKH: <strong>1900 6868</strong></p>
              <button
                onClick={() => { if (onOpenSkinScanner) onOpenSkinScanner(); else if (onOpenSkinProfile) onOpenSkinProfile(); setIsMobileMenuOpen(false); }}
                style={{
                  width: '100%',
                  background: '#ec4899',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '9999px',
                  padding: '8px',
                  fontSize: '13px',
                  fontWeight: 650,
                  cursor: 'pointer'
                }}
              >
                🌿 Cập nhật hồ sơ da
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          BOTTOM NAVIGATION BAR (Cố định dưới đáy màn hình trên Mobile: 5 Tabs)
          1. Trang chủ
          2. Danh mục
          3. AI Da Liễu (Nút tròn nổi bật ở giữa)
          4. Khuyến mãi (Flash Sale)
          5. Tài khoản
         ========================================================================= */}
      <div className="mobile-bottom-nav">
        <button onClick={onNavigateHome} className="nav-item">
          <span>🏠</span>
          <span>Trang chủ</span>
        </button>
        <button onClick={() => setIsMobileMenuOpen(true)} className="nav-item">
          <span>📂</span>
          <span>Danh mục</span>
        </button>
        <button
          onClick={onOpenSkinScanner || onOpenSkinProfile}
          className="nav-item center-highlight"
          title="Tư vấn làn da"
        >
          <div className="center-icon">
            <Sparkles size={20} />
          </div>
          <span>Tư Vấn Da</span>
        </button>
        <button onClick={() => { onSearchSubmit('Sale'); onNavigateCatalog(); }} className="nav-item">
          <span>⚡</span>
          <span>Flash Sale</span>
        </button>
        <button
          onClick={() => {
            if (user) {
              setIsAccountMenuOpen(true);
            } else {
              onOpenAuthModal();
            }
          }}
          className="nav-item"
        >
          <span>👤</span>
          <span>{user ? (user.name?.split(' ').slice(-1)[0] || 'Tài khoản') : 'Đăng nhập'}</span>
        </button>
      </div>

      <style>{`
        @media (max-width: 1280px) {
          .nav-trust-guarantees {
            display: none !important;
          }
        }
        @media (max-width: 1100px) {
          .top-bar-right .account-text-desktop {
            display: none !important;
          }
          .header-fluid-container {
            gap: 14px !important;
            padding: 0 18px !important;
          }
        }
        @media (max-width: 992px) {
          .top-bar-left, .top-bar-right .account-text-desktop, .trending-keywords-sub, .main-navigation-bar {
            display: none !important;
          }
          .mobile-hamburger-btn {
            display: none !important;
          }
        }
        .mobile-bottom-nav {
          display: none;
        }
        .search-btn-icon-mobile {
          display: none;
        }
        @media (max-width: 640px) {
          .navbar-wishlist-btn, .navbar-account-wrap {
            display: none !important;
          }
          .header-fluid-container {
            gap: 8px !important;
            padding: 0 10px !important;
          }
          .navbar-search-inner {
            padding: 3px 4px 3px 10px !important;
          }
          .navbar-search-submit-btn {
            padding: 5px 10px !important;
            font-size: 11.5px !important;
          }
          .navbar-cart-btn {
            padding: 8px 11px !important;
            gap: 4px !important;
          }
        }
        @media (max-width: 480px) {
          .search-btn-label {
            display: none !important;
          }
          .search-btn-icon-mobile {
            display: inline-flex !important;
          }
          .navbar-search-submit-btn {
            padding: 7px 10px !important;
          }
        }
        @media (max-width: 992px) {
          .cart-label-desktop {
            display: none;
          }
          .mobile-bottom-nav {
            position: fixed;
            bottom: max(12px, env(safe-area-inset-bottom));
            left: 50%;
            right: auto;
            transform: translateX(-50%);
            width: min(calc(100vw - 24px), 560px);
            height: 60px;
            background: rgba(255, 255, 255, 0.94);
            border: 1px solid rgba(197, 160, 89, 0.32);
            border-radius: 9999px;
            display: flex;
            align-items: center;
            justify-content: space-around;
            z-index: 950;
            padding: 0 12px;
            box-shadow: 0 8px 26px rgba(28,24,21,0.16);
            backdrop-filter: blur(18px) saturate(160%);
            -webkit-backdrop-filter: blur(18px) saturate(160%);
          }
          .nav-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 2px;
            font-size: 11.5px;
            color: #64748b;
            background: none;
            border: none;
            cursor: pointer;
          }
          .nav-item.center-highlight {
            position: relative;
            top: -12px;
          }
          .center-icon {
            width: 46px;
            height: 46px;
            border-radius: 50%;
            background: #ec4899;
            color: #ffffff;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 12px rgba(236,72,153,0.4);
          }
        }
      `}</style>
    </motion.div>
  );
}
