import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FlaskConical, ShieldCheck, ShoppingBag, ArrowRight, ExternalLink } from 'lucide-react';
import { analyzeProductInci } from '../../lib/inciQuickAnalyzer';

/**
 * InciQuickModal — Bảng Soi Nhanh Hoạt Chất siêu ngắn gọn, dễ hiểu cho khách hàng.
 */
export default function InciQuickModal({
  product,
  onClose,
  onSelectProduct,
  onAddToCart
}) {
  useEffect(() => {
    if (!product) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [product, onClose]);

  if (typeof document === 'undefined') return null;

  const profile = product ? analyzeProductInci(product) : null;

  return createPortal(
    <AnimatePresence>
      {product && profile && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(6px)',
            zIndex: 99950,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px'
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '520px',
              background: '#ffffff',
              borderRadius: '20px',
              border: '1px solid #CCFBF1',
              borderTop: '4px solid #0F766E',
              boxShadow: '0 24px 60px -12px rgba(15, 23, 42, 0.35)',
              overflow: 'hidden'
            }}
          >
            {/* Header */}
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#0F766E', background: '#CCFBF1', padding: '2px 8px', borderRadius: '9999px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <FlaskConical size={11} /> SOI HOẠT CHẤT INCI
                  </span>
                </div>
                <h3 style={{ fontSize: '15px', fontWeight: 750, color: '#0F172A', margin: 0, lineHeight: 1.35 }}>
                  {product.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng"
                style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#475569', flexShrink: 0 }}
              >
                <X size={15} />
              </button>
            </div>

            {/* Body */}
            <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '65vh', overflowY: 'auto' }}>
              {/* Only display ingredient names backed by the linked manufacturer source. */}
              {profile.evidenceUrl ? (
                <a
                  href={profile.evidenceUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#0F766E', fontSize: '11.5px', fontWeight: 700, textDecoration: 'none' }}
                >
                  <ShieldCheck size={13} /> Đối chiếu theo công bố của hãng <ExternalLink size={12} />
                </a>
              ) : (
                <p style={{ margin: 0, color: '#92400E', fontSize: '12px', lineHeight: 1.5 }}>
                  Sản phẩm chưa có nguồn thành phần từ hãng được đối chiếu; em không suy đoán hoạt chất.
                </p>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {profile.actives.length > 0 ? profile.actives.map((act, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      padding: '9px 12px',
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      borderRadius: '10px'
                    }}
                  >
                    <span style={{ fontSize: '12.5px', fontWeight: 750, color: '#0F172A' }}>
                      {act.name}
                    </span>
                    <span style={{ fontSize: '10.5px', color: '#64748B', whiteSpace: 'nowrap' }}>
                      Có trong danh sách INCI
                    </span>
                  </div>
                )) : (
                  <p style={{ margin: 0, color: '#64748B', fontSize: '12px' }}>
                    Chưa có thành phần nào được xác minh để hiển thị.
                  </p>
                )}
              </div>
            </div>

            {/* Footer Actions */}
            <div style={{ padding: '12px 20px', borderTop: '1px solid #F1F5F9', background: '#FAFAFA', display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  onClose?.();
                  onSelectProduct?.(product);
                }}
                style={{
                  flex: 1,
                  padding: '9px 14px',
                  borderRadius: '9999px',
                  border: '1px solid #CBD5E1',
                  background: '#ffffff',
                  color: '#0F172A',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                Xem chi tiết <ArrowRight size={13} />
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddToCart?.(product, product.variants?.[0]);
                  onClose?.();
                }}
                style={{
                  flex: 1,
                  padding: '9px 14px',
                  borderRadius: '9999px',
                  border: 'none',
                  background: '#0F766E',
                  color: '#ffffff',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <ShoppingBag size={13} /> Thêm vào giỏ
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
