import React, { useState } from 'react';
import { Sparkles, Star, ShoppingBag, Eye, Camera, ShieldCheck, Check } from 'lucide-react';

export default function ProductChatCard({
  product,
  expanded = false,
  onSelectProduct,
  onOpenTryOn,
  onAddToCart,
  onAddToast
}) {
  const [selectedShade, setSelectedShade] = useState(
    product.colorSwatches?.[0] || null
  );
  const [imgError, setImgError] = useState(false);

  if (!product) return null;

  const displayPrice = product.price || product.variants?.[0]?.price || 295000;
  const originalPrice = product.originalPrice || product.variants?.[0]?.originalPrice || 350000;
  const hasDiscount = originalPrice && originalPrice > displayPrice;
  const discountPercent = hasDiscount ? Math.round(((originalPrice - displayPrice) / originalPrice) * 100) : 0;

  const formatPrice = (val) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  const isMakeup = (
    product.colorSwatches?.length > 0 ||
    /blush|lipstick|son|má hồng|phấn mắt|eyeshadow|cushion|tint/i.test(
      `${product.category} ${product.subCategory} ${product.name}`
    )
  );

  const fallbackImg = 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop';
  const rawImg = product.image || product.images?.[0] || fallbackImg;
  const imgSrc = imgError ? fallbackImg : rawImg;

  const handleAddToCart = (e) => {
    e.stopPropagation();
    if (onAddToCart) {
      onAddToCart(product);
    } else if (onAddToast) {
      onAddToast({
        type: 'success',
        message: `Đã thêm "${product.name}" vào giỏ hàng thành công!`
      });
    }
  };

  const handleOpenAR = (e) => {
    e.stopPropagation();
    if (onOpenTryOn) {
      onOpenTryOn(product);
    } else if (onAddToast) {
      onAddToast({
        type: 'info',
        message: `Khởi động camera AR Thử màu ${selectedShade ? selectedShade.name : '3D'} cho ${product.name}!`
      });
    }
  };

  return (
    <div
      style={{
        background: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #e2e8f0',
        padding: '12px',
        boxShadow: '0 4px 14px rgba(0,0,0,0.04)',
        transition: 'all 0.25s ease',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = '#f472b6';
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(236,72,153,0.12)';
        e.currentTarget.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = '#e2e8f0';
        e.currentTarget.style.boxShadow = '0 4px 14px rgba(0,0,0,0.04)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {/* Top Section: Image + Primary Details */}
      <div style={{ display: 'flex', gap: expanded ? '14px' : '12px', alignItems: 'flex-start' }}>
        {/* Product Image Thumbnail */}
        <div style={{ position: 'relative', width: expanded ? '108px' : '84px', height: expanded ? '108px' : '84px', flexShrink: 0, transition: 'all 0.2s ease' }}>
          <img
            src={imgSrc}
            alt={product.name}
            onError={() => setImgError(true)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              borderRadius: '12px',
              border: '1px solid #f1f5f9',
              background: '#ffffff'
            }}
          />
          {/* Official Mall Badge */}
          <span
            style={{
              position: 'absolute',
              top: '4px',
              left: '4px',
              background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
              color: '#fbcfe8',
              fontSize: '9px',
              fontWeight: 800,
              padding: '1px 5px',
              borderRadius: '4px',
              letterSpacing: '0.4px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
            }}
          >
            MALL
          </span>
          {/* CBMP Verified Tag */}
          <span
            style={{
              position: 'absolute',
              bottom: '4px',
              left: '4px',
              background: '#10b981',
              color: '#ffffff',
              fontSize: '8px',
              fontWeight: 700,
              padding: '1px 4px',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              gap: '2px'
            }}
          >
            <ShieldCheck size={8} /> CBMP
          </span>
        </div>

        {/* Info Column */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Brand & Rating Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                color: '#db2777',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}
            >
              {product.brand}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11px', color: '#64748b' }}>
              <Star size={11} style={{ fill: '#eab308', color: '#eab308' }} />
              <span style={{ fontWeight: 700, color: '#0f172a' }}>{product.rating || '4.9'}</span>
              <span>({product.soldCount || 1200}+)</span>
            </div>
          </div>

          {/* Product Name */}
          <h4
            onClick={() => onSelectProduct && onSelectProduct(product)}
            style={{
              fontSize: expanded ? '14px' : '13px',
              fontWeight: 700,
              color: '#0f172a',
              margin: '0 0 6px 0',
              lineHeight: 1.4,
              cursor: 'pointer',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden'
            }}
            title={product.name}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#db2777')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#0f172a')}
          >
            {product.name}
          </h4>

          {expanded && product.skinMatchReason && (
            <p style={{ fontSize: '11.5px', color: '#475569', margin: '0 0 6px 0', lineHeight: 1.35 }}>
              {product.skinMatchReason}
            </p>
          )}

          {/* Price Row */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
            <span style={{ fontSize: '14.5px', fontWeight: 800, color: '#e11d48' }}>
              {formatPrice(displayPrice)}
            </span>
            {hasDiscount && (
              <>
                <span style={{ fontSize: '11px', color: '#94a3b8', textDecoration: 'line-through' }}>
                  {formatPrice(originalPrice)}
                </span>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    color: '#e11d48',
                    background: '#ffe4e6',
                    padding: '1px 5px',
                    borderRadius: '4px'
                  }}
                >
                  -{discountPercent}%
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Middle Section: Compatibility Score & INCI Badges */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '6px',
          padding: '6px 8px',
          background: '#f8fafc',
          borderRadius: '10px'
        }}
      >
        {/* Match Score Badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            fontSize: '11px',
            fontWeight: 750,
            padding: '2px 8px',
            borderRadius: '6px'
          }}
        >
          <Sparkles size={11} style={{ color: '#059669' }} />
          <span>{product.skinMatchScore || '95%'} Tương thích da</span>
        </div>

        {/* INCI Actives Chips */}
        {product.inciBadges && product.inciBadges.length > 0 && (
          product.inciBadges.slice(0, 3).map((inci, idx) => (
            <span
              key={idx}
              style={{
                fontSize: '10px',
                fontWeight: 600,
                color: '#475569',
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                padding: '2px 6px',
                borderRadius: '5px'
              }}
            >
              {inci}
            </span>
          ))
        )}

        {/* Registration No tag if present */}
        {product.registrationNumber && (
          <span
            style={{
              fontSize: '10px',
              color: '#0284c7',
              background: '#f0f9ff',
              border: '1px solid #bae6fd',
              padding: '2px 6px',
              borderRadius: '5px',
              fontWeight: 600
            }}
          >
            {product.registrationNumber.split('/')?.[0] || 'CBMP Bộ Y Tế'}
          </span>
        )}
      </div>

      {/* AR Color Swatches Bar (if Makeup/Lipstick/Blush) */}
      {product.colorSwatches && product.colorSwatches.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '2px 0' }}>
          <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>Màu sắc AR:</span>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            {product.colorSwatches.map((swatch, sIdx) => {
              const isSelected = selectedShade?.hex === swatch.hex;
              return (
                <div
                  key={sIdx}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedShade(swatch);
                  }}
                  title={`${swatch.name} (${swatch.hex})`}
                  style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    background: swatch.hex,
                    border: isSelected ? '2px solid #0f172a' : '1px solid rgba(0,0,0,0.15)',
                    cursor: 'pointer',
                    boxShadow: isSelected ? '0 0 0 2px #ec4899' : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'transform 0.15s ease'
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.2)')}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                >
                  {isSelected && <Check size={10} style={{ color: '#ffffff' }} />}
                </div>
              );
            })}
            {selectedShade && (
              <span style={{ fontSize: '10.5px', color: '#334155', fontWeight: 600 }}>
                {selectedShade.name.split('(')?.[0]?.trim()}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Action Buttons Row */}
      <div style={{ display: 'flex', gap: '8px', paddingTop: '2px' }}>
        {/* Button 1: Xem chi tiết */}
        <button
          onClick={() => onSelectProduct && onSelectProduct(product)}
          style={{
            flex: 1,
            background: '#ffffff',
            border: '1px solid #cbd5e1',
            color: '#334155',
            padding: '7px 10px',
            borderRadius: '9px',
            fontSize: '11.5px',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#f1f5f9';
            e.currentTarget.style.borderColor = '#94a3b8';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = '#ffffff';
            e.currentTarget.style.borderColor = '#cbd5e1';
          }}
        >
          <Eye size={13} />
          <span>Chi tiết</span>
        </button>

        {/* Button 2: Thử màu AR (nếu là mỹ phẩm trang điểm) */}
        {isMakeup && (
          <button
            onClick={handleOpenAR}
            style={{
              flex: 1.2,
              background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)',
              border: '1px solid #fbcfe8',
              color: '#db2777',
              padding: '7px 10px',
              borderRadius: '9px',
              fontSize: '11.5px',
              fontWeight: 750,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '5px',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)';
              e.currentTarget.style.transform = 'scale(1.02)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <Camera size={13} />
            <span>Thử AR 3D</span>
          </button>
        )}

        {/* Button 3: Thêm giỏ hàng */}
        <button
          onClick={handleAddToCart}
          style={{
            flex: 1.1,
            background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
            border: 'none',
            color: '#ffffff',
            padding: '7px 10px',
            borderRadius: '9px',
            fontSize: '11.5px',
            fontWeight: 750,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(236,72,153,0.3)',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.03)')}
          onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
        >
          <ShoppingBag size={13} />
          <span>Thêm giỏ</span>
        </button>
      </div>
    </div>
  );
}
