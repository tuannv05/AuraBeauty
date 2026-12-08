import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package, ShoppingBag, Truck, Printer, RotateCcw, Settings, Plus,
  Sparkles, ShieldCheck, Tag, Zap, TrendingUp, Users, Video, Gift,
  MessageSquare, Bot, Star, DollarSign, Wallet, Landmark, BarChart2,
  Award, Store, Palette, Moon, ShieldAlert, ChevronDown, ChevronRight,
  Download, Grid, BookOpen, Bell, ArrowRight, X, ExternalLink, HelpCircle, Search,
  LayoutDashboard, Presentation, Megaphone
} from 'lucide-react';
import { useManagementQuery } from '../features/catalog/managementApi';
import { ORDER_CHANGE_EVENT } from '../features/orders/operationsApi';
import { crossZoneSync } from '../lib/crossZoneSync';
import { buildLocalSellerAnalytics } from '../lib/analyticsService';
import { exportToCsv } from '../lib/reportExporter';
import {
  SellerOverviewView,
  OrderManagementViews,
  ProductManagementViews,
  MarketingViews,
  CustomerServiceViews,
  FinanceViews,
  DataAnalyticsViews,
  ShopManagementViews
} from '../features/seller';
import WholesaleDashboard from './WholesaleDashboard';
import { NumberTicker, AnimatedBadge, SpringButton, AuraBrandLogo, AuraBrandLogo3D } from './ui';
import DashboardPresentationModal from './ui/DashboardPresentationModal';

// ============================================================================
// 7 PHÂN HỆ & 32 SUB-MENUS KÊNH NGƯỜI BÁN AURA (AURA SELLER CENTER)
// ============================================================================
const SELLER_NAVIGATION = [
  {
    id: 'dashboard',
    title: '0. Bàn Điều Hành Shop',
    icon: LayoutDashboard,
    submenus: [
      { id: 'dashboard/overview', label: 'Tổng quan Kinh doanh & SLA', highlight: true }
    ]
  },
  {
    id: 'orders',
    title: '1. Quản Lý Đơn Hàng',
    icon: Package,
    submenus: [
      { id: 'orders/all', label: 'Tất cả đơn hàng', badgeKey: 'ordersPending' },
      { id: 'orders/mass-ship', label: 'Giao hàng loạt & In AWB' },
      { id: 'orders/handover', label: 'Bàn giao đơn hàng' },
      { id: 'orders/return-refund', label: 'Trả hàng/Hoàn tiền', badgeKey: 'ordersRefund' },
      { id: 'orders/shipping-settings', label: 'Cài đặt vận chuyển & Kho' }
    ]
  },
  {
    id: 'products',
    title: '2. Quản Lý Sản Phẩm',
    icon: ShoppingBag,
    submenus: [
      { id: 'products/all', label: 'Tất cả sản phẩm & Lô date' },
      { id: 'products/add', label: '+ Thêm sản phẩm & Thử màu' },
      { id: 'products/standard', label: 'Sản phẩm tiêu chuẩn Aura Mall' },
      { id: 'products/ai-optimizer', label: 'Gợi ý Combo bán chéo', highlight: true }
    ]
  },
  {
    id: 'marketing',
    title: '3. Kênh Marketing',
    icon: Tag,
    submenus: [
      { id: 'marketing/center', label: 'Kênh Marketing tổng quan' },
      { id: 'marketing/bidding', label: 'Đấu giá Rẻ Vô Địch' },
      { id: 'marketing/display-ads', label: 'Quảng cáo tìm kiếm Aura Ads' },
      { id: 'marketing/off-platform-ads', label: 'Quảng cáo ngoại sàn' },
      { id: 'marketing/kol-affiliate', label: 'Tăng đơn cùng KOL' },
      { id: 'marketing/live-video', label: 'Live & Video' },
      { id: 'marketing/discounts', label: 'Khuyến mãi của Shop' },
      { id: 'marketing/flash-sale', label: 'Flash Sale của Shop' },
      { id: 'marketing/vouchers', label: 'Mã giảm giá của Shop' },
      { id: 'marketing/shopee-campaigns', label: 'Chương trình Sàn Aura' }
    ]
  },
  {
    id: 'cs',
    title: '4. Chăm Sóc Khách Hàng',
    icon: MessageSquare,
    submenus: [
      { id: 'cs/chat', label: 'Quản lý Chat & Skin Profile', badgeKey: 'unreadChat' },
      { id: 'cs/ai-assistant', label: 'Trợ lý tư vấn da 24/7' },
      { id: 'cs/broadcast', label: 'Tin nhắn quảng bá' },
      { id: 'cs/reviews', label: 'Quản lý đánh giá' }
    ]
  },
  {
    id: 'finance',
    title: '5. Tài Chính',
    icon: DollarSign,
    submenus: [
      { id: 'finance/revenue', label: 'Doanh thu & Quyết toán' },
      { id: 'finance/balance', label: 'Số dư Ví Aura & Rút tiền' },
      { id: 'finance/bank-accounts', label: 'Tài khoản ngân hàng' }
    ]
  },
  {
    id: 'data',
    title: '6. Dữ Liệu',
    icon: BarChart2,
    submenus: [
      { id: 'data/sales-analytics', label: 'Phân tích bán hàng & Thử màu' },
      { id: 'data/operation-performance', label: 'Hiệu quả hoạt động & Sao Quả Tạ' }
    ]
  },
  {
    id: 'shop',
    title: '7. Quản Lý Shop',
    icon: Store,
    submenus: [
      { id: 'shop/profile', label: 'Hồ sơ Shop & Official Mall' },
      { id: 'shop/decoration', label: 'Trang trí Shop' },
      { id: 'shop/settings', label: 'Thiết lập Shop & Chế độ nghỉ' },
      { id: 'shop/appeals', label: 'Quản lý các khiếu nại' },
      { id: 'shop/missions', label: 'Nhiệm vụ Người Bán & Thưởng' }
    ]
  }
];

// BACKWARD COMPATIBLE ALIAS MAP (9 Old Keys)
const ALIAS_MAP = {
  overview: 'dashboard/overview',
  products: 'products/all',
  inventory: 'products/all',
  orders: 'orders/all',
  warehouses: 'orders/shipping-settings',
  ads: 'marketing/display-ads',
  marketing: 'marketing/center',
  cs: 'cs/chat',
  finance: 'finance/revenue',
  wholesale: 'wholesale'
};

export default function SellerZone({ user, onNavigateHome, activeTab: propTab, onTabChange, onAddToast }) {
  const [internalTab, setInternalTab] = useState('dashboard/overview');
  const rawTab = propTab !== undefined ? propTab : internalTab;

  // Resolve alias
  const activeRouteKey = useMemo(() => {
    if (ALIAS_MAP[rawTab]) return ALIAS_MAP[rawTab];
    return rawTab || 'dashboard/overview';
  }, [rawTab]);

  const setActiveRouteKey = (key) => {
    if (onTabChange) {
      onTabChange(key);
    } else {
      setInternalTab(key);
    }
  };

  const ownedShops = useManagementQuery(user, '/shops/my');
  const [selectedShopId, setSelectedShopId] = useState('');
  const shops = (ownedShops.data || []).filter(shop => shop.status === 'APPROVED').map(shop => ({
    ...shop, name: shop.shopName, brand: shop.shopName, logo: '/favicon.svg'
  }));
  const currentShop = shops.find(shop => shop.id === selectedShopId) || shops[0];
  const [showShopDropdown, setShowShopDropdown] = useState(false);

  // Accordion open state for sidebar
  const [expandedSections, setExpandedSections] = useState({
    dashboard: true,
    orders: true,
    products: false,
    marketing: false,
    cs: false,
    finance: false,
    data: true,
    shop: false
  });

  // Header Quick Search + Presentation Mode state
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [presentationContext, setPresentationContext] = useState(null);
  const [broadcasts, setBroadcasts] = useState(() => crossZoneSync.getBroadcasts());

  const quickSearchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];
    for (const sec of SELLER_NAVIGATION) {
      for (const sub of sec.submenus) {
        if (sub.label.toLowerCase().includes(q) || sec.title.toLowerCase().includes(q)) {
          results.push({ type: 'MENU', title: sub.label, subtitle: sec.title, route: sub.id });
        }
      }
    }
    const orders = currentShop?.id ? (crossZoneSync.getOrders(currentShop.id) || []) : [];
    orders.forEach((o) => {
      if (
        (o.subOrderId || '').toLowerCase().includes(q) ||
        (o.buyerName || '').toLowerCase().includes(q)
      ) {
        results.push({ type: 'ORDER', title: o.subOrderId, subtitle: `${o.buyerName} • ${o.status}`, route: 'orders/all' });
      }
    });
    return results.slice(0, 7);
  }, [searchQuery, currentShop?.id]);

  // Modal drawers
  const [showExportDrawer, setShowExportDrawer] = useState(false);
  const [showAppGrid, setShowAppGrid] = useState(false);
  const [showAcademyModal, setShowAcademyModal] = useState(false);
  const [showQuickChat, setShowQuickChat] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Real-time notification counters from sync
  const badgeOrders = useManagementQuery(user, currentShop ? '/orders/sub-orders/shop/' + currentShop.id : null);
  const badgeDisputes = useManagementQuery(user, currentShop ? '/orders/disputes?shopId=' + currentShop.id : null);
  const badgeCounters = {
    ordersPending: (badgeOrders.data || []).filter(order => order.status === 'PENDING').length,
    ordersRefund: (badgeDisputes.data || []).filter(dispute => ['OPEN', 'ESCALATED', 'REFUND_FAILED'].includes(dispute.status)).length,
    unreadChat: 0
  };
  useEffect(() => { badgeOrders.reload(); badgeDisputes.reload(); }, [activeRouteKey, currentShop?.id]);
  useEffect(() => {
    const refresh = () => { badgeOrders.reload(); badgeDisputes.reload(); };
    window.addEventListener(ORDER_CHANGE_EVENT, refresh);
    const unsub = crossZoneSync.subscribe(() => {
      setBroadcasts(crossZoneSync.getBroadcasts());
    });
    return () => {
      window.removeEventListener(ORDER_CHANGE_EVENT, refresh);
      if (typeof unsub === 'function') unsub();
    };
  }, [currentShop?.id, user?.accessToken]);

  // Derive active section & sub-menu label for Dynamic Breadcrumb
  const { currentSectionTitle, currentSubmenuLabel } = useMemo(() => {
    if (activeRouteKey === 'wholesale') {
      return { currentSectionTitle: 'Bán Sỉ B2B', currentSubmenuLabel: 'Lumelle Wholesale Pipeline' };
    }
    for (const sec of SELLER_NAVIGATION) {
      for (const sub of sec.submenus) {
        if (sub.id === activeRouteKey) {
          return { currentSectionTitle: sec.title.replace(/^\d+\.\s*/, ''), currentSubmenuLabel: sub.label };
        }
      }
    }
    return { currentSectionTitle: 'Quản Lý Đơn Hàng', currentSubmenuLabel: 'Tất cả đơn hàng' };
  }, [activeRouteKey]);

  // Parse section and sub-part
  const [secPrefix, subPart] = activeRouteKey.includes('/')
    ? activeRouteKey.split('/')
    : [activeRouteKey, 'all'];

  // Auto-expand section when active route changes
  useEffect(() => {
    if (secPrefix && expandedSections[secPrefix] === false) {
      setExpandedSections((prev) => ({ ...prev, [secPrefix]: true }));
    }
  }, [secPrefix]);

  if (!currentShop) return (
    <section className="p-6 space-y-3" aria-live="polite">
      {ownedShops.loading ? <p>Đang tải gian hàng…</p> : <p>{ownedShops.error || 'Bạn chưa có gian hàng được duyệt để quản lý.'}</p>}
      {!ownedShops.loading && <button className="btn-pill-soft" onClick={ownedShops.reload}>Thử lại</button>}
      <button className="btn-pill-soft" onClick={onNavigateHome}>Về trang chủ</button>
    </section>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F8] text-slate-800 -mx-4 -mt-6 sm:-mx-6 lg:-mx-8 overflow-x-hidden max-w-full">
      {/* =====================================================================
          1. TOP NAVIGATION BAR (HEADER KÊNH NGƯỜI BÁN)
          ===================================================================== */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#F3E8EB] shadow-[0_2px_10px_rgba(0,0,0,0.03)] px-4 lg:px-8 py-3 flex items-center justify-between">
        {/* Left: Brand Lotus 3D + AURA™ SELLER CENTER + Dynamic Breadcrumb */}
        <div className="flex items-center gap-4">
          <div
            onClick={onNavigateHome}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <AuraBrandLogo3D compact={true} className="h-7 w-7" />
            <div className="flex items-center gap-1.5">
              <span
                style={{
                  fontFamily: "'Cinzel', serif",
                  fontSize: '17px',
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                  color: '#141416'
                }}
                className="group-hover:text-[#E56B85] transition"
              >
                AURA™
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider bg-rose-50 text-rose-700 border border-rose-200/80">
                SELLER CENTER
              </span>
            </div>
          </div>

          <div className="h-5 w-px bg-[#F3E8EB] hidden sm:block" />

          {/* Dynamic Breadcrumb with Luxury Typography */}
          <div className="hidden md:flex items-center text-xs text-slate-400 gap-1.5">
            <span className="hover:text-slate-700 cursor-pointer transition" onClick={onNavigateHome}>Trang chủ</span>
            <span>›</span>
            <span className="text-slate-600 font-semibold">{currentSectionTitle}</span>
            <span>›</span>
            <span className="text-rose-600 font-bold">{currentSubmenuLabel}</span>
          </div>

          {/* Search Pill with Instant Dropdown */}
          <div className="relative hidden xl:block">
            <div className="flex items-center bg-[#FAF9F8] border border-[#F3E8EB] rounded-full px-3.5 py-1.5 w-64 text-xs focus-within:border-rose-400">
              <Search size={13} className="text-slate-400 mr-2 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchDropdown(true);
                }}
                onFocus={() => setShowSearchDropdown(true)}
                onBlur={() => setTimeout(() => setShowSearchDropdown(false), 180)}
                placeholder="Tìm nhanh đơn, SKU, tính năng..."
                className="bg-transparent border-none outline-none text-xs w-full text-slate-800 placeholder:text-slate-400"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-600">
                  <X size={12} />
                </button>
              )}
            </div>
            {showSearchDropdown && quickSearchResults.length > 0 && (
              <div className="absolute left-0 mt-2 w-80 bg-white rounded-2xl border border-slate-200 shadow-2xl p-2 z-50 text-xs">
                {quickSearchResults.map((item, idx) => (
                  <button
                    key={idx}
                    onMouseDown={() => {
                      setActiveRouteKey(item.route);
                      setSearchQuery('');
                      setShowSearchDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-rose-50 flex items-center justify-between gap-2 transition"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 truncate">{item.title}</div>
                      <div className="text-[10px] text-slate-400 truncate">{item.subtitle}</div>
                    </div>
                    <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
                      {item.type}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Actions, App Grid, Academy & Shop Profile Switcher */}
        <div className="flex items-center gap-2.5">
          {/* Boardroom Presentation Mode Trigger */}
          <button
            onClick={() =>
              setPresentationContext({
                period: '30d',
                analytics: buildLocalSellerAnalytics(currentShop, '30d')
              })
            }
            className="px-3 py-1.5 text-white bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 rounded-xl transition flex items-center gap-1.5 text-xs font-extrabold shadow-sm"
            title="Chế Độ Trình Chiếu Báo Cáo (Boardroom Mode)"
          >
            <Presentation size={15} />
            <span className="hidden lg:inline">Trình Chiếu</span>
          </button>
          {/* Export Drawer Button */}
          <button
            onClick={() => setShowExportDrawer(true)}
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition flex items-center gap-1.5 text-xs font-semibold"
            title="Trung tâm Xuất Báo Cáo"
          >
            <Download size={16} />
            <span className="hidden lg:inline">Xuất Báo Cáo</span>
          </button>

          {/* Quick App Menu (9 dots) */}
          <button
            onClick={() => setShowAppGrid(!showAppGrid)}
            className={`p-2 rounded-xl transition ${showAppGrid ? 'bg-pink-50 text-pink-600' : 'text-slate-600 hover:bg-slate-100'}`}
            title="Menu Ứng Dụng Nhanh"
          >
            <Grid size={18} />
          </button>

          {/* Học Viện Người Bán */}
          <button
            onClick={() => setShowAcademyModal(true)}
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition flex items-center gap-1.5 text-xs font-semibold"
            title="Trung tâm Học Viện Người Bán"
          >
            <BookOpen size={16} />
            <span className="hidden xl:inline">Học Viện Người Bán</span>
          </button>

          {/* Shop Profile & Switcher */}
          <div className="relative">
            <div
              onClick={() => setShowShopDropdown(!showShopDropdown)}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-2xl border border-slate-200 hover:border-pink-300 bg-white cursor-pointer transition shadow-sm"
            >
              <img
                src={currentShop.logo}
                alt={currentShop.name}
                className="w-7 h-7 rounded-full object-cover border border-slate-200"
              />
              <div className="text-left hidden sm:block">
                <div className="text-xs font-bold text-slate-900 flex items-center gap-1">
                  <span className="line-clamp-1 max-w-[130px]">{currentShop.name}</span>
                  {currentShop.isMall && (
                    <span className="text-[9px] font-extrabold text-white bg-red-600 px-1 py-0.2 rounded">
                      MALL
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-400">Đổi gian hàng ▾</div>
              </div>
            </div>

            {/* Shop Switcher Dropdown */}
            <AnimatePresence>
              {showShopDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-slate-200 shadow-xl p-2 z-50 text-xs"
                >
                  <div className="px-3 py-2 font-bold text-slate-400 text-xs border-b border-slate-100">
                    Chọn gian hàng của bạn
                  </div>
                  {shops.map((shop) => (
                    <div
                      key={shop.id}
                      onClick={() => {
                        setSelectedShopId(shop.id);
                        setShowShopDropdown(false);
                        onAddToast?.({
                          type: 'info',
                          message: `Đã chuyển sang quản lý gian hàng: ${shop.name}`
                        });
                      }}
                      className={`p-2.5 rounded-xl cursor-pointer flex items-center justify-between transition ${
                        currentShop.id === shop.id ? 'bg-pink-50 font-bold text-pink-700' : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <img src={shop.logo} alt="" className="w-6 h-6 rounded-full object-cover" />
                        <div>
                          <div>{shop.name}</div>
                          <span className="text-xs text-slate-400">{shop.brand}</span>
                        </div>
                      </div>
                      {currentShop.id === shop.id && <span className="text-pink-600">✓</span>}
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* =====================================================================
          2. MAIN BODY: LEFT SIDEBAR ACCORDION + RIGHT CONTENT
          ===================================================================== */}
      <div className="flex">
        {/* LEFT SIDEBAR ACCORDION (7 PHÂN HỆ & 32 SUB-MENUS) */}
        <aside className="w-64 lg:w-72 bg-white border-r border-slate-200 shrink-0 min-h-[calc(100vh-57px)] sticky top-[57px] self-start overflow-y-auto max-h-[calc(100vh-57px)] p-3 space-y-1">
          {SELLER_NAVIGATION.map((section) => {
            const isExpanded = expandedSections[section.id];
            const Icon = section.icon;
            const hasActiveChild = section.submenus.some((s) => s.id === activeRouteKey);

            return (
              <div key={section.id} className="rounded-xl overflow-hidden">
                {/* Section Header */}
                <button
                  onClick={() =>
                    setExpandedSections((prev) => ({
                      ...prev,
                      [section.id]: !prev[section.id]
                    }))
                  }
                  className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition ${
                    hasActiveChild ? 'text-pink-600 bg-pink-50/50' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon size={16} className={hasActiveChild ? 'text-pink-600' : 'text-slate-400'} />
                    <span>{section.title}</span>
                  </div>
                  <ChevronDown
                    size={14}
                    className={`text-slate-400 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                  />
                </button>

                {/* Sub-menus List (Framer Motion Accordion) */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden pl-4 pr-1 py-1 space-y-0.5"
                    >
                      {section.submenus.map((sub) => {
                        const isActive = activeRouteKey === sub.id;
                        const badgeCount = sub.badgeKey ? badgeCounters[sub.badgeKey] : 0;

                        return (
                          <button
                            key={sub.id}
                            onClick={() => setActiveRouteKey(sub.id)}
                            className={`w-full px-3 py-2 rounded-lg text-xs font-medium text-left flex items-center justify-between transition ${
                              isActive
                                ? 'text-white font-bold shadow-sm'
                                : sub.highlight
                                ? 'text-pink-700 font-bold bg-pink-50/60 hover:bg-pink-100/60'
                                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                            }`}
                            style={
                              isActive
                                ? {
                                    background: 'linear-gradient(135deg, #e11d48 0%, #db2777 100%)',
                                    color: '#ffffff',
                                    fontWeight: 700,
                                    boxShadow: '0 2px 8px rgba(225, 29, 72, 0.28)'
                                  }
                                : sub.highlight
                                ? {
                                    backgroundColor: '#fdf2f8',
                                    color: '#be185d',
                                    fontWeight: 700
                                  }
                                : {}
                            }
                          >
                            <span
                              className="truncate flex-1"
                              style={{
                                color: isActive ? '#ffffff' : undefined,
                                fontWeight: isActive ? 700 : undefined
                              }}
                            >
                              {sub.label}
                            </span>
                            {badgeCount > 0 && (
                              <span
                                className="px-1.5 py-0.5 rounded-full text-xs font-extrabold ml-1.5 shrink-0"
                                style={{
                                  backgroundColor: isActive ? 'rgba(255,255,255,0.25)' : '#ffe4e6',
                                  color: isActive ? '#ffffff' : '#be123c'
                                }}
                              >
                                {badgeCount}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

          {/* Lối tắt kênh Bán Sỉ B2B Lumelle */}
          <div className="pt-2 border-t border-slate-200">
            <button
              onClick={() => setActiveRouteKey('wholesale')}
              className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition ${
                activeRouteKey === 'wholesale'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2">
                <Store size={16} className="text-purple-600" />
                <span>Bán Sỉ B2B Lumelle</span>
              </div>
              <span className="text-[9px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full font-bold">
                KÊNH SỈ
              </span>
            </button>
          </div>
        </aside>

        {/* RIGHT CONTENT WORKSPACE */}
        <main className="flex-1 min-w-0 p-4 lg:p-8 overflow-x-hidden min-h-[calc(100vh-57px)]">
          {/* RENDER VIEW THEO ACTIVE ROUTE KEY */}
          {secPrefix === 'dashboard' && (
            <SellerOverviewView
              currentShop={currentShop}
              user={user}
              onNavigateRoute={(route) => setActiveRouteKey(route)}
              onOpenPresentation={(ctx) => setPresentationContext(ctx)}
              onAddToast={onAddToast}
            />
          )}

          {secPrefix === 'orders' && (
            <OrderManagementViews
              user={user}
              subTab={subPart}
              currentShop={currentShop}
              onAddToast={onAddToast}
              onNavigateSubTab={(t) => setActiveRouteKey(`orders/${t}`)}
            />
          )}

          {secPrefix === 'products' && (
            <ProductManagementViews
              key={currentShop.id}
              user={user}
              subTab={subPart}
              currentShop={currentShop}
              onAddToast={onAddToast}
              onNavigateSubTab={(t) => setActiveRouteKey(`products/${t}`)}
            />
          )}

          {secPrefix === 'marketing' && (
            <MarketingViews
              subTab={subPart}
              currentShop={currentShop}
              onAddToast={onAddToast}
              onNavigateSubTab={(t) => setActiveRouteKey(`marketing/${t}`)}
            />
          )}

          {secPrefix === 'cs' && (
            <CustomerServiceViews
              subTab={subPart}
              currentShop={currentShop}
              onAddToast={onAddToast}
              onNavigateSubTab={(t) => setActiveRouteKey(`cs/${t}`)}
            />
          )}

          {secPrefix === 'finance' && (
            <FinanceViews
              subTab={subPart}
              currentShop={currentShop}
              onAddToast={onAddToast}
              onNavigateSubTab={(t) => setActiveRouteKey(`finance/${t}`)}
            />
          )}

          {secPrefix === 'data' && (
            <DataAnalyticsViews
              subTab={subPart}
              currentShop={currentShop}
              user={user}
              onOpenPresentation={(ctx) => setPresentationContext(ctx)}
              onAddToast={onAddToast}
            />
          )}

          {secPrefix === 'shop' && (
            <ShopManagementViews
              subTab={subPart}
              currentShop={currentShop}
              onAddToast={onAddToast}
              onNavigateSubTab={(t) => setActiveRouteKey(`shop/${t}`)}
            />
          )}

          {activeRouteKey === 'wholesale' && (
            <WholesaleDashboard onAddToast={onAddToast} />
          )}
        </main>
      </div>

      {/* =====================================================================
          3. RIGHT FLOATING DOCK (THANH CÔNG CỤ NỔI BÊN PHẢI)
          ===================================================================== */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-3 pointer-events-auto">
        {/* 1. Trợ lý AI Người Bán */}
        <button
          onClick={() => {
            window.dispatchEvent(new CustomEvent('aura:open-ai-advisor'));
          }}
          className="w-12 h-12 rounded-2xl text-white shadow-lg hover:scale-105 active:scale-95 transition flex items-center justify-center relative group"
          style={{
            background: 'linear-gradient(135deg, #e11d48 0%, #db2777 100%)',
            boxShadow: '0 4px 14px rgba(225, 29, 72, 0.35)'
          }}
          title="Trợ lý Tư Vấn Người Bán"
        >
          <Bot size={22} />
          <span className="absolute right-14 bg-slate-900 text-white text-xs font-bold px-2.5 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition whitespace-nowrap pointer-events-none shadow-md">
            Trợ lý Tư Vấn Người Bán
          </span>
        </button>

        {/* 2. Chuông Thông Báo */}
        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className="w-12 h-12 rounded-2xl bg-white border border-slate-200 text-slate-700 shadow-md hover:bg-slate-50 active:scale-95 transition flex items-center justify-center relative group"
          style={{
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)'
          }}
          title="Thông Báo Mới"
        >
          <Bell size={20} />
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-600 text-white text-xs font-extrabold flex items-center justify-center">
            {badgeCounters.ordersPending + badgeCounters.ordersRefund + 1}
          </span>
          <span className="absolute right-14 bg-slate-900 text-white text-xs font-bold px-2.5 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition whitespace-nowrap pointer-events-none shadow-md">
            Thông Báo Shop ({badgeCounters.ordersPending + badgeCounters.ordersRefund + 1})
          </span>
        </button>

        {/* 3. Khung Aura Chat Thu Gọn */}
        <button
          onClick={() => setShowQuickChat(!showQuickChat)}
          className="w-12 h-12 rounded-2xl bg-slate-900 text-white shadow-lg hover:bg-slate-800 active:scale-95 transition flex items-center justify-center relative group"
          style={{
            boxShadow: '0 4px 14px rgba(15, 23, 42, 0.35)'
          }}
          title="Khung Chat Người Bán Aura"
        >
          <MessageSquare size={20} />
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white" />
          <span className="absolute right-14 bg-slate-900 text-white text-xs font-bold px-2.5 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition whitespace-nowrap pointer-events-none shadow-md">
            Chat Nhanh Người Bán
          </span>
        </button>
      </div>

      {/* =====================================================================
          4. MODALS & DRAWERS TIỆN ÍCH
          ===================================================================== */}
      {/* Drawer: Xuất Báo Cáo */}
      <AnimatePresence>
        {showExportDrawer && (
          <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white w-full max-w-md h-full p-6 shadow-2xl flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <Download className="text-pink-600" size={18} />
                    Trung Tâm Xuất Báo Cáo Kênh Người Bán
                  </h3>
                  <button onClick={() => setShowExportDrawer(false)} className="text-slate-400 hover:text-slate-600">
                    <X size={18} />
                  </button>
                </div>
                <div className="space-y-3 mt-4 text-xs">
                  {[
                    { title: 'Báo cáo doanh thu & Đối soát công nợ (CSV)', desc: 'Chi tiết hoa hồng sàn 10% & thực nhận 90% theo từng mã đơn con.' },
                    { title: 'Danh sách tồn kho & Hạn sử dụng theo lô', desc: 'Kiểm soát hạn sử dụng, số lượng giữ hàng và cảnh báo cận date.' },
                    { title: 'Báo cáo hiệu quả Gương Thử Màu', desc: 'Phân tích số lượt khách thử màu trực tuyến sang đơn hàng.' }
                  ].map((rep, i) => (
                    <div key={i} className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white transition flex items-center justify-between">
                      <div>
                        <strong className="text-slate-800">{rep.title}</strong>
                        <p className="text-xs text-slate-500 mt-0.5">{rep.desc}</p>
                      </div>
                      <button
                        onClick={() => {
                          const data = buildLocalSellerAnalytics(currentShop, '30d');
                          if (i === 0) {
                            exportToCsv(
                              `aura-doanh-thu-${currentShop.slug}.csv`,
                              ['Mốc', 'GMV (VND)', 'Thực nhận 90% (VND)', 'Phí sàn 10% (VND)', 'Số đơn'],
                              data.timeSeries.map((r) => [r.label, r.gmv, r.sellerPayout, r.platformFee, r.orders])
                            );
                          } else if (i === 1) {
                            exportToCsv(
                              `aura-ton-kho-fefo-${currentShop.slug}.csv`,
                              ['SKU', 'Sản phẩm', 'Tồn kho', 'Đang giữ CAS', 'Khả dụng', 'Hạn dùng FEFO', 'Cảnh báo'],
                              data.topSkus.map((s) => [s.sku, s.name, s.onHand, s.reserved, s.onHand - s.reserved, s.expDate, s.fefoRisk])
                            );
                          } else {
                            exportToCsv(
                              `aura-ar-vto-funnel-${currentShop.slug}.csv`,
                              ['Giai đoạn', 'Số lượng', 'Tỷ lệ'],
                              data.funnel.map((f) => [f.stage, f.count, f.rate])
                            );
                          }
                          onAddToast?.({ type: 'success', message: `Đã tải xuống CSV: ${rep.title}` });
                          setShowExportDrawer(false);
                        }}
                        className="px-3.5 py-1.5 text-xs font-bold text-pink-600 bg-pink-50 hover:bg-pink-100 rounded-lg whitespace-nowrap ml-2 border border-pink-200"
                      >
                        Tải Về
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <button
                onClick={() => setShowExportDrawer(false)}
                className="w-full py-2.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
              >
                Đóng Drawer
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* App Grid Dropdown */}
      <AnimatePresence>
        {showAppGrid && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed top-16 right-20 z-50 w-80 bg-white rounded-3xl border border-slate-200 shadow-2xl p-4 text-xs"
          >
            <div className="font-bold text-slate-400 text-xs pb-2 border-b border-slate-100">
              TIỆN ÍCH HỆ SINH THÁI AURA MALL:
            </div>
            <div className="grid grid-cols-2 gap-2 mt-3">
              {[
                { label: 'Gương Thử Màu', desc: 'Thử màu son trực tuyến', action: () => onNavigateHome() },
                { label: 'Tối ưu Combo', desc: 'Gợi ý bán kèm thông minh', action: () => setActiveRouteKey('products/ai-optimizer') },
                { label: 'Liên kết Hoạt chất', desc: 'Hiệp đồng hoạt chất', action: () => setActiveRouteKey('products/ai-optimizer') },
                { label: 'Kênh Sỉ Lumelle', desc: 'Bán sỉ B2B đối tác', action: () => setActiveRouteKey('wholesale') }
              ].map((app, i) => (
                <div
                  key={i}
                  onClick={() => {
                    app.action();
                    setShowAppGrid(false);
                  }}
                  className="p-2.5 rounded-xl border border-slate-200 hover:border-pink-300 hover:bg-pink-50/50 cursor-pointer transition text-left"
                >
                  <strong className="text-slate-800 text-xs">{app.label}</strong>
                  <div className="text-xs text-slate-400">{app.desc}</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal: Học Viện Người Bán */}
      <AnimatePresence>
        {showAcademyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-6 max-w-lg w-full border border-slate-200 shadow-2xl text-xs space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <BookOpen className="text-pink-600" size={18} />
                  Học Viện Người Bán Aura Mall (Seller Academy)
                </h3>
                <button onClick={() => setShowAcademyModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={18} />
                </button>
              </div>
              <div className="space-y-2.5">
                {[
                  { title: 'Khóa học: Tích hợp Gương Thử Màu Son tăng x3 tỷ lệ chốt đơn', duration: '15 phút' },
                  { title: 'Hướng dẫn pháp lý: Đăng ký số công bố mỹ phẩm (CBMP) chuẩn Bộ Y Tế', duration: '20 phút' },
                  { title: 'Chiến thuật: Quản lý tồn kho chuẩn xác & xuất kho theo hạn dùng', duration: '12 phút' }
                ].map((l, i) => (
                  <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                    <div>
                      <strong className="text-slate-900">{l.title}</strong>
                      <div className="text-xs text-slate-400">Thời lượng: {l.duration}</div>
                    </div>
                    <button
                      onClick={() => onAddToast?.({ type: 'info', message: 'Mở bài giảng Học viện Người bán...' })}
                      className="px-3.5 py-1.5 text-xs font-bold text-pink-600 bg-pink-50 rounded-lg hover:bg-pink-100 border border-pink-200"
                    >
                      Học ngay
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Popover: Thông Báo Người Bán */}
      <AnimatePresence>
        {showNotifications && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            className="fixed bottom-6 right-20 z-50 w-84 max-w-[90vw] bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden text-xs"
          >
            <div className="p-3 bg-slate-900 text-white flex items-center justify-between">
              <span className="font-bold text-xs flex items-center gap-1.5">
                <Bell size={15} className="text-pink-400" /> Thông Báo Shop ({badgeCounters.ordersPending + badgeCounters.ordersRefund + 1})
              </span>
              <button onClick={() => setShowNotifications(false)} className="text-slate-400 hover:text-white">
                <X size={16} />
              </button>
            </div>
            <div className="p-2 space-y-1.5 max-h-72 overflow-y-auto">
              <div
                onClick={() => { setActiveRouteKey('orders/pending'); setShowNotifications(false); }}
                className="p-2.5 rounded-xl hover:bg-pink-50/60 cursor-pointer transition border border-slate-100"
              >
                <div className="flex items-center justify-between font-bold text-slate-800">
                  <span className="text-pink-600">Đơn hàng mới</span>
                  <span className="text-xs text-slate-400">Vừa xong</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">Có {badgeCounters.ordersPending} đơn hàng con Split Order đang chờ duyệt đóng gói.</p>
              </div>

              <div
                onClick={() => { setActiveRouteKey('orders/returns'); setShowNotifications(false); }}
                className="p-2.5 rounded-xl hover:bg-amber-50/60 cursor-pointer transition border border-slate-100"
              >
                <div className="flex items-center justify-between font-bold text-slate-800">
                  <span className="text-amber-600">Yêu cầu trả hàng</span>
                  <span className="text-xs text-slate-400">10p trước</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">Có {badgeCounters.ordersRefund} khiếu nại trả hàng cần xem xét xử lý.</p>
              </div>

              <div
                onClick={() => { setActiveRouteKey('products/all'); setShowNotifications(false); }}
                className="p-2.5 rounded-xl hover:bg-emerald-50/60 cursor-pointer transition border border-slate-100"
              >
                <div className="flex items-center justify-between font-bold text-slate-800">
                  <span className="text-emerald-600">Cảnh báo lô hàng cận hạn</span>
                  <span className="text-xs text-slate-400">1h trước</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">Lô Serum Green Tea sắp chạm ngưỡng cận date, khuyến nghị tạo Flash Sale.</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Chat Drawer */}
      <AnimatePresence>
        {showQuickChat && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-20 z-50 w-96 bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col h-[480px]"
          >
            <div className="p-3.5 bg-slate-900 text-white flex items-center justify-between">
              <span className="font-bold text-xs flex items-center gap-1.5">
                <MessageSquare size={15} /> Chat Nhanh Người Bán
              </span>
              <button onClick={() => setShowQuickChat(false)} className="text-slate-400 hover:text-white">
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 p-3 overflow-y-auto text-xs space-y-2 bg-slate-50">
              <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-slate-700">
                <strong>Khách Lê Hoàng Yến:</strong> "Shop ơi son màu 01 có hợp da warm undertone không ạ?"
              </div>
              <div className="p-2.5 bg-pink-50 text-pink-800 rounded-xl border border-pink-100 text-right">
                <strong>Shop phản hồi:</strong> "Dạ tone 01 Đỏ Nhung hợp mọi tone da bạn nhé!"
              </div>
            </div>
            <div className="p-2.5 bg-white border-t border-slate-200 flex gap-1.5">
              <input
                type="text"
                placeholder="Trả lời nhanh..."
                className="flex-1 p-1.5 text-xs border rounded-lg"
              />
              <button
                onClick={() => onAddToast?.({ type: 'success', message: 'Đã gửi phản hồi nhanh!' })}
                className="px-3 py-1 bg-pink-600 text-white rounded-lg font-bold text-xs"
              >
                Gửi
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Boardroom Presentation Mode (Seller Deck) */}
      <DashboardPresentationModal
        isOpen={Boolean(presentationContext)}
        role="SELLER"
        shop={currentShop}
        initialPeriod={presentationContext?.period || '30d'}
        onClose={() => setPresentationContext(null)}
        onAddToast={onAddToast}
      />
    </div>
  );
}
