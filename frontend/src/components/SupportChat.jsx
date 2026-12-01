import React, { useState, useRef, useEffect } from 'react';
import {
  MessageCircle,
  X,
  Send,
  Bot,
  User,
  Sparkles,
  RefreshCw,
  RotateCcw,
  PhoneCall,
  ShoppingBag,
  Truck,
  Eye,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Star,
  Scale,
  Network,
  Calendar
} from 'lucide-react';
import { streamAdvisorChat, getMatchedProductsForQuery, MOCK_PRODUCTS } from '../api';
import ProductChatCard from './ProductChatCard.jsx';
import { extractProductsFromMessage } from '../utils/productExtractor.js';
import {
  parseActionsFromMessage,
  stripActionTags,
  ActionButtonsList,
  RefundModal,
  RecoveryProtocolModal,
  OrderTrackingModal,
  ActionFallbackModal
} from './ChatActionModals';

function formatPrice(number) {
  if (!number) return '0 ₫';
  return number.toLocaleString('vi-VN') + ' ₫';
}

export function cleanChatText(text) {
  if (!text) return '';
  const stripped = stripActionTags(text);
  return stripped
    // 1. Common LaTeX arrow symbols with or without $ and backslashes
    .replace(/\\?\$?\\rightarrow\$?/g, ' → ')
    .replace(/\\?\$?\\Rightarrow\$?/g, ' ⇒ ')
    .replace(/\\?\$?\\to\$?/g, ' → ')
    .replace(/\\?\$?\\leftarrow\$?/g, ' ← ')
    .replace(/\\?\$?\\leftrightarrow\$?/g, ' ↔ ')
    // 2. Math comparison and operator symbols
    .replace(/\\?\$?\\approx\$?/g, ' ≈ ')
    .replace(/\\?\$?\\le\$?/g, ' ≤ ')
    .replace(/\\?\$?\\ge\$?/g, ' ≥ ')
    .replace(/\\?\$?\\pm\$?/g, ' ± ')
    .replace(/\\?\$?\\times\$?/g, ' × ')
    .replace(/\\?\$?\\cdot\$?/g, ' · ')
    // 3. Remove inline LaTeX math markers $...$ around words or expressions
    .replace(/\$([^\$]+)\$/g, (_, inner) => {
      return inner
        .replace(/\\circ/g, '°')
        .replace(/\\degree/g, '°')
        .replace(/\^\{?\\circ\}?/g, '°')
        .replace(/\\rightarrow/g, ' → ')
        .replace(/\\/g, '');
    })
    // 4. Strip stray dollar signs
    .replace(/\$/g, '')
    // 5. Clean up multiple spaces around arrows
    .replace(/\s{2,}→/g, ' →')
    .replace(/→\s{2,}/g, '→ ');
}

function formatMessageContent(rawText, isAi) {
  if (!rawText) return null;
  const cleanedText = cleanChatText(rawText);
  const lines = cleanedText.split('\n');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', wordBreak: 'break-word' }}>
      {lines.map((line, lIdx) => {
        const trimmed = line.trim();

        // 1. Dòng trống -> tạo khoảng cách ngắt đoạn thoáng đãng
        if (!trimmed) {
          return <div key={lIdx} style={{ height: '6px' }} />;
        }

        // 2. Dòng phân cách ---
        if (trimmed === '---' || trimmed === '***') {
          return <hr key={lIdx} style={{ border: 'none', borderTop: '1px dashed #e2e8f0', margin: '8px 0' }} />;
        }

        // Process **bold** emphasis
        const parts = line.split(/(\*\*.*?\*\*)/g);
        const formattedParts = parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong
                key={pIdx}
                style={{
                  color: isAi ? '#0f172a' : '#ffffff',
                  fontWeight: 750,
                  background: isAi ? 'rgba(236, 72, 153, 0.08)' : 'transparent',
                  padding: isAi ? '1px 4px' : '0',
                  borderRadius: '4px'
                }}
              >
                {part.slice(2, -2)}
              </strong>
            );
          }
          return part;
        });

        // 3. Tiêu đề mục lớn: ví dụ "1. 🩺...", "### ...", "☀️ Buổi Sáng", "🌙 Buổi Tối", "🔬 Hoạt chất"
        if (/^\s*(\d+\.\s*[🔬🩺🛍️📦⚡🎁🔄💯⚖️🏪📋🚀💰🌿💧✨🌟💳🏧🎟️💡]|###|☀️|🌙|🔬|⏰|🛡️)/.test(trimmed)) {
          return (
            <div
              key={lIdx}
              style={{
                fontSize: '13.5px',
                fontWeight: 800,
                color: isAi ? '#be185d' : '#ffffff',
                marginTop: '10px',
                marginBottom: '4px',
                paddingBottom: '3px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              {formattedParts}
            </div>
          );
        }

        // 4. Hộp Callout / Ghi chú / Lời khuyên / Cảnh báo: ví dụ "💡 *Lời khuyên*:" hoặc "⚠️ *Lưu ý*:"
        if (trimmed.startsWith('💡') || trimmed.startsWith('⚠️') || trimmed.startsWith('👉') || trimmed.startsWith('🛡️')) {
          return (
            <div
              key={lIdx}
              style={{
                marginTop: '8px',
                marginBottom: '6px',
                padding: '9px 12px',
                background: trimmed.startsWith('⚠️') ? '#fff1f2' : trimmed.startsWith('💡') ? '#fefce8' : '#f0fdf4',
                border: trimmed.startsWith('⚠️') ? '1px solid #fecdd3' : trimmed.startsWith('💡') ? '1px solid #fef08a' : '1px solid #bbf7d0',
                borderRadius: '10px',
                fontSize: '12.5px',
                lineHeight: 1.55,
                color: '#334155'
              }}
            >
              {formattedParts}
            </div>
          );
        }

        // 5. Danh sách gạch đầu dòng bullet (• hoặc - hoặc *)
        if (trimmed.startsWith('- ') || trimmed.startsWith('• ') || trimmed.startsWith('* ')) {
          return (
            <div
              key={lIdx}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                paddingLeft: '6px',
                marginBottom: '3px',
                fontSize: '13px',
                lineHeight: 1.55
              }}
            >
              <span
                style={{
                  color: isAi ? '#ec4899' : '#ffffff',
                  fontSize: '11px',
                  lineHeight: '1.8',
                  flexShrink: 0
                }}
              >
                ●
              </span>
              <div style={{ flex: 1 }}>{formattedParts}</div>
            </div>
          );
        }

        // 6. Danh sách có đánh số 1. 2. 3.
        if (/^\s*\d+\.\s/.test(trimmed)) {
          return (
            <div
              key={lIdx}
              style={{
                paddingLeft: '8px',
                marginBottom: '3px',
                fontSize: '13px',
                lineHeight: 1.55
              }}
            >
              {formattedParts}
            </div>
          );
        }

        // 7. Dòng bình thường
        return (
          <div
            key={lIdx}
            style={{
              fontSize: '13px',
              lineHeight: 1.55,
              color: isAi ? '#1e293b' : '#ffffff',
              marginBottom: '2px'
            }}
          >
            {formattedParts}
          </div>
        );
      })}
    </div>
  );
}

export const SUGGESTION_CATEGORIES = [
  { id: 'popular', name: '🔥 Phổ biến' },
  { id: 'acne', name: '🌿 Mụn & Kiềm dầu' },
  { id: 'hydration', name: '💧 Cấp ẩm & Phục hồi' },
  { id: 'antiaging', name: '✨ Trẻ hóa & Nám' },
  { id: 'sunscreen', name: '☀️ Kem chống nắng' },
  { id: 'makeup', name: '💄 Son & Trang điểm' },
  { id: 'orders', name: '📦 Đơn hàng & Đổi trả' },
  { id: 'vouchers', name: '🎟️ Voucher & Mở Shop' }
];

export const SUGGESTION_ITEMS = {
  popular: [
    { label: '🌿 Routine da dầu mụn bã nhờn', prompt: '🌿 Routine da dầu mụn bã nhờn' },
    { label: '💧 Phục hồi da khô thiếu nước', prompt: '💧 Phục hồi da khô thiếu nước' },
    { label: '☀️ Kem chống nắng kiềm dầu', prompt: '☀️ Kem chống nắng kiềm dầu' },
    { label: '📦 Hướng dẫn tra cứu đơn hàng', prompt: '📦 Hướng dẫn tra cứu đơn hàng' },
    { label: '🛡️ Đổi trả 7 ngày & Đền 200%', prompt: '🛡️ Đổi trả 7 ngày & Đền 200%' },
    { label: '🎟️ Áp voucher kép Shop + Sàn', prompt: '🎟️ Áp voucher kép Shop + Sàn' }
  ],
  acne: [
    { label: '🧪 Kết hợp BHA và Niacinamide', prompt: '🧪 Kết hợp BHA và Niacinamide' },
    { label: '🧼 Sữa rửa mặt pH 5.5 da mụn', prompt: '🧼 Sữa rửa mặt pH 5.5 da mụn' },
    { label: '🎯 Giảm mụn viêm sưng không thâm', prompt: '🎯 Giảm mụn viêm sưng không thâm' },
    { label: '🌿 Routine kiềm dầu mùa hè', prompt: '🌿 Routine kiềm dầu mùa hè' }
  ],
  hydration: [
    { label: '🌸 Phục hồi da sau peel / treatment', prompt: '🌸 Phục hồi da sau peel / treatment' },
    { label: '🐌 Tinh chất ốc sên Cosrx Snail 96', prompt: '🐌 Tinh chất ốc sên Cosrx Snail 96' },
    { label: '💧 Serum Hyaluronic Acid đa tầng', prompt: '💧 Serum Hyaluronic Acid đa tầng' },
    { label: '🛡️ Tác dụng của Ceramide và B5', prompt: '🛡️ Tác dụng của Ceramide và B5' }
  ],
  antiaging: [
    { label: '✨ Dùng Retinol cho người mới', prompt: '✨ Dùng Retinol cho người mới' },
    { label: '🌟 Mờ nám tàn nhang & Arbutin', prompt: '🌟 Mờ nám tàn nhang & Arbutin' },
    { label: '🍊 Dùng Vitamin C buổi sáng', prompt: '🍊 Dùng Vitamin C buổi sáng' },
    { label: '⏳ Chống lão hóa sớm tuổi 25+', prompt: '⏳ Chống lão hóa sớm tuổi 25+' }
  ],
  sunscreen: [
    { label: '☀️ Kem chống nắng Anessa vàng', prompt: '☀️ Kem chống nắng Anessa vàng' },
    { label: '🧴 Quy tắc thoa 2 ngón tay', prompt: '🧴 Quy tắc thoa 2 ngón tay' },
    { label: '🔄 Cách bôi lại KCN trong ngày', prompt: '🔄 Cách bôi lại KCN trong ngày' }
  ],
  makeup: [
    { label: '💄 Son kem lì Romand Blur Fudge', prompt: '💄 Son kem lì Romand Blur Fudge' },
    { label: '💋 Bí quyết đánh son mịn như nhung', prompt: '💋 Bí quyết đánh son mịn như nhung' },
    { label: '✨ Tẩy trang sạch sâu ngừa mụn ẩn', prompt: '✨ Tẩy trang sạch sâu ngừa mụn ẩn' }
  ],
  orders: [
    { label: '📦 Tra cứu hành trình vận chuyển', prompt: '📦 Tra cứu hành trình vận chuyển' },
    { label: '🛡️ Bảo hành chính hãng đền 200%', prompt: '🛡️ Bảo hành chính hãng đền 200%' },
    { label: '🚚 Phí ship & Giao hỏa tốc 2h', prompt: '🚚 Phí ship & Giao hỏa tốc 2h' },
    { label: '❌ Cách hủy đơn & Hoàn tiền', prompt: '❌ Cách hủy đơn & Hoàn tiền' }
  ],
  vouchers: [
    { label: '🎟️ Cách áp dụng Voucher kép', prompt: '🎟️ Cách áp dụng Voucher kép' },
    { label: '🏪 Đăng ký mở gian hàng Official Mall', prompt: '🏪 Đăng ký mở gian hàng Official Mall' },
    { label: '📜 Giấy công bố mỹ phẩm CBMP', prompt: '📜 Giấy công bố mỹ phẩm CBMP' },
    { label: '📞 Kết nối Hotline CSKH 1900 6868', prompt: '📞 Kết nối Hotline CSKH 1900 6868' }
  ]
};

function getFollowUpChips(aiText) {
  if (!aiText) return [];
  const text = aiText.toLowerCase();
  if (text.includes('mụn') || text.includes('bha') || text.includes('salicylic') || text.includes('niacinamide')) {
    return [
      { label: '🧪 BHA kết hợp Niacinamide thế nào?', prompt: '🧪 BHA kết hợp Niacinamide thế nào?' },
      { label: '🧼 Sữa rửa mặt pH 5.5 da mụn', prompt: '🧼 Sữa rửa mặt pH 5.5 da mụn' },
      { label: '☀️ Kem chống nắng kiềm dầu quang phổ rộng', prompt: '☀️ Kem chống nắng kiềm dầu quang phổ rộng' }
    ];
  }
  if (text.includes('retinol') || text.includes('lão hóa') || text.includes('nếp nhăn') || text.includes('trắng da') || text.includes('nám')) {
    return [
      { label: '💧 Phục hồi da khi dùng Retinol', prompt: '💧 Phục hồi da khi dùng Retinol' },
      { label: '🍊 Dùng Vitamin C sáng hay tối?', prompt: '🍊 Dùng Vitamin C sáng hay tối?' },
      { label: '☀️ Kem chống nắng Anessa SPF50+', prompt: '☀️ Kem chống nắng Anessa SPF50+' }
    ];
  }
  if (text.includes('ẩm') || text.includes('khô') || text.includes('phục hồi') || text.includes('ceramide') || text.includes('ốc sên')) {
    return [
      { label: '🐌 Tinh chất ốc sên Cosrx Snail 96', prompt: '🐌 Tinh chất ốc sên Cosrx Snail 96' },
      { label: '🧴 Quy tắc bôi kem chống nắng 2 ngón tay', prompt: '🧴 Quy tắc bôi kem chống nắng 2 ngón tay' },
      { label: '💄 Son kem lì Romand Blur Fudge', prompt: '💄 Son kem lì Romand Blur Fudge' }
    ];
  }
  if (text.includes('đơn hàng') || text.includes('đổi trả') || text.includes('vận chuyển') || text.includes('ship') || text.includes('voucher')) {
    return [
      { label: '🎟️ Hướng dẫn săn Voucher kép', prompt: '🎟️ Hướng dẫn săn Voucher kép' },
      { label: '📞 Hotline CSKH 1900 6868', prompt: '📞 Hotline CSKH 1900 6868' },
      { label: '🏪 Hướng dẫn mở shop Official Mall', prompt: '🏪 Hướng dẫn mở shop Official Mall' }
    ];
  }
  return [
    { label: '🌿 Routine da dầu mụn bã nhờn', prompt: '🌿 Routine da dầu mụn bã nhờn' },
    { label: '💧 Routine cấp ẩm phục hồi da', prompt: '💧 Routine cấp ẩm phục hồi da' },
    { label: '📦 Tra cứu đơn hàng của tôi', prompt: '📦 Tra cứu đơn hàng của tôi' }
  ];
}

export default function SupportChat({
  skinProfile,
  user,
  onSelectProduct,
  onNavigateOrderTracking,
  onNavigateCatalog,
  onNavigateSeller,
  onOpenTryOn,
  onAddToast,
  onOpenRefund,
  onAddToCart,
  onOpenAuthModal,
  hideFloatingTrigger = false
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(1);
  const [showPreview, setShowPreview] = useState(true);
  const [inputMessage, setInputMessage] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [activeCategory, setActiveCategory] = useState('popular');

  // Listen to global open events
  useEffect(() => {
    const handleGlobalOpen = () => {
      setIsOpen(true);
      setShowPreview(false);
    };
    const handleGlobalOpenAdvisor = () => {
      setIsOpen(true);
      setShowPreview(false);
      setActiveTab('advisor');
    };
    window.addEventListener('aura:open-chat', handleGlobalOpen);
    window.addEventListener('aura:open-ai-advisor', handleGlobalOpenAdvisor);
    return () => {
      window.removeEventListener('aura:open-chat', handleGlobalOpen);
      window.removeEventListener('aura:open-ai-advisor', handleGlobalOpenAdvisor);
    };
  }, []);

  // Interactive Action Modals State
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [refundModalReason, setRefundModalReason] = useState('ALLERGY');
  const [isProtocolModalOpen, setIsProtocolModalOpen] = useState(false);
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);
  const [fallbackModalData, setFallbackModalData] = useState(null);

  // Initial welcome greeting with preloaded bestsellers
  const initialGreeting = {
    id: 'msg-welcome',
    sender: 'ai',
    time: 'Vừa xong',
    text: `✨ **Xin chào ${user?.name ? user.name : 'bạn'}!** Tôi là **Chuyên Gia Da Liễu & CSKH của Aura Beauty Mall**.

Tôi sẵn sàng hỗ trợ bạn chu đáo 24/7 với dữ liệu chuẩn y khoa:
• **Bắt bệnh & xây dựng Routine**: Chẩn đoán theo loại da và thành phần INCI an toàn.
• **Gợi ý mỹ phẩm chính hãng**: Sản phẩm có Số công bố mỹ phẩm (CBMP) từ Bộ Y Tế.
• **Chính sách đổi trả 7 ngày**: Hoàn tiền 100%, đền bù 200% nếu phát hiện hàng giả.
• **Vận chuyển & Phí ship**: Giao hỏa tốc 2h, Freeship đơn từ 299k.
• **Kênh Người Bán (Seller)**: Hướng dẫn đăng ký gian hàng và cấp tick Official Mall.

👉 *Dưới đây là một số dòng sản phẩm được bác sĩ da liễu khuyên dùng nhiều nhất trên sàn:*`,
    recommendedProducts: getMatchedProductsForQuery('best sellers')
  };

  const [messages, setMessages] = useState([initialGreeting]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const checkCartOrCheckout = () => {
      const qs = typeof window !== 'undefined' ? window.location.search : '';
      if (qs.includes('view=cart') || qs.includes('view=checkout')) {
        setShowPreview(false);
      }
    };
    checkCartOrCheckout();
    window.addEventListener('popstate', checkCartOrCheckout);
    return () => window.removeEventListener('popstate', checkCartOrCheckout);
  }, []);

  useEffect(() => {
    if (showPreview) {
      const timer = setTimeout(() => setShowPreview(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [showPreview]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  const handleOpenChat = () => {
    if (!user) {
      if (onOpenAuthModal) onOpenAuthModal();
      if (onAddToast) {
        onAddToast({
          type: 'warning',
          message: 'Vui lòng đăng nhập tài khoản Aura để trò chuyện và tư vấn cùng Chuyên Gia Da Liễu.'
        });
      }
      return;
    }
    setIsOpen(true);
    setUnreadCount(0);
    setShowPreview(false);
  };

  const handleResetChat = () => {
    if (isStreaming) return;
    setMessages([
      {
        id: 'msg-welcome-' + Date.now(),
        sender: 'ai',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: `Đã làm mới phiên tư vấn! Tôi có thể hỗ trợ thông tin gì thêm cho ${user?.name ? user.name : 'bạn'}?`
      }
    ]);
  };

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

      // 6. SELLER_CENTER / [Vào Kênh Người Bán]
      if (type === 'SELLER_CENTER' || label.includes('Kênh Người Bán') || label.includes('Official Mall')) {
        if (onNavigateSeller) {
          onNavigateSeller();
          setIsOpen(false);
        }
        return;
      }

      // 7. Fallback Generic Action Modal
      setFallbackModalData({
        label: action.label,
        description: action.description || `Đã tiếp nhận yêu cầu "${action.label}". Đội ngũ Chăm Sóc Khách Hàng Aura Mall sẽ xử lý và phản hồi cho bạn trong giây lát.`
      });
    } catch (err) {
      console.error('[Action Execution Error]', err);
      if (onAddToast) {
        onAddToast({ type: 'warning', message: 'Hệ thống đang điều hướng an toàn. Vui lòng thử lại!' });
      }
    }
  };

  const handleSendMessage = (textToSend) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || isStreaming) return;

    const userMsg = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: text
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsStreaming(true);

    const aiMsgId = 'ai-' + (Date.now() + 1);
    setMessages((prev) => [
      ...prev,
      {
        id: aiMsgId,
        sender: 'ai',
        time: 'Đang suy nghĩ...',
        text: '',
        recommendedProducts: [],
        actionCards: []
      }
    ]);

    streamAdvisorChat(
      text,
      skinProfile,
      (chunk, intentMeta) => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMsgId
              ? { ...m, text: chunk, intentMeta: intentMeta || m.intentMeta }
              : m
          )
        );
      },
      (fullText, matchedProducts, actionCards, metaPayload) => {
        setIsStreaming(false);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMsgId
              ? {
                  ...m,
                  text: fullText,
                  recommendedProducts: matchedProducts || [],
                  actionCards: actionCards || [],
                  metaPayload: metaPayload || null,
                  intentMeta: metaPayload?.intentMeta || m.intentMeta || null,
                  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }
              : m
          )
        );
      },
      (err) => {
        setIsStreaming(false);
      },
      user
    );
  };

  const handleViewProduct = (product) => {
    if (onSelectProduct) {
      onSelectProduct(product);
      // Giữ chat mở hoặc đóng tùy người dùng, ở đây có thể tạm thu nhỏ để xem trang
      // setIsOpen(false);
    }
  };

  const handleAddToCart = (product) => {
    if (onAddToCart) {
      onAddToCart(product);
    } else if (onAddToast) {
      onAddToast({
        type: 'success',
        message: `Đã thêm "${product.name}" vào giỏ hàng thành công!`
      });
    }
  };

  const activeSuggestions = SUGGESTION_ITEMS[activeCategory] || SUGGESTION_ITEMS.popular;

  return (
    <>
      {/* Floating Chat Trigger Button */}
      {!hideFloatingTrigger && !isOpen && (
        <div
          className="aura-support-chat-fab"
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            zIndex: 950,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: '10px'
          }}
        >
          {/* Message Preview Toast */}
          {showPreview && !isOpen && (
            <div
              className="aura-support-chat-preview"
              onClick={handleOpenChat}
              style={{
                background: '#0f172a',
                color: '#ffffff',
                padding: '11px 32px 11px 16px',
                borderRadius: '16px',
                fontSize: '13px',
                boxShadow: '0 12px 28px -5px rgba(0, 0, 0, 0.35)',
                maxWidth: '280px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                position: 'relative',
                border: '1px solid rgba(255,255,255,0.15)',
                animation: 'scaleUp 200ms ease'
              }}
            >
              <button
                type="button"
                aria-label="Đóng gợi ý tư vấn"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowPreview(false);
                }}
                style={{
                  position: 'absolute',
                  top: '6px',
                  right: '8px',
                  background: 'transparent',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  padding: '2px',
                  lineHeight: 1
                }}
              >
                <X size={13} />
              </button>
              <div style={{ background: '#ec4899', padding: '6px', borderRadius: '50%', flexShrink: 0, display: 'flex' }}>
                <Sparkles size={14} style={{ color: '#ffffff' }} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '12px', color: '#f472b6' }}>Chuyên Gia Đang Trực Tuyến</div>
                <div style={{ fontSize: '12px', color: '#cbd5e1' }}>Cần tư vấn routine chuẩn y khoa hay tra cứu đơn không bạn?</div>
              </div>
            </div>
          )}
          <style>{`
            @media (max-width: 768px) {
              .aura-support-chat-fab {
                bottom: 76px !important;
                right: 14px !important;
              }
              .aura-support-chat-preview {
                display: none !important;
              }
            }
          `}</style>

          <button
            onClick={handleOpenChat}
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
              color: '#ffffff',
              boxShadow: '0 10px 25px rgba(15, 23, 42, 0.4), 0 0 0 2px rgba(236, 72, 153, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              cursor: 'pointer',
              border: 'none',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease'
            }}
            aria-label="Mở Chuyên Gia Tư Vấn"
            title="Tư vấn Chuyên Gia Da Liễu & CSKH Aura Beauty Mall"
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.08)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          >
            <MessageCircle size={28} />
            {/* Online green indicator dot */}
            <span
              style={{
                position: 'absolute',
                top: '4px',
                right: '4px',
                width: '13px',
                height: '13px',
                borderRadius: '50%',
                background: '#10b981',
                border: '2px solid #0f172a'
              }}
            />
            {unreadCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-4px',
                  left: '-4px',
                  background: '#ec4899',
                  color: '#ffffff',
                  fontSize: '11px',
                  fontWeight: 800,
                  borderRadius: '50%',
                  width: '22px',
                  height: '22px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 6px rgba(236, 72, 153, 0.5)'
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      )}

      {/* Expandable Chat Window */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            width: '490px',
            maxWidth: 'calc(100vw - 32px)',
            height: '640px',
            maxHeight: 'calc(100vh - 48px)',
            background: '#ffffff',
            borderRadius: '22px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(0,0,0,0.08)',
            zIndex: 1100,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            animation: 'scaleUp 200ms ease'
          }}
        >
          {/* Chat Header */}
          <div
            style={{
              padding: '14px 18px',
              background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(236, 72, 153, 0.4)'
                }}
              >
                <Bot size={22} style={{ color: '#ffffff' }} />
              </div>
              <div>
                <h4 style={{ fontSize: '15px', fontWeight: 750, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  Chuyên Gia Da Liễu Aura
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
                </h4>
                <p style={{ fontSize: '11px', color: '#94a3b8', margin: '2px 0 0 0' }}>
                  Tư Vấn Da Liễu & CSKH Toàn Sàn 24/7
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                onClick={handleResetChat}
                title="Làm mới hội thoại"
                disabled={isStreaming}
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: 'none',
                  color: '#cbd5e1',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: isStreaming ? 'not-allowed' : 'pointer'
                }}
              >
                <RotateCcw size={15} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Đóng chat"
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: 'none',
                  color: '#cbd5e1',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Suggestion Categories & Quick prompt chips */}
          <div style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
            {/* 1. Category Tabs */}
            <div
              style={{
                padding: '8px 12px 4px 12px',
                display: 'flex',
                gap: '6px',
                overflowX: 'auto',
                whiteSpace: 'nowrap',
                scrollbarWidth: 'none'
              }}
            >
              {SUGGESTION_CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    style={{
                      fontSize: '11px',
                      fontWeight: isActive ? 750 : 600,
                      padding: '4px 10px',
                      background: isActive ? '#ec4899' : '#ffffff',
                      color: isActive ? '#ffffff' : '#64748b',
                      border: isActive ? '1px solid #db2777' : '1px solid #e2e8f0',
                      borderRadius: '16px',
                      cursor: 'pointer',
                      flexShrink: 0,
                      transition: 'all 0.15s ease',
                      boxShadow: isActive ? '0 2px 6px rgba(236,72,153,0.3)' : 'none'
                    }}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>

            {/* 2. Prompt Chips in Active Category */}
            <div
              style={{
                padding: '6px 12px 10px 12px',
                display: 'flex',
                gap: '6px',
                overflowX: 'auto',
                whiteSpace: 'nowrap',
                scrollbarWidth: 'none'
              }}
            >
              {activeSuggestions.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(item.label)}
                  disabled={isStreaming}
                  style={{
                    fontSize: '11.5px',
                    fontWeight: 600,
                    padding: '4px 11px',
                    background: '#ffffff',
                    color: '#334155',
                    border: '1px solid #cbd5e1',
                    borderRadius: '16px',
                    cursor: isStreaming ? 'not-allowed' : 'pointer',
                    flexShrink: 0,
                    transition: 'all 0.15s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#ec4899';
                    e.currentTarget.style.color = '#ec4899';
                    e.currentTarget.style.background = '#fdf2f8';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#cbd5e1';
                    e.currentTarget.style.color = '#334155';
                    e.currentTarget.style.background = '#ffffff';
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Messages Body */}
          <div
            style={{
              flex: 1,
              padding: '16px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              background: '#f8fafc'
            }}
          >
            {messages.map((m) => {
              const isAi = m.sender === 'ai';
              return (
                <div
                  key={m.id}
                  style={{
                    display: 'flex',
                    flexDirection: isAi ? 'row' : 'row-reverse',
                    alignItems: 'flex-start',
                    gap: '10px'
                  }}
                >
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: isAi ? '#fdf2f8' : '#0f172a',
                      color: isAi ? '#ec4899' : '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      border: isAi ? '1px solid #fbcfe8' : 'none'
                    }}
                  >
                    {isAi ? <Bot size={18} /> : <User size={18} />}
                  </div>

                  <div style={{ maxWidth: '88%', width: isAi ? '88%' : 'auto' }}>
                    <div
                      style={{
                        padding: '14px 18px',
                        borderRadius: '18px',
                        borderTopLeftRadius: isAi ? '4px' : '18px',
                        borderTopRightRadius: !isAi ? '4px' : '18px',
                        background: isAi ? '#ffffff' : '#0f172a',
                        color: isAi ? '#1f2937' : '#ffffff',
                        fontSize: '13px',
                        boxShadow: isAi ? '0 3px 12px rgba(0,0,0,0.05), 0 0 0 1px #e2e8f0' : 'none'
                      }}
                    >
                    {(() => {
                      const { cleanedText, products: extractedProds } = extractProductsFromMessage(
                        m.text,
                        m.recommendedProducts || []
                      );
                      // CRITICAL GUARDRAIL: Only display products if blueprint explicitly permits it
                      const shouldShowProducts = m.metaPayload?.intentMeta?.blueprint?.shouldShowProducts ?? (m.recommendedProducts && m.recommendedProducts.length > 0);
                      const resolvedProducts = shouldShowProducts ? extractedProds : [];
                      const modeInfo = m.metaPayload?.intentMeta || m.intentMeta;

                      return (
                        <>
                          {/* Nội dung câu trả lời được format rõ ràng */}
                          {/* 1. AI Adaptive Cognitive Mode Pill */}
                          {isAi && modeInfo && (
                            <div
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: '3px 9px',
                                borderRadius: '12px',
                                background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)',
                                border: '1px solid #fbcfe8',
                                color: '#db2777',
                                fontSize: '11px',
                                fontWeight: 700,
                                marginBottom: '10px'
                              }}
                            >
                              <Sparkles size={12} />
                              <span>{modeInfo.modeTitle || modeInfo.intentMode}</span>
                            </div>
                          )}

                          {/* 2. AI Thinking Indicator during stream */}
                          {isAi && isStreaming && m.id === messages[messages.length - 1]?.id && (!m.text || m.text.length < 50) && (
                            <div
                              style={{
                                padding: '10px 14px',
                                borderRadius: '12px',
                                background: '#f8fafc',
                                border: '1px dashed #cbd5e1',
                                marginBottom: '12px'
                              }}
                            >
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                  color: '#ec4899',
                                  fontSize: '12px',
                                  fontWeight: 700,
                                  marginBottom: '6px'
                                }}
                              >
                                <RefreshCw size={13} className="animate-spin" />
                                <span>Chuyên gia đang tổng hợp gợi ý phù hợp cho bạn...</span>
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                {(modeInfo?.blueprint?.thinkingSteps || ['Nhận diện ý định hội thoại...', 'Tra cứu đồ thị tri thức INCI...', 'Kiểm định an toàn da liễu...']).map((step, sIdx) => (
                                  <div
                                    key={sIdx}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '6px',
                                      color: '#64748b',
                                      fontSize: '11px',
                                      paddingLeft: '18px'
                                    }}
                                  >
                                    <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#ec4899' }} />
                                    <span>{step}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* 3. Nội dung câu trả lời được format rõ ràng */}
                          {formatMessageContent(cleanedText, isAi) || (isStreaming ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8', padding: '6px 0' }}>
                              <RefreshCw size={14} className="animate-spin" />
                              <span>Chuyên gia đang phân tích và tìm giải pháp phù hợp...</span>
                            </div>
                          ) : null)}

                          {/* 4. BẢNG SO SÁNH SẢN PHẨM TRỰC QUAN (PRODUCT COMPARISON MATRIX) */}
                          {isAi && m.metaPayload?.comparisonMatrix && (
                            <div
                              style={{
                                marginTop: '14px',
                                marginBottom: '10px',
                                borderRadius: '12px',
                                overflow: 'hidden',
                                border: '1px solid #e2e8f0',
                                background: '#ffffff',
                                boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
                              }}
                            >
                              <div
                                style={{
                                  padding: '8px 12px',
                                  background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                                  color: '#ffffff',
                                  fontSize: '11.5px',
                                  fontWeight: 750,
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '6px'
                                }}
                              >
                                <Scale size={13} style={{ color: '#ec4899' }} />
                                <span>Bảng Thẩm Định So Sánh Lâm Sàng Chuẩn CBMP</span>
                              </div>
                              <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px', textAlign: 'left' }}>
                                  <thead>
                                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                      {(m.metaPayload.comparisonMatrix.columns || []).map((col, cIdx) => (
                                        <th key={cIdx} style={{ padding: '8px 10px', fontWeight: 700, color: cIdx === 0 ? '#64748b' : '#0f172a' }}>{col}</th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {(m.metaPayload.comparisonMatrix.rows || []).map((row, rIdx) => (
                                      <tr key={rIdx} style={{ borderBottom: '1px solid #f1f5f9', background: rIdx % 2 === 0 ? '#ffffff' : '#fcfcfd' }}>
                                        {row.map((cell, cellIdx) => (
                                          <td key={cellIdx} style={{ padding: '8px 10px', color: cellIdx === 0 ? '#475569' : '#1e293b', fontWeight: cellIdx === 0 ? 600 : 400 }}>{cell}</td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}

                          {/* 5. ĐỒ THỊ TRI THỨC HOẠT CHẤT (GRAPHIFY INCI INSIGHT) */}
                          {isAi && m.metaPayload?.graphInsight && (
                            <div
                              style={{
                                marginTop: '14px',
                                marginBottom: '10px',
                                borderRadius: '12px',
                                padding: '12px',
                                background: '#f8fafc',
                                border: '1px solid #e2e8f0'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: 750, color: '#0f172a' }}>
                                  <Network size={14} style={{ color: '#ec4899' }} />
                                  <span>Phân Tích Tương Tác Hoạt Chất INCI</span>
                                </div>
                                <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#10b981', background: '#ecfdf5', padding: '2px 6px', borderRadius: '8px', border: '1px solid #a7f3d0' }}>
                                  Đã kiểm định an toàn
                                </span>
                              </div>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                                {(m.metaPayload.graphInsight.nodes || []).map((node, nIdx) => (
                                  <span key={nIdx} style={{ fontSize: '11px', fontWeight: 600, padding: '3px 8px', borderRadius: '12px', background: '#ffffff', color: '#334155', border: '1px solid #cbd5e1', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
                                    🧪 {node.label || node.id}
                                  </span>
                                ))}
                              </div>
                              {(m.metaPayload.graphInsight.edges || []).length > 0 && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11px', color: '#64748b' }}>
                                  {m.metaPayload.graphInsight.edges.map((edge, eIdx) => {
                                    const isConflict = edge.relationship === 'CONFLICTS_WITH';
                                    return (
                                      <div key={eIdx} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 8px', borderRadius: '6px', background: isConflict ? '#fef2f2' : '#f0fdf4', border: isConflict ? '1px solid #fecaca' : '1px solid #bbf7d0', color: isConflict ? '#b91c1c' : '#15803d' }}>
                                        <span>{isConflict ? '⚠️' : '✅'}</span>
                                        <span style={{ fontWeight: 600 }}>{edge.relationship}:</span>
                                        <span>{edge.description}</span>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          )}

                          {/* 6. LỘ TRÌNH SKIN CYCLING 28 NGÀY */}
                          {isAi && m.metaPayload?.routine28Days && (
                            <div
                              style={{
                                marginTop: '14px',
                                marginBottom: '10px',
                                borderRadius: '12px',
                                padding: '12px',
                                background: 'linear-gradient(135deg, #fdf2f8 0%, #fff1f2 100%)',
                                border: '1px solid #fbcfe8'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 800, color: '#9d174d', marginBottom: '6px' }}>
                                <Calendar size={14} style={{ color: '#ec4899' }} />
                                <span>Lịch Trình Skin Cycling 4 Đêm & Tái Tạo Biểu Bì 28 Ngày</span>
                              </div>
                              <p style={{ fontSize: '11.5px', color: '#475569', margin: '0 0 8px 0', lineHeight: 1.4 }}>
                                {m.metaPayload.routine28Days.scheduleSummary || 'Chu trình 4 đêm luân phiên khoa học giúp tối ưu hiệu năng và bảo vệ hàng rào ẩm sinh học.'}
                              </p>
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px', fontSize: '11px' }}>
                                <div style={{ padding: '6px 8px', background: '#ffffff', borderRadius: '8px', border: '1px solid #fce7f3' }}>
                                  <strong style={{ color: '#db2777' }}>Đêm 1:</strong> Tẩy tế bào chết (BHA/AHA)
                                </div>
                                <div style={{ padding: '6px 8px', background: '#ffffff', borderRadius: '8px', border: '1px solid #fce7f3' }}>
                                  <strong style={{ color: '#db2777' }}>Đêm 2:</strong> Retinoid kích thích tăng sinh
                                </div>
                                <div style={{ padding: '6px 8px', background: '#ffffff', borderRadius: '8px', border: '1px solid #fce7f3' }}>
                                  <strong style={{ color: '#10b981' }}>Đêm 3:</strong> Phục hồi màng ẩm B5
                                </div>
                                <div style={{ padding: '6px 8px', background: '#ffffff', borderRadius: '8px', border: '1px solid #fce7f3' }}>
                                  <strong style={{ color: '#10b981' }}>Đêm 4:</strong> Khóa ẩm Ceramide NP
                                </div>
                              </div>
                            </div>
                          )}

                          {/* 7. KHỐI ĐỀ XUẤT SẢN PHẨM CHÍNH HÃNG (CHỈ KHI BLUEPRINT CHO PHÉP) */}
                          {isAi && shouldShowProducts && resolvedProducts && resolvedProducts.length > 0 && (
                            <div
                              style={{
                                marginTop: '16px',
                                paddingTop: '12px',
                                borderTop: '1px solid #f1f5f9'
                              }}
                            >
                              <div
                                style={{
                                  fontSize: '12px',
                                  fontWeight: 800,
                                  color: '#0f172a',
                                  marginBottom: '10px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between'
                                }}
                              >
                                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <Sparkles size={14} style={{ color: '#ec4899' }} />
                                  Gợi ý sản phẩm chính hãng phù hợp:
                                </span>
                                <span style={{ fontSize: '11px', color: '#db2777', fontWeight: 700 }}>
                                  {resolvedProducts.length} sản phẩm chuẩn CBMP
                                </span>
                              </div>

                              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {resolvedProducts.map((prod) => (
                                  <ProductChatCard
                                    key={prod.id}
                                    product={prod}
                                    onSelectProduct={handleViewProduct}
                                    onOpenTryOn={onOpenTryOn}
                                    onAddToCart={handleAddToCart}
                                    onAddToast={onAddToast}
                                  />
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      );
                    })()}

                      {/* Thẻ Nút Hành Động Tương Tác (Action Cards & Buttons) */}
                      {isAi && (
                        <ActionButtonsList
                          actions={parseActionsFromMessage(m.text, m.actionCards)}
                          onExecuteAction={(act) => handleExecuteAction(act, m)}
                          isStreaming={isStreaming && m.id === messages[messages.length - 1]?.id}
                        />
                      )}

                      {/* Gợi ý câu hỏi tiếp theo theo ngữ cảnh câu trả lời */}
                      {isAi && m.text && !isStreaming && (
                        <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px dashed #e2e8f0' }}>
                          <div
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              color: '#ec4899',
                              marginBottom: '6px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px'
                            }}
                          >
                            <Sparkles size={11} /> Gợi ý câu hỏi tiếp theo cho bạn:
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                            {((m.metaPayload?.followUpSuggestions && m.metaPayload.followUpSuggestions.length > 0)
                              ? m.metaPayload.followUpSuggestions.map(s => ({ label: s }))
                              : getFollowUpChips(m.text)
                            ).map((chip, cIdx) => (
                              <button
                                key={cIdx}
                                onClick={() => handleSendMessage(chip.label)}
                                disabled={isStreaming}
                                style={{
                                  fontSize: '11px',
                                  fontWeight: 600,
                                  background: '#f8fafc',
                                  color: '#334155',
                                  border: '1px solid #e2e8f0',
                                  borderRadius: '12px',
                                  padding: '4px 8px',
                                  cursor: isStreaming ? 'not-allowed' : 'pointer',
                                  textAlign: 'left',
                                  transition: 'all 0.15s ease'
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.borderColor = '#ec4899';
                                  e.currentTarget.style.color = '#ec4899';
                                  e.currentTarget.style.background = '#fdf2f8';
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.borderColor = '#e2e8f0';
                                  e.currentTarget.style.color = '#334155';
                                  e.currentTarget.style.background = '#f8fafc';
                                }}
                              >
                                {chip.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <span
                      style={{
                        fontSize: '10px',
                        color: '#94a3b8',
                        marginTop: '4px',
                        display: 'block',
                        textAlign: isAi ? 'left' : 'right',
                        padding: '0 4px'
                      }}
                    >
                      {m.time}
                    </span>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            style={{
              padding: '12px 16px',
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: '#ffffff'
            }}
          >
            <input
              type="text"
              placeholder="Nhập câu hỏi (routine mụn, BHA, đơn hàng, son môi...)"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              disabled={isStreaming}
              style={{
                flex: 1,
                borderRadius: '24px',
                padding: '10px 18px',
                fontSize: '13px',
                border: '1px solid #cbd5e1',
                outline: 'none',
                background: '#f8fafc',
                transition: 'border-color 0.2s ease'
              }}
              onFocus={(e) => (e.target.style.borderColor = '#ec4899')}
              onBlur={(e) => (e.target.style.borderColor = '#cbd5e1')}
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || isStreaming}
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                background: !inputMessage.trim() || isStreaming ? '#cbd5e1' : 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
                color: '#ffffff',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                cursor: !inputMessage.trim() || isStreaming ? 'not-allowed' : 'pointer',
                boxShadow: !inputMessage.trim() || isStreaming ? 'none' : '0 4px 12px rgba(236, 72, 153, 0.4)',
                transition: 'all 0.2s ease'
              }}
            >
              {isStreaming ? <RefreshCw size={18} className="animate-spin" /> : <Send size={18} />}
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
    </>
  );
}
