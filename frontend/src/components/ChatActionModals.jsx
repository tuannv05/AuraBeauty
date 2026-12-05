import React, { useState } from 'react';
import {
  RotateCcw,
  Truck,
  Sparkles,
  ShieldCheck,
  PhoneCall,
  CheckCircle2,
  X,
  AlertTriangle,
  ExternalLink,
  FileText,
  Download,
  RefreshCw,
  Clock,
  MapPin,
  ChevronRight
} from 'lucide-react';
import { stripActionTags, parseActionsFromMessage } from '../utils/chatActions.js';

export { stripActionTags, parseActionsFromMessage };

/**
 * Interactive Action Button Renderer
 */
export function ActionButtonsList({ actions, onExecuteAction, isStreaming }) {
  if (!actions || actions.length === 0) return null;

  const getStyleForVariant = (variant) => {
    switch (variant) {
      case 'danger':
        return {
          background: '#fff1f2',
          border: '1px solid #fecdd3',
          color: '#e11d48',
          hoverBg: '#ffe4e6'
        };
      case 'success':
        return {
          background: '#ecfdf5',
          border: '1px solid #a7f3d0',
          color: '#059669',
          hoverBg: '#d1fae5'
        };
      case 'accent':
        return {
          background: 'linear-gradient(135deg, #fdf2f8 0%, #f5f3ff 100%)',
          border: '1px solid #fbcfe8',
          color: '#db2777',
          hoverBg: '#fce7f3'
        };
      case 'warning':
        return {
          background: '#fffbeb',
          border: '1px solid #fde68a',
          color: '#d97706',
          hoverBg: '#fef3c7'
        };
      case 'info':
        return {
          background: '#f0f9ff',
          border: '1px solid #bae6fd',
          color: '#0284c7',
          hoverBg: '#e0f2fe'
        };
      default:
        return {
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          color: '#334155',
          hoverBg: '#f1f5f9'
        };
    }
  };

  const renderIcon = (iconName) => {
    switch (iconName) {
      case 'RotateCcw':
        return <RotateCcw size={13} />;
      case 'Truck':
        return <Truck size={13} />;
      case 'Sparkles':
        return <Sparkles size={13} />;
      case 'ShieldCheck':
        return <ShieldCheck size={13} />;
      case 'PhoneCall':
        return <PhoneCall size={13} />;
      default:
        return <ExternalLink size={13} />;
    }
  };

  return (
    <div
      style={{
        marginTop: '12px',
        paddingTop: '10px',
        borderTop: '1px dashed #e2e8f0',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px'
      }}
    >
      {actions.map((act) => {
        const style = getStyleForVariant(act.variant);
        return (
          <button
            key={act.id}
            onClick={() => onExecuteAction(act)}
            disabled={isStreaming}
            style={{
              fontSize: '11.5px',
              fontWeight: 700,
              background: style.background,
              color: style.color,
              border: style.border,
              padding: '6px 12px',
              borderRadius: '20px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: isStreaming ? 'not-allowed' : 'pointer',
              opacity: isStreaming ? 0.6 : 1,
              transition: 'all 0.15s ease',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
            }}
            onMouseEnter={(e) => {
              if (!isStreaming) {
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 3px 6px rgba(0,0,0,0.08)';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)';
            }}
          >
            {renderIcon(act.icon)}
            <span>{act.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Refund & Escrow Dispute Modal (Yêu Cầu Hoàn Tiền)
 */
export function RefundModal({ isOpen, onClose, onAddToast, prefillReason = 'ALLERGY', orderCode = 'ORD-882341' }) {
  const [selectedReason, setSelectedReason] = useState(prefillReason);
  const [code, setCode] = useState(orderCode);
  const [description, setDescription] = useState(
    prefillReason === 'ALLERGY'
      ? 'Tôi gặp phản ứng châm chích và đỏ rát sau khi dùng sản phẩm. Tôi yêu cầu hoàn tiền 100% theo chính sách đổi trả 7 ngày.'
      : 'Sản phẩm có vấn đề chất lượng / giao nhận. Đề nghị giải quyết bồi hoàn 100%.'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      if (onAddToast) {
        onAddToast({
          type: 'success',
          message: 'Yêu cầu hoàn tiền đã được gửi tới Bộ Phận CSKH. Chúng tôi sẽ đối soát và xử lý trong 24 giờ!'
        });
      }
    }, 700);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '500px',
          background: '#ffffff',
          borderRadius: '18px',
          padding: '24px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          border: '1px solid #f1f5f9',
          animation: 'scaleUp 180ms ease'
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                background: '#fff1f2',
                color: '#e11d48',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <RotateCcw size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                Yêu Cầu Hoàn Tiền Bảo Vệ Người Mua
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                <span style={{ fontSize: '11px', background: '#ecfdf5', color: '#059669', padding: '1px 6px', borderRadius: '4px', fontWeight: 700 }}>
                  🛡️ BẢO CHỨNG 100%
                </span>
                <span style={{ fontSize: '11px', color: '#64748b' }}>Đổi trả tự do 7 ngày</span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
          >
            <X size={20} />
          </button>
        </div>

        {isSuccess ? (
          <div style={{ textAlign: 'center', padding: '24px 8px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: '#ecfdf5',
                color: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px auto'
              }}
            >
              <CheckCircle2 size={32} />
            </div>
            <h4 style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
              Đã Gửi Hồ Sơ Hoàn Tiền Thành Công!
            </h4>
            <p style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.5, marginBottom: '20px' }}>
              Khoản tiền của đơn <strong>{code}</strong> đã được giữ tại tài khoản <strong>Bảo Vệ Người Mua của Sàn</strong>.
              Bộ phận Xử lý Khiếu nại &amp; Hoàn tiền Aura Mall sẽ đối soát và giải ngân hoàn 100% về ví của bạn trong vòng 24 giờ.
            </p>
            <button
              onClick={onClose}
              style={{
                background: '#0f172a',
                color: '#ffffff',
                border: 'none',
                padding: '10px 24px',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer'
              }}
            >
              Đã Hiểu & Đóng
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Escrow Banner */}
            <div
              style={{
                background: '#fffbeb',
                border: '1px solid #fde68a',
                borderRadius: '10px',
                padding: '10px 12px',
                fontSize: '12px',
                color: '#92400e',
                lineHeight: 1.5
              }}
            >
              <strong>Chính sách Bảo vệ Người Mua 100%</strong>: Tiền mua hàng được giữ an toàn tại tài khoản trung gian của Sàn. Người bán không thể rút tiền cho đến khi khiếu nại được giải quyết thỏa đáng.
            </div>

            {/* Order Code */}
            <div>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '5px' }}>
                Mã đơn hàng áp dụng:
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                placeholder="VD: ORD-882341"
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1.5px solid #cbd5e1',
                  fontSize: '13px',
                  color: '#0f172a',
                  fontWeight: 600
                }}
              />
            </div>

            {/* Reason Selector */}
            <div>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '5px' }}>
                Lý do yêu cầu bồi hoàn:
              </label>
              <select
                value={selectedReason}
                onChange={(e) => setSelectedReason(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1.5px solid #cbd5e1',
                  fontSize: '13px',
                  color: '#0f172a'
                }}
              >
                <option value="ALLERGY">🚨 Dị ứng / Kích ứng da liễu sau khi dùng (Hoàn 100% + Phác đồ Y Khoa)</option>
                <option value="DAMAGED">📦 Kiện hàng bị nứt vỡ, bể chai lọ trong vận chuyển</option>
                <option value="WRONG_ITEM">🔄 Giao sai phân loại SKU, sai dung tích hoặc màu son</option>
                <option value="FAKE_SUSPECT">💯 Nghi vấn hàng giả / Thiếu số công bố mỹ phẩm CBMP (Đền 200%)</option>
                <option value="NEAR_EXPIRY">⏳ Sản phẩm cận hạn sử dụng (&lt; 6 tháng)</option>
              </select>
            </div>

            {/* Description */}
            <div>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '5px' }}>
                Mô tả chi tiết tình trạng:
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Nhập triệu chứng kích ứng hoặc tình trạng kiện hàng..."
                required
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1.5px solid #cbd5e1',
                  fontSize: '13px',
                  color: '#0f172a',
                  lineHeight: 1.45
                }}
              />
            </div>

            {/* Mock Attached Proof */}
            <div
              style={{
                border: '1.5px dashed #cbd5e1',
                borderRadius: '8px',
                padding: '10px 14px',
                background: '#f8fafc',
                fontSize: '12px',
                color: '#64748b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <span>📸 <em>minh_chung_tinh_trang.jpg (Đã tự động đính kèm)</em></span>
              <span style={{ fontSize: '11px', color: '#059669', fontWeight: 700 }}>✓ Hợp lệ</span>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                style={{
                  flex: 1,
                  padding: '11px',
                  background: '#f1f5f9',
                  color: '#475569',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Hủy Bỏ
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                style={{
                  flex: 2,
                  padding: '11px',
                  background: '#ec4899',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: 700,
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  opacity: isSubmitting ? 0.7 : 1
                }}
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    Đang Gửi Yêu Cầu Hoàn Tiền...
                  </>
                ) : (
                  <>Gửi Yêu Cầu Hoàn Tiền 100%</>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

/**
 * Recovery Protocol 72H Modal (Phác Đồ Phục Hồi 72H)
 */
export function RecoveryProtocolModal({ isOpen, onClose, onAddToast }) {
  const [activeTab, setActiveTab] = useState('timeline');

  if (!isOpen) return null;

  const handleDownloadPdf = () => {
    if (onAddToast) {
      onAddToast({
        type: 'info',
        message: 'Đang tải tài liệu Y Khoa: Phác Đồ Phục Hồi Màng Da Cấp Tốc 72H (PDF)...'
      });
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '560px',
          maxHeight: '88vh',
          background: '#ffffff',
          borderRadius: '18px',
          padding: '24px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'scaleUp 180ms ease'
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                background: '#fffbeb',
                color: '#d97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <ShieldCheck size={22} />
            </div>
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                Phác Đồ Phục Hồi Màng Da Cấp Tốc 72H
              </h3>
              <p style={{ fontSize: '11.5px', color: '#64748b', margin: '2px 0 0 0' }}>
                Chuẩn Y Khoa Da Liễu Aura Beauty Mall • Hàng rào sinh học Lipid
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px', marginBottom: '14px' }}>
          <button
            onClick={() => setActiveTab('timeline')}
            style={{
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '12.5px',
              fontWeight: 700,
              background: activeTab === 'timeline' ? '#0f172a' : '#f1f5f9',
              color: activeTab === 'timeline' ? '#ffffff' : '#64748b',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            Lộ Trình 72 Giờ
          </button>
          <button
            onClick={() => setActiveTab('actives')}
            style={{
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '12.5px',
              fontWeight: 700,
              background: activeTab === 'actives' ? '#0f172a' : '#f1f5f9',
              color: activeTab === 'actives' ? '#ffffff' : '#64748b',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            Bảng Hoạt Chất INCI
          </button>
          <button
            onClick={() => setActiveTab('warning')}
            style={{
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '12.5px',
              fontWeight: 700,
              background: activeTab === 'warning' ? '#0f172a' : '#f1f5f9',
              color: activeTab === 'warning' ? '#ffffff' : '#64748b',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            Cảnh Báo Lâm Sàng
          </button>
        </div>

        {/* Body Content */}
        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '4px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {activeTab === 'timeline' && (
            <>
              {/* Stage 1 */}
              <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '12px', padding: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <Clock size={16} style={{ color: '#e11d48' }} />
                  <span style={{ fontSize: '13.5px', fontWeight: 800, color: '#9f1239' }}>
                    0 - 24 GIỜ: CẤP CỨU LÀM DỊU TỨC THÌ
                  </span>
                </div>
                <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '12.5px', color: '#4c0519', lineHeight: 1.6 }}>
                  <li><strong>Ngưng hoàn toàn treatment</strong>: Retinoid, BHA/AHA, Vitamin C, Benzoyl Peroxide.</li>
                  <li><strong>Làm sạch dịu nhẹ</strong>: Rửa mặt bằng nước muối sinh lý 0.9% hoặc nước cất mát.</li>
                  <li><strong>Đắp gạc lạnh</strong>: Thấm nước mát làm dịu cơn bốc hỏa, châm chích vùng má và trán.</li>
                  <li><strong>Hoạt chất cấp tốc</strong>: Thoa serum <strong>Panthenol (Vitamin B5 ≥ 5%)</strong> kết hợp <strong>Madecassoside (Chiết xuất rau má)</strong>.</li>
                </ul>
              </div>

              {/* Stage 2 */}
              <div style={{ background: '#fefce8', border: '1px solid #fef08a', borderRadius: '12px', padding: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <ShieldCheck size={16} style={{ color: '#ca8a04' }} />
                  <span style={{ fontSize: '13.5px', fontWeight: 800, color: '#854d0e' }}>
                    24 - 48 GIỜ: TÁI TẠO MÀNG LIPID SINH LÝ
                  </span>
                </div>
                <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '12.5px', color: '#713f12', lineHeight: 1.6 }}>
                  <li><strong>Bổ sung Ceramides</strong>: Thoa kem dưỡng chứa phức hợp <strong>Ceramide NP / AP / EOP</strong> theo tỷ lệ sinh lý 3:1:1:1.</li>
                  <li><strong>Cấp ẩm đa tầng</strong>: Bổ sung Hyaluronic Acid phân tử nhỏ để hút nước vào lớp biểu bì tổn thương.</li>
                  <li><strong>Sữa rửa mặt</strong>: Chuyển sang dạng gel/lotion không bọt pH 5.5, tuyệt đối không dùng sữa rửa mặt tạo bọt kiềm tính.</li>
                </ul>
              </div>

              {/* Stage 3 */}
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <CheckCircle2 size={16} style={{ color: '#16a34a' }} />
                  <span style={{ fontSize: '13.5px', fontWeight: 800, color: '#166534' }}>
                    48 - 72 GIỜ: KHÓA ẨM & ỔN ĐỊNH SINH THÁI DA
                  </span>
                </div>
                <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '12.5px', color: '#14532d', lineHeight: 1.6 }}>
                  <li><strong>Khóa ẩm màng dầu</strong>: Thoa 2 giọt <strong>Squalane thực vật</strong> (Comedogenic = 0) khóa ẩm tuyệt đối chống mất nước (TEWL).</li>
                  <li><strong>Chống nắng vật lý thuần</strong>: Dùng kem chống nắng Zinc Oxide phổ rộng, không cồn khô, không hương liệu.</li>
                  <li><strong>Theo dõi hồi phục</strong>: Khi da hết đỏ rát và không còn châm chích mới cân nhắc dùng lại routine cơ bản.</li>
                </ul>
              </div>
            </>
          )}

          {activeTab === 'actives' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {/* Should Use */}
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '14px' }}>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#166534', marginBottom: '8px' }}>
                  ✓ NÊN DÙNG (CỨU CÁNH)
                </div>
                <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: '#14532d', lineHeight: 1.65 }}>
                  <li><strong>Panthenol (B5 5%)</strong>: Kháng viêm, kích thích biểu mô hóa.</li>
                  <li><strong>Madecassoside (Rau má)</strong>: Giảm ban đỏ sau 2 giờ.</li>
                  <li><strong>Ceramide NP / EOP</strong>: Khôi phục màng lipid sinh học.</li>
                  <li><strong>Squalane thực vật</strong>: Mô phỏng bã nhờn người, không bí tắc.</li>
                  <li><strong>Snail Mucin 96%</strong>: Làm lành các rãnh nứt vi thể.</li>
                </ul>
              </div>

              {/* Must Avoid */}
              <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '12px', padding: '14px' }}>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#9f1239', marginBottom: '8px' }}>
                  ✕ TUYỆT ĐỐI TRÁNH
                </div>
                <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: '#4c0519', lineHeight: 1.65 }}>
                  <li><strong>Alcohol Denat (Cồn khô)</strong>: Gây khô rát, phá vỡ lipid.</li>
                  <li><strong>Hương liệu nhân tạo (Parfum)</strong>: Gây viêm da tiếp xúc.</li>
                  <li><strong>BHA / AHA (&gt; 0.5%)</strong>: Quá tải acid làm mỏng biểu bì.</li>
                  <li><strong>Retinol / Tretinoin</strong>: Kích thích bong tróc nghiêm trọng.</li>
                  <li><strong>Benzoyl Peroxide</strong>: Làm bất hoạt màng ẩm non trẻ.</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'warning' && (
            <div style={{ background: '#fef2f2', border: '1px solid #fee2e2', borderRadius: '12px', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#dc2626', fontWeight: 800, fontSize: '14px', marginBottom: '8px' }}>
                <AlertTriangle size={18} />
                Dấu Hiệu Cần Thăm Khám Bác Sĩ Chuyên Khoa Da Liễu
              </div>
              <p style={{ fontSize: '12.5px', color: '#7f1d1d', lineHeight: 1.6, margin: '0 0 10px 0' }}>
                Nếu sau 24 giờ áp dụng phác đồ mà bạn gặp phải một trong các triệu chứng sau:
              </p>
              <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '12px', color: '#991b1b', lineHeight: 1.6 }}>
                <li>Phù nề mí mắt, môi hoặc sưng húp nửa mặt.</li>
                <li>Mụn nước, bọng nước rỉ dịch màu vàng đục.</li>
                <li>Cảm giác ngứa ngáy dữ dội kèm sốt nhẹ hoặc nổi mề đay toàn thân.</li>
              </ul>
              <p style={{ fontSize: '12px', color: '#7f1d1d', marginTop: '10px' }}>
                Hãy tới ngay Bệnh viện Da liễu Trung ương hoặc gọi tổng đài y tế của sàn: <strong>1900 6868</strong> để được bác sĩ trực hỗ trợ khẩn cấp.
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
          <button
            onClick={handleDownloadPdf}
            style={{
              flex: 1,
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1.5px solid #cbd5e1',
              background: '#ffffff',
              color: '#334155',
              fontSize: '12.5px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}
          >
            <Download size={14} />
            Tải Tài Liệu PDF
          </button>
          <a
            href="tel:19006868"
            style={{
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1px solid #fecdd3',
              background: '#fff1f2',
              color: '#e11d48',
              fontSize: '12.5px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              textDecoration: 'none'
            }}
          >
            <PhoneCall size={14} />
            Hotline 1900 6868
          </a>
          <button
            onClick={onClose}
            style={{
              padding: '10px 20px',
              borderRadius: '10px',
              border: 'none',
              background: '#0f172a',
              color: '#ffffff',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Order Tracking Timeline Modal (Xem Lộ Trình Vận Đơn)
 */
export function OrderTrackingModal({ isOpen, onClose, onNavigateFullTracking, orderCode = 'ORD-882341' }) {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '480px',
          background: '#ffffff',
          borderRadius: '18px',
          padding: '24px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          animation: 'scaleUp 180ms ease'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                background: '#ecfdf5',
                color: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Truck size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '16.5px', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                Lộ Trình Vận Đơn Thời Gian Thực
              </h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0 0' }}>
                Mã vận đơn: <strong style={{ color: '#0f172a' }}>{orderCode}</strong>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Courier Badge */}
        <div
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            padding: '12px',
            marginBottom: '18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <div>
            <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Đơn vị vận chuyển</div>
            <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0f172a' }}>Aura Express (Hỏa Tốc 2H)</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Cam kết giao</div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#059669' }}>Hôm nay (Trong 2h)</div>
          </div>
        </div>

        {/* Timeline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative', paddingLeft: '24px' }}>
          <div style={{ position: 'absolute', left: '7px', top: '8px', bottom: '8px', width: '2px', background: '#cbd5e1' }} />

          {/* Step 1 */}
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: '-24px', top: '2px', width: '16px', height: '16px', borderRadius: '50%', background: '#059669', border: '3px solid #ffffff' }} />
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>Đang Giao Hàng Cho Khách</div>
            <div style={{ fontSize: '11.5px', color: '#64748b' }}>Bưu tá Nguyễn Văn T. (0988.xxx.123) đang cách bạn 1.2 km</div>
            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>10:35 - Hôm nay</div>
          </div>

          {/* Step 2 */}
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: '-24px', top: '2px', width: '16px', height: '16px', borderRadius: '50%', background: '#059669', border: '3px solid #ffffff' }} />
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#334155' }}>Đã Rời Kho Trung Chuyển Nội Thành</div>
            <div style={{ fontSize: '11.5px', color: '#64748b' }}>Kiện hàng mỹ phẩm đóng gói có túi khí chống sốc</div>
            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>09:50 - Hôm nay</div>
          </div>

          {/* Step 3 */}
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: '-24px', top: '2px', width: '16px', height: '16px', borderRadius: '50%', background: '#94a3b8', border: '3px solid #ffffff' }} />
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Shop Đã Bàn Giao Kiện Hàng</div>
            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>09:15 - Hôm nay</div>
          </div>

          {/* Step 4 */}
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: '-24px', top: '2px', width: '16px', height: '16px', borderRadius: '50%', background: '#94a3b8', border: '3px solid #ffffff' }} />
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Đặt Hàng Thành Công &amp; Bảo Vệ Thanh Toán</div>
            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>08:30 - Hôm nay</div>
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '22px' }}>
          {onNavigateFullTracking && (
            <button
              onClick={() => {
                onClose();
                onNavigateFullTracking();
              }}
              style={{
                flex: 1,
                padding: '11px',
                borderRadius: '10px',
                background: '#059669',
                color: '#ffffff',
                border: 'none',
                fontWeight: 700,
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                cursor: 'pointer'
              }}
            >
              Mở Trang Tra Cứu Toàn Diện →
            </button>
          )}
          <button
            onClick={onClose}
            style={{
              padding: '11px 18px',
              borderRadius: '10px',
              background: '#f1f5f9',
              color: '#334155',
              border: 'none',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer'
            }}
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Fallback Generic Action Modal (0% Màn Hình Trắng Guarantee)
 */
export function ActionFallbackModal({ isOpen, onClose, actionData }) {
  if (!isOpen || !actionData) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '440px',
          background: '#ffffff',
          borderRadius: '18px',
          padding: '24px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          animation: 'scaleUp 180ms ease'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: '#f1f5f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#0f172a'
              }}
            >
              <Sparkles size={18} />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, margin: 0, color: '#0f172a' }}>
              {actionData.label || 'Thông Tin Thao Tác'}
            </h3>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ fontSize: '13px', color: '#475569', lineHeight: 1.6, marginBottom: '20px' }}>
          {actionData.description ||
            `Thao tác "${actionData.label}" đã được hệ thống Aura Mall tiếp nhận và đồng bộ an toàn. Đội ngũ Chăm Sóc Khách Hàng hoặc hệ thống tự động sẽ hỗ trợ bạn theo đúng quy trình chuẩn Y khoa.`}
        </div>

        <button
          onClick={onClose}
          style={{
            width: '100%',
            padding: '11px',
            borderRadius: '10px',
            background: '#0f172a',
            color: '#ffffff',
            border: 'none',
            fontWeight: 700,
            fontSize: '13px',
            cursor: 'pointer'
          }}
        >
          Đã Hiểu & Đóng
        </button>
      </div>
    </div>
  );
}
