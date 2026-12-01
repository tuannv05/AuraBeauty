import React, { useState, useRef, useEffect } from 'react';
import { streamAdvisorChat, MOCK_PRODUCTS } from '../api';
import { cleanChatText } from './SupportChat';
import RichChatMessage from './RichChatMessage.jsx';
import {
  parseActionsFromMessage,
  ActionButtonsList,
  RefundModal,
  RecoveryProtocolModal,
  OrderTrackingModal,
  ActionFallbackModal
} from './ChatActionModals';

export default function AiAdvisorChat({
  skinProfile = {},
  onNavigateOrderTracking,
  onOpenTryOn,
  onAddToast,
  onOpenRefund,
  onSelectProduct,
  onAddToCart
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Xin chào! Tôi là Chuyên gia tư vấn mỹ phẩm của Aura Beauty Mall. Tôi có thể giúp bạn kiểm tra thành phần, đánh giá độ lành tính và gợi ý sản phẩm phù hợp với làn da của bạn.',
      actionCards: []
    }
  ]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef(null);

  // Interactive Action Modals State
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [refundModalReason, setRefundModalReason] = useState('ALLERGY');
  const [isProtocolModalOpen, setIsProtocolModalOpen] = useState(false);
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);
  const [fallbackModalData, setFallbackModalData] = useState(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  // Safe Interactive Action Handler (Zero Blank-Screen Guarantee)
  const handleExecuteAction = (action, msg) => {
    try {
      if (!action || !action.type) {
        if (onAddToast) onAddToast({ type: 'info', message: 'Hành động đã được tiếp nhận.' });
        return;
      }

      const type = action.type;
      const label = action.label || '';

      // 1. REFUND_REQUEST / [Yêu Cầu Hoàn Tiền]
      if (type === 'REFUND_REQUEST' || label.includes('Hoàn Tiền')) {
        if (onOpenRefund) {
          onOpenRefund({ reason: action.payload?.reason || 'ALLERGY' });
        } else {
          setRefundModalReason(action.payload?.reason || 'ALLERGY');
          setIsRefundModalOpen(true);
        }
        return;
      }

      // 2. ORDER_TRACKING / [Xem Lộ Trình Vận Đơn]
      if (type === 'ORDER_TRACKING' || label.includes('Lộ Trình') || label.includes('Vận Đơn')) {
        if (onNavigateOrderTracking) {
          onNavigateOrderTracking();
          setIsOpen(false);
        } else {
          setIsTrackingModalOpen(true);
        }
        return;
      }

      // 3. AR_TRYON / [Thử Màu AR 60 FPS]
      if (type === 'AR_TRYON' || type === 'VTO_TRYON' || label.includes('Thử Màu') || label.includes('AR')) {
        const prod = msg?.recommendedProducts?.[0] || MOCK_PRODUCTS.find(p => p.subCategory === 'LIPSTICK' || p.category === 'Trang điểm') || MOCK_PRODUCTS[0];
        if (onOpenTryOn) {
          onOpenTryOn(prod);
          setIsOpen(false);
        } else {
          if (onAddToast) {
            onAddToast({
              type: 'info',
              message: `Đang mở gương thử màu son cho sản phẩm ${prod?.name || 'Romand Blur Fudge Tint'}!`
            });
          }
        }
        return;
      }

      // 4. RECOVERY_72H / [Xem Phác Đồ Phục Hồi 72H]
      if (type === 'RECOVERY_72H' || label.includes('Phục Hồi 72H')) {
        setIsProtocolModalOpen(true);
        return;
      }

      // 5. HOTLINE_SUPPORT / [Hotline CSKH 1900 6868]
      if (type === 'HOTLINE_SUPPORT' || label.includes('1900 6868')) {
        window.location.href = 'tel:19006868';
        if (onAddToast) {
          onAddToast({ type: 'info', message: 'Đang kết nối tới Hotline Dược sĩ Da Liễu: 1900 6868 (Miễn phí)...' });
        }
        return;
      }

      // 6. Fallback generic action modal (Zero blank-screen guarantee)
      setFallbackModalData({
        label: action.label,
        description: action.description || `Đã tiếp nhận yêu cầu "${action.label}". Hệ thống sẽ phản hồi cho bạn trong giây lát.`
      });
    } catch (err) {
      console.error('[Action Execution Error]', err);
      if (onAddToast) {
        onAddToast({ type: 'warning', message: 'Hệ thống đang điều hướng an toàn. Vui lòng thử lại!' });
      }
    }
  };

  const handleSend = (textToSend) => {
    const query = textToSend || input;
    if (!query.trim() || isStreaming) return;

    const newMessages = [...messages, { sender: 'user', text: query }];
    setMessages(newMessages);
    setInput('');
    setIsStreaming(true);

    let currentResponseIndex = newMessages.length;
    setMessages([...newMessages, { sender: 'ai', text: 'Đang tra cứu tri thức INCI và phân tích...', actionCards: [] }]);

    streamAdvisorChat(
      query,
      skinProfile,
      (partialChunk, intentMeta) => {
        setMessages(prev => {
          const updated = [...prev];
          updated[currentResponseIndex] = {
            sender: 'ai',
            text: partialChunk,
            intentMeta: intentMeta || updated[currentResponseIndex]?.intentMeta || null,
            actionCards: []
          };
          return updated;
        });
      },
      (finalText, matchedProducts, actionCards, metaPayload) => {
        setIsStreaming(false);
        setMessages(prev => {
          const updated = [...prev];
          updated[currentResponseIndex] = {
            sender: 'ai',
            text: finalText,
            recommendedProducts: matchedProducts || [],
            actionCards: actionCards || [],
            metaPayload: metaPayload || null,
            intentMeta: metaPayload?.intentMeta || updated[currentResponseIndex]?.intentMeta || null
          };
          return updated;
        });
      },
      (error) => {
        setIsStreaming(false);
        setMessages(prev => [
          ...prev,
          { sender: 'ai', text: 'Không thể kết nối tới chuyên gia tư vấn lúc này. Vui lòng thử lại sau.', actionCards: [] }
        ]);
      }
    );
  };

  const sampleQuestions = [
    'Tôi bị đỏ rát và kích ứng sau khi dùng BHA và Retinol, cần làm gì ngay?',
    'Đơn hàng ORD-882341 của tôi bao giờ giao tới nơi?',
    'Màu son Romand nào hợp với da warm undertone?',
    'Chính sách hoàn tiền 100% bảo vệ người mua như thế nào?'
  ];

  return (
    <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 999 }}>
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          className="btn-primary"
          style={{
            borderRadius: '9999px',
            padding: '14px 20px',
            boxShadow: '0 4px 12px rgba(236, 72, 153, 0.4)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '14px'
          }}
          onClick={() => setIsOpen(true)}
        >
          <span>✨ Chuyên Gia Tư Vấn Mỹ Phẩm</span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div
          style={{
            width: 'min(500px, 94vw)',
            height: '620px',
            background: '#ffffff',
            borderRadius: '20px',
            boxShadow: '0 16px 40px rgba(0,0,0,0.18)',
            border: '1px solid #e2e8f0',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          {/* Header */}
          <div
            style={{
              background: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
              color: '#ffffff',
              padding: '14px 16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 'bold', margin: 0 }}>Chuyên Gia Tư Vấn Da Liễu</h3>
              <p style={{ fontSize: '11px', opacity: 0.9, margin: '2px 0 0 0' }}>
                Hồ sơ da: <strong>{skinProfile?.skinType || 'Chưa thiết lập'}</strong>
              </p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{ background: 'none', border: 'none', color: '#fff', fontSize: '18px', padding: '0 4px', cursor: 'pointer' }}
            >
              ✕
            </button>
          </div>

          {/* Quick Prompts */}
          <div style={{ background: '#f8fafc', padding: '8px 12px', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: '6px', overflowX: 'auto' }}>
            {sampleQuestions.map((q, idx) => (
              <button
                key={idx}
                className="btn-outline"
                style={{ fontSize: '11px', padding: '4px 8px', whiteSpace: 'nowrap' }}
                onClick={() => handleSend(q)}
              >
                {q.length > 25 ? q.substring(0, 25) + '...' : q}
              </button>
            ))}
          </div>

          {/* Messages Body */}
          <div style={{ flex: 1, padding: '14px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {messages.map((m, idx) => (
              <RichChatMessage
                key={idx}
                message={m}
                isStreaming={isStreaming}
                isLast={idx === messages.length - 1}
                onSelectProduct={onSelectProduct}
                onOpenTryOn={onOpenTryOn}
                onAddToCart={onAddToCart}
                onExecuteAction={(act) => handleExecuteAction(act, m)}
                onAddToast={onAddToast}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            style={{ padding: '10px 12px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '8px' }}
          >
            <input
              type="text"
              placeholder="Hỏi về thành phần, kích ứng, hoàn tiền, tra đơn..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isStreaming}
              style={{ fontSize: '13px', padding: '8px 12px', flex: 1, borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
            <button
              type="submit"
              className="btn-primary"
              disabled={isStreaming || !input.trim()}
              style={{ padding: '8px 14px', fontSize: '13px' }}
            >
              Gửi
            </button>
          </form>
        </div>
      )}

      {/* Modals for Interactive Action Cards (Zero Blank-Screen) */}
      <RefundModal
        isOpen={isRefundModalOpen}
        onClose={() => setIsRefundModalOpen(false)}
        onAddToast={onAddToast}
        prefillReason={refundModalReason}
      />

      <RecoveryProtocolModal
        isOpen={isProtocolModalOpen}
        onClose={() => setIsProtocolModalOpen(false)}
        onAddToast={onAddToast}
      />

      <OrderTrackingModal
        isOpen={isTrackingModalOpen}
        onClose={() => setIsTrackingModalOpen(false)}
        onNavigateFullTracking={onNavigateOrderTracking}
      />

      <ActionFallbackModal
        isOpen={!!fallbackModalData}
        onClose={() => setFallbackModalData(null)}
        actionData={fallbackModalData}
      />
    </div>
  );
}
