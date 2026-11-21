import React, { useState } from 'react';
import { X, Scale, Plus, ShoppingBag, Check, AlertCircle } from 'lucide-react';

export default function CompareDrawerAndModal({
  compareList,
  onRemoveFromCompare,
  onClearCompare,
  onAddToCart,
  onSelectProduct
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [onlyDifferences, setOnlyDifferences] = useState(false);

  if (!compareList || compareList.length === 0) return null;

  const ATTRIBUTES = [
    { key: 'brand', label: 'Thương hiệu' },
    { key: 'origin', label: 'Xuất xứ' },
    { key: 'category', label: 'Danh mục' },
    { key: 'skinTypes', label: 'Loại da phù hợp', format: (p) => p.targetSkinTypes?.join(', ') || 'Mọi loại da' },
    { key: 'concerns', label: 'Công dụng chính', format: (p) => p.concerns?.join(', ') || 'Dưỡng da' },
    {
      key: 'inci',
      label: 'Hoạt chất vàng (INCI)',
      format: (p) => p.inciIngredients?.slice(0, 3).map((i) => i.name).join(' • ') || '—'
    },
    {
      key: 'comedogenic',
      label: 'Nguy cơ bít tắc mụn',
      format: (p) => {
        const maxScore = Math.max(...(p.inciIngredients?.map((i) => i.comedogenicRating) || [0]));
        return `${maxScore}/5 (Cực thấp)`;
      }
    },
    { key: 'cbmp', label: 'Số CBMP Bộ Y Tế', format: (p) => p.registrationNumber || 'Đang cập nhật' }
  ];

  return (
    <>
      {/* Sticky Bottom Compare Bar */}
      <div
        style={{
          position: 'fixed',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'var(--ink)',
          color: '#ffffff',
          borderRadius: 'var(--radius-full)',
          padding: '8px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          boxShadow: '0 12px 32px rgba(20, 20, 20, 0.35)',
          zIndex: 880,
          animation: 'scaleUp 180ms ease',
          maxWidth: '92vw'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Scale size={18} style={{ color: '#60a5fa' }} />
          <span style={{ fontSize: '13px', fontWeight: 650 }}>
            So sánh ({compareList.length}/4)
          </span>
        </div>

        {/* Selected Product Thumbs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {compareList.map((prod) => (
            <div
              key={prod.id}
              style={{
                position: 'relative',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                overflow: 'hidden',
                border: '2px solid rgba(255, 255, 255, 0.3)',
                background: '#ffffff'
              }}
              title={prod.name}
            >
              <img src={prod.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '4px' }} />
              <button
                onClick={(e) => { e.stopPropagation(); onRemoveFromCompare(prod.id); }}
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(0, 0, 0, 0.45)',
                  color: '#ffffff',
                  opacity: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'opacity 150ms'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = 1)}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = 0)}
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn-pill-primary"
            style={{
              background: '#ffffff',
              color: '#141414',
              padding: '6px 16px',
              fontSize: '12px'
            }}
          >
            So sánh ngay
          </button>
          <button
            onClick={onClearCompare}
            style={{ color: '#9ca3af', fontSize: '12px', padding: '4px' }}
            title="Xóa tất cả"
          >
            Xóa
          </button>
        </div>
      </div>

      {/* Full Comparison Modal — Editorial Blush Glass Edition */}
      {isModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsModalOpen(false)} style={{ background: 'rgba(20, 20, 22, 0.45)', backdropFilter: 'blur(8px)', zIndex: 1000 }}>
          <div
            className="modal-dialog"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '1160px',
              maxWidth: '96vw',
              maxHeight: '90vh',
              padding: 'clamp(20px, 3vw, 36px)',
              display: 'flex',
              flexDirection: 'column',
              background: 'rgba(255, 255, 255, 0.94)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              border: '1px solid rgba(255, 255, 255, 0.95)',
              borderRadius: '28px',
              boxShadow: '0 25px 60px rgba(229,107,133,0.18)'
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', fontWeight: 800, color: '#141416', letterSpacing: '-0.01em', margin: 0 }}>
                  BẢNG SO SÁNH SẢN PHẨM
                </h2>
                <p style={{ fontSize: '13px', color: '#64748B', marginTop: '4px', margin: 0 }}>
                  Đối chiếu hoạt chất vàng INCI, độ an toàn da liễu và chỉ số bít tắc mụn.
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: '#141416', fontWeight: 600, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={onlyDifferences}
                    onChange={(e) => setOnlyDifferences(e.target.checked)}
                    style={{ width: '15px', height: '15px', accentColor: '#E56B85' }}
                  />
                  Chỉ hiện điểm khác nhau
                </label>
                <button
                  onClick={() => setIsModalOpen(false)}
                  style={{ color: '#141416', background: '#F1F5F9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Comparison Grid (4 Frosted Glass Columns) */}
            <div style={{ flex: 1, overflowX: 'auto', overflowY: 'auto' }}>
              <div style={{ display: 'grid', gridTemplateColumns: `200px repeat(${compareList.length}, minmax(200px, 1fr))`, gap: '16px', minWidth: '720px' }}>
                
                {/* Left Labels Column */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ height: '240px' }} /> {/* Spacer matching product card top */}
                  <div style={{ padding: '16px 8px', fontSize: '13px', fontWeight: 700, color: '#141416', borderBottom: '1px solid #F6D8DF' }}>
                    Hoạt chất chính INCI
                  </div>
                  <div style={{ padding: '16px 8px', fontSize: '13px', fontWeight: 700, color: '#141416', borderBottom: '1px solid #F6D8DF' }}>
                    Loại da phù hợp
                  </div>
                  <div style={{ padding: '16px 8px', fontSize: '13px', fontWeight: 700, color: '#141416', borderBottom: '1px solid #F6D8DF' }}>
                    Chỉ số gây bít tắc (0-5)
                  </div>
                  <div style={{ padding: '16px 8px', fontSize: '13px', fontWeight: 700, color: '#141416', borderBottom: '1px solid #F6D8DF' }}>
                    Dung tích
                  </div>
                </div>

                {/* 4 Product Columns */}
                {compareList.map((prod) => {
                  const mainInci = prod.inciIngredients?.slice(0, 2).map((i) => i.name).join(', ') || 'Niacinamide, B5';
                  const skin = prod.targetSkinTypes?.[0] || 'Mọi loại da';
                  const comedo = Math.max(...(prod.inciIngredients?.map((i) => i.comedogenicRating) || [0]));
                  const vol = prod.volume || '30ml';

                  return (
                    <div
                      key={prod.id}
                      style={{
                        background: 'rgba(255, 255, 255, 0.85)',
                        backdropFilter: 'blur(16px)',
                        border: '1px solid rgba(246, 216, 223, 0.8)',
                        borderRadius: '20px',
                        padding: '16px',
                        display: 'flex',
                        flexDirection: 'column',
                        boxShadow: '0 10px 25px rgba(229,107,133,0.08)',
                        position: 'relative'
                      }}
                    >
                      {/* Delete button */}
                      <button
                        onClick={() => onRemoveFromCompare(prod.id)}
                        style={{ position: 'absolute', top: '12px', right: '12px', background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
                        title="Xóa khỏi so sánh"
                      >
                        <X size={15} />
                      </button>

                      {/* Official Mall Gold Badge */}
                      <div className="flex justify-center mb-2">
                        <span style={{ fontSize: '10px', fontWeight: 800, background: '#FEF3C7', color: '#92400E', border: '1px solid rgba(212,175,55,0.3)', padding: '2px 8px', borderRadius: '999px', letterSpacing: '0.04em' }}>
                          OFFICIAL MALL
                        </span>
                      </div>

                      {/* Product Thumbnail */}
                      <div style={{ width: '90px', height: '100px', margin: '0 auto 8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <img
                          src={prod.images?.[0] || prod.image}
                          alt={prod.name}
                          style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                        />
                      </div>

                      {/* Name & Price */}
                      <h4 style={{ fontSize: '12.5px', fontWeight: 700, textAlign: 'center', color: '#141416', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: '2px' }}>
                        {prod.name}
                      </h4>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: '#141416', textAlign: 'center', marginBottom: '4px' }}>
                        {(prod.variants?.[0]?.price ?? prod.price ?? 3150000).toLocaleString('vi-VN')} VND
                      </div>

                      {/* Stars */}
                      <div className="flex justify-center text-amber-400 text-xs mb-3">
                        ★★★★★
                      </div>

                      {/* CHỌN MUA CTA */}
                      <button
                        onClick={() => onAddToCart(prod, prod.variants?.[0] || { price: prod.price ?? 0, name: prod.name })}
                        style={{
                          background: 'linear-gradient(135deg, #E56B85 0%, #D45873 100%)',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '999px',
                          padding: '8px 16px',
                          fontSize: '12px',
                          fontWeight: 750,
                          cursor: 'pointer',
                          marginBottom: '16px',
                          boxShadow: '0 4px 12px rgba(229,107,133,0.3)',
                          transition: 'transform 150ms'
                        }}
                        className="hover:scale-105"
                      >
                        CHỌN MUA
                      </button>

                      {/* Value Rows */}
                      <div style={{ padding: '16px 8px', fontSize: '12.5px', color: '#4A4A4A', borderBottom: '1px solid #F6D8DF', textAlign: 'center' }}>
                        {mainInci}
                      </div>
                      <div style={{ padding: '16px 8px', fontSize: '12.5px', color: '#4A4A4A', borderBottom: '1px solid #F6D8DF', textAlign: 'center' }}>
                        {skin}
                      </div>
                      <div style={{ padding: '16px 8px', fontSize: '12.5px', fontWeight: 700, color: comedo > 1 ? '#E56B85' : '#166534', borderBottom: '1px solid #F6D8DF', textAlign: 'center' }}>
                        {comedo}/5
                      </div>
                      <div style={{ padding: '16px 8px', fontSize: '12.5px', color: '#4A4A4A', borderBottom: '1px solid #F6D8DF', textAlign: 'center' }}>
                        {vol}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
