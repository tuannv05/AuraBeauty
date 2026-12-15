import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Filter, SlidersHorizontal, Grid, List, ChevronDown, X, Star, Heart,
  ShoppingBag, Eye, Check, ArrowRight, RotateCcw, ShieldCheck, Sparkles, ArrowLeft,
  FlaskConical, Layers
} from 'lucide-react';
import { MOCK_PRODUCTS, fetchProducts } from '../api';
import { getEnrichedCatalog, getSubmenuMetadata, searchAndFilterProducts } from '../lib/submenuCatalogMapper';
import { searchCatalogProducts } from '../lib/searchEngine';
import { AnimatedBadge, ProductImage, LuxuryHeartButton, InciQuickModal, ErrorRecoveryCard } from './ui';
import { analyzeProductInci, QUICK_ACTIVE_FILTERS } from '../lib/inciQuickAnalyzer';
import { isSameBrand } from '../lib/brandUtils';

const QUICK_PRICES = [
  { label: 'Tất cả', min: 0, max: 99999999 },
  { label: 'Dưới 200k', min: 0, max: 200000 },
  { label: '200k – 500k', min: 200000, max: 500000 },
  { label: '500k – 1 triệu', min: 500000, max: 1000000 },
  { label: 'Trên 1 triệu', min: 1000000, max: 99999999 }
];

const SKIN_TYPES = [
  { id: 'OILY', label: 'Da Dầu (Oily)' },
  { id: 'DRY', label: 'Da Khô (Dry)' },
  { id: 'COMBINATION', label: 'Da Hỗn Hợp (Combination)' },
  { id: 'SENSITIVE', label: 'Da Nhạy Cảm (Sensitive)' },
  { id: 'NORMAL', label: 'Da Thường (Normal)' },
  { id: 'ACNE_PRONE', label: 'Da Dễ Nổi Mụn (Acne-prone)' }
];

const CONCERNS = [
  'Mụn', 'Thâm nám', 'Lão hóa', 'Lỗ chân lông', 'Dưỡng ẩm', 'Chống nắng', 'Phục hồi', 'Kiềm dầu', 'Đều màu da'
];

const KEY_ACTIVE_GROUPS = [
  { id: 'HYDRATION', label: 'Cấp Nước & Giữ Ẩm (HA, B5, Ceramide)' },
  { id: 'EXFOLIATION', label: 'Tẩy Da Chết Hóa Học (AHA/BHA/PHA)' },
  { id: 'BRIGHTENING', label: 'Dưỡng Sáng & Mờ Thâm (Vit C, Niacinamide)' },
  { id: 'ANTI_AGING', label: 'Chống Lão Hóa (Retinol, Peptides)' },
  { id: 'SOOTHING_BOTANICAL', label: 'Làm Dịu (Rau Má, Diếp Cá, Tràm Trà)' },
  { id: 'UV_FILTERS', label: 'Màng Lọc Chống Nắng (Zinc Oxide, Mexoryl)' }
];

const SAFETY_BADGES = [
  { id: 'FRAGRANCE_FREE', label: 'Không Hương Liệu' },
  { id: 'ALCOHOL_FREE', label: 'Không Cồn Khô' },
  { id: 'PARABEN_FREE', label: 'Không Paraben' },
  { id: 'NON_COMEDOGENIC', label: 'Không Bít Tắc (Non-comedogenic)' },
  { id: 'HYPOALLERGENIC', label: 'Kiểm Nghiệm Dị Ứng' },
  { id: 'VEGAN', label: 'Thuần Chay (Vegan)' },
  { id: 'CRUELTY_FREE', label: 'Không Thử Nghiệm Động Vật' },
  { id: 'PREGNANCY_SAFE', label: 'An Toàn Cho Mẹ Bầu' }
];

const FORMULATION_TEXTURES = [
  { id: 'WATER_LIQUID', label: 'Nước / Tinh Chất' },
  { id: 'GEL', label: 'Gel Mỏng Nhẹ' },
  { id: 'LOTION_EMULSION', label: 'Sữa Dưỡng (Lotion)' },
  { id: 'CREAM_BALM', label: 'Kem Đặc / Sáp' },
  { id: 'FACIAL_OIL', label: 'Dầu Dưỡng (Oil)' },
  { id: 'POWDER', label: 'Phấn Nén / Bột' },
  { id: 'STICK', label: 'Dạng Thỏi (Stick)' }
];

const ORIGINS = ['Hàn Quốc', 'Nhật Bản', 'Pháp', 'Mỹ', 'Canada', 'Việt Nam'];

const CATEGORY_SUBCHIPS = {
  'Chăm sóc cơ thể': [
    'Tất cả',
    'Sữa tắm',
    'Tẩy da chết toàn thân',
    'Muối tắm thư giãn',
    'Sữa dưỡng thể (Body Lotion)',
    'Lăn / Xịt khử mùi',
    'Kem dưỡng da tay / chân',
    'Triệt lông'
  ],
  'Chăm sóc da mặt': [
    'Tất cả',
    'Tẩy trang',
    'Sữa rửa mặt',
    'Tẩy tế bào chết',
    'Toner / Nước hoa hồng',
    'Serum / Tinh chất',
    'Kem dưỡng ẩm',
    'Kem chống nắng',
    'Mặt nạ'
  ],
  'Trang điểm': [
    'Tất cả',
    'Kem nền & Cushion',
    'Che khuyết điểm',
    'Phấn phủ',
    'Má hồng & Highlight',
    'Son thỏi',
    'Son kem / Tint',
    'Kẻ mắt & Mascara'
  ],
  'Chăm sóc tóc & Da đầu': [
    'Tất cả',
    'Dầu gội',
    'Dầu xả',
    'Dầu gội khô',
    'Kem ủ / Mặt nạ tóc',
    'Tinh dầu dưỡng tóc',
    'Xịt mọc tóc',
    'Thuốc nhuộm tóc'
  ],
  'Nước hoa': [
    'Tất cả',
    'Nước hoa Nữ',
    'Nước hoa Nam',
    'Nước hoa Unisex',
    'Xịt thơm toàn thân (Body Mist)',
    'Nước hoa chiết mini 10ml'
  ],
  'Thực phẩm chức năng': [
    'Tất cả',
    'Collagen',
    'Viên uống trắng da',
    'Viên uống trị mụn / nội tiết',
    'Vitamin tổng hợp',
    'Viên uống cấp nước'
  ],
  'Phụ kiện làm đẹp': [
    'Tất cả',
    'Bông tẩy trang',
    'Bộ cọ trang điểm',
    'Mút tán nền',
    'Kẹp bấm mi',
    'Máy rửa mặt',
    'Máy massage nâng cơ'
  ]
};

export default function CatalogView({
  initialCategory = '',
  initialBrand = '',
  initialSearch = '',
  onSelectProduct,
  onAddToCart,
  onOpenQuickView,
  onToggleWishlist,
  wishlistIds = [],
  onNavigateHome,
  onOpenTryOn,
  onBack
}) {
  // Filter States: Khi vào danh mục hoặc tìm kiếm, KHÔNG bao giờ pick sẵn thương hiệu
  const [selectedBrands, setSelectedBrands] = useState(() => {
    if (!initialCategory && !initialSearch && initialBrand) {
      return [initialBrand];
    }
    return [];
  });
  const [selectedPriceRange, setSelectedPriceRange] = useState(QUICK_PRICES[0]);
  const [selectedSkinTypes, setSelectedSkinTypes] = useState([]);
  const [selectedConcerns, setSelectedConcerns] = useState([]);
  const [selectedOrigins, setSelectedOrigins] = useState([]);
  const [selectedActiveGroups, setSelectedActiveGroups] = useState([]);
  const [selectedSafetyBadges, setSelectedSafetyBadges] = useState([]);
  const [selectedTextures, setSelectedTextures] = useState([]);
  const [minRating, setMinRating] = useState(0);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlyDiscount, setOnlyDiscount] = useState(false);

  // Brand Search Inside Filter
  const [brandSearch, setBrandSearch] = useState('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 24;

  // Toolbar States: Triple-Curation (Lookbook Runway | Apothecary Lab | Haute Minimal)
  const [curationMode, setCurationMode] = useState('lookbook'); // 'lookbook' | 'apothecary' | 'minimal'
  const [sortBy, setSortBy] = useState('popular'); // 'popular' | 'newest' | 'priceAsc' | 'priceDesc' | 'rating'
  const [gridCols, setGridCols] = useState(4); // 4 | 3 | 1 (list)
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [quickActiveFilter, setQuickActiveFilter] = useState('all');
  const [activeScopeGlobal, setActiveScopeGlobal] = useState(false);
  const [inciModalProduct, setInciModalProduct] = useState(null);

  // Helper trích xuất hoạt chất khoa học cho Apothecary Lab mode
  const getApothecaryBioActives = (prod) => {
    if (prod.inciIngredients && Array.isArray(prod.inciIngredients) && prod.inciIngredients.length > 0) {
      return prod.inciIngredients.slice(0, 3).map((item) => typeof item === 'string' ? item : item.inciName || item.name);
    }
    if (prod.keyActives && Array.isArray(prod.keyActives) && prod.keyActives.length > 0) {
      return prod.keyActives.slice(0, 3);
    }
    const nameDesc = `${prod.name || ''} ${prod.description || ''} ${(prod.badges || []).join(' ')}`.toLowerCase();
    const found = [];
    const candidates = [
      { label: 'BHA 2% Salicylic', test: /bha|salicylic/i },
      { label: 'Niacinamide 10%', test: /niacinamide|vitamin b3/i },
      { label: 'Panthenol Pro-B5', test: /b5|panthenol/i },
      { label: 'Multi-Hyaluronic Acid', test: /hyaluronic|ha\b/i },
      { label: 'Retinol 0.5%', test: /retinol|retinoid/i },
      { label: 'Triple Ceramide', test: /ceramide/i },
      { label: 'Centella Asiatica 70%', test: /centella|rau m[aá]/i },
      { label: 'Pure Vitamin C 15%', test: /vitamin c|ascorbic/i },
      { label: 'Heartleaf 77%', test: /di[eế]p c[aá]|heartleaf/i },
      { label: 'Squalane & Peptides', test: /peptide|squalane/i },
      { label: 'Green Tea EGCG', test: /tr[aà] xanh|green tea/i },
      { label: 'Jeju Volcanic Ash', test: /volcanic|tro n[uú]i l[uử]a/i }
    ];
    for (const c of candidates) {
      if (c.test.test(nameDesc)) {
        found.push(c.label);
        if (found.length >= 3) break;
      }
    }
    if (found.length === 0) {
      found.push('INCI Đạt Chuẩn Dược Mỹ Phẩm', 'Hoạt Chất Đã Kiểm Định Y Khoa');
    }
    return found;
  };

  // SEO Banner Expander
  const [isSeoExpanded, setIsSeoExpanded] = useState(false);

  // Live MongoDB Catalog Sync (with graceful offline fallback)
  const [liveProducts, setLiveProducts] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState(null);
  const [catalogSource, setCatalogSource] = useState('fallback');
  const [catalogRetryTick, setCatalogRetryTick] = useState(0);

  React.useEffect(() => {
    let cancelled = false;
    setCatalogLoading(true);
    setCatalogError(null);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);

    fetch('/api/products', { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const list = Array.isArray(json?.data) ? json.data : [];
        if (!cancelled && list.length > 0) {
          setLiveProducts(list);
          setCatalogSource('live');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCatalogError('Không thể đồng bộ danh mục trực tiếp từ Catalog Service.');
          setCatalogSource('fallback');
        }
      })
      .finally(() => {
        clearTimeout(timer);
        if (!cancelled) setCatalogLoading(false);
      });

    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [catalogRetryTick]);

  // Unique Brands from Merged Live + Enriched Catalog
  const baseCatalog = useMemo(() => {
    const byId = new Map();
    MOCK_PRODUCTS.forEach((p) => byId.set(p.id, p));
    liveProducts.forEach((p) => {
      const existing = byId.get(p.id) || {};
      byId.set(p.id, { ...existing, ...p });
    });
    return getEnrichedCatalog(Array.from(byId.values()));
  }, [liveProducts]);

  const currentSubmenuMeta = useMemo(() => {
    return getSubmenuMetadata(initialSearch || initialCategory || '');
  }, [initialSearch, initialCategory]);

  const currentCategory = useMemo(() => {
    if (initialCategory) return initialCategory;
    if (currentSubmenuMeta?.parent) return currentSubmenuMeta.parent;
    if (initialSearch) return '';
    return 'Chăm sóc da mặt';
  }, [currentSubmenuMeta, initialCategory, initialSearch]);

  // Sub-categories chips dynamically resolved per category
  const subCategoryChips = useMemo(() => {
    if (!currentCategory) return ['Tất cả'];
    return CATEGORY_SUBCHIPS[currentCategory] || CATEGORY_SUBCHIPS['Chăm sóc da mặt'];
  }, [currentCategory]);

  const [activeSubChip, setActiveSubChip] = useState('Tất cả');

  // Reset all filters and sub-chip when navigating to a new category or search
  React.useEffect(() => {
    setActiveSubChip('Tất cả');
    // Tuyệt đối không pick sẵn bất kỳ thương hiệu/nhãn hàng nào khi vào một danh mục
    // Tránh trường hợp sản phẩm biến mất do thương hiệu đó không có sản phẩm trong danh mục
    if (!initialCategory && !initialSearch && initialBrand) {
      setSelectedBrands([initialBrand]);
    } else {
      setSelectedBrands([]);
    }
    setSelectedPriceRange(QUICK_PRICES[0]);
    setSelectedSkinTypes([]);
    setSelectedConcerns([]);
    setSelectedOrigins([]);
    setSelectedActiveGroups([]);
    setSelectedSafetyBadges([]);
    setSelectedTextures([]);
    setMinRating(0);
    setOnlyInStock(false);
    setOnlyDiscount(false);
    setQuickActiveFilter('all');
    setActiveScopeGlobal(false);
    setBrandSearch('');
    setCurrentPage(1);
  }, [initialCategory, initialSearch, initialBrand]);

  // Lấy toàn bộ sản phẩm thuộc danh mục / nhóm con / từ khóa tìm kiếm hiện tại
  const categoryPool = useMemo(() => {
    let pool = baseCatalog;

    if (activeSubChip && activeSubChip !== 'Tất cả') {
      pool = searchAndFilterProducts(baseCatalog, activeSubChip, currentCategory);
    } else if (currentSubmenuMeta && initialSearch) {
      const subResults = searchAndFilterProducts(baseCatalog, initialSearch, currentCategory);
      pool = subResults.length > 0 ? subResults : searchCatalogProducts(baseCatalog, initialSearch.trim());
    } else if (initialSearch && initialSearch.trim()) {
      pool = searchCatalogProducts(baseCatalog, initialSearch.trim());
    } else if (initialCategory) {
      pool = searchAndFilterProducts(baseCatalog, '', initialCategory);
    }

    return pool;
  }, [baseCatalog, activeSubChip, currentSubmenuMeta, initialSearch, currentCategory, initialCategory]);

  // Đếm số lượng sản phẩm thực tế theo từng thương hiệu trong danh mục đang xem
  const brandCounts = useMemo(() => {
    const counts = {};
    categoryPool.forEach((p) => {
      if (p.brand) {
        counts[p.brand] = (counts[p.brand] || 0) + 1;
      }
    });
    return counts;
  }, [categoryPool]);

  // Danh sách thương hiệu: ưu tiên các hãng có sản phẩm trong danh mục hiện tại lên trước
  const allBrands = useMemo(() => {
    const brandsWithProducts = Object.keys(brandCounts).sort((a, b) => (brandCounts[b] || 0) - (brandCounts[a] || 0));
    const allUnique = Array.from(new Set(baseCatalog.map((p) => p.brand)));
    const otherBrands = allUnique.filter((b) => !brandCounts[b]).sort();
    return brandsWithProducts.length > 0 ? [...brandsWithProducts, ...otherBrands] : allUnique.sort();
  }, [brandCounts, baseCatalog]);

  const filteredBrands = allBrands.filter((b) => b.toLowerCase().includes(brandSearch.toLowerCase()));

  const currentCurrency = typeof window !== 'undefined' ? (localStorage.getItem('aura_currency') || 'VND') : 'VND';
  const formatPrice = (amount) => {
    if (!amount) return '0\u00A0đ';
    if (currentCurrency === 'USD') {
      return '$' + (amount / 25000).toFixed(2);
    }
    return amount.toLocaleString('vi-VN') + '\u00A0đ';
  };

  const baseActiveKeyMap = useMemo(() => {
    const map = new Map();
    baseCatalog.forEach((p) => {
      const profile = analyzeProductInci(p);
      map.set(p.id, new Set(profile.actives.map((a) => a.key)));
    });
    return map;
  }, [baseCatalog]);

  const { categoryActiveCounts, globalActiveCounts } = useMemo(() => {
    const catCounts = { all: categoryPool.length };
    const glbCounts = { all: baseCatalog.length };
    QUICK_ACTIVE_FILTERS.forEach((af) => {
      if (af.id === 'all') return;
      catCounts[af.id] = categoryPool.filter((p) => baseActiveKeyMap.get(p.id)?.has(af.id)).length;
      glbCounts[af.id] = baseCatalog.filter((p) => baseActiveKeyMap.get(p.id)?.has(af.id)).length;
    });
    return { categoryActiveCounts: catCounts, globalActiveCounts: glbCounts };
  }, [categoryPool, baseCatalog, baseActiveKeyMap]);

  const shouldUseGlobalActivePool = useMemo(() => {
    if (curationMode !== 'apothecary' || quickActiveFilter === 'all') return false;
    const catCount = categoryActiveCounts[quickActiveFilter] || 0;
    const glbCount = globalActiveCounts[quickActiveFilter] || 0;
    return activeScopeGlobal || (catCount === 0 && glbCount > 0);
  }, [curationMode, quickActiveFilter, activeScopeGlobal, categoryActiveCounts, globalActiveCounts]);

  // Multi-facet filtering logic dựa trên categoryPool (hoặc toàn sàn khi soi hoạt chất không có trong danh mục hiện tại)
  const filteredProducts = useMemo(() => {
    const sourcePool = shouldUseGlobalActivePool ? baseCatalog : categoryPool;
    return sourcePool.filter((p) => {
      // Brand Filter
      if (selectedBrands.length > 0 && !selectedBrands.some((sb) => isSameBrand(sb, p.brand))) {
        return false;
      }

      // Price Range Filter (null-safe across variants or root price)
      const price = p.variants?.[0]?.price ?? p.price ?? 0;
      if (price < selectedPriceRange.min || price > selectedPriceRange.max) {
        return false;
      }

      // Skin Type Filter
      if (selectedSkinTypes.length > 0) {
        const pSkin = p.targetSkinTypes || [];
        if (!selectedSkinTypes.some((st) => pSkin.includes(st))) return false;
      }

      // Concerns Filter
      if (selectedConcerns.length > 0) {
        const pConcerns = p.skinConcerns || p.concerns || [];
        if (!selectedConcerns.some((c) => pConcerns.includes(c) || pConcerns.some((pc) => pc.toLowerCase().includes(c.toLowerCase())))) {
          return false;
        }
      }

      // Origin Filter
      if (selectedOrigins.length > 0 && !selectedOrigins.includes(p.originCountry || p.origin)) {
        return false;
      }

      // Active Groups Filter
      if (selectedActiveGroups.length > 0) {
        const groups = p.keyActiveGroups || [];
        if (!selectedActiveGroups.some((ag) => groups.includes(ag))) {
          return false;
        }
      }

      // Safety Badges Filter
      if (selectedSafetyBadges.length > 0) {
        const badges = p.safetyEthicsBadges || [];
        if (!selectedSafetyBadges.some((sb) => badges.includes(sb))) {
          return false;
        }
      }

      // Texture Filter
      if (selectedTextures.length > 0) {
        const tex = p.formulationTexture || p.texture;
        if (!selectedTextures.includes(tex)) {
          return false;
        }
      }

      // Rating Filter
      if (minRating > 0 && (p.rating || 0) < minRating) {
        return false;
      }

      // In Stock Filter
      if (onlyInStock && p.inStock === false) {
        return false;
      }

      // Quick Active Filter (Chế độ Soi hoạt chất)
      if (curationMode === 'apothecary' && quickActiveFilter !== 'all') {
        const keySet = baseActiveKeyMap.get(p.id);
        if (!keySet || !keySet.has(quickActiveFilter)) {
          return false;
        }
      }

      // Discount Filter
      if (onlyDiscount && !p.variants?.[0]?.originalPrice) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      const priceA = a.variants?.[0]?.price ?? a.price ?? 0;
      const priceB = b.variants?.[0]?.price ?? b.price ?? 0;
      if (sortBy === 'priceAsc') return priceA - priceB;
      if (sortBy === 'priceDesc') return priceB - priceA;
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      if (sortBy === 'bestseller') return (b.soldCount || 0) - (a.soldCount || 0);
      return 0; // Default popular
    });
  }, [
    categoryPool, baseCatalog, baseActiveKeyMap, shouldUseGlobalActivePool,
    selectedBrands, selectedPriceRange,
    selectedSkinTypes, selectedConcerns, selectedOrigins,
    selectedActiveGroups, selectedSafetyBadges, selectedTextures, minRating,
    onlyInStock, onlyDiscount, sortBy, curationMode, quickActiveFilter
  ]);

  // Reset page to 1 when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [initialCategory, initialSearch, selectedBrands, selectedPriceRange, selectedSkinTypes, selectedConcerns, selectedOrigins, selectedActiveGroups, selectedSafetyBadges, selectedTextures, minRating, onlyInStock, onlyDiscount, sortBy, activeSubChip, quickActiveFilter, activeScopeGlobal]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, currentPage, PAGE_SIZE]);

  const activeFiltersCount =
    selectedBrands.length +
    (selectedPriceRange.min > 0 || selectedPriceRange.max < 99999999 ? 1 : 0) +
    selectedSkinTypes.length +
    selectedConcerns.length +
    selectedOrigins.length +
    selectedActiveGroups.length +
    selectedSafetyBadges.length +
    selectedTextures.length +
    (minRating > 0 ? 1 : 0) +
    (onlyInStock ? 1 : 0) +
    (onlyDiscount ? 1 : 0);

  const hasAnyDetailedFilter = activeFiltersCount > 0 || brandSearch.trim().length > 0;

  const handleClearAllFilters = () => {
    setSelectedBrands([]);
    setSelectedPriceRange(QUICK_PRICES[0]);
    setSelectedSkinTypes([]);
    setSelectedConcerns([]);
    setSelectedOrigins([]);
    setSelectedActiveGroups([]);
    setSelectedSafetyBadges([]);
    setSelectedTextures([]);
    setMinRating(0);
    setOnlyInStock(false);
    setOnlyDiscount(false);
    setQuickActiveFilter('all');
    setActiveScopeGlobal(false);
    setBrandSearch('');
    setCurrentPage(1);
  };

  return (
    <div style={{ marginTop: '16px', paddingBottom: '40px' }}>
      {/* 3.1.1 Back Button & Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '16px' }}>
        <button
          onClick={onBack || (() => window.history.back())}
          className="btn-back-nav"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 14px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--border-soft)',
            background: 'var(--canvas)',
            color: 'var(--ink)',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: 'var(--shadow-xs)',
            transition: 'all 0.15s ease'
          }}
          title="Quay lại trang trước"
        >
          <ArrowLeft size={16} /> Quay lại
        </button>
        <nav style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
          <button onClick={onNavigateHome} style={{ color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>Trang chủ</button>
          <span>/</span>
          <button onClick={() => {}} style={{ color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'default', padding: 0 }}>
            {currentCategory || 'Mỹ phẩm chính hãng'}
          </button>
          <span>/</span>
          <span style={{ color: 'var(--ink)', fontWeight: 600 }}>
            {currentSubmenuMeta?.name || initialSearch || 'Tất cả sản phẩm'}
          </span>
        </nav>
      </div>

      {/* 3.1.2 Category Banner */}
      <div
        className="squircle-card"
        style={{
          padding: '18px 24px',
          background: 'var(--canvas-soft)',
          marginBottom: '20px',
          position: 'relative'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: 0, flexWrap: 'wrap' }}>
          <h2 style={{ fontSize: '26px', fontWeight: 750, letterSpacing: '-0.01em', margin: 0 }}>
            {currentSubmenuMeta?.banner?.title || (initialSearch ? `Kết quả tìm kiếm cho "${initialSearch}"` : initialCategory || 'Danh Mục Mỹ Phẩm & Chăm Sóc Da')}
          </h2>
          {currentSubmenuMeta?.banner?.badge && (
            <AnimatedBadge variant="purple" pulse>
              {currentSubmenuMeta.banner.badge}
            </AnimatedBadge>
          )}
        </div>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5, maxWidth: '820px' }}>
          {currentSubmenuMeta?.banner?.desc || 'Tuyển chọn mỹ phẩm theo thông tin thành phần INCI được hãng công bố. Chỉ hiển thị hoạt chất khi có nguồn đối chiếu rõ ràng.'}
          {isSeoExpanded && (
            <span style={{ display: 'block', marginTop: '8px' }}>
              Dù bạn sở hữu làn da dầu mụn cần kiểm soát bã nhờn với BHA/Niacinamide, hay làn da khô nhạy cảm cần bổ sung Ceramide và Hyaluronic Acid đa tầng, Aura Beauty Mall đều cung cấp các giải pháp chuẩn y khoa từ các thương hiệu hàng đầu như Innisfree, La Roche-Posay, CeraVe, Cosrx.
            </span>
          )}
        </p>
        <button
          onClick={() => setIsSeoExpanded(!isSeoExpanded)}
          style={{ fontSize: '12px', color: 'var(--ink)', fontWeight: 650, marginTop: '6px', textDecoration: 'underline' }}
        >
          {isSeoExpanded ? 'Thu gọn ▲' : 'Xem thêm giới thiệu chuẩn SEO ▼'}
        </button>
      </div>

      {/* 3.1.3 Sub-category Chips */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '12px', marginBottom: '16px' }}>
        {subCategoryChips.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => {
              setActiveSubChip(chip);
              setCurrentPage(1);
              if (selectedBrands.length > 0) {
                const subPool = chip === 'Tất cả'
                  ? searchAndFilterProducts(baseCatalog, '', currentCategory)
                  : searchAndFilterProducts(baseCatalog, chip, currentCategory);
                const validBrands = selectedBrands.filter((sb) => subPool.some((p) => isSameBrand(sb, p.brand)));
                if (validBrands.length !== selectedBrands.length) {
                  setSelectedBrands(validBrands);
                }
              }
            }}
            className={activeSubChip === chip ? 'btn-pill-primary' : 'btn-pill-outline'}
            style={{ fontSize: '12px', padding: '6px 16px', flexShrink: 0 }}
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Live Catalog Status / Error Recovery Banner (QA-FE-02) */}
      {catalogError && baseCatalog.length === 0 && (
        <ErrorRecoveryCard
          compact
          title="Chế độ xem dự phòng đang bật"
          message={catalogError}
          isRetrying={catalogLoading}
          onRetry={() => setCatalogRetryTick((t) => t + 1)}
        />
      )}

      {/* 3.1.4 Toolbar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          padding: '12px 0',
          borderBottom: '1px solid var(--hairline)',
          marginBottom: '20px'
        }}
      >
        <div style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span>Hiển thị <strong>{filteredProducts.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filteredProducts.length)}</strong> trên <strong>{filteredProducts.length}</strong> sản phẩm</span>
          {catalogSource === 'live' && (
            <span className="badge-pill badge-green" style={{ fontSize: '11px', padding: '2px 9px' }}>
              {liveProducts.length} sản phẩm đã công bố
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          {/* Triple-Curation Mode Pills */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              background: '#FAF9F6',
              padding: '3px',
              borderRadius: '9999px',
              border: '1px solid rgba(197, 160, 89, 0.35)',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
            }}
          >
            <button
              type="button"
              onClick={() => {
                setCurationMode('lookbook');
                setGridCols(3);
              }}
              style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '9999px',
                fontSize: '12px',
                fontWeight: curationMode === 'lookbook' ? 700 : 500,
                background: 'transparent',
                color: curationMode === 'lookbook' ? '#FAF9F6' : '#66615B',
                border: 'none',
                cursor: 'pointer',
                transition: 'color 180ms ease'
              }}
              title="Chế độ Bộ sưu tập: Ảnh lớn tỷ lệ 3:4 chuẩn boutique mỹ phẩm cao cấp kèm nút Thử Màu trực tiếp"
            >
              {curationMode === 'lookbook' && (
                <motion.span
                  layoutId="catalog-curation-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '9999px',
                    background: '#121212',
                    zIndex: 0
                  }}
                />
              )}
              <Sparkles size={13} style={{ color: curationMode === 'lookbook' ? '#C5A059' : '#888', position: 'relative', zIndex: 1 }} />
              <span style={{ position: 'relative', zIndex: 1 }}>Bộ sưu tập</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCurationMode('apothecary');
                setGridCols(3);
              }}
              style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '9999px',
                fontSize: '12px',
                fontWeight: curationMode === 'apothecary' ? 700 : 500,
                background: 'transparent',
                color: curationMode === 'apothecary' ? '#ffffff' : '#66615B',
                border: 'none',
                cursor: 'pointer',
                transition: 'color 180ms ease'
              }}
              title="Chế độ Soi hoạt chất: Lọc theo thành phần INCI đã đối chiếu với nguồn công bố của hãng"
            >
              {curationMode === 'apothecary' && (
                <motion.span
                  layoutId="catalog-curation-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '9999px',
                    background: '#0F766E',
                    zIndex: 0
                  }}
                />
              )}
              <FlaskConical size={13} style={{ color: curationMode === 'apothecary' ? '#5EEAD4' : '#888', position: 'relative', zIndex: 1 }} />
              <span style={{ position: 'relative', zIndex: 1 }}>Soi hoạt chất</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCurationMode('minimal');
                setGridCols(4);
              }}
              style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '9999px',
                fontSize: '12px',
                fontWeight: curationMode === 'minimal' ? 700 : 500,
                background: 'transparent',
                color: curationMode === 'minimal' ? '#FAF9F6' : '#66615B',
                border: 'none',
                cursor: 'pointer',
                transition: 'color 180ms ease'
              }}
              title="Chế độ Tiêu chuẩn: Lưới 4 cột gọn gàng, hiển thị đầy đủ đánh giá, lượt mua và giá ưu đãi"
            >
              {curationMode === 'minimal' && (
                <motion.span
                  layoutId="catalog-curation-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '9999px',
                    background: '#121212',
                    zIndex: 0
                  }}
                />
              )}
              <Grid size={13} style={{ color: curationMode === 'minimal' ? '#C5A059' : '#888', position: 'relative', zIndex: 1 }} />
              <span style={{ position: 'relative', zIndex: 1 }}>Tiêu chuẩn</span>
            </button>
          </div>

          {/* Mobile Filter Button */}
          <button
            onClick={() => setIsMobileFilterOpen(true)}
            className="btn-pill-outline mobile-filter-btn"
            style={{ display: 'none', fontSize: '12px', padding: '6px 14px' }}
          >
            <Filter size={14} /> Bộ Lọc {activeFiltersCount > 0 && `(${activeFiltersCount})`}
          </button>

          {/* Sort Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Sắp xếp:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                width: 'auto',
                padding: '6px 12px',
                borderRadius: 'var(--radius-full)',
                fontSize: '13px',
                fontWeight: 500
              }}
            >
              <option value="popular">Phổ biến nhất</option>
              <option value="bestseller">Bán chạy nhất</option>
              <option value="priceAsc">Giá thấp → cao</option>
              <option value="priceDesc">Giá cao → thấp</option>
              <option value="rating">Đánh giá cao nhất</option>
            </select>
          </div>

          {/* Grid Toggle (Desktop) */}
          <div style={{ display: 'flex', gap: '4px', background: 'var(--canvas-soft)', padding: '2px', borderRadius: 'var(--radius-sm)' }} className="desktop-grid-toggle">
            <button
              onClick={() => setGridCols(4)}
              style={{ padding: '6px', color: gridCols === 4 ? 'var(--ink)' : 'var(--text-faint)' }}
              title="4 cột"
            >
              <Grid size={16} />
            </button>
            <button
              onClick={() => setGridCols(3)}
              style={{ padding: '6px', color: gridCols === 3 ? 'var(--ink)' : 'var(--text-faint)' }}
              title="3 cột"
            >
              <SlidersHorizontal size={16} />
            </button>
            <button
              onClick={() => setGridCols(1)}
              style={{ padding: '6px', color: gridCols === 1 ? 'var(--ink)' : 'var(--text-faint)' }}
              title="Danh sách"
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFiltersCount > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <span style={{ fontSize: '12px', fontWeight: 650, color: 'var(--text-muted)' }}>Đang lọc:</span>

          {selectedBrands.map((b) => (
            <span
              key={b}
              className="badge-pill badge-neutral"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', fontSize: '12px' }}
            >
              {b}
              <X size={12} style={{ cursor: 'pointer' }} onClick={() => setSelectedBrands(selectedBrands.filter((x) => x !== b))} />
            </span>
          ))}

          {selectedPriceRange.min > 0 || selectedPriceRange.max < 99999999 ? (
            <span
              className="badge-pill badge-neutral"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', fontSize: '12px' }}
            >
              {selectedPriceRange.label}
              <X size={12} style={{ cursor: 'pointer' }} onClick={() => setSelectedPriceRange(QUICK_PRICES[0])} />
            </span>
          ) : null}

          {selectedSkinTypes.map((st) => (
            <span
              key={st}
              className="badge-pill badge-neutral"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', fontSize: '12px' }}
            >
              {SKIN_TYPES.find((s) => s.id === st)?.label}
              <X size={12} style={{ cursor: 'pointer' }} onClick={() => setSelectedSkinTypes(selectedSkinTypes.filter((x) => x !== st))} />
            </span>
          ))}

          {selectedConcerns.map((c) => (
            <span
              key={c}
              className="badge-pill badge-neutral"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', fontSize: '12px' }}
            >
              {c}
              <X size={12} style={{ cursor: 'pointer' }} onClick={() => setSelectedConcerns(selectedConcerns.filter((x) => x !== c))} />
            </span>
          ))}

          {onlyInStock && (
            <span
              className="badge-pill badge-neutral"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', fontSize: '12px' }}
            >
              Còn hàng
              <X size={12} style={{ cursor: 'pointer' }} onClick={() => setOnlyInStock(false)} />
            </span>
          )}

          <button
            onClick={handleClearAllFilters}
            style={{ fontSize: '12px', color: '#f43f5e', fontWeight: 650, textDecoration: 'underline', padding: '4px' }}
          >
            Xóa tất cả bộ lọc
          </button>
        </div>
      )}

      {/* Main Content Layout: Sidebar + Grid */}
      <div style={{ display: 'flex', gap: '28px' }}>
        {/* 3.2 Desktop Sidebar Filters (Width: 260px) */}
        <aside
          style={{
            width: '260px',
            flexShrink: 0,
            position: 'sticky',
            top: '84px',
            alignSelf: 'flex-start',
            maxHeight: 'calc(100vh - 100px)',
            overflowY: 'auto',
            overscrollBehavior: 'contain'
          }}
          data-lenis-prevent
          className="desktop-filter-sidebar custom-scrollbar"
        >
          <div style={{ background: 'var(--canvas)', border: '1px solid var(--hairline-soft)', borderRadius: 'var(--radius-md)', padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', gap: '8px' }}>
              <h4 style={{ fontSize: '15px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', margin: 0 }}>
                <Filter size={16} /> Bộ Lọc Chi Tiết
              </h4>
              <button
                type="button"
                onClick={handleClearAllFilters}
                disabled={!hasAnyDetailedFilter}
                title="Xóa tất cả thuộc tính đã chọn trên bộ lọc chi tiết"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '4px 10px',
                  borderRadius: '9999px',
                  fontSize: '11px',
                  fontWeight: hasAnyDetailedFilter ? 700 : 600,
                  border: hasAnyDetailedFilter ? '1px solid #FECACA' : '1px solid var(--hairline-soft)',
                  background: hasAnyDetailedFilter ? '#FEF2F2' : 'var(--canvas-soft)',
                  color: hasAnyDetailedFilter ? '#DC2626' : 'var(--text-muted)',
                  opacity: hasAnyDetailedFilter ? 1 : 0.45,
                  cursor: hasAnyDetailedFilter ? 'pointer' : 'not-allowed',
                  transition: 'all 150ms ease',
                  whiteSpace: 'nowrap'
                }}
              >
                <RotateCcw size={12} />
                <span>{activeFiltersCount > 0 ? `Xóa tất cả (${activeFiltersCount})` : 'Xóa tất cả'}</span>
              </button>
            </div>

            {/* Filter Group: Thương hiệu */}
            <div style={{ marginBottom: '22px', borderBottom: '1px solid var(--hairline-soft)', paddingBottom: '18px' }}>
              <p style={{ fontSize: '13px', fontWeight: 650, marginBottom: '10px' }}>Thương hiệu</p>
              <input
                type="text"
                placeholder="Tìm hãng..."
                value={brandSearch}
                onChange={(e) => setBrandSearch(e.target.value)}
                style={{ padding: '6px 10px', fontSize: '12px', marginBottom: '10px' }}
              />
              <div data-lenis-prevent style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '160px', overflowY: 'auto', overscrollBehavior: 'contain', paddingRight: '4px' }}>
                {filteredBrands.map((b) => {
                  const count = brandCounts[b] || 0;
                  return (
                    <label
                      key={b}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '13px',
                        cursor: 'pointer',
                        color: count > 0 ? 'var(--text-main)' : 'var(--text-muted)',
                        opacity: count > 0 ? 1 : 0.5
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={selectedBrands.some((sb) => isSameBrand(sb, b))}
                        onChange={(e) => {
                          if (e.target.checked) setSelectedBrands([...selectedBrands, b]);
                          else setSelectedBrands(selectedBrands.filter((x) => !isSameBrand(x, b)));
                        }}
                        style={{ width: '15px', height: '15px' }}
                      />
                      <span>{b} ({count})</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Filter Group: Khoảng giá */}
            <div style={{ marginBottom: '22px', borderBottom: '1px solid var(--hairline-soft)', paddingBottom: '18px' }}>
              <p style={{ fontSize: '13px', fontWeight: 650, marginBottom: '10px' }}>Khoảng giá</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {QUICK_PRICES.map((qp, idx) => (
                  <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="quick_price"
                      checked={selectedPriceRange.label === qp.label}
                      onChange={() => setSelectedPriceRange(qp)}
                      style={{ width: '15px', height: '15px' }}
                    />
                    <span>{qp.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Filter Group: Loại da phù hợp */}
            <div style={{ marginBottom: '22px', borderBottom: '1px solid var(--hairline-soft)', paddingBottom: '18px' }}>
              <p style={{ fontSize: '13px', fontWeight: 650, marginBottom: '10px' }}>Loại da</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {SKIN_TYPES.map((st) => (
                  <label key={st.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={selectedSkinTypes.includes(st.id)}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedSkinTypes([...selectedSkinTypes, st.id]);
                        else setSelectedSkinTypes(selectedSkinTypes.filter((x) => x !== st.id));
                      }}
                      style={{ width: '15px', height: '15px' }}
                    />
                    <span>{st.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Filter Group: Công dụng / Vấn đề da */}
            <div style={{ marginBottom: '22px', borderBottom: '1px solid var(--hairline-soft)', paddingBottom: '18px' }}>
              <p style={{ fontSize: '13px', fontWeight: 650, marginBottom: '10px' }}>Công dụng & Vấn đề da</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {CONCERNS.map((c) => {
                  const isChecked = selectedConcerns.includes(c);
                  return (
                    <button
                      key={c}
                      onClick={() => {
                        if (isChecked) setSelectedConcerns(selectedConcerns.filter((x) => x !== c));
                        else setSelectedConcerns([...selectedConcerns, c]);
                      }}
                      className={isChecked ? 'btn-pill-primary' : 'btn-pill-soft'}
                      style={{ fontSize: '11px', padding: '4px 10px' }}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter Group: Nhóm Hoạt Chất Vàng (INCI Active Groups) */}
            <div style={{ marginBottom: '22px', borderBottom: '1px solid var(--hairline-soft)', paddingBottom: '18px' }}>
              <p style={{ fontSize: '13px', fontWeight: 650, marginBottom: '10px' }}>Nhóm Hoạt Chất Vàng (INCI)</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {KEY_ACTIVE_GROUPS.map((ag) => (
                  <label key={ag.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={selectedActiveGroups.includes(ag.id)}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedActiveGroups([...selectedActiveGroups, ag.id]);
                        else setSelectedActiveGroups(selectedActiveGroups.filter((x) => x !== ag.id));
                      }}
                      style={{ width: '14px', height: '14px' }}
                    />
                    <span>{ag.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Filter Group: Tiêu Chuẩn An Toàn & Đạo Đức */}
            <div style={{ marginBottom: '22px', borderBottom: '1px solid var(--hairline-soft)', paddingBottom: '18px' }}>
              <p style={{ fontSize: '13px', fontWeight: 650, marginBottom: '10px' }}>Tiêu Chuẩn An Toàn & Nhãn</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {SAFETY_BADGES.map((sb) => {
                  const isChecked = selectedSafetyBadges.includes(sb.id);
                  return (
                    <button
                      key={sb.id}
                      onClick={() => {
                        if (isChecked) setSelectedSafetyBadges(selectedSafetyBadges.filter((x) => x !== sb.id));
                        else setSelectedSafetyBadges([...selectedSafetyBadges, sb.id]);
                      }}
                      className={isChecked ? 'badge-pill badge-primary' : 'badge-pill badge-soft'}
                      style={{ fontSize: '10.5px', padding: '3px 8px', cursor: 'pointer' }}
                    >
                      {sb.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter Group: Kết cấu sản phẩm */}
            <div style={{ marginBottom: '22px', borderBottom: '1px solid var(--hairline-soft)', paddingBottom: '18px' }}>
              <p style={{ fontSize: '13px', fontWeight: 650, marginBottom: '10px' }}>Kết cấu (Texture)</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {FORMULATION_TEXTURES.map((t) => {
                  const isChecked = selectedTextures.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      onClick={() => {
                        if (isChecked) setSelectedTextures(selectedTextures.filter((x) => x !== t.id));
                        else setSelectedTextures([...selectedTextures, t.id]);
                      }}
                      className={isChecked ? 'btn-pill-primary' : 'btn-pill-soft'}
                      style={{ fontSize: '11px', padding: '4px 10px' }}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter Group: Tình trạng & Ưu đãi */}
            <div>
              <p style={{ fontSize: '13px', fontWeight: 650, marginBottom: '10px' }}>Trạng thái</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={onlyInStock}
                    onChange={(e) => setOnlyInStock(e.target.checked)}
                    style={{ width: '15px', height: '15px' }}
                  />
                  <span>Chỉ hiện sản phẩm còn hàng</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={onlyDiscount}
                    onChange={(e) => setOnlyDiscount(e.target.checked)}
                    style={{ width: '15px', height: '15px' }}
                  />
                  <span>Đang có giảm giá</span>
                </label>
              </div>
            </div>

            {/* Sticky Bottom Clear-All Action */}
            <div
              style={{
                position: 'sticky',
                bottom: '-20px',
                background: 'var(--canvas)',
                borderTop: '1px solid var(--hairline-soft)',
                paddingTop: '12px',
                paddingBottom: '4px',
                marginTop: '18px'
              }}
            >
              <button
                type="button"
                onClick={handleClearAllFilters}
                disabled={!hasAnyDetailedFilter}
                style={{
                  width: '100%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  padding: '9px 14px',
                  borderRadius: '9999px',
                  fontSize: '12px',
                  fontWeight: 700,
                  border: hasAnyDetailedFilter ? '1px solid #FECACA' : '1px solid var(--hairline-soft)',
                  background: hasAnyDetailedFilter ? '#FEF2F2' : 'var(--canvas-soft)',
                  color: hasAnyDetailedFilter ? '#DC2626' : 'var(--text-muted)',
                  opacity: hasAnyDetailedFilter ? 1 : 0.5,
                  cursor: hasAnyDetailedFilter ? 'pointer' : 'not-allowed',
                  transition: 'all 150ms ease'
                }}
              >
                <RotateCcw size={13} />
                <span>{activeFiltersCount > 0 ? `Xóa tất cả bộ lọc (${activeFiltersCount})` : 'Xóa tất cả bộ lọc'}</span>
              </button>
            </div>
          </div>
        </aside>

        {/* 3.3 Product Grid Area */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Thanh Lọc Nhanh Theo Hoạt Chất (chỉ hiện trong chế độ Soi hoạt chất) */}
          {curationMode === 'apothecary' && (
            <div style={{ marginBottom: '16px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  flexWrap: 'wrap',
                  padding: '10px 14px',
                  background: '#F0FDFA',
                  border: '1px solid #99F6E4',
                  borderRadius: '14px'
                }}
              >
                <span style={{ fontSize: '11.5px', fontWeight: 750, color: '#0F766E', display: 'inline-flex', alignItems: 'center', gap: '5px', marginRight: '4px' }}>
                  <FlaskConical size={13} /> Lọc hoạt chất:
                </span>
                {QUICK_ACTIVE_FILTERS.map((af) => {
                  const isAct = quickActiveFilter === af.id;
                  const catCount = categoryActiveCounts[af.id] || 0;
                  const glbCount = globalActiveCounts[af.id] || 0;
                  const displayCount = af.id === 'all'
                    ? (activeScopeGlobal ? baseCatalog.length : categoryPool.length)
                    : (activeScopeGlobal || catCount === 0 ? glbCount : catCount);
                  return (
                    <button
                      key={af.id}
                      type="button"
                      onClick={() => {
                        setQuickActiveFilter(af.id);
                        if (af.id === 'all') setActiveScopeGlobal(false);
                      }}
                      style={{
                        padding: '4px 11px',
                        borderRadius: '9999px',
                        fontSize: '11.5px',
                        fontWeight: isAct ? 700 : 550,
                        border: isAct ? '1px solid #0F766E' : '1px solid #CCFBF1',
                        background: isAct ? '#0F766E' : '#ffffff',
                        color: isAct ? '#ffffff' : '#0F766E',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        transition: 'all 150ms ease'
                      }}
                    >
                      <span>{af.label}</span>
                      <span style={{ fontSize: '10.5px', opacity: isAct ? 0.9 : 0.72 }}>({displayCount})</span>
                    </button>
                  );
                })}
                {quickActiveFilter !== 'all' && (globalActiveCounts[quickActiveFilter] || 0) > (categoryActiveCounts[quickActiveFilter] || 0) && (categoryActiveCounts[quickActiveFilter] || 0) > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveScopeGlobal((prev) => !prev)}
                    style={{
                      marginLeft: 'auto',
                      padding: '4px 10px',
                      borderRadius: '9999px',
                      fontSize: '11px',
                      fontWeight: 700,
                      border: '1px dashed #0F766E',
                      background: activeScopeGlobal ? '#CCFBF1' : '#ffffff',
                      color: '#0F766E',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {activeScopeGlobal
                      ? `Thu gọn về danh mục (${categoryActiveCounts[quickActiveFilter]})`
                      : `Xem tất cả ${globalActiveCounts[quickActiveFilter]} sản phẩm toàn sàn →`}
                  </button>
                )}
              </div>

              {quickActiveFilter !== 'all' && shouldUseGlobalActivePool && !activeScopeGlobal && (
                <div
                  style={{
                    marginTop: '8px',
                    padding: '8px 14px',
                    borderRadius: '10px',
                    background: '#FFFBEB',
                    border: '1px solid #FDE68A',
                    fontSize: '12px',
                    color: '#92400E',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    flexWrap: 'wrap'
                  }}
                >
                  <span>
                    Danh mục hiện tại không có sản phẩm chứa{' '}
                    <strong>{QUICK_ACTIVE_FILTERS.find((x) => x.id === quickActiveFilter)?.label}</strong>{' '}
                    — đang hiển thị <strong>{globalActiveCounts[quickActiveFilter]}</strong> sản phẩm chính hãng trên toàn sàn có thành phần này.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickActiveFilter('all');
                      setActiveScopeGlobal(false);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#0F766E',
                      fontWeight: 700,
                      fontSize: '11.5px',
                      cursor: 'pointer',
                      textDecoration: 'underline'
                    }}
                  >
                    Quay lại tất cả
                  </button>
                </div>
              )}
            </div>
          )}

          {filteredProducts.length === 0 ? (
            <div className="squircle-card" style={{ padding: '48px 24px', textAlign: 'center' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--canvas-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Filter size={24} style={{ color: 'var(--text-faint)' }} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '6px' }}>
                {initialSearch ? `Không tìm thấy sản phẩm cho "${initialSearch}"` : 'Không có sản phẩm nào phù hợp'}
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', maxWidth: '460px', margin: '0 auto 20px' }}>
                {initialSearch
                  ? 'Thử tìm với tên hoạt chất (BHA, Niacinamide, Retinol), tên thương hiệu ngắn gọn (CeraVe, La Roche-Posay, Anua) hoặc xóa các bộ lọc bên trái.'
                  : 'Thử nới lỏng các tiêu chí bộ lọc giá hoặc loại bỏ bớt các thương hiệu đã chọn.'}
              </p>
              <button onClick={handleClearAllFilters} className="btn-pill-primary" style={{ padding: '8px 24px' }}>
                <RotateCcw size={14} /> Xóa tất cả bộ lọc
              </button>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  gridCols === 4
                    ? 'repeat(auto-fill, minmax(230px, 1fr))'
                    : gridCols === 3
                    ? 'repeat(auto-fill, minmax(280px, 1fr))'
                    : '1fr',
                gap: curationMode === 'lookbook' ? '24px' : '20px',
                marginBottom: '32px'
              }}
            >
              {paginatedProducts.map((prod) => {
                const isWish = wishlistIds.includes(prod.id);
                const isMakeupOrLip = prod.vtoConfig?.supported || (prod.category && (prod.category.toLowerCase().includes('son') || prod.category.toLowerCase().includes('má') || prod.category.toLowerCase().includes('nền') || prod.category.toLowerCase().includes('mắt') || prod.category.toLowerCase().includes('makeup')));
                const inciProfile = curationMode === 'apothecary' ? analyzeProductInci(prod) : null;

                // 1. LOOKBOOK RUNWAY CARD
                if (curationMode === 'lookbook') {
                  return (
                    <motion.div
                      key={prod.id}
                      className="aura-luxury-card"
                      onClick={() => onSelectProduct(prod)}
                      style={{
                        cursor: 'pointer',
                        borderRadius: '16px',
                        overflow: 'hidden',
                        background: '#FAF9F6',
                        border: '1px solid rgba(197, 160, 89, 0.25)',
                        boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                        display: 'flex',
                        flexDirection: 'column',
                        transition: 'all 240ms cubic-bezier(0.16, 1, 0.3, 1)'
                      }}
                      whileHover={{ y: -6, boxShadow: '0 18px 36px -10px rgba(197, 160, 89, 0.25)', borderColor: '#C5A059' }}
                    >
                      {/* Lookbook 3:4 Aspect Ratio Image Area */}
                      <div style={{ position: 'relative', width: '100%', aspectRatio: '3/4', background: '#F5F2EB', overflow: 'hidden' }}>
                        <ProductImage
                          src={prod.images?.[0] || prod.image || prod.imageUrl}
                          images={prod.images}
                          alt={prod.name}
                          brand={prod.brand}
                          productName={prod.name}
                          aspectRatio="3/4"
                          style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '16px' }}
                          onClick={() => onSelectProduct(prod)}
                        />

                        {/* Runway Badge */}
                        <div style={{ position: 'absolute', top: '12px', left: '12px', zIndex: 2, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <span
                            style={{
                              background: 'rgba(18, 18, 18, 0.88)',
                              color: '#E2C582',
                              padding: '3px 10px',
                              borderRadius: '9999px',
                              fontSize: '10px',
                              fontWeight: 700,
                              letterSpacing: '0.1em',
                              textTransform: 'uppercase',
                              border: '1px solid rgba(197, 160, 89, 0.4)',
                              backdropFilter: 'blur(6px)'
                            }}
                          >
                            ✦ Haute Runway
                          </span>
                          {isMakeupOrLip && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (onOpenTryOn) onOpenTryOn(prod);
                              }}
                              style={{
                                background: 'linear-gradient(135deg, #121212 0%, #2a2012 100%)',
                                color: '#FAF9F6',
                                border: '1px solid rgba(197, 160, 89, 0.5)',
                                cursor: 'pointer',
                                fontWeight: 700,
                                fontSize: '10.5px',
                                padding: '3px 10px',
                                borderRadius: '9999px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
                              }}
                            >
                              <Sparkles size={11} style={{ color: '#C5A059' }} /> Thử Màu
                            </button>
                          )}
                        </div>

                        {/* Wishlist Heart with Rose-Gold Sparkle Burst */}
                        <LuxuryHeartButton
                          active={isWish}
                          onClick={() => onToggleWishlist(prod.id)}
                          size={15}
                          style={{
                            position: 'absolute',
                            top: '12px',
                            right: '12px',
                            zIndex: 4
                          }}
                        />

                        {/* Hover Quick Action */}
                        <div className="product-card-hover-actions" style={{ padding: '8px 12px' }}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenQuickView(prod);
                            }}
                            style={{ flex: 1, padding: '8px', fontSize: '11px', background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '9999px', cursor: 'pointer', fontWeight: 650, color: '#121212' }}
                          >
                            <Eye size={12} style={{ display: 'inline', marginRight: '4px' }} /> Chi tiết
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onAddToCart(prod, prod.variants?.[0]);
                            }}
                            style={{ flex: 1, padding: '8px', fontSize: '11px', background: '#121212', color: '#FAF9F6', border: 'none', borderRadius: '9999px', cursor: 'pointer', fontWeight: 650 }}
                          >
                            <ShoppingBag size={12} style={{ display: 'inline', marginRight: '4px' }} /> Thêm giỏ
                          </button>
                        </div>
                      </div>

                      {/* Lookbook Editorial Content */}
                      <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                        <p style={{ fontFamily: 'Cormorant Garamond, Georgia, serif', fontSize: '13px', fontWeight: 700, letterSpacing: '0.14em', color: '#8F6B20', textTransform: 'uppercase', marginBottom: '4px' }}>
                          {prod.brand}
                        </p>
                        <h4
                          style={{
                            fontSize: '14.5px',
                            fontWeight: 650,
                            lineHeight: 1.4,
                            marginBottom: '10px',
                            color: '#121212',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden'
                          }}
                        >
                          {prod.name}
                        </h4>

                        <div style={{ marginTop: 'auto', paddingTop: '10px', borderTop: '1px solid rgba(197, 160, 89, 0.18)', display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ fontSize: '15.5px', fontWeight: 800, color: '#121212', whiteSpace: 'nowrap', flexShrink: 0 }}>
                            {prod.variants && prod.variants.length > 1
                              ? `Từ ${formatPrice(prod.variants?.[0]?.price ?? prod.price ?? 0)}`
                              : formatPrice(prod.variants?.[0]?.price ?? 0)}
                          </span>
                          <span style={{ fontSize: '12px', color: '#B38E3F', fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0 }}>
                            ★ {prod.rating || 4.9}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                }

                // 2. APOTHECARY LAB CARD (Chuẩn Y Khoa & INCI)
                if (curationMode === 'apothecary') {
                  return (
                    <motion.div
                      key={prod.id}
                      className="aura-luxury-card"
                      onClick={() => onSelectProduct(prod)}
                      style={{
                        cursor: 'pointer',
                        borderRadius: '14px',
                        overflow: 'hidden',
                        background: '#ffffff',
                        border: '1px solid #E2E8F0',
                        borderTop: '3px solid #0F766E',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
                        display: 'flex',
                        flexDirection: 'column',
                        transition: 'all 200ms ease'
                      }}
                      whileHover={{ y: -5, boxShadow: '0 12px 28px -6px rgba(15, 118, 110, 0.2)', borderColor: '#0F766E' }}
                    >
                      {/* Clinical Image Header */}
                      <div style={{ position: 'relative', width: '100%', height: '190px', background: '#F8FAFC', overflow: 'hidden' }}>
                        <ProductImage
                          src={inciProfile?.imagePath || prod.images?.[0] || prod.image || prod.imageUrl}
                          images={prod.images}
                          alt={prod.name}
                          brand={prod.brand}
                          productName={prod.name}
                          style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '12px' }}
                          onClick={() => onSelectProduct(prod)}
                        />

                        {/* Ingredient evidence links to the manufacturer's page */}
                        {inciProfile.evidenceUrl && (
                          <a
                            href={inciProfile.evidenceUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            style={{ position: 'absolute', top: '10px', left: '10px', zIndex: 2, background: '#F0FDFA', color: '#0F766E', border: '1px solid #99F6E4', padding: '3px 8px', borderRadius: '9999px', fontSize: '10px', fontWeight: 750, display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}
                            title="Mở nguồn thành phần do hãng công bố"
                          >
                            <ShieldCheck size={11} /> Nguồn hãng
                          </a>
                        )}

                        {/* Wishlist */}
                        <LuxuryHeartButton
                          active={isWish}
                          onClick={() => onToggleWishlist(prod.id)}
                          size={14}
                          style={{
                            position: 'absolute',
                            top: '10px',
                            right: '10px',
                            width: '30px',
                            height: '30px',
                            zIndex: 4
                          }}
                        />
                      </div>

                      {/* Apothecary Scientific Content */}
                      <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginBottom: '4px' }}>
                          <span style={{ fontSize: '11px', fontWeight: 750, color: '#0F766E', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            {prod.brand}
                          </span>
                          <span style={{ fontSize: '10px', color: '#64748B', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '58%' }}>
                            Thành phần đã đối chiếu
                          </span>
                        </div>

                        <h4
                          style={{
                            fontSize: '13.5px',
                            fontWeight: 700,
                            lineHeight: 1.35,
                            marginBottom: '10px',
                            color: '#0F172A',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden'
                          }}
                        >
                          {prod.name}
                        </h4>

                        {/* Ingredient names only; no inferred safety or benefit claims */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginBottom: '12px' }}>
                          {inciProfile.topActives.length === 0 ? (
                            <div
                              style={{
                                background: '#F8FAFC',
                                border: '1px solid #E2E8F0',
                                borderRadius: '7px',
                                padding: '6px 8px',
                                fontSize: '11px',
                                color: '#64748B'
                              }}
                            >
                              {inciProfile.emptyNote || 'Chưa công bố hoạt chất chi tiết'}
                            </div>
                          ) : inciProfile.topActives.map((act, actIdx) => (
                            <div
                              key={actIdx}
                              style={{
                                background: '#F8FAFC',
                                border: '1px solid #E2E8F0',
                                borderRadius: '7px',
                                padding: '5px 8px',
                                display: 'flex',
                                alignItems: 'baseline',
                                justifyContent: 'space-between',
                                gap: '6px',
                                fontSize: '11px'
                              }}
                            >
                              <span style={{ fontWeight: 700, color: '#0F172A', display: 'inline-flex', alignItems: 'center', gap: '5px', whiteSpace: 'nowrap' }}>
                                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#0F766E', flexShrink: 0 }} />
                                {act.name}
                              </span>
                              <span style={{ color: '#475569', fontSize: '10.5px', textAlign: 'right', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                Hãng công bố
                              </span>
                            </div>
                          ))}
                        </div>

                        <div style={{ marginTop: 'auto', paddingTop: '10px', borderTop: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                          <span className="tabular-nums" style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', whiteSpace: 'nowrap', flexShrink: 0 }}>
                            {prod.variants && prod.variants.length > 1
                              ? `Từ ${formatPrice(prod.variants?.[0]?.price ?? prod.price ?? 0)}`
                              : formatPrice(prod.variants?.[0]?.price ?? 0)}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setInciModalProduct(prod);
                            }}
                            style={{
                              background: '#F0FDFA',
                              color: '#0F766E',
                              border: '1px solid #99F6E4',
                              borderRadius: '8px',
                              padding: '5px 10px',
                              fontSize: '11px',
                              fontWeight: 750,
                              cursor: 'pointer',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            Soi chi tiết →
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                }

                // 3. HAUTE MINIMAL CARD (Quiet Luxury)
                return (
                  <motion.div
                    key={prod.id}
                    className="squircle-card"
                    onClick={() => onSelectProduct(prod)}
                    style={{ cursor: 'pointer', background: '#ffffff', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.07)' }}
                    whileHover={{ y: -4, boxShadow: '0 12px 24px -4px rgba(0,0,0,0.08)' }}
                    transition={{ type: 'spring', stiffness: 380, damping: 25 }}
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
                        {prod.badges?.slice(0, 1).map((b, bIdx) => (
                          <span
                            key={bIdx}
                            className={`badge-pill ${b.includes('%') ? 'badge-sale' : 'badge-gold'}`}
                          >
                            {b}
                          </span>
                        ))}
                        {isMakeupOrLip && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onOpenTryOn) onOpenTryOn(prod);
                            }}
                            className="badge-pill"
                            style={{
                              background: 'linear-gradient(135deg, #121212, #2a2012)',
                              color: '#E2C582',
                              border: '1px solid rgba(197, 160, 89, 0.4)',
                              cursor: 'pointer',
                              fontWeight: 700,
                              fontSize: '10.5px',
                              padding: '3px 8px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '3px'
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

                      {/* Desktop Hover Quick Actions */}
                      <div className="product-card-hover-actions">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenQuickView(prod);
                          }}
                          className="btn-pill-soft"
                          style={{ flex: 1, padding: '8px', fontSize: '11px', background: 'rgba(255,255,255,0.95)' }}
                        >
                          <Eye size={13} /> Xem nhanh
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddToCart(prod, prod.variants?.[0]);
                          }}
                          className="btn-pill-primary"
                          style={{ flex: 1, padding: '8px', fontSize: '11px' }}
                        >
                          <ShoppingBag size={13} /> Thêm giỏ
                        </button>
                      </div>
                    </div>

                    <div style={{ padding: '16px' }}>
                      <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>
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
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>({prod.reviewCount || 100})</span>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: 'auto' }}>
                          Đã bán {prod.soldCount > 1000 ? `${(prod.soldCount / 1000).toFixed(1)}k` : (prod.soldCount || 100)}
                        </span>
                      </div>

                      {/* Price */}
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '16px', fontWeight: 750, color: 'var(--ink)', whiteSpace: 'nowrap', flexShrink: 0 }}>
                          {prod.variants && prod.variants.length > 1
                            ? `Từ ${formatPrice(prod.variants?.[0]?.price ?? prod.price ?? 0)}`
                            : formatPrice(prod.variants?.[0]?.price ?? 0)}
                        </span>
                        {prod.variants?.[0]?.originalPrice && (
                          <span style={{ fontSize: '12px', color: 'var(--text-muted)', textDecoration: 'line-through', whiteSpace: 'nowrap' }}>
                            {formatPrice(prod.variants?.[0]?.originalPrice || prod.originalPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '28px', flexWrap: 'wrap' }}>
              <button
                disabled={currentPage === 1}
                onClick={() => {
                  setCurrentPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 380, behavior: 'smooth' });
                }}
                className="btn-pill-soft"
                style={{ padding: '8px 16px', fontSize: '12px', opacity: currentPage === 1 ? 0.5 : 1, cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
              >
                ← Trước
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2)
                .reduce((acc, p, idx, arr) => {
                  if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
                  acc.push(p);
                  return acc;
                }, [])
                .map((item, idx) =>
                  item === '...' ? (
                    <span key={`dots-${idx}`} style={{ padding: '0 6px', color: 'var(--text-muted)' }}>...</span>
                  ) : (
                    <button
                      key={item}
                      onClick={() => {
                        setCurrentPage(item);
                        window.scrollTo({ top: 380, behavior: 'smooth' });
                      }}
                      className={currentPage === item ? 'btn-pill-primary' : 'btn-pill-soft'}
                      style={{ padding: '8px 14px', fontSize: '12px' }}
                    >
                      {item}
                    </button>
                  )
                )}

              <button
                disabled={currentPage === totalPages}
                onClick={() => {
                  setCurrentPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 380, behavior: 'smooth' });
                }}
                className="btn-pill-soft"
                style={{ padding: '8px 16px', fontSize: '12px', opacity: currentPage === totalPages ? 0.5 : 1, cursor: currentPage === totalPages ? 'not-allowed' : 'pointer' }}
              >
                Sau →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 3.2 Mobile Bottom Sheet Filter (90% Height) */}
      {isMobileFilterOpen && (
        <div className="modal-backdrop" onClick={() => setIsMobileFilterOpen(false)}>
          <div className="drawer-bottom" onClick={(e) => e.stopPropagation()} style={{ height: '85vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--hairline)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Bộ Lọc Sản Phẩm</h3>
              <button onClick={() => setIsMobileFilterOpen(false)} style={{ color: 'var(--text-muted)' }}><X size={20} /></button>
            </div>

            <div data-lenis-prevent style={{ flex: 1, overflowY: 'auto', overscrollBehavior: 'contain', padding: '16px 20px' }}>
              {/* Quick Brand */}
              <div style={{ marginBottom: '18px' }}>
                <p style={{ fontSize: '13px', fontWeight: 650, marginBottom: '8px' }}>Thương hiệu</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {allBrands.map((b) => {
                    const count = brandCounts[b] || 0;
                    return (
                      <button
                        key={b}
                        onClick={() => {
                          if (selectedBrands.some((sb) => isSameBrand(sb, b))) setSelectedBrands(selectedBrands.filter((x) => !isSameBrand(x, b)));
                          else setSelectedBrands([...selectedBrands, b]);
                        }}
                        className={selectedBrands.some((sb) => isSameBrand(sb, b)) ? 'btn-pill-primary' : 'btn-pill-soft'}
                        style={{ fontSize: '12px', padding: '6px 12px', opacity: count > 0 ? 1 : 0.5 }}
                      >
                        {b} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price */}
              <div style={{ marginBottom: '18px' }}>
                <p style={{ fontSize: '13px', fontWeight: 650, marginBottom: '8px' }}>Mức giá</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {QUICK_PRICES.map((qp, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedPriceRange(qp)}
                      className={selectedPriceRange.label === qp.label ? 'btn-pill-primary' : 'btn-pill-soft'}
                      style={{ fontSize: '12px', padding: '6px 12px' }}
                    >
                      {qp.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ padding: '14px 20px', borderTop: '1px solid var(--hairline)', display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={handleClearAllFilters}
                disabled={!hasAnyDetailedFilter}
                className="btn-pill-outline"
                style={{ flex: 1, opacity: hasAnyDetailedFilter ? 1 : 0.5, cursor: hasAnyDetailedFilter ? 'pointer' : 'not-allowed' }}
              >
                {activeFiltersCount > 0 ? `Xóa tất cả (${activeFiltersCount})` : 'Xóa tất cả'}
              </button>
              <button onClick={() => setIsMobileFilterOpen(false)} className="btn-pill-primary" style={{ flex: 1 }}>
                Xem {filteredProducts.length} sản phẩm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick INCI Inspector Modal */}
      <InciQuickModal
        product={inciModalProduct}
        onClose={() => setInciModalProduct(null)}
        onSelectProduct={onSelectProduct}
        onAddToCart={onAddToCart}
      />

      <style>{`
        @media (max-width: 900px) {
          .desktop-filter-sidebar, .desktop-grid-toggle {
            display: none !important;
          }
          .mobile-filter-btn {
            display: inline-flex !important;
          }
        }
      `}</style>
    </div>
  );
}
