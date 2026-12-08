import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import HomeView from './HomeView';
import CatalogView from './CatalogView';
import ProductDetailView from './ProductDetailView';
import CartView from './CartView';
import CheckoutView from './CheckoutView';
import OrderResultView from './OrderResultView';
import OrderTrackingView from './OrderTrackingView';
import CombosView from './CombosView';
import QuickViewModal from './QuickViewModal';
import CompareDrawerAndModal from './CompareDrawerAndModal';
import SkinTypePopup from './SkinTypePopup';
import SkinQuizModal from './SkinQuizModal';
import CookieBanner from './CookieBanner';
import BrandStoreView from './BrandStoreView';
import VirtualTryOnModal from './VirtualTryOnModal';
import SkinScannerModal from './SkinScannerModal';
import BeautyPassModal from './BeautyPassModal';
import RoutineSchedulerView from './RoutineSchedulerView';
import { FlashSaleView } from './FlashSaleView';
import { MOCK_PRODUCTS } from '../api';
import { triggerFlyToCart } from '../lib/motionTokens';

export default function BuyerZone({
  user,
  cart,
  setCart,
  skinProfile,
  setSkinProfile,
  isCartOpen,
  setIsCartOpen,
  activeView,
  setActiveView,
  selectedProduct,
  setSelectedProduct,
  searchQuery,
  setSearchQuery,
  categoryFilter,
  setCategoryFilter,
  selectedBrand: propBrand,
  setSelectedBrand: propSetBrand,
  isTryOnOpen: propTryOnOpen,
  setIsTryOnOpen: propSetTryOnOpen,
  quickViewProduct: propQuickView,
  setQuickViewProduct: propSetQuickView,
  isQuizOpen: propQuizOpen,
  setIsQuizOpen: propSetQuizOpen,
  isSkinScannerOpen: propScannerOpen,
  setIsSkinScannerOpen: propSetScannerOpen,
  isBeautyPassOpen: propPassOpen,
  setIsBeautyPassOpen: propSetPassOpen,
  navigateTo,
  openModal,
  closeModal,
  goBack,
  onAddToast,
  wishlistIds,
  setWishlistIds
}) {
  // Quick View Modal
  const [internalQuickView, setInternalQuickView] = useState(null);
  const quickViewProduct = propQuickView !== undefined ? propQuickView : internalQuickView;
  const setQuickViewProduct = propSetQuickView || setInternalQuickView;

  // Compare List (Max 4)
  const [compareList, setCompareList] = useState([]);

  // Selected Brand Store (Mặc định rỗng, không tự động pick sẵn thương hiệu khi vào danh mục)
  const [internalBrand, setInternalBrand] = useState('');
  const selectedBrand = propBrand !== undefined ? propBrand : internalBrand;
  const setSelectedBrand = propSetBrand || setInternalBrand;

  // Skin Quiz Modal
  const [internalQuizOpen, setInternalQuizOpen] = useState(false);
  const isQuizOpen = propQuizOpen !== undefined ? propQuizOpen : internalQuizOpen;
  const setIsQuizOpen = propSetQuizOpen || setInternalQuizOpen;

  // Beauty-Tech Modals
  const [internalTryOnOpen, setInternalTryOnOpen] = useState(false);
  const [tryOnVariant, setTryOnVariant] = useState(null);
  const isTryOnOpen = propTryOnOpen !== undefined ? propTryOnOpen : internalTryOnOpen;
  const setIsTryOnOpen = propSetTryOnOpen || setInternalTryOnOpen;

  const [internalScannerOpen, setInternalScannerOpen] = useState(false);
  const isSkinScannerOpen = propScannerOpen !== undefined ? propScannerOpen : internalScannerOpen;
  const setIsSkinScannerOpen = propSetScannerOpen || setInternalScannerOpen;

  const [internalPassOpen, setInternalPassOpen] = useState(false);
  const isBeautyPassOpen = propPassOpen !== undefined ? propPassOpen : internalPassOpen;
  const setIsBeautyPassOpen = propSetPassOpen || setInternalPassOpen;

  // Checkout Data & Last Created Order
  const [checkoutData, setCheckoutData] = useState(null);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [trackingLookupTarget, setTrackingLookupTarget] = useState({ orderId: '', phone: '' });

  // Add to cart helper (Accurate SKU & Variant Resolution & Guest Guardrail)
  const handleAddToCart = (product, variant = {}, qty = 1) => {
    if (!user) {
      if (openModal) {
        openModal('auth', {
          pendingIntent: { type: 'addToCart', product, variant, qty },
          contextMessage: `Vui lòng đăng nhập để thêm "${product?.name || 'mỹ phẩm'}" vào giỏ hàng và tiến hành thanh toán.`
        });
      }
      onAddToast({
        type: 'warning',
        message: `Vui lòng đăng nhập tài khoản Aura để thêm "${product?.name || 'sản phẩm'}" vào giỏ hàng.`
      });
      return;
    }

    const targetSku =
      variant.skuCode ||
      variant.sku ||
      product.variants?.[0]?.skuCode ||
      product.variants?.[0]?.sku ||
      `${product.id}-STD`;

    const targetTitle =
      variant.title ||
      variant.name ||
      variant.attributes?.Shade ||
      variant.attributes?.DungTich ||
      variant.attributes?.volume ||
      'Tiêu chuẩn';

    const targetPrice =
      variant.price !== undefined
        ? variant.price
        : product.variants?.[0]?.price ?? product.price ?? 0;

    const hexColor =
      variant.hexColor ||
      variant.attributes?.Hex ||
      variant.attributes?.color ||
      null;

    const finishType =
      variant.finishType ||
      variant.attributes?.Finish ||
      null;

    // Resolve variant image or fallback to product packshot
    const skuImg = `/products/${targetSku}.jpg`;
    const targetImage =
      variant.image ||
      (product.images && product.images.find((img) => img === skuImg || img.includes(targetSku))) ||
      product.images?.[0] ||
      product.image ||
      '/products/PROD-CRW-001.jpg';

    const existing = cart.find((i) => i.variantSku === targetSku);
    if (existing) {
      setCart(
        cart.map((i) =>
          i.variantSku === targetSku ? { ...i, quantity: i.quantity + qty } : i
        )
      );
    } else {
      setCart([
        ...cart,
        {
          productId: product.id,
          variantSku: targetSku,
          skuCode: targetSku,
          shopId: product.shopId,
          productName: product.name,
          variantTitle: targetTitle,
          price: targetPrice,
          quantity: qty,
          image: targetImage,
          hexColor,
          finishType
        }
      ]);
    }

    onAddToast({
      type: 'success',
      message: `Đã thêm ${qty}x "${product.name.slice(0, 22)}..." (${targetTitle}) vào giỏ hàng!`
    });

    triggerFlyToCart(null, targetImage, hexColor || '#C5A059');

    // Auto open mini-cart drawer as specified in 1.5 & 5.4
    setIsCartOpen(true);
  };

  const handleBuyNow = (product, variant = {}, qty = 1) => {
    if (!user) {
      if (openModal) {
        openModal('auth', {
          pendingIntent: { type: 'buyNow', product, variant, qty },
          contextMessage: `Vui lòng đăng nhập để tiến hành mua ngay sản phẩm "${product?.name || 'mỹ phẩm'}".`
        });
      }
      onAddToast({
        type: 'warning',
        message: `Vui lòng đăng nhập để tiến hành mua ngay sản phẩm "${product?.name || 'mỹ phẩm'}".`
      });
      return;
    }
    handleAddToCart(product, variant, qty);
    const targetSku =
      variant.skuCode ||
      variant.sku ||
      product.variants?.[0]?.skuCode ||
      product.variants?.[0]?.sku ||
      `${product.id}-STD`;

    const targetTitle =
      variant.title ||
      variant.name ||
      variant.attributes?.Shade ||
      variant.attributes?.DungTich ||
      'Tiêu chuẩn';

    const targetPrice =
      variant.price !== undefined
        ? variant.price
        : product.variants?.[0]?.price ?? product.price ?? 0;

    const targetImage =
      variant.image ||
      product.images?.[0] ||
      product.image ||
      '/products/PROD-CRW-001.jpg';

    setCheckoutData({
      selectedItems: [
        {
          productId: product.id,
          variantSku: targetSku,
          skuCode: targetSku,
          shopId: product.shopId,
          productName: product.name,
          variantTitle: targetTitle,
          price: targetPrice,
          quantity: qty,
          image: targetImage,
          hexColor: variant.hexColor || variant.attributes?.Hex || null,
          finishType: variant.finishType || variant.attributes?.Finish || null
        }
      ],
      subtotal: targetPrice * qty,
      voucherDiscount: 0
    });
    if (navigateTo) {
      navigateTo({ view: 'checkout' });
    } else {
      setActiveView('checkout');
    }
  };

  const handleToggleWishlist = (productId) => {
    if (!user) {
      if (openModal) {
        openModal('auth', {
          contextMessage: 'Vui lòng đăng nhập để lưu sản phẩm vào danh sách yêu thích của bạn.'
        });
      }
      onAddToast({ type: 'warning', message: 'Vui lòng đăng nhập để lưu sản phẩm vào danh sách yêu thích.' });
      return;
    }
    if (wishlistIds.includes(productId)) {
      setWishlistIds(wishlistIds.filter((id) => id !== productId));
      onAddToast({ type: 'info', message: 'Đã xóa sản phẩm khỏi danh sách yêu thích.' });
    } else {
      setWishlistIds([...wishlistIds, productId]);
      onAddToast({ type: 'success', message: '❤️ Đã lưu sản phẩm vào danh sách yêu thích!' });
    }
  };

  const handleAddToCompare = (product) => {
    if (compareList.some((p) => p.id === product.id)) {
      onAddToast({ type: 'info', message: 'Sản phẩm này đã có trong danh sách so sánh.' });
      return;
    }
    if (compareList.length >= 4) {
      onAddToast({ type: 'warning', message: 'Chỉ có thể so sánh tối đa 4 sản phẩm cùng lúc.' });
      return;
    }
    setCompareList([...compareList, product]);
    onAddToast({ type: 'success', message: `Đã thêm "${product.name.slice(0, 20)}..." vào bảng so sánh.` });
  };

  const handleRemoveFromCompare = (productId) => {
    setCompareList(compareList.filter((p) => p.id !== productId));
  };

  return (
    <div>
      {/* 1. VIEW ROUTER WITH SMOOTH ANIMATION */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeView}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        >

      {/* VIEW: HOME */}
      {activeView === 'home' && (
        <HomeView
          onSelectProduct={(p) => {
            if (navigateTo) {
              navigateTo({ view: 'product-detail', productId: p.id, product: p });
            } else {
              setSelectedProduct(p);
              setActiveView('product-detail');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onAddToCart={handleAddToCart}
          onOpenQuickView={(p) => {
            if (openModal) {
              openModal('quick-view', { product: p });
            } else {
              setQuickViewProduct(p);
            }
          }}
          onToggleWishlist={handleToggleWishlist}
          wishlistIds={wishlistIds}
          onAddToCompare={handleAddToCompare}
          onNavigateCatalog={() => {
            if (navigateTo) {
              navigateTo({ view: 'catalog', category: '', search: '', brand: '' });
            } else {
              setSearchQuery('');
              setCategoryFilter('');
              setSelectedBrand('');
              setActiveView('catalog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onNavigateBrandStore={(brand) => {
            if (navigateTo) {
              navigateTo({ view: 'brand-store', brand: brand || 'Innisfree' });
            } else {
              setSelectedBrand(brand || 'Innisfree');
              setActiveView('brand-store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onNavigateCategory={(cat) => {
            if (navigateTo) {
              navigateTo({ view: 'catalog', category: cat, search: '', brand: '' });
            } else {
              setCategoryFilter(cat);
              setSearchQuery('');
              setSelectedBrand('');
              setActiveView('catalog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onNavigateCombos={() => {
            if (navigateTo) {
              navigateTo({ view: 'combos' });
            } else {
              setActiveView('combos');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onOpenTryOn={(p) => {
            if (!user) {
              if (openModal) {
                openModal('auth', {
                  pendingIntent: { type: 'openModal', modalName: 'try-on', meta: { product: p } },
                  contextMessage: 'Vui lòng đăng nhập để trải nghiệm Gương Thử Màu Son trực tuyến.'
                });
              }
              onAddToast({ type: 'warning', message: 'Vui lòng đăng nhập để trải nghiệm thử màu son.' });
              return;
            }
            if (openModal) openModal('try-on', { product: p });
            else {
              if (p) setSelectedProduct(p);
              setIsTryOnOpen(true);
            }
          }}
          onOpenQuiz={() => {
            if (!user) {
              if (openModal) openModal('auth', { contextMessage: 'Vui lòng đăng nhập để làm Bài Trắc Nghiệm Chẩn Đoán Da Liễu chuyên sâu.' });
              onAddToast({ type: 'warning', message: 'Vui lòng đăng nhập để làm bài trắc nghiệm da liễu.' });
              return;
            }
            if (openModal) openModal('quiz');
            else setIsQuizOpen(true);
          }}
          skinType={skinProfile?.skinType || 'COMBINATION'}
          onOpenSkinScanner={() => {
            if (!user) {
              if (openModal) openModal('auth', { contextMessage: 'Vui lòng đăng nhập để sử dụng tính năng Phân Tích Da chuyên sâu.' });
              onAddToast({ type: 'warning', message: 'Vui lòng đăng nhập để phân tích làn da.' });
              return;
            }
            if (openModal) openModal('skin-scanner');
            else setIsSkinScannerOpen(true);
          }}
          onOpenBeautyPass={() => {
            if (!user) {
              if (openModal) openModal('auth', { contextMessage: 'Vui lòng đăng nhập để xem Thẻ Hội Viên VIP Aura Beauty Pass.' });
              onAddToast({ type: 'warning', message: 'Vui lòng đăng nhập để xem Thẻ Hội Viên Beauty Pass.' });
              return;
            }
            if (openModal) openModal('beauty-pass');
            else setIsBeautyPassOpen(true);
          }}
          onNavigateRoutine={() => {
            if (!user) {
              if (openModal) openModal('auth', { contextMessage: 'Vui lòng đăng nhập để theo dõi Lịch Trình Routine 28 Ngày cá nhân hóa.' });
              onAddToast({ type: 'warning', message: 'Vui lòng đăng nhập để xem lịch trình Routine 28 ngày.' });
              return;
            }
            if (navigateTo) {
              navigateTo({ view: 'routine' });
            } else {
              setActiveView('routine');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onAddToast={onAddToast}
        />
      )}

      {/* VIEW: CATALOG */}
      {activeView === 'catalog' && (
        <CatalogView
          onOpenTryOn={(p) => {
            if (!user) {
              if (openModal) {
                openModal('auth', {
                  pendingIntent: { type: 'openModal', modalName: 'try-on', meta: { product: p } },
                  contextMessage: 'Vui lòng đăng nhập để trải nghiệm Gương Thử Màu Son trực tuyến.'
                });
              }
              onAddToast({ type: 'warning', message: 'Vui lòng đăng nhập để trải nghiệm thử màu son.' });
              return;
            }
            if (openModal) openModal('try-on', { product: p });
            else {
              if (p) setSelectedProduct(p);
              setIsTryOnOpen(true);
            }
          }}
          initialCategory={categoryFilter}
          initialBrand={selectedBrand}
          initialSearch={searchQuery}
          onSelectProduct={(p) => {
            if (navigateTo) {
              navigateTo({ view: 'product-detail', productId: p.id, product: p });
            } else {
              setSelectedProduct(p);
              setActiveView('product-detail');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onAddToCart={handleAddToCart}
          onOpenQuickView={(p) => {
            if (openModal) openModal('quick-view', { product: p });
            else setQuickViewProduct(p);
          }}
          onToggleWishlist={handleToggleWishlist}
          wishlistIds={wishlistIds}
          onNavigateHome={() => {
            if (navigateTo) navigateTo({ view: 'home', category: '', search: '' });
            else {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onNavigateBrandStore={(brand) => {
            if (navigateTo) {
              navigateTo({ view: 'brand-store', brand: brand || 'Innisfree' });
            } else {
              setSelectedBrand(brand || 'Innisfree');
              setActiveView('brand-store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onBack={goBack || (() => window.history.back())}
        />
      )}

      {/* VIEW: PRODUCT DETAIL */}
      {activeView === 'product-detail' && !selectedProduct && (
        <div className="container"><p>Chưa tải được thông tin sản phẩm.</p><button onClick={() => window.location.reload()}>Thử lại</button></div>
      )}
      {activeView === 'product-detail' && selectedProduct && (
        <ProductDetailView
          product={selectedProduct}
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNow}
          onToggleWishlist={handleToggleWishlist}
          isWishlisted={wishlistIds.includes(selectedProduct.id)}
          onAddToCompare={handleAddToCompare}
          onOpenTryOn={(v) => {
            if (!user) {
              if (openModal) {
                openModal('auth', {
                  pendingIntent: { type: 'openModal', modalName: 'try-on', meta: { product: selectedProduct } },
                  contextMessage: 'Vui lòng đăng nhập để trải nghiệm Gương Thử Màu Son trực tuyến.'
                });
              }
              onAddToast({ type: 'warning', message: 'Vui lòng đăng nhập để trải nghiệm thử màu son.' });
              return;
            }
            setTryOnVariant(v || null);
            if (openModal) openModal('try-on', { product: selectedProduct });
            else setIsTryOnOpen(true);
          }}
          onSelectProduct={(p) => {
            if (navigateTo) {
              navigateTo({ view: 'product-detail', productId: p.id, product: p });
            } else {
              setSelectedProduct(p);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onAddToast={onAddToast}
          onNavigateHome={() => {
            if (navigateTo) navigateTo({ view: 'home', category: '', search: '' });
            else {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onNavigateBrandStore={(brand) => {
            if (navigateTo) {
              navigateTo({ view: 'brand-store', brand: brand || 'Innisfree' });
            } else {
              setSelectedBrand(brand || 'Innisfree');
              setActiveView('brand-store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onBack={goBack || (() => window.history.back())}
        />
      )}

      {/* VIEW: FULL CART */}
      {activeView === 'cart' && (
        <CartView
          cart={cart}
          setCart={setCart}
          onProceedCheckout={(data) => {
            setCheckoutData({ ...data, fromCart: true });
            if (navigateTo) navigateTo({ view: 'checkout' });
            else {
              if (navigateTo) {
      navigateTo({ view: 'checkout' });
    } else {
      setActiveView('checkout');
    }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onSelectProduct={(p) => {
            if (navigateTo) navigateTo({ view: 'product-detail', productId: p.id, product: p });
            else {
              setSelectedProduct(p);
              setActiveView('product-detail');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onNavigateHome={() => {
            if (navigateTo) navigateTo({ view: 'home', category: '', search: '' });
            else {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onNavigateBrandStore={(brand) => {
            if (navigateTo) navigateTo({ view: 'brand-store', brand: brand || 'Innisfree' });
            else {
              setSelectedBrand(brand || 'Innisfree');
              setActiveView('brand-store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onAddToast={onAddToast}
        />
      )}

      {/* VIEW: 3-STEP CHECKOUT */}
      {activeView === 'checkout' && (() => {
        const effectiveCheckoutData = checkoutData?.selectedItems?.length
          ? checkoutData
          : {
              selectedItems: cart,
              subtotal: cart.reduce((s, i) => s + (i.price || 0) * (i.quantity || 1), 0),
              voucherDiscount: 0,
              fromCart: true
            };
        return (
        <CheckoutView
          checkoutData={effectiveCheckoutData}
          user={user}
          onOrderSuccess={(order) => {
            setCreatedOrder(order);
            if (!checkoutData?.selectedItems?.length || checkoutData?.fromCart) {
              const purchased = new Map(order.items.map(item => [item.variantSku || item.skuCode, item.quantity]));
              setCart(prev => prev.map(item => ({
                ...item, quantity: item.quantity - (purchased.get(item.variantSku || item.skuCode) || 0)
              })).filter(item => item.quantity > 0));
            }
            if (navigateTo) navigateTo({ view: 'order-result' });
            else {
              setActiveView('order-result');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onBackToCart={() => {
            if (navigateTo) navigateTo({ view: 'cart' });
            else {
              setActiveView('cart');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onAddToast={onAddToast}
        />
        );
      })()}

      {/* VIEW: ORDER RESULT */}
      {activeView === 'order-result' && (
        <OrderResultView
          user={user}
          orderData={createdOrder}
          onNavigateTracking={(orderId, phone) => {
            setTrackingLookupTarget({ orderId, phone });
            if (navigateTo) navigateTo({ view: 'order-tracking' });
            else {
              setActiveView('order-tracking');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onNavigateHome={() => {
            if (navigateTo) navigateTo({ view: 'home', category: '', search: '' });
            else {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onNavigateBrandStore={(brand) => {
            if (navigateTo) navigateTo({ view: 'brand-store', brand: brand || 'Innisfree' });
            else {
              setSelectedBrand(brand || 'Innisfree');
              setActiveView('brand-store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onAddToast={onAddToast}
        />
      )}

      {/* VIEW: ORDER TRACKING */}
      {activeView === 'order-tracking' && (
        <OrderTrackingView
          user={user}
          initialOrderId={trackingLookupTarget.orderId}
          initialPhone={trackingLookupTarget.phone}
          onOpenSupportChat={() => {}}
          onAddToast={onAddToast}
          onNavigateHome={() => {
            if (navigateTo) navigateTo({ view: 'home', category: '', search: '' });
            else {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onNavigateBrandStore={(brand) => {
            if (navigateTo) navigateTo({ view: 'brand-store', brand: brand || 'Innisfree' });
            else {
              setSelectedBrand(brand || 'Innisfree');
              setActiveView('brand-store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
        />
      )}

      {/* VIEW: COMBOS */}
      {activeView === 'combos' && (
        <CombosView
          onAddToCart={handleAddToCart}
          onAddToast={onAddToast}
          onNavigateHome={() => {
            if (navigateTo) navigateTo({ view: 'home', category: '', search: '' });
            else {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onNavigateBrandStore={(brand) => {
            if (navigateTo) navigateTo({ view: 'brand-store', brand: brand || 'Innisfree' });
            else {
              setSelectedBrand(brand || 'Innisfree');
              setActiveView('brand-store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
        />
      )}

      {/* VIEW: BRAND STORE */}
      {activeView === 'brand-store' && (
        <BrandStoreView
          brandName={selectedBrand}
          onBack={() => {
            if (goBack) goBack();
            else {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onSelectProduct={(p) => {
            if (navigateTo) navigateTo({ view: 'product-detail', productId: p.id, product: p });
            else {
              setSelectedProduct(p);
              setActiveView('product-detail');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onAddToCart={handleAddToCart}
          onNavigateCatalog={(brand) => {
            if (navigateTo) {
              navigateTo({ view: 'catalog', brand: brand || selectedBrand });
            } else {
              setSelectedBrand(brand || selectedBrand);
              setActiveView('catalog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onOpenChat={() => {
            onAddToast({ type: 'info', message: `Đang kết nối chat với chuyên viên tư vấn của ${selectedBrand}...` });
          }}
          onAddToast={onAddToast}
        />
      )}

      {/* VIEW: 28-DAY SKINCARE ROUTINE & CONFLICT DETECTOR */}
      {activeView === 'routine' && (
        <RoutineSchedulerView
          skinProfile={skinProfile}
          onAddToCart={handleAddToCart}
          onAddToast={onAddToast}
          onSelectProduct={(p) => {
            if (navigateTo) navigateTo({ view: 'product-detail', productId: p.id, product: p });
            else {
              setSelectedProduct(p);
              setActiveView('product-detail');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
        />
      )}

      {/* VIEW: FLASH SALE DEALS */}
      {activeView === 'flash-sale' && (
        <FlashSaleView
          onSelectProduct={(p) => {
            if (navigateTo) navigateTo({ view: 'product-detail', productId: p.id, product: p });
            else {
              setSelectedProduct(p);
              setActiveView('product-detail');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onAddToCart={handleAddToCart}
          onOpenQuickView={(p) => {
            if (openModal) openModal('quick-view', { product: p });
            else setQuickViewProduct(p);
          }}
          onOpenTryOn={(p) => {
            if (openModal) openModal('try-on', { product: p });
            else {
              if (p) setSelectedProduct(p);
              setIsTryOnOpen(true);
            }
          }}
          onNavigateHome={() => {
            if (navigateTo) navigateTo({ view: 'home', category: '', search: '' });
            else {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onAddToast={onAddToast}
          wishlistIds={wishlistIds}
        />
      )}
        </motion.div>
      </AnimatePresence>

      {/* 2. GLOBAL OVERLAYS & MODALS */}

      {/* Virtual Try-On AR Modal */}
      <VirtualTryOnModal
        isOpen={isTryOnOpen}
        onClose={() => {
          setTryOnVariant(null);
          if (closeModal) closeModal();
          else setIsTryOnOpen(false);
        }}
        initialProduct={selectedProduct}
        initialVariant={tryOnVariant}
        onAddToCart={(item) => {
          handleAddToCart(
            { id: item.id, name: item.name, brand: item.brand, shopId: item.shopId, images: [item.image], image: item.image },
            { skuCode: item.variantSku || item.skuCode, sku: item.variantSku, title: item.variantTitle, price: item.price },
            item.quantity
          );
        }}
        onAddToast={onAddToast}
        currentUser={user}
      />

      {/* AI Skin Scanner Modal */}
      {isSkinScannerOpen && (
        <SkinScannerModal
          isOpen={isSkinScannerOpen}
          onClose={closeModal || (() => setIsSkinScannerOpen(false))}
          onUpdateSkinProfile={(newProfile) => {
            setSkinProfile({ ...skinProfile, ...newProfile });
          }}
          onAddToCart={(item) => {
            handleAddToCart(
              { id: item.id, name: item.name, shopId: item.shopId, images: [item.image] },
              { skuCode: item.variantSku || item.skuCode, sku: item.variantSku, title: item.variantTitle, price: item.price },
              item.quantity
            );
          }}
          onAddToast={onAddToast}
          onSelectProduct={(p) => {
            if (navigateTo) navigateTo({ view: 'product-detail', productId: p.id, product: p });
            else {
              setSelectedProduct(p);
              setActiveView('product-detail');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
        />
      )}

      {/* Beauty Pass Loyalty Modal */}
      <BeautyPassModal
        isOpen={isBeautyPassOpen}
        onClose={closeModal || (() => setIsBeautyPassOpen(false))}
        user={user}
        onAddToast={onAddToast}
      />

      {/* Quick View Modal */}
      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={closeModal || (() => setQuickViewProduct(null))}
          onAddToCart={handleAddToCart}
          onViewFullDetail={(p) => {
            if (closeModal) closeModal();
            if (navigateTo) navigateTo({ view: 'product-detail', productId: p.id, product: p });
            else {
              setSelectedProduct(p);
              setActiveView('product-detail');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onAddToast={onAddToast}
          onToggleWishlist={handleToggleWishlist}
          isWishlisted={wishlistIds.includes(quickViewProduct.id)}
        />
      )}

      {/* Compare Drawer & Modal */}
      <CompareDrawerAndModal
        compareList={compareList}
        onRemoveFromCompare={handleRemoveFromCompare}
        onClearCompare={() => setCompareList([])}
        onAddToCart={handleAddToCart}
        onSelectProduct={(p) => {
          setSelectedProduct(p);
          setActiveView('product-detail');
        }}
      />

      {/* First-time Skin Type Popup */}
      <SkinTypePopup
        onSelectSkinType={(skinId) => {
          setSkinProfile({ ...skinProfile, skinType: skinId });
          onAddToast({ type: 'success', message: '🎉 Đã cập nhật loại da vào hồ sơ cá nhân hóa!' });
        }}
      />

      {/* Skin Routine Quiz Modal */}
      <SkinQuizModal
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        onCompleteQuiz={(answers) => {
          setSkinProfile({
            ...skinProfile,
            skinType: answers.skinType,
            concerns: [answers.concern]
          });
        }}
        onAddToast={onAddToast}
      />

      {/* Cookie Consent Banner */}
      <CookieBanner />
    </div>
  );
}
