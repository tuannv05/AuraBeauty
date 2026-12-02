import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2, Copy, Clock, ArrowRight, ShieldCheck, ShoppingBag,
  ExternalLink, Check, AlertCircle, RefreshCw, Zap, Truck
} from 'lucide-react';
import { lookupOrder, expireOrderSimulation, getAuthHeaders } from '../api';

export default function OrderResultView({
  user,
  orderData,
  onNavigateTracking,
  onNavigateHome,
  onAddToast
}) {
  const [copiedField, setCopiedField] = useState(null);
  const [currentStatus, setCurrentStatus] = useState(orderData?.status || 'CONFIRMED');
  const [secondsLeft, setSecondsLeft] = useState(900); // 15 phút chuẩn nghiệp vụ
  const [isSimulating, setIsSimulating] = useState(false);

  const isMomo = orderData?.paymentMethod === 'MOMO';
  const isOnlinePayment = ['MOMO', 'QR', 'VIETQR', 'WALLET', 'CARD'].includes(orderData?.paymentMethod);

  const [bankInfo, setBankInfo] = useState(null);
  const [qrError, setQrError] = useState(false);
  const [qrAttempt, setQrAttempt] = useState(0);
  useEffect(() => {
    if (currentStatus !== 'PENDING_PAYMENT' || !orderData?.orderId || !isOnlinePayment) return;
    const controller = new AbortController();
    const params = new URLSearchParams({ gateway: isMomo ? 'MOMO' : 'VIETQR', amount: orderData.totalAmount });
    setQrError(false);
    fetch('/api/payments/' + orderData.orderId + '/escrow-qr?' + params, {
      headers: getAuthHeaders(user), signal: controller.signal
    }).then(async response => {
      if (!response.ok) throw new Error();
      const { data } = await response.json();
      if (!data?.qrUrl) throw new Error();
      setBankInfo(data);
    }).catch(() => { if (!controller.signal.aborted) setQrError(true); });
    return () => controller.abort();
  }, [orderData, currentStatus, isMomo, isOnlinePayment, user, qrAttempt]);

  // Bộ đếm ngược 15 phút cho đơn hàng chờ thanh toán
  useEffect(() => {
    if (currentStatus !== 'PENDING_PAYMENT') return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleExpireOrder();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [currentStatus]);

  const handleExpireOrder = async () => {
    if (orderData?.orderId) {
      try {
        const order = await expireOrderSimulation(orderData.orderId, user);
        setCurrentStatus(order.status);
      } catch {
        onAddToast?.({ type: 'error', message: 'Chưa xác nhận được trạng thái hết hạn.' });
        return;
      }
      if (onAddToast) {
        onAddToast({
          type: 'error',
          message: 'Đơn hàng đã hết hạn thanh toán (15 phút). Hệ thống đã tự động hủy và giải phóng tồn kho.'
        });
      }
    }
  };

  const handleSimulatePaymentWebhook = async () => {
    setIsSimulating(true);
    try {
      const result = await lookupOrder(orderData?.orderId, orderData?.phone || orderData?.recipientPhone, user);
      if (!result.success) throw new Error(result.message);
      setCurrentStatus(result.data.status);
      if (onAddToast) {
        onAddToast({
          type: 'success',
          message: 'Trạng thái đơn hàng từ hệ thống: ' + result.data.status
        });
      }
    } catch (err) {
      if (onAddToast) {
        onAddToast({ type: 'error', message: err.message || 'Chưa kiểm tra được thanh toán. Vui lòng thử lại.' });
      }
    } finally {
      setIsSimulating(false);
    }
  };

  if (!orderData?.orderId) return <div className="container"><p>Hãy tra cứu bằng mã đơn để xem thông tin đã lưu.</p><button className="btn-pill-primary" onClick={() => onNavigateTracking('', '')}>Tra cứu đơn hàng</button></div>;

  const formatCountdown = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleCopy = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    if (onAddToast) {
      onAddToast({ type: 'success', message: `Đã sao chép ${fieldName} vào bộ nhớ tạm!` });
    }
    setTimeout(() => setCopiedField(null), 2500);
  };

  return (
    <div style={{ maxWidth: '780px', margin: '32px auto', paddingBottom: '60px' }}>
      {/* 1. Main Status Card */}
      <div className="squircle-card" style={{ padding: '40px 32px', textAlign: 'center', marginBottom: '24px' }}>
        
        {/* TRẠNG THÁI 1: PENDING_PAYMENT (Chờ thanh toán MoMo / VietQR) */}
        {currentStatus === 'PENDING_PAYMENT' && (
          <>
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                background: '#fef3c7',
                color: '#d97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
                animation: 'scaleUp 300ms ease'
              }}
            >
              <Clock size={40} />
            </div>

            <div style={{ display: 'inline-block', background: '#fef3c7', color: '#92400e', fontSize: '11px', fontWeight: 800, padding: '4px 12px', borderRadius: '9999px', marginBottom: '8px', letterSpacing: '0.04em' }}>
              TRẠNG THÁI: PENDING_PAYMENT (CHỜ THANH TOÁN)
            </div>

            <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '8px', color: '#0f172a' }}>
              Đơn Hàng Đang Chờ Ký Quỹ Thanh Toán
            </h2>
            <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', maxWidth: '580px', margin: '0 auto 20px', lineHeight: 1.6 }}>
              Hệ thống đang giữ hàng riêng cho bạn. Vui lòng quét mã QR bên dưới để chuyển tiền vào <strong>Tài khoản Bảo vệ Người Mua của Aura Mall</strong> trong vòng <strong>15 phút</strong>. Sàn chỉ chuyển tiền cho người bán sau khi bạn nhận hàng thành công.
            </p>

            {/* Countdown timer pill */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#fee2e2',
                color: '#991b1b',
                padding: '8px 18px',
                borderRadius: '9999px',
                fontSize: '13px',
                fontWeight: 750,
                marginBottom: '24px',
                border: '1px solid #fecaca'
              }}
            >
              <Clock size={16} />
              Thời gian giữ đơn còn lại: <span style={{ fontSize: '16px', fontFamily: 'monospace' }}>{formatCountdown(secondsLeft)}</span>
            </div>
          </>
        )}

        {/* TRẠNG THÁI 2: EXPIRED (Hết hạn thanh toán) */}
        {currentStatus === 'EXPIRED' && (
          <>
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                background: '#fee2e2',
                color: '#dc2626',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px'
              }}
            >
              <AlertCircle size={40} />
            </div>

            <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '8px', color: '#b91c1c' }}>
              Đơn Hàng Đã Hết Hạn Thanh Toán
            </h2>
            <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', maxWidth: '520px', margin: '0 auto 24px', lineHeight: 1.6 }}>
              Đã quá 15 phút mà hệ thống chưa nhận được tiền thanh toán. Đơn hàng đã tự động bị hủy và hoàn trả số lượng hàng vào kho để phục vụ khách hàng khác.
            </p>
          </>
        )}

        {/* TRẠNG THÁI 3: CONFIRMED / PAID (Đã đặt hàng thành công / Đã thanh toán) */}
        {['CREATED', 'CONFIRMED', 'PAID'].includes(currentStatus) && (
          <>
            <div
              style={{
                position: 'relative',
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #ecfdf5 0%, #fef9ee 100%)',
                border: '1.5px solid rgba(197, 160, 89, 0.45)',
                color: '#10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 18px',
                boxShadow: '0 10px 28px rgba(16, 185, 129, 0.18)'
              }}
            >
              {/* Animated SVG Stroke Checkmark */}
              <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <motion.circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="#C5A059"
                  strokeWidth="1.4"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.7 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.path
                  d="M7.5 12.5L10.5 15.5L16.5 9"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
              {/* Subtle Champagne Gold Celebration Sparkles */}
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => {
                const rad = (deg * Math.PI) / 180;
                const dist = idx % 2 === 0 ? 52 : 44;
                return (
                  <motion.span
                    key={deg}
                    aria-hidden="true"
                    initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                    animate={{
                      x: Math.cos(rad) * dist,
                      y: Math.sin(rad) * dist,
                      scale: [0, 1.15, 0],
                      opacity: [1, 0.9, 0]
                    }}
                    transition={{ duration: 1.15, delay: 0.2 + idx * 0.03, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                      position: 'absolute',
                      width: idx % 2 === 0 ? '6px' : '4.5px',
                      height: idx % 2 === 0 ? '6px' : '4.5px',
                      borderRadius: '50%',
                      background: idx % 2 === 0 ? '#D4AF37' : '#E56B85',
                      pointerEvents: 'none'
                    }}
                  />
                );
              })}
            </div>

            <h2 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '8px' }}>
              {isOnlinePayment ? 'Thanh Toán & Đặt Hàng Thành Công!' : 'Đặt Hàng Thành Công!'}
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', maxWidth: '520px', margin: '0 auto 20px' }}>
              {isOnlinePayment
                ? 'Tiền đã được ký quỹ an toàn vào tài khoản Sàn/Shop. Gian hàng đã nhận được thông báo và đang tiến hành đóng gói hàng giao cho bạn.'
                : 'Đơn hàng đã được ghi nhận. Bạn có thể dùng mã bên dưới để tra cứu trạng thái.'}
            </p>
          </>
        )}

        {/* Order ID with Copy button */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '12px',
            background: 'var(--canvas-soft)',
            padding: '10px 20px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--hairline)',
            marginBottom: '28px'
          }}
        >
          <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Mã đơn hàng:</span>
          <strong style={{ fontSize: '16px', letterSpacing: '0.05em' }}>{orderData?.orderId}</strong>
          <button
            onClick={() => handleCopy(orderData?.orderId, 'Mã đơn')}
            style={{ color: 'var(--accent)', display: 'flex', padding: '2px', background: 'none', border: 'none', cursor: 'pointer' }}
            title="Sao chép"
          >
            {copiedField === 'Mã đơn' ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>

        {/* QR Escrow Section (Hiển thị khi PENDING_PAYMENT hoặc phương thức online) */}
        {currentStatus === 'PENDING_PAYMENT' && !bankInfo && (qrError ? <button onClick={() => setQrAttempt(n => n + 1)}>Thử tải lại mã thanh toán</button> : <p>Đang tải mã thanh toán…</p>)}
        {currentStatus === 'PENDING_PAYMENT' && isOnlinePayment && bankInfo && (
          <div
            style={{
              background: isMomo ? '#fdf2f8' : '#f0fdf4',
              border: `1.5px solid ${isMomo ? '#fbcfe8' : '#bbf7d0'}`,
              borderRadius: 'var(--radius-md)',
              padding: '24px',
              textAlign: 'left',
              marginBottom: '28px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '20px' }}>{isMomo ? '💖' : '📱'}</span>
                <h4 style={{ fontSize: '16px', fontWeight: 700, color: isMomo ? '#be185d' : '#166534' }}>
                  {isMomo ? 'Quét Mã QR Ví MoMo (Ký Quỹ Đơn Hàng)' : 'Chuyển Khoản Ngân Hàng VietQR 24/7 (Ký Quỹ Sàn)'}
                </h4>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748b' }}>
                <ShieldCheck size={14} style={{ color: '#10b981' }} /> Bảo hiểm giao dịch 100%
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', alignItems: 'center' }}>
              {/* Dynamic QR image */}
              <div style={{ textAlign: 'center' }}>
                <img
                  src={bankInfo.qrUrl}
                  alt="Mã QR Ký Quỹ"
                  style={{
                    width: '180px',
                    height: '180px',
                    borderRadius: '12px',
                    border: `1px solid ${isMomo ? '#f472b6' : '#86efac'}`,
                    boxShadow: 'var(--shadow-sm)',
                    margin: '0 auto',
                    background: '#ffffff'
                  }}
                />
                <p style={{ fontSize: '11px', color: isMomo ? '#be185d' : '#166534', marginTop: '6px', fontWeight: 600 }}>
                  {isMomo ? 'Mở app MoMo quét mã thanh toán' : 'Mở app Ngân hàng bất kỳ để quét QR'}
                </p>
              </div>

              {/* Bank Details Table */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
                <div>
                  <span style={{ color: '#4b5563', fontSize: '12px' }}>Tài khoản ký quỹ:</span>
                  <p style={{ fontWeight: 650, margin: '2px 0 0' }}>{bankInfo.bankName}</p>
                </div>

                <div>
                  <span style={{ color: '#4b5563', fontSize: '12px' }}>Chủ tài khoản thụ hưởng:</span>
                  <p style={{ fontWeight: 700, margin: '2px 0 0', color: '#0f172a', fontSize: '12.5px' }}>
                    {bankInfo.accountName}
                  </p>
                </div>

                <div>
                  <span style={{ color: '#4b5563', fontSize: '12px' }}>Số tài khoản / Số ví MoMo:</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                    <strong style={{ fontSize: '15px', color: isMomo ? '#db2777' : '#0f172a' }}>
                      {bankInfo.accountNumber}
                    </strong>
                    <button
                      onClick={() => handleCopy(bankInfo.accountNumber, 'Số tài khoản')}
                      style={{ color: '#0066ff', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                    >
                      <Copy size={13} />
                    </button>
                  </div>
                </div>

                <div>
                  <span style={{ color: '#4b5563', fontSize: '12px' }}>Số tiền chính xác cần chuyển:</span>
                  <p style={{ fontSize: '17px', fontWeight: 850, color: isMomo ? '#e11d48' : '#15803d', margin: '2px 0 0' }}>
                    {(orderData?.totalAmount ?? 0).toLocaleString('vi-VN')} đ
                  </p>
                </div>

                <div>
                  <span style={{ color: '#4b5563', fontSize: '12px' }}>Nội dung chuyển tiền (Bắt buộc giữ nguyên):</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                    <code style={{ background: isMomo ? '#fce7f3' : '#dcfce7', color: isMomo ? '#9d174d' : '#14532d', padding: '2px 8px', borderRadius: '4px', fontWeight: 700 }}>
                      {bankInfo.transferContent || 'AURA ' + orderData?.orderId}
                    </code>
                    <button
                      onClick={() => handleCopy(bankInfo.transferContent || 'AURA ' + orderData?.orderId, 'Nội dung')}
                      style={{ color: '#0066ff', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                    >
                      <Copy size={13} />
                    </button>
                  </div>
                </div>

                {/* Refresh the status confirmed by the server */}
                <button
                  onClick={handleSimulatePaymentWebhook}
                  disabled={isSimulating}
                  style={{
                    background: isMomo ? 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)' : '#15803d',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: 'var(--radius-full)',
                    padding: '10px 18px',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    marginTop: '8px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}
                >
                  <Zap size={14} />
                  {isSimulating ? 'Đang kiểm tra...' : 'Kiểm tra trạng thái thanh toán'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Multi-Vendor Split Order Parcels Breakdown (Microservices Saga Choreography) */}
        {orderData?.subOrders && orderData.subOrders.length > 0 && (
          <div style={{ textAlign: 'left', borderTop: '1px solid var(--hairline)', paddingTop: '20px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <h4 style={{ fontSize: '14.5px', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Truck size={16} style={{ color: '#C5A059' }} />
                Chi Tiết Đơn Hàng Theo Gian Hàng
              </h4>
              <span style={{ fontSize: '11px', background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', padding: '2px 8px', borderRadius: '9999px', fontWeight: 650 }}>
                {orderData.subOrders.length} kiện hàng độc lập
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {orderData.subOrders.map((sub, sIdx) => (
                <div
                  key={sub.subOrderId || sIdx}
                  style={{
                    background: '#FAF9F6',
                    border: '1px solid rgba(197, 160, 89, 0.22)',
                    borderRadius: '12px',
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontFamily: 'monospace', fontWeight: 800, color: '#C5A059', fontSize: '13px' }}>
                        {sub.subOrderId}
                      </span>
                      <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#1C1815' }}>
                        • {sub.shopName}
                      </span>
                    </div>
                    <p style={{ margin: '3px 0 0', fontSize: '11.5px', color: '#756B61' }}>
                      {sub.items?.length || 0} sản phẩm {sub.trackingNumber && '· ' + sub.trackingNumber}
                    </p>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '13.5px', fontWeight: 800, color: '#1C1815' }} className="tabular-nums">
                      {(sub.subTotal || 0).toLocaleString('vi-VN')} đ
                    </span>
                    <span style={{ display: 'block', fontSize: '10.5px', color: '#10B981', fontWeight: 600 }}>
                      ✓ Đã giữ sản phẩm tại kho
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Order Details Briefing */}
        <div style={{ textAlign: 'left', borderTop: '1px solid var(--hairline)', paddingTop: '20px', marginBottom: '28px' }}>
          <h4 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '12px' }}>Thông Tin Giao Hàng & Đơn Vị Vận Chuyển</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', fontSize: '13px' }}>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Người nhận:</span>
              <p style={{ fontWeight: 600 }}>{orderData?.recipientName || 'Khách Hàng'} ({orderData?.phone || orderData?.recipientPhone})</p>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Địa chỉ nhận hàng:</span>
              <p style={{ fontWeight: 600 }}>{orderData?.shippingAddress || 'TP. Hồ Chí Minh'}</p>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Phương thức thanh toán:</span>
              <p style={{ fontWeight: 600, color: currentStatus === 'PENDING_PAYMENT' ? '#d97706' : '#10b981' }}>
                {isMomo ? 'Ví MoMo (Ký quỹ sàn)' : orderData?.paymentMethod === 'QR' ? 'VietQR Tự Động (Ký quỹ)' : orderData?.paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng (COD)' : orderData?.paymentMethod}
              </p>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Mã vận đơn:</span>
              <p style={{ fontWeight: 600, color: 'var(--accent)' }}>{orderData?.trackingNumber || 'Chưa cấp'}</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <button
            onClick={() => onNavigateTracking(orderData?.orderId, orderData?.phone)}
            className="btn-pill-outline"
            style={{ padding: '12px 28px', fontSize: '14px' }}
          >
            📦 Theo dõi lộ trình đơn hàng
          </button>
          <button
            onClick={onNavigateHome}
            className="btn-pill-primary"
            style={{ padding: '12px 28px', fontSize: '14px' }}
          >
            Tiếp tục mua sắm <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
