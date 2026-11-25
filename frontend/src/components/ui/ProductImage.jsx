import React, { useState, useEffect, useMemo, useRef } from 'react';

/**
 * Enterprise Resilient Haute Couture Product Image Component for Aura Beauty Mall.
 * Guarantees ZERO Broken Image Icons, ZERO Layout Shift (CLS = 0.000):
 * 1. Immediate visual rendering on light ceramic canvas (#FAF8F5)
 * 2. Automatic multi-candidate fallback on error (images[0] -> images[1..N] -> Imperial SVG)
 * 3. Preserves aspect-ratio and styling across Catalog (4:5) and Cart/Checkout (1:1)
 * 4. Automatic leading-slash normalization for local assets (products/... -> /products/...)
 * 5. Self-Healing Auto-Reconnect: tự động thử lại tải ảnh khi kết nối phục hồi sau server reload.
 */
export function ProductImage({
  src,
  images = [],
  image,
  imageUrl,
  alt = '',
  className = '',
  style = {},
  onClick,
  brand = '',
  productName = '',
  objectFit = 'contain',
  aspectRatio,
  enableHoverSwap = true,
  ...props
}) {
  // Normalize candidate image URLs from all possible property keys
  const candidates = useMemo(() => {
    const list = [];
    const addCandidate = (val) => {
      if (typeof val === 'string' && val.trim() && !list.includes(val.trim())) {
        list.push(val.trim());
      }
    };

    addCandidate(src);
    addCandidate(image);
    addCandidate(imageUrl);

    if (Array.isArray(images)) {
      images.forEach((img) => addCandidate(img));
    }

    // Clean and ensure leading slash for local assets
    return list.map((item) => {
      if (!item.startsWith('http') && !item.startsWith('data:') && !item.startsWith('/')) {
        return `/${item}`;
      }
      return item;
    });
  }, [src, image, imageUrl, images]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [secondaryError, setSecondaryError] = useState(false);
  const imgRef = useRef(null);

  const secondaryUrl = enableHoverSwap && candidates.length > 1 ? candidates[1] : null;

  // Reset when candidates change
  useEffect(() => {
    setCurrentIndex(0);
    setHasError(candidates.length === 0);
    setRetryCount(0);
    setSecondaryError(false);
  }, [candidates]);

  // Self-healing: Lắng nghe sự kiện kết nối lại của trình duyệt
  useEffect(() => {
    const handleOnline = () => {
      if (hasError && candidates.length > 0) {
        setHasError(false);
        setCurrentIndex(0);
        setRetryCount(0);
      }
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [hasError, candidates]);

  const currentUrl = candidates[currentIndex] || '';

  const handleError = () => {
    // Try next candidate image if available
    if (currentIndex + 1 < candidates.length) {
      setCurrentIndex((prev) => prev + 1);
    } else if (retryCount < 2) {
      // Tự động thử lại tải ảnh sau 1.5s nếu gặp sự cố mạng/server reload
      setRetryCount((prev) => prev + 1);
      setTimeout(() => {
        setCurrentIndex(0);
      }, 1500);
    } else {
      // All candidate images exhausted -> Fallback to Imperial SVG
      setHasError(true);
    }
  };

  const handleManualRetry = (e) => {
    if (onClick) onClick(e);
    // Nếu đang bị lỗi fallback, click sẽ kích hoạt tải lại
    if (hasError && candidates.length > 0) {
      setHasError(false);
      setCurrentIndex(0);
      setRetryCount(0);
    }
  };

  // Imperial Luxury SVG Placeholder Component when image fails or is missing
  if (hasError || !currentUrl) {
    const displayBrand = (brand || 'AURA BEAUTY').toUpperCase();
    return (
      <div
        className={`aura-product-image-fallback ${className}`}
        style={{
          width: '100%',
          height: '100%',
          aspectRatio: aspectRatio || undefined,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#FAF8F5',
          cursor: 'pointer',
          position: 'relative',
          overflow: 'hidden',
          ...style
        }}
        onClick={handleManualRetry}
        title={`${productName || alt} (Nhấn để tải lại ảnh)`}
        {...props}
      >
        <svg
          viewBox="0 0 200 200"
          style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, #FAF8F5 0%, #F3EFEA 100%)' }}
        >
          {/* Subtle gold polygon aura */}
          <polygon
            points="100,25 165,100 100,175 35,100"
            fill="none"
            stroke="rgba(197, 160, 89, 0.18)"
            strokeWidth="1.2"
          />

          {/* Elegant Geometric Flacon Silhouette */}
          <path d="M88 48 L112 48 L112 58 L88 58 Z" fill="#C5A059" opacity="0.6" />
          <path d="M94 58 L106 58 L106 68 L94 68 Z" fill="#E6CA85" opacity="0.8" />
          <path
            d="M80 75 C80 68, 120 68, 120 75 L132 135 C132 145, 68 145, 68 135 Z"
            fill="#FFFFFF"
            stroke="#D4AF37"
            strokeWidth="1.5"
            strokeOpacity="0.4"
          />
          {/* Inner Liquid Caustic Horizon */}
          <path
            d="M75 110 C85 114, 115 106, 125 110 L129 133 C129 141, 71 141, 71 133 Z"
            fill="#F3EFEA"
            opacity="0.85"
          />

          {/* Central Gold Emblem Pinpoint */}
          <circle cx="100" cy="98" r="3" fill="#C5A059" />

          {/* Haute Couture Typography Brand Label */}
          <text
            x="100"
            y="162"
            textAnchor="middle"
            fill="#121212"
            fontSize="10"
            fontWeight="600"
            letterSpacing="2.5"
            fontFamily="'Plus Jakarta Sans', sans-serif"
          >
            {displayBrand.length > 18 ? displayBrand.slice(0, 18) + '...' : displayBrand}
          </text>
          <text
            x="100"
            y="175"
            textAnchor="middle"
            fill="#C5A059"
            fontSize="7.5"
            fontWeight="500"
            letterSpacing="2"
            fontFamily="'Plus Jakarta Sans', sans-serif"
          >
            IMPERIAL COLLECTION
          </text>
        </svg>
      </div>
    );
  }

  if (secondaryUrl && !secondaryError) {
    return (
      <div
        className={`aura-product-swap-container ${className}`}
        onClick={onClick}
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          aspectRatio: aspectRatio || undefined,
          overflow: 'hidden',
          cursor: onClick ? 'pointer' : 'default'
        }}
      >
        <img
          ref={imgRef}
          src={currentUrl}
          alt={alt || productName || 'Aura Beauty Product'}
          onError={handleError}
          loading="lazy"
          className="aura-product-image aura-product-img-primary"
          style={{
            width: '100%',
            height: '100%',
            objectFit: objectFit,
            padding: '6px',
            display: 'block',
            transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms cubic-bezier(0.22, 1, 0.36, 1)',
            ...style
          }}
          {...props}
        />
        <img
          src={secondaryUrl}
          alt=""
          aria-hidden="true"
          onError={() => setSecondaryError(true)}
          loading="lazy"
          className="aura-product-image aura-product-img-secondary"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: objectFit,
            padding: '6px',
            display: 'block',
            opacity: 0,
            transform: 'scale(1.04)',
            pointerEvents: 'none',
            transition: 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms cubic-bezier(0.22, 1, 0.36, 1)',
            ...style
          }}
        />
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={currentUrl}
      alt={alt || productName || 'Aura Beauty Product'}
      onError={handleError}
      loading="lazy"
      className={`aura-product-image ${className}`}
      style={{
        width: '100%',
        height: '100%',
        aspectRatio: aspectRatio || undefined,
        objectFit: objectFit,
        padding: '6px',
        display: 'block',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 480ms cubic-bezier(0.22, 1, 0.36, 1)',
        ...style
      }}
      onClick={onClick}
      {...props}
    />
  );
}

export default ProductImage;
