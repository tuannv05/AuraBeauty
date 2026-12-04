import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Sparkles, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * VariantColorPicker
 * Hệ thống chọn biến thể & màu sắc chuẩn Shopee Mall cho sàn thương mại mỹ phẩm.
 * Hiển thị nút phân loại chữ nhật với ảnh thumbnail mini + tên sắc thái + góc tam giác đỏ kèm checkmark khi chọn.
 * Hỗ trợ hiển thị trạng thái Hết hàng (gạch mờ, vô hiệu hóa) và đồng bộ gương AR Virtual Try-On 3D.
 */
export default function VariantColorPicker({
  product,
  selectedVariant,
  onSelectVariant,
  onOpenTryOn,
  compact = false,
  className = ''
}) {
  const variants = product?.variants || [];
  const vtoShades = product?.vtoConfig?.shades || [];
  const isVtoSupported = !!(product?.vtoConfig?.supported || vtoShades.length > 0);

  // Normalize variants with their shade metadata
  const isProductInStock = product?.inStock !== false;

  const normalizedVariants = useMemo(() => {
    if (!product) return [];
    if (variants.length === 0) {
      // Fallback single variant from product
      return [
        {
          skuCode: product.id ? `${product.id}-STD` : 'SKU-STD',
          title: 'Tiêu chuẩn',
          price: product.price || 0,
          originalPrice: product.originalPrice || null,
          hexColor: null,
          finishType: null,
          undertone: null,
          onHand: isProductInStock ? 120 : 0,
          isAvailable: isProductInStock,
          thumbImg: product.images?.[0] || product.image || null,
          raw: product
        }
      ];
    }

    return variants.map((v, idx) => {
      const sku = v.skuCode || v.sku || `SKU-${idx + 1}`;
      
      // Look for matching shade in vtoConfig.shades
      const matchedShade = vtoShades.find(
        (s) => s.skuCode === sku || (s.shadeName && v.name && v.name.includes(s.shadeName))
      ) || vtoShades[idx];

      const hex =
        v.attributes?.Hex ||
        v.attributes?.color ||
        matchedShade?.hexColor ||
        null;

      const finish =
        v.attributes?.Finish ||
        matchedShade?.finishType ||
        null;

      const undertone =
        matchedShade?.bestUndertone ||
        null;

      // Extract title cleanly
      let title = v.name || v.title || '';
      if (v.attributes?.Shade) {
        title = v.attributes.Shade;
      } else if (v.attributes?.DungTich) {
        title = v.attributes.DungTich;
      } else if (v.attributes?.volume) {
        title = v.attributes.volume;
      } else if (matchedShade?.shadeName) {
        title = matchedShade.shadeName;
      }

      // If title includes full product name, strip prefix
      if (product.name && title.startsWith(product.name)) {
        title = title.replace(product.name, '').replace(/^[\s\-–—]+/, '').trim();
      }
      if (!title) title = `Phân loại ${idx + 1}`;

      const stockCount = (isProductInStock && v.inStock !== false) ? (v.onHand ?? v.stock ?? 120) : 0;
      const isAvailable = stockCount > 0;

      // Thumbnail image resolution without optimistic 404 requests
      let thumbImg = v.image || v.imageUrl || null;
      if (!thumbImg && sku && Array.isArray(product?.images)) {
        const skuMatch = product.images.find((img) => img === `/products/${sku}.jpg` || img.includes(sku));
        if (skuMatch) thumbImg = skuMatch;
      }
      if (!thumbImg && product?.images?.[idx]) {
        thumbImg = product.images[idx];
      }
      if (!thumbImg) {
        thumbImg = product?.images?.[0] || product?.image || null;
      }

      return {
        skuCode: sku,
        title,
        price: v.price || product.price || 0,
        originalPrice: v.originalPrice || null,
        hexColor: hex,
        finishType: finish,
        undertone,
        onHand: stockCount,
        isAvailable,
        thumbImg,
        matchedShade,
        raw: v
      };
    });
  }, [product, variants, vtoShades, isProductInStock]);

  // Determine if this is a color-based product
  const hasColors = normalizedVariants.some((v) => !!v.hexColor);

  const axisLabel = useMemo(() => {
    if (!product) return 'Phân Loại Sản Phẩm';
    if (product.variantAxisName) return product.variantAxisName;
    const catLow = (product.category || '').toLowerCase();
    if (hasColors || catLow.includes('lipstick') || catLow.includes('son') || catLow.includes('blush') || catLow.includes('cushion') || catLow.includes('foundation') || catLow.includes('eyeshadow')) {
      return 'Phân Loại Sắc Thái';
    }
    return 'Phân Loại Sản Phẩm';
  }, [product, hasColors]);

  // Active selected normalized variant
  const activeNormalized = useMemo(() => {
    if (!selectedVariant) return normalizedVariants[0] || null;
    const currentSku = selectedVariant.skuCode || selectedVariant.sku;
    return (
      normalizedVariants.find((v) => v.skuCode === currentSku) ||
      normalizedVariants[0] ||
      null
    );
  }, [normalizedVariants, selectedVariant]);

  const [rippleKey, setRippleKey] = useState(null);

  const handleSelect = (norm) => {
    setRippleKey(`${norm.skuCode}-${Date.now()}`);
    if (onSelectVariant) {
      onSelectVariant(norm.raw, norm);
    }
  };

  if (!product || normalizedVariants.length === 0) return null;

  return (
    <div className={cn('aura-jewelry-variant-selector', className)} style={{ marginBottom: '20px' }}>
      {/* Container: Cột nhãn bên trái + Lưới nút phân loại bên phải chuẩn Haute Horlogerie / Jewelry */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
        {/* Nhãn trục */}
        <div style={{ width: '120px', minWidth: '120px', flexShrink: 0, height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '12.5px', color: '#121212', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', userSelect: 'none' }}>
            {axisLabel}
          </span>
          {/* Nút thử AR trên mobile */}
          {isVtoSupported && onOpenTryOn && (
            <button
              type="button"
              onClick={() => onOpenTryOn(activeNormalized?.raw || activeNormalized)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '3px 8px',
                borderRadius: '9999px',
                fontSize: '11px',
                fontWeight: 650,
                color: '#C5A059',
                background: '#FAF5EB',
                border: '1px solid rgba(197, 160, 89, 0.4)'
              }}
              className="sm:hidden"
            >
              <Sparkles size={11} style={{ color: '#C5A059' }} />
              <span>AR</span>
            </button>
          )}
        </div>

        {/* Danh sách các nút phân loại chuẩn Haute Joaillerie */}
        <div style={{ flex: 1, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
          {normalizedVariants.map((norm) => {
            const isSelected = activeNormalized?.skuCode === norm.skuCode;
            const cleanTitle = norm.title ? norm.title.replace(/^#\d+\s*/, '') : '';

            return (
              <button
                key={norm.skuCode}
                type="button"
                disabled={!norm.isAvailable}
                onClick={() => norm.isAvailable && handleSelect(norm)}
                style={{
                  position: 'relative',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px',
                  height: '40px',
                  minHeight: '40px',
                  padding: '0 14px',
                  borderRadius: '10px',
                  border: isSelected
                    ? '1.5px solid #121212'
                    : '1px solid rgba(0, 0, 0, 0.12)',
                  background: isSelected
                    ? '#FAF9F6'
                    : '#ffffff',
                  color: isSelected ? '#121212' : !norm.isAvailable ? '#a1a1aa' : '#27272a',
                  fontSize: '13px',
                  fontWeight: isSelected ? 700 : 500,
                  cursor: !norm.isAvailable ? 'not-allowed' : 'pointer',
                  opacity: !norm.isAvailable ? 0.5 : 1,
                  userSelect: 'none',
                  overflow: 'hidden',
                  boxSizing: 'border-box',
                  boxShadow: isSelected
                    ? '0 2px 8px rgba(197, 160, 89, 0.2), inset 0 0 0 1px rgba(197, 160, 89, 0.35)'
                    : 'none',
                  transition: 'all 160ms cubic-bezier(0.16, 1, 0.3, 1)'
                }}
                onMouseEnter={(e) => {
                  if (norm.isAvailable && !isSelected) {
                    e.currentTarget.style.borderColor = '#C5A059';
                    e.currentTarget.style.color = '#121212';
                    e.currentTarget.style.background = '#FDFCF9';
                  }
                }}
                onMouseLeave={(e) => {
                  if (norm.isAvailable && !isSelected) {
                    e.currentTarget.style.borderColor = 'rgba(0, 0, 0, 0.12)';
                    e.currentTarget.style.color = '#27272a';
                    e.currentTarget.style.background = '#ffffff';
                  }
                }}
                title={!norm.isAvailable ? `${cleanTitle} (Tạm hết hàng)` : `${cleanTitle} - ${norm.price.toLocaleString('vi-VN')} đ`}
              >
                {/* Miniature Jewelry Swatch Bezel */}
                <div
                  style={{
                    width: '24px',
                    height: '24px',
                    minWidth: '24px',
                    minHeight: '24px',
                    maxWidth: '24px',
                    maxHeight: '24px',
                    flexShrink: 0,
                    borderRadius: norm.hexColor ? '50%' : '6px',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#ffffff',
                    border: '1px solid rgba(197, 160, 89, 0.35)',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
                  }}
                >
                  {norm.thumbImg ? (
                    <img
                      src={norm.thumbImg}
                      alt={cleanTitle}
                      style={{
                        width: '24px',
                        height: '24px',
                        maxWidth: '24px',
                        maxHeight: '24px',
                        objectFit: 'contain',
                        display: 'block',
                        flexShrink: 0,
                        opacity: !norm.isAvailable ? 0.35 : 1,
                        filter: !norm.isAvailable ? 'grayscale(100%)' : 'none'
                      }}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        const fallback = e.currentTarget.nextElementSibling;
                        if (fallback) fallback.style.display = 'block';
                      }}
                    />
                  ) : null}
                  {norm.hexColor && (
                    <span
                      style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        border: '1px solid rgba(255,255,255,0.8)',
                        display: norm.thumbImg ? 'none' : 'block',
                        backgroundColor: norm.hexColor,
                        boxShadow: 'inset 0 0 4px rgba(0,0,0,0.2)',
                        opacity: !norm.isAvailable ? 0.35 : 1
                      }}
                    />
                  )}
                </div>

                {/* Tên sắc thái / biến thể */}
                <span style={{ whiteSpace: 'nowrap', lineHeight: 1 }}>
                  {cleanTitle}
                </span>

                {/* Color Swatch Ripple Sweep on Selection */}
                <AnimatePresence>
                  {isSelected && rippleKey && rippleKey.startsWith(norm.skuCode) && (
                    <motion.span
                      key={rippleKey}
                      aria-hidden="true"
                      initial={{ scale: 0.2, opacity: 0.55 }}
                      animate={{ scale: 3.2, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      style={{
                        position: 'absolute',
                        left: '16px',
                        top: '50%',
                        width: '28px',
                        height: '28px',
                        marginTop: '-14px',
                        borderRadius: '50%',
                        background: norm.hexColor || '#C5A059',
                        pointerEvents: 'none',
                        zIndex: 0
                      }}
                    />
                  )}
                </AnimatePresence>

                {/* Aura Jewelry Diamond Notch khi được chọn */}
                {isSelected && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      right: 0,
                      width: '16px',
                      height: '16px',
                      overflow: 'hidden',
                      pointerEvents: 'none'
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        width: 0,
                        height: 0,
                        borderTop: '16px solid #121212',
                        borderLeft: '16px solid transparent'
                      }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        top: '1px',
                        right: '2px',
                        color: '#C5A059',
                        fontSize: '8px',
                        lineHeight: 1,
                        fontWeight: 900
                      }}
                    >
                      ❖
                    </span>
                  </div>
                )}
              </button>
            );
          })}

          {/* Nút thử AR trên Desktop */}
          {isVtoSupported && onOpenTryOn && (
            <button
              type="button"
              onClick={() => onOpenTryOn(activeNormalized?.raw || activeNormalized)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                height: '40px',
                padding: '0 14px',
                borderRadius: '10px',
                fontSize: '12.5px',
                fontWeight: 650,
                color: '#121212',
                background: '#FAF5EB',
                border: '1px solid rgba(197, 160, 89, 0.5)',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(197, 160, 89, 0.12)',
                transition: 'all 150ms ease'
              }}
              title="Thử trực tiếp màu này trên gương AR MediaPipe 3D"
            >
              <Sparkles size={14} style={{ color: '#C5A059' }} />
              <span>Thử Màu AR 3D</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
