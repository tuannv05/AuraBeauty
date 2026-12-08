import React, { useState, useEffect } from 'react';
import Lenis from 'lenis';
import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import { Toaster, toast as sonnerToast } from 'sonner';
import { ShieldAlert, Store, ArrowLeft } from 'lucide-react';
import Navbar from './components/Navbar';
import BuyerZone from './components/BuyerZone';
import MiniCartDrawer from './components/MiniCartDrawer';
import Footer from './components/Footer';
import ToastContainer from './components/ToastContainer';
import AuthModal from './components/AuthModal';
import SupportChat from './components/SupportChat';
import ErrorBoundary from './components/ErrorBoundary';

const SellerZone = React.lazy(() => import('./components/SellerZone'));
const AdminZone = React.lazy(() => import('./components/AdminZone'));
const AccountProfileView = React.lazy(() => import('./components/AccountProfileView'));
import { TopBarModals } from './components/TopBarModals';
import { USER_ROLES, MOCK_PRODUCTS } from './api';
import { triggerFlyToCart } from './lib/motionTokens';
import { syncLenisWithGsap } from './lib/gsapStudio';
import { useBrowserHistorySync } from './hooks/useBrowserHistorySync';
import { AuraIntroOverlay, GlobalWallpaper, MicroservicesStatusIndicator, ScrollProgressBar, FlyToCartOverlay } from './components/ui';
import FloatingSideBanners from './components/FloatingSideBanners';

export default function App() {
  // Luxury Editorial Intro state: Xuất hiện khi mở phiên mới (hoặc ép hiện lại với ?intro=1)
  const [showIntro, setShowIntro] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('intro') === '1') return true;
      return !sessionStorage.getItem('aura_cinema_intro_v16');
    } catch (e) {
      return true;
    }
  });

  // Current user state (mặc định ban đầu là null khi chưa đăng nhập)
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const stored = localStorage.getItem('aura_current_user') || localStorage.getItem('cosmepoly_current_user');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Xóa sạch user mẫu cũ (nếu có) để người dùng bắt đầu ở trạng thái khách chưa đăng nhập
        if (parsed?.id === 'buyer-001' && parsed?.name === 'Nguyễn Văn Mua') {
          localStorage.removeItem('aura_current_user');
          localStorage.removeItem('cosmepoly_current_user');
          return null;
        }
        return parsed;
      }
    } catch (e) {}
    return null; // Chưa đăng nhập -> null
  });

  useEffect(() => {
    const handleReplay = () => setShowIntro(true);
    window.addEventListener('aura:replay-intro', handleReplay);
    return () => window.removeEventListener('aura:replay-intro', handleReplay);
  }, []);

  // Role được suy ra 100% từ quyền của tài khoản đăng nhập
  const activeRole = currentUser?.role || 'BUYER';

  // Browser History & Navigation Sync Manager (HTML5 History API + popstate sync)
  const {
    activeView,
    setActiveView,
    selectedProduct,
    setSelectedProduct,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    selectedBrand,
    setSelectedBrand,
    sellerTab,
    setSellerTab,
    adminTab,
    setAdminTab,
    isCartOpen,
    setIsCartOpen,
    isAuthModalOpen,
    setIsAuthModalOpen,
    isTryOnOpen,
    setIsTryOnOpen,
    isQuizOpen,
    setIsQuizOpen,
    isSkinScannerOpen,
    setIsSkinScannerOpen,
    isBeautyPassOpen,
    setIsBeautyPassOpen,
    quickViewProduct,
    setQuickViewProduct,
    navigateTo,
    openModal,
    closeModal,
    goBack
  } = useBrowserHistorySync();

  // Top Bar Announcement / Quick Link Modals
  const [activeTopBarModal, setActiveTopBarModal] = useState(null);

  // Intent Resumption & Context Message for Auth Guardrails
  const [pendingIntent, setPendingIntent] = useState(null);
  const [authContextMessage, setAuthContextMessage] = useState(null);

  // Global Cart & Wishlist (Persistent per session)
  const [cart, setCart] = useState(() => {
    try {
      const stored = localStorage.getItem('aura_cart');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return [];
  });
  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      const stored = localStorage.getItem('aura_wishlist');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return [];
  });

  // Global Toasts with Sonner Luxury Stacking Integration
  const [toasts, setToasts] = useState([]);

  // Initialize Lenis Smooth Scroll for silk-smooth momentum scrolling
  useEffect(() => {
    let lenis;
    try {
      lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.9,
        prevent: (node) => {
          if (!node) return false;
          if (
            node?.hasAttribute?.('data-lenis-prevent') ||
            Boolean(node?.closest?.('.modal-dialog, .modal-backdrop, [data-lenis-prevent], .drawer-right, .drawer-left, .drawer-bottom, [role="dialog"]'))
          ) {
            return true;
          }
          // Automatically allow native mouse-wheel scrolling inside any nested scrollable panel (e.g. Filter Sidebars, Dropdowns)
          let el = node;
          while (el && el !== document.body && el !== document.documentElement) {
            const style = window.getComputedStyle(el);
            if ((style.overflowY === 'auto' || style.overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 2) {
              return true;
            }
            el = el.parentElement;
          }
          return false;
        }
      });

      const unsyncGsap = syncLenisWithGsap(lenis);
      return () => {
        unsyncGsap();
        lenis?.destroy();
      };
    } catch (e) {
      console.warn('Lenis init skipped:', e);
    }
  }, []);

  const addToast = ({ type = 'info', message, action }) => {
    try {
      if (type === 'success') sonnerToast.success(message);
      else if (type === 'warning') sonnerToast.warning(message);
      else if (type === 'error') sonnerToast.error(message);
      else sonnerToast.info(message);
    } catch (e) {}

    const id = 'toast-' + Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, type, message, action }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync Cart to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('aura_cart', JSON.stringify(cart));
    } catch (e) {}
  }, [cart]);

  // Sync Wishlist to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('aura_wishlist', JSON.stringify(wishlistIds));
    } catch (e) {}
  }, [wishlistIds]);

  // Skin Profile
  const [skinProfile, setSkinProfile] = useState({
    skinType: 'COMBINATION',
    concerns: ['Mụn cám', 'Thâm mụn', 'Vùng chữ T đổ dầu'],
    allergies: ['Cồn khô (Alcohol Denat)', 'Hương liệu nồng']
  });

  // View-Level Role & Auth Guardrails
  useEffect(() => {
    if (!currentUser) {
      if (activeView === 'checkout' || activeView === 'cart' || activeView === 'routine') {
        navigateTo({ view: 'home' });
        setAuthContextMessage('Vui lòng đăng nhập để tiếp tục quá trình đặt hàng và quản lý tài khoản.');
        openModal('auth');
        addToast({
          type: 'warning',
          message: 'Vui lòng đăng nhập để tiếp tục mua sắm và thanh toán đơn hàng.'
        });
      } else if (activeView === 'seller' || activeView === 'admin') {
        navigateTo({ view: 'home' });
        setAuthContextMessage('Khu vực quản trị yêu cầu quyền truy cập. Vui lòng đăng nhập tài khoản phù hợp.');
        openModal('auth');
        addToast({
          type: 'warning',
          message: 'Khu vực quản trị yêu cầu xác thực tài khoản. Vui lòng đăng nhập.'
        });
      }
    } else {
      if (activeView === 'admin' && currentUser.role !== 'ADMIN') {
        navigateTo({ view: 'home' });
        addToast({
          type: 'warning',
          message: 'Tài khoản của bạn không có quyền truy cập Kênh Quản Trị Sàn (ADMIN).'
        });
      } else if (activeView === 'seller' && currentUser.role !== 'SELLER' && currentUser.role !== 'ADMIN') {
        navigateTo({ view: 'home' });
        addToast({
          type: 'warning',
          message: 'Tài khoản của bạn chưa đăng ký làm Người Bán. Vui lòng mở gian hàng tại Aura Mall.'
        });
      }
    }
  }, [activeView, currentUser]);

  const handleLoginSuccess = (userObj) => {
    setCurrentUser(userObj);
    try {
      localStorage.setItem('aura_current_user', JSON.stringify(userObj));
      if (userObj?.accessToken) {
        localStorage.setItem('aura_access_token', userObj.accessToken);
      }
    } catch (e) {}

    const roleName = userObj.role === 'ADMIN' ? 'Quản Trị Viên' : userObj.role === 'SELLER' ? 'Người Bán (Shop)' : 'Khách Mua';

    // Intent Resumption: Tự động hoàn tất tác vụ khách vãng lai đã click trước khi bị chặn
    if (pendingIntent) {
      const intent = pendingIntent;
      setPendingIntent(null);
      setAuthContextMessage(null);
      setTimeout(() => {
        if (intent.type === 'addToCart' && intent.product) {
          const { product, variant = {}, qty = 1 } = intent;
          const targetSku = variant.skuCode || variant.sku || product.variants?.[0]?.skuCode || `${product.id}-STD`;
          const targetTitle = variant.title || variant.name || variant.attributes?.Shade || variant.attributes?.volume || 'Tiêu chuẩn';
          const targetPrice = variant.price !== undefined ? variant.price : (product.variants?.[0]?.price ?? product.price ?? 0);
          const targetImage = variant.image || product.images?.[0] || product.image || '/products/PROD-CRW-001.jpg';

          setCart((prev) => {
            const ex = prev.find(i => i.variantSku === targetSku);
            return ex
              ? prev.map(i => i.variantSku === targetSku ? { ...i, quantity: i.quantity + qty } : i)
              : [...prev, {
                  productId: product.id,
                  variantSku: targetSku,
                  skuCode: targetSku,
                  shopId: product.shopId || 'shop-001',
                  productName: product.name,
                  variantTitle: targetTitle,
                  price: targetPrice,
                  quantity: qty,
                  image: targetImage
                }];
          });
          addToast({
            type: 'success',
            message: `🎉 Đã tự động thêm ${qty}x "${product.name}" vào giỏ hàng của bạn!`
          });
        } else if (intent.type === 'buyNow' && intent.product) {
          navigateTo({ view: 'product-detail', productId: intent.product.id, product: intent.product });
        } else if (intent.type === 'openModal' && intent.modalName) {
          openModal(intent.modalName, intent.meta);
        } else if (intent.type === 'openAiChat') {
          window.dispatchEvent(new CustomEvent('aura:open-chat'));
        } else if (intent.type === 'navigate' && intent.view) {
          navigateTo({ view: intent.view });
        }
      }, 350);
    } else {
      if (userObj.role === 'ADMIN') {
        navigateTo({ view: 'admin', adminTab: 'overview' });
      } else if (userObj.role === 'SELLER') {
        navigateTo({ view: 'seller', sellerTab: 'overview' });
      } else {
        navigateTo({ view: 'home' });
      }
    }

    addToast({
      type: 'success',
      message: `Đăng nhập thành công! Chào mừng ${userObj.fullName || userObj.name || 'bạn'} (${roleName}).`
    });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCart([]);
    setWishlistIds([]);
    setPendingIntent(null);
    setAuthContextMessage(null);
    try {
      localStorage.removeItem('aura_current_user');
      localStorage.removeItem('aura_access_token');
      localStorage.removeItem('cosmepoly_current_user');
      localStorage.removeItem('aura_cart');
      localStorage.removeItem('aura_wishlist');
    } catch (e) {}
    navigateTo({ view: 'home' });
    addToast({
      type: 'info',
      message: 'Đã đăng xuất tài khoản an toàn. Chuyển về chế độ Khách Mua.'
    });
  };

  return (
    <MotionConfig reducedMotion="user">
    <div data-vto-active={isTryOnOpen || isSkinScannerOpen ? 'true' : 'false'} style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--canvas)', position: 'relative' }}>
      {/* 0.00 Luxury Champagne Scroll Progress & Fly-to-Cart Arc Overlay */}
      <ScrollProgressBar />
      <FlyToCartOverlay />
      {/* 0.0 Global Parallax Wallpaper (Nền hoa mẫu đơn & bokeh ấm áp cho khung trang) */}
      <GlobalWallpaper />
      {/* 0.1 Microservices Architecture Status HUD (Active monitoring for 7 Quarkus services) */}
      <MicroservicesStatusIndicator />
      {/* 0. Luxury Editorial Brand Intro Overlay (chỉ xuất hiện đúng 1 lần duy nhất trong phiên) */}
      <AuraIntroOverlay
        isOpen={showIntro}
        onComplete={() => {
          setShowIntro(false);
          try {
            sessionStorage.setItem('aura_cinema_intro_v16', 'true');
          } catch (e) {}
        }}
      />

      {/* 1. Global Toast Containers (Sonner Luxury + Native Fallback) */}
      <Toaster position="top-center" richColors theme="system" closeButton duration={4000} />
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

      {/* 1.1 Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          setAuthContextMessage(null);
          closeModal();
        }}
        onLoginSuccess={handleLoginSuccess}
        contextMessage={authContextMessage}
      />

      {/* 2. Global Navbar (shown in all views except distraction-free checkout) */}
      {activeView !== 'checkout' && (
        <Navbar
          activeRole={activeRole}
          setActiveRole={() => {}}
          cartCount={cart.reduce((s, i) => s + i.quantity, 0)}
          wishlistCount={wishlistIds.length}
          onOpenCart={() => {
            if (!currentUser) {
              setPendingIntent({ type: 'openModal', modalName: 'cart' });
              setAuthContextMessage('Vui lòng đăng nhập để xem Giỏ Hàng Mua Sắm của bạn.');
              openModal('auth');
              addToast({ type: 'warning', message: 'Vui lòng đăng nhập để xem giỏ hàng.' });
              return;
            }
            openModal('cart');
          }}
          onOpenSkinProfile={() => {
            if (activeView === 'seller' || activeView === 'admin' || activeView === 'profile' || activeView === 'checkout') {
              navigateTo({ view: 'home', modal: 'skin-scanner' });
            } else {
              openModal('skin-scanner');
            }
          }}
          onOpenSkinScanner={() => {
            if (activeView === 'seller' || activeView === 'admin' || activeView === 'profile' || activeView === 'checkout') {
              navigateTo({ view: 'home', modal: 'skin-scanner' });
            } else {
              openModal('skin-scanner');
            }
          }}
          onOpenAuthModal={() => {
            setAuthContextMessage(null);
            openModal('auth');
          }}
          onLogout={handleLogout}
          onNavigateHome={() => navigateTo({ view: 'home', category: '', search: '', brand: '' })}
          onNavigateCatalog={() => navigateTo({ view: 'catalog', category: '', search: '', brand: '' })}
          onNavigateCategory={(cat) => navigateTo({ view: 'catalog', category: cat, search: '', brand: '' })}
          onNavigateTracking={() => {
            if (!currentUser) {
              setPendingIntent({ type: 'navigate', view: 'order-tracking' });
              setAuthContextMessage('Vui lòng đăng nhập để tra cứu tiến độ đơn hàng và lịch sử giao nhận.');
              openModal('auth');
              addToast({ type: 'warning', message: 'Vui lòng đăng nhập để theo dõi đơn hàng.' });
              return;
            }
            navigateTo({ view: 'order-tracking' });
          }}
          onNavigateCombos={() => navigateTo({ view: 'combos' })}
          onNavigateProfile={() => {
            if (!currentUser) {
              setAuthContextMessage('Vui lòng đăng nhập để xem và quản lý thông tin tài khoản.');
              openModal('auth');
              addToast({ type: 'warning', message: 'Vui lòng đăng nhập để xem thông tin cá nhân.' });
              return;
            }
            navigateTo({ view: 'profile' });
          }}
          onSelectProduct={(p) => navigateTo({ view: 'product-detail', productId: p.id, product: p })}
          onOpenTryOn={(p) => {
            if (!currentUser) {
              setPendingIntent({ type: 'openModal', modalName: 'try-on', meta: { product: p } });
              setAuthContextMessage('Vui lòng đăng nhập để trải nghiệm Gương Thử Màu Son trực tuyến.');
              openModal('auth');
              addToast({ type: 'warning', message: 'Vui lòng đăng nhập để trải nghiệm thử màu son.' });
              return;
            }
            openModal('try-on', { product: p });
          }}
          onSearchSubmit={(query) => navigateTo({ view: 'catalog', search: query, category: '', brand: '' })}
          onOpenTopBarModal={(k) => setActiveTopBarModal(k)}
          onNavigateFlashSale={() => navigateTo({ view: 'flash-sale' })}
          onNavigateAdmin={() => {
            if (!currentUser) {
              setPendingIntent({ type: 'navigate', view: 'admin' });
              setAuthContextMessage('Vui lòng đăng nhập tài khoản Quản Trị Viên Sàn để vào Kênh Admin.');
              openModal('auth');
              addToast({ type: 'warning', message: 'Vui lòng đăng nhập tài khoản Quản trị.' });
              return;
            }
            if (currentUser.role !== 'ADMIN') {
              addToast({ type: 'warning', message: 'Chỉ Quản Trị Viên Sàn (ADMIN) mới có quyền truy cập.' });
              return;
            }
            navigateTo({ view: 'admin', adminTab: 'overview' });
          }}
          onNavigateSeller={(tab) => {
            if (!currentUser) {
              setPendingIntent({ type: 'navigate', view: 'seller' });
              setAuthContextMessage('Vui lòng đăng nhập tài khoản Người Bán (Shop) để truy cập Kênh Quản Trị Gian Hàng.');
              openModal('auth');
              addToast({ type: 'warning', message: 'Vui lòng đăng nhập tài khoản Người Bán để vào Kênh Shop.' });
              return;
            }
            if (currentUser.role !== 'SELLER' && currentUser.role !== 'ADMIN') {
              addToast({ type: 'warning', message: 'Tài khoản của bạn chưa đăng ký làm Người Bán. Vui lòng mở gian hàng tại Aura Mall.' });
              return;
            }
            navigateTo({ view: 'seller', sellerTab: typeof tab === 'string' ? tab : 'overview' });
          }}
          user={currentUser}
        />
      )}

      {/* 2.5 Floating Skyscraper Side Banners - KHAI TỬ VĨNH VIỄN THEO TIÊU CHUẨN THẨM MỸ QUỐC TẾ */}

      {/* 3. Main Content Area */}
      <main className="container" style={{ flex: 1, paddingBottom: '40px', position: 'relative' }}>
        <ErrorBoundary
          resetKey={activeView + '-' + (currentUser?.role || 'BUYER')}
          activeView={activeView}
          onReset={() => navigateTo({ view: 'home', category: '', search: '' })}
          onNavigateHome={() => navigateTo({ view: 'home', category: '', search: '' })}
        >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView === 'profile' || activeView === 'admin' || activeView === 'seller' ? activeView : 'buyer-zone'}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
        {activeView === 'profile' ? (
          <div style={{ marginTop: '20px' }}>
            <React.Suspense fallback={<div className="aura-shimmer-skeleton rounded-3xl h-96 w-full my-6" />}>
              <AccountProfileView
                user={currentUser}
                onUpdateUser={(updated) => {
                  setCurrentUser(updated);
                  localStorage.setItem('aura_current_user', JSON.stringify(updated));
                }}
                onAddToast={addToast}
                onNavigateHome={() => navigateTo({ view: 'home' })}
                onLogout={handleLogout}
              />
            </React.Suspense>
          </div>
                ) : activeView === 'admin' ? (
          currentUser?.role === 'ADMIN' ? (
            <div style={{ marginTop: '24px' }}>
              <React.Suspense fallback={<div className="aura-shimmer-skeleton rounded-3xl h-96 w-full my-6" />}>
                <AdminZone
                  user={currentUser}
                  onAddToast={addToast}
                  activeTab={adminTab}
                  onTabChange={(tab) => navigateTo({ view: 'admin', adminTab: tab })}
                  onNavigateHome={() => navigateTo({ view: 'home' })}
                />
              </React.Suspense>
            </div>
          ) : (
            <div style={{ padding: '60px 16px', maxWidth: '580px', margin: '40px auto', textAlign: 'center' }}>
              <div className="squircle-card" style={{ padding: '40px 32px' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <ShieldAlert size={34} />
                </div>
                <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>
                  Khu Vực Quản Trị Hệ Thống (Admin Only)
                </h2>
                <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '24px', lineHeight: 1.6 }}>
                  Bạn đang truy cập với vai trò {currentUser ? `Khách Mua Hàng (${currentUser.name})` : 'Khách vãng lai'}. Theo quy chuẩn an toàn bảo mật thương mại, Kênh Quản Trị chỉ dành riêng cho Quản trị viên sàn (ROLE_ADMIN).
                </p>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button onClick={() => navigateTo({ view: 'home' })} className="btn-pill-soft" style={{ fontSize: '13px', padding: '10px 22px' }}>
                    Về Trang Chủ Mua Sắm
                  </button>
                  <button onClick={() => openModal('auth')} className="btn-pill-primary" style={{ fontSize: '13px', padding: '10px 22px', background: '#0f172a' }}>
                    Đăng Nhập Tài Khoản Admin
                  </button>
                </div>
              </div>
            </div>
          )
        ) : activeView === 'seller' ? (
          currentUser?.role === 'SELLER' ? (
            <div style={{ marginTop: '24px' }}>
              <React.Suspense fallback={<div className="aura-shimmer-skeleton rounded-3xl h-96 w-full my-6" />}>
                <SellerZone
                  user={currentUser}
                  activeTab={sellerTab}
                  onTabChange={(tab) => navigateTo({ view: 'seller', sellerTab: tab })}
                  onNavigateHome={() => navigateTo({ view: 'home' })}
                  onAddToast={addToast}
                />
              </React.Suspense>
            </div>
          ) : (
            <div style={{ padding: '60px 16px', maxWidth: '580px', margin: '40px auto', textAlign: 'center' }}>
              <div className="squircle-card" style={{ padding: '40px 32px' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <Store size={34} />
                </div>
                <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>
                  Kênh Dành Riêng Cho Người Bán (Shop Partner)
                </h2>
                <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '24px', lineHeight: 1.6 }}>
                  Bạn đang truy cập với vai trò {currentUser ? `Khách Mua Hàng (${currentUser.name})` : 'Khách vãng lai'}. Khu vực này chỉ dành riêng cho Chủ gian hàng (ROLE_SELLER) để quản lý tồn kho, phân bổ đơn con và doanh thu Shop.
                </p>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button onClick={() => navigateTo({ view: 'home' })} className="btn-pill-soft" style={{ fontSize: '13px', padding: '10px 22px' }}>
                    Về Trang Chủ Mua Sắm
                  </button>
                  <button onClick={() => openModal('auth')} className="btn-pill-soft" style={{ fontSize: '13px', padding: '10px 22px' }}>
                    Đăng Nhập Kênh Người Bán
                  </button>
                  <button
                    onClick={() => {
                      setAuthContextMessage('Vui lòng đăng ký hoặc đăng nhập tài khoản Người Bán để truy cập Kênh Bán Sỉ Lumelle.');
                      openModal('auth');
                    }}
                    className="btn-pill-primary"
                    style={{ fontSize: '13px', padding: '10px 22px', background: 'linear-gradient(135deg, #ec4899, #f43f5e)', color: '#fff', border: 'none' }}
                  >
                    🚀 Đăng Ký Trở Thành Nhà Phân Phối Sỉ Lumelle
                  </button>
                </div>
              </div>
            </div>
          )
        ) : (
          <BuyerZone
            user={currentUser}
            cart={cart}
            setCart={setCart}
            skinProfile={skinProfile}
            setSkinProfile={setSkinProfile}
            isCartOpen={isCartOpen}
            setIsCartOpen={setIsCartOpen}
            activeView={activeView}
            setActiveView={setActiveView}
            selectedProduct={selectedProduct}
            setSelectedProduct={setSelectedProduct}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            categoryFilter={categoryFilter}
            setCategoryFilter={setCategoryFilter}
            selectedBrand={selectedBrand}
            setSelectedBrand={setSelectedBrand}
            isTryOnOpen={isTryOnOpen}
            setIsTryOnOpen={setIsTryOnOpen}
            quickViewProduct={quickViewProduct}
            setQuickViewProduct={setQuickViewProduct}
            isQuizOpen={isQuizOpen}
            setIsQuizOpen={setIsQuizOpen}
            isSkinScannerOpen={isSkinScannerOpen}
            setIsSkinScannerOpen={setIsSkinScannerOpen}
            isBeautyPassOpen={isBeautyPassOpen}
            setIsBeautyPassOpen={setIsBeautyPassOpen}
            navigateTo={navigateTo}
            openModal={openModal}
            closeModal={closeModal}
            goBack={goBack}
            onAddToast={addToast}
            wishlistIds={wishlistIds}
            setWishlistIds={setWishlistIds}
          />
        )}
          </motion.div>
        </AnimatePresence>
        </ErrorBoundary>
      </main>

      {/* 4. Global MiniCart Drawer (1.5) */}
      <MiniCartDrawer
        isOpen={isCartOpen}
        onClose={closeModal}
        cart={cart}
        setCart={setCart}
        onOpenFullCart={() => navigateTo({ view: 'cart' }, { replace: isCartOpen })}
        onCheckout={() => navigateTo({ view: 'checkout' }, { replace: isCartOpen })}
        onAddToast={addToast}
        onSelectProduct={(p) => navigateTo({ view: 'product-detail', productId: p.id, product: p })}
      />

      {/* 5. Global Footer (1.4 - hidden in distraction-free checkout) */}
      {activeView !== 'checkout' && (
        <Footer
          onAddToast={addToast}
          onNavigateTracking={() => {
            setActiveView('order-tracking');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNavigateAdmin={() => {
            if (!currentUser) {
              setPendingIntent({ type: 'navigate', view: 'admin' });
              setAuthContextMessage('Vui lòng đăng nhập tài khoản Quản Trị Viên Sàn để vào Kênh Admin.');
              openModal('auth');
              addToast({ type: 'warning', message: 'Vui lòng đăng nhập tài khoản Quản trị.' });
              return;
            }
            if (currentUser.role !== 'ADMIN') {
              addToast({ type: 'warning', message: 'Chỉ Quản Trị Viên Sàn (ADMIN) mới có quyền truy cập.' });
              return;
            }
            navigateTo({ view: 'admin', adminTab: 'overview' });
          }}
          onNavigateSeller={(tab) => {
            if (!currentUser) {
              setPendingIntent({ type: 'navigate', view: 'seller' });
              setAuthContextMessage('Vui lòng đăng nhập tài khoản Người Bán (Shop) để truy cập Kênh Quản Trị Gian Hàng.');
              openModal('auth');
              addToast({ type: 'warning', message: 'Vui lòng đăng nhập tài khoản Người Bán để vào Kênh Shop.' });
              return;
            }
            if (currentUser.role !== 'SELLER' && currentUser.role !== 'ADMIN') {
              addToast({ type: 'warning', message: 'Tài khoản của bạn chưa đăng ký làm Người Bán. Vui lòng mở gian hàng tại Aura Mall.' });
              return;
            }
            navigateTo({ view: 'seller', sellerTab: typeof tab === 'string' ? tab : 'overview' });
          }}
          user={currentUser}
          onOpenSellerRegistration={() => {
            setAuthContextMessage('Đăng ký mở gian hàng đối tác kinh doanh mỹ phẩm chính hãng tại Aura Mall.');
            openModal('auth');
          }}
        />
      )}

      {/* 5.1 Top Bar Modals */}
      <TopBarModals
        activeModal={activeTopBarModal}
        onClose={() => setActiveTopBarModal(null)}
        onAddToast={addToast}
        onNavigateFlashSale={() => {
          setActiveView('flash-sale');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAiChat={() => {
          if (!currentUser) {
            setPendingIntent({ type: 'openAiChat' });
            setAuthContextMessage('Vui lòng đăng nhập tài khoản Aura để trò chuyện và tư vấn cùng Chuyên Gia Da Liễu.');
            openModal('auth');
            addToast({ type: 'warning', message: 'Vui lòng đăng nhập để trò chuyện cùng Chuyên Gia Da Liễu.' });
            return;
          }
          window.dispatchEvent(new CustomEvent('aura:open-chat'));
        }}
      />

      {/* 6. Global Support Chat & AI Advisor (Hoạt động toàn sàn cho mọi người dùng) */}
      <SupportChat
        skinProfile={skinProfile}
        onUpdateSkinProfile={setSkinProfile}
        activeProduct={activeView === 'product-detail' ? selectedProduct : null}
        user={currentUser}
        hideFloatingTrigger={activeView === 'seller' || activeView === 'admin'}
        onSelectProduct={(product) => {
          setSelectedProduct(product);
          setActiveView('product-detail');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateOrderTracking={() => {
          if (!currentUser) {
            setPendingIntent({ type: 'navigate', view: 'order-tracking' });
            setAuthContextMessage('Vui lòng đăng nhập để theo dõi đơn hàng và lịch sử giao nhận.');
            openModal('auth');
            addToast({ type: 'warning', message: 'Vui lòng đăng nhập để theo dõi đơn hàng.' });
            return;
          }
          setActiveView('order-tracking');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateCatalog={(q) => {
          if (q) setSearchQuery(q);
          setActiveView('catalog');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateSeller={() => {
          if (!currentUser) {
            setPendingIntent({ type: 'navigate', view: 'seller' });
            setAuthContextMessage('Vui lòng đăng nhập tài khoản Người Bán (Shop) để quản lý gian hàng.');
            openModal('auth');
            addToast({ type: 'warning', message: 'Vui lòng đăng nhập tài khoản Người Bán để vào Kênh Shop.' });
            return;
          }
          if (currentUser.role === 'SELLER' || currentUser.role === 'ADMIN') {
            setActiveView('seller');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            setAuthContextMessage('Vui lòng đăng ký tài khoản Người Bán để mở gian hàng.');
            openModal('auth');
            addToast({
              type: 'info',
              message: 'Tài khoản của bạn chưa mở gian hàng. Vui lòng đăng ký Người Bán.'
            });
          }
        }}
        onOpenAuthModal={() => {
          setAuthContextMessage('Vui lòng đăng nhập tài khoản Aura để trò chuyện cùng Chuyên Gia Da Liễu.');
          openModal('auth');
        }}
        onOpenTryOn={(product) => {
          if (!currentUser) {
            setPendingIntent({ type: 'openModal', modalName: 'try-on', meta: { product } });
            setAuthContextMessage('Vui lòng đăng nhập để trải nghiệm Gương Thử Màu Son trực tuyến.');
            openModal('auth');
            addToast({ type: 'warning', message: 'Vui lòng đăng nhập để thử màu son trực tuyến.' });
            return;
          }
          openModal('try-on', { product });
        }}
        onAddToast={addToast}
        onAddToCart={(product) => {
          if (!currentUser) {
            setPendingIntent({ type: 'addToCart', product, qty: 1 });
            setAuthContextMessage(`Vui lòng đăng nhập để thêm "${product?.name || 'mỹ phẩm'}" vào giỏ hàng.`);
            openModal('auth');
            addToast({ type: 'warning', message: `Vui lòng đăng nhập để thêm "${product?.name || 'sản phẩm'}" vào giỏ hàng.` });
            return;
          }
          if (!product) return;
          const sku = product.variants?.[0]?.skuCode || `${product.id}-default`;
          const price = product.price || product.variants?.[0]?.price || 295000;
          setCart((prev) => {
            const existing = prev.find((item) => item.productId === product.id && item.variantSku === sku);
            if (existing) {
              return prev.map((item) => item === existing ? { ...item, quantity: item.quantity + 1 } : item);
            }
            return [
              ...prev,
              {
                productId: product.id,
                variantSku: sku,
                shopId: product.shopId || 'shop-001',
                name: product.name,
                brand: product.brand || 'Official Mall',
                price: price,
                image: product.image || product.images?.[0],
                quantity: 1,
                selected: true
              }
            ];
          });
          triggerFlyToCart(null, product.image || product.images?.[0], '#C5A059');
          addToast({
            type: 'success',
            message: `Đã thêm "${product.name}" vào giỏ hàng thành công!`
          });
        }}
      />
    </div>
    </MotionConfig>
  );
}
