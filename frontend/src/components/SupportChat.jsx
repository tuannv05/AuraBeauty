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
  Calendar,
  Maximize2,
  Minimize2,
  AlertTriangle,
  ClipboardList,
  ImagePlus,
  Square,
  Plus,
  History
} from 'lucide-react';
import { streamAdvisorChat, getMatchedProductsForQuery, MOCK_PRODUCTS } from '../api';
import { extractConsultationMemory } from '../lib/aiDermatologistEngine';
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

function formatMessageContent(rawText, isAi, expanded = false) {
  if (!rawText) return null;
  const cleanedText = cleanChatText(rawText);
  const lines = cleanedText.split('\n');
  const bodySize = expanded ? '14.5px' : '13px';
  const bodyLineHeight = expanded ? 1.65 : 1.55;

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
        if (/^\s*(\d+\.\s*[🔬🩺🛍️📦⚡🎁🔄💯⚖️🏪📋🚀💰🌿💧✨🌟💳🏧🎟️💡🔎]|###|☀️|🌙|🔬|⏰|🛡️)/.test(trimmed)) {
          return (
            <div
              key={lIdx}
              style={{
                fontSize: expanded ? '15px' : '13.5px',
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
                fontSize: expanded ? '13.5px' : '12.5px',
                lineHeight: bodyLineHeight,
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
                fontSize: bodySize,
                lineHeight: bodyLineHeight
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
                fontSize: bodySize,
                lineHeight: bodyLineHeight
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
              fontSize: bodySize,
              lineHeight: bodyLineHeight,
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

const SKIN_QUICK_OPTIONS = [
  { id: 'OILY', label: 'Da dầu' },
  { id: 'COMBINATION', label: 'Hỗn hợp' },
  { id: 'DRY', label: 'Da khô' },
  { id: 'SENSITIVE', label: 'Nhạy cảm' },
  { id: 'NORMAL', label: 'Da thường' }
];

const ALLERGY_QUICK_OPTIONS = ['Cồn', 'Hương liệu', 'Paraben', 'Silicone', 'Retinol'];
const SESSIONS_STORAGE_KEY = 'aura_ai_sessions_v2';

function createWelcomeMessage(user) {
  return {
    id: 'msg-welcome',
    sender: 'ai',
    time: 'Vừa xong',
    text: `✨ **Chào ${user?.name ? user.name : 'bạn'}!** Mình là **Dược Sĩ AI của Aura Beauty Mall**.

Bạn cứ hỏi thẳng bất kỳ vấn đề nào — từ **tình trạng da, hoạt chất skincare, nước hoa, tóc, trang điểm** đến **kiểm tra sản phẩm hay đơn hàng**, mình sẽ trả lời đúng trọng tâm ngay nhé!`,
    recommendedProducts: []
  };
}

function loadChatSessions() {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 10) : [];
  } catch {
    return [];
  }
}

function persistChatSession(convId, msgs, user) {
  try {
    if (typeof localStorage === 'undefined' || !Array.isArray(msgs) || msgs.length <= 1) return;
    const firstUser = msgs.find((m) => m.sender === 'user');
    if (!firstUser) return;
    const compactMsgs = msgs.slice(-20).map((m) => ({
      id: m.id,
      sender: m.sender,
      time: m.time,
      text: (m.text || '').slice(0, 3500),
      recommendedProducts: Array.isArray(m.recommendedProducts) ? m.recommendedProducts.slice(0, 4) : [],
      actionCards: Array.isArray(m.actionCards) ? m.actionCards : [],
      metaPayload: m.metaPayload || null,
      intentMeta: m.intentMeta || null
    }));
    const sessionObj = {
      id: convId,
      userId: user?.id || 'guest',
      title: (firstUser.text || 'Tư vấn làm đẹp').slice(0, 44),
      updatedAt: Date.now(),
      messages: compactMsgs
    };
    const existing = loadChatSessions().filter((s) => s.id !== convId);
    const next = [sessionObj, ...existing].slice(0, 10);
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export default function SupportChat({
  skinProfile,
  onUpdateSkinProfile = null,
  activeProduct = null,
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
  const [isExpanded, setIsExpanded] = useState(false);
  const [conversationId, setConversationId] = useState(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'conv-' + Date.now()
  );
  const [unreadCount, setUnreadCount] = useState(1);
  const [showPreview, setShowPreview] = useState(true);
  const [inputMessage, setInputMessage] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [activeCategory, setActiveCategory] = useState('popular');
  const [dismissedProductId, setDismissedProductId] = useState(null);
  const [attachedImage, setAttachedImage] = useState(null);
  const [savedSessions, setSavedSessions] = useState(() => loadChatSessions());
  const [showSessionsMenu, setShowSessionsMenu] = useState(false);

  const fileInputRef = useRef(null);
  const abortControllerRef = useRef(null);

  // ESC để thu nhỏ khung chat từ chế độ phóng to về góc phải
  useEffect(() => {
    if (!isOpen || !isExpanded) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') setIsExpanded(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, isExpanded]);

  // Reset dismissed active product chip when user navigates to another product
  useEffect(() => {
    if (activeProduct?.id && activeProduct.id !== dismissedProductId) {
      setDismissedProductId(null);
    }
  }, [activeProduct?.id]);

  // Listen to global open events
  useEffect(() => {
    const handleGlobalOpen = () => {
      setIsOpen(true);
      setShowPreview(false);
    };
    const handleGlobalOpenAdvisor = () => {
      setIsOpen(true);
      setShowPreview(false);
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

  const [messages, setMessages] = useState(() => [createWelcomeMessage(user)]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0]?.id === 'msg-welcome'
        ? [createWelcomeMessage(user)]
        : prev
    );
  }, [user?.id, user?.name]);

  const liveMemory = React.useMemo(
    () => extractConsultationMemory(messages, skinProfile),
    [messages, skinProfile]
  );

  // Persist sessions automatically once replies settle
  useEffect(() => {
    if (isStreaming || messages.length <= 1) return;
    persistChatSession(conversationId, messages, user);
    setSavedSessions(loadChatSessions());
  }, [messages, isStreaming, conversationId, user]);

  useEffect(() => {
    if (showPreview) {
      const timer = setTimeout(() => setShowPreview(false), 9000);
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
          message: 'Vui lòng đăng nhập tài khoản Aura để trò chuyện và chẩn đoán da cùng Dược Sĩ Da Liễu AI.'
        });
      }
      return;
    }
    setIsOpen(true);
    setUnreadCount(0);
    setShowPreview(false);
  };

  const handleStopStreaming = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
  };

  const handleResetChat = () => {
    if (isStreaming) return;
    setAttachedImage(null);
    setShowSessionsMenu(false);
    setConversationId(
      typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'conv-' + Date.now()
    );
    setMessages([
      {
        id: 'msg-welcome-' + Date.now(),
        sender: 'ai',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: `Đã mở phiên tư vấn mới! Hôm nay ${user?.name ? user.name : 'bạn'} muốn hỏi về tình trạng da, hoạt chất, sản phẩm hay đơn hàng nào?`
      }
    ]);
  };

  const handleLoadSession = (session) => {
    if (!session || isStreaming) return;
    setConversationId(session.id);
    setMessages(session.messages && session.messages.length > 0 ? session.messages : [createWelcomeMessage(user)]);
    setShowSessionsMenu(false);
  };

  const handleQuickSkinChange = (nextSkinType) => {
    if (!onUpdateSkinProfile) return;
    onUpdateSkinProfile((prev) => ({
      ...(prev || {}),
      skinType: nextSkinType
    }));
  };

  const handleQuickAllergyToggle = (allergen) => {
    if (!onUpdateSkinProfile) return;
    onUpdateSkinProfile((prev) => {
      const current = Array.isArray(prev?.allergies) ? prev.allergies : [];
      const exists = current.includes(allergen);
      return {
        ...(prev || {}),
        allergies: exists ? current.filter((a) => a !== allergen) : [...current, allergen]
      };
    });
  };

  const handleImageSelected = (e) => {
    const file = e.target.files?.[0];
    if (e.target) e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onAddToast?.({ type: 'warning', message: 'Vui lòng chọn tệp hình ảnh (JPG, PNG, WEBP).' });
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      onAddToast?.({ type: 'warning', message: 'Ảnh tối đa 4MB để đảm bảo tốc độ phân tích nhanh.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const commaIdx = dataUrl.indexOf(',');
      const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
      setAttachedImage({
        dataUrl,
        base64,
        mimeType: file.type || 'image/jpeg',
        name: file.name
      });
    };
    reader.readAsDataURL(file);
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
              message: `Đang khởi động camera AR Thử màu son 60 FPS cho sản phẩm ${prod?.name || 'Romand Blur Fudge Tint'}!`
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
    const rawText = textToSend ?? inputMessage;
    const hasImg = Boolean(!textToSend && attachedImage);
    const text = (rawText || '').trim() || (hasImg ? 'Hãy đọc bảng thành phần trong ảnh này và đánh giá giúp mình nhé.' : '');
    if (!text || isStreaming) return;

    const currentImg = !textToSend ? attachedImage : null;
    const userMsg = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text,
      imageUrl: currentImg?.dataUrl || null
    };

    const priorHistory = messages;
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) {
      setInputMessage('');
      setAttachedImage(null);
    }
    setIsStreaming(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const aiMsgId = 'ai-' + (Date.now() + 1);
    setMessages((prev) => [
      ...prev,
      {
        id: aiMsgId,
        sender: 'ai',
        time: 'Đang phân tích...',
        text: '',
        recommendedProducts: [],
        actionCards: []
      }
    ]);

    const viewingProduct = activeProduct && activeProduct.id !== dismissedProductId ? activeProduct : null;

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
        abortControllerRef.current = null;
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
      () => {
        abortControllerRef.current = null;
        setIsStreaming(false);
      },
      user,
      priorHistory,
      conversationId,
      {
        activeProduct: viewingProduct,
        imageBase64: currentImg?.base64 || null,
        imageMimeType: currentImg?.mimeType || null,
        signal: controller.signal
      }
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
              onClick={handleOpenChat}
              style={{
                background: '#0f172a',
                color: '#ffffff',
                padding: '11px 16px',
                borderRadius: '16px',
                fontSize: '13px',
                boxShadow: '0 12px 28px -5px rgba(0, 0, 0, 0.35)',
                maxWidth: '280px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                border: '1px solid rgba(255,255,255,0.15)',
                animation: 'scaleUp 200ms ease'
              }}
            >
              <div style={{ background: '#ec4899', padding: '6px', borderRadius: '50%', flexShrink: 0, display: 'flex' }}>
                <Sparkles size={14} style={{ color: '#ffffff' }} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '12px', color: '#f472b6' }}>Dược Sĩ AI Đang Trực Tuyến</div>
                <div style={{ fontSize: '12px', color: '#cbd5e1' }}>Cần tư vấn routine chuẩn y khoa hay tra cứu đơn không bạn?</div>
              </div>
            </div>
          )}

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
            title="Tư vấn Dược Sĩ AI & CSKH Aura Beauty Mall"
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

      {/* Backdrop mờ khi đang Phóng to giữa màn hình */}
      {isOpen && isExpanded && (
        <div
          onClick={() => setIsExpanded(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.45)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            zIndex: 1090
          }}
        />
      )}

      {/* Expandable Chat Window */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            ...(isExpanded
              ? {
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: 'min(1040px, 94vw)',
                  height: 'min(86vh, 840px)',
                  maxWidth: '94vw',
                  maxHeight: '90vh'
                }
              : {
                  bottom: '24px',
                  right: '24px',
                  width: '490px',
                  maxWidth: 'calc(100vw - 32px)',
                  height: '640px',
                  maxHeight: 'calc(100vh - 48px)'
                }),
            background: '#ffffff',
            borderRadius: isExpanded ? '24px' : '22px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.32), 0 0 0 1px rgba(0,0,0,0.08)',
            zIndex: 1100,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            transition: 'width 220ms ease, height 220ms ease, border-radius 220ms ease'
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
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              flexShrink: 0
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
                  Dược Sĩ AI Aura Beauty Mall
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
                </h4>
                <p style={{ fontSize: '11px', color: '#cbd5e1', margin: '2px 0 0 0' }}>
                  Chuyên Gia Tư Vấn Da Liễu &amp; Chăm Sóc Sắc Đẹp 24/7
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', position: 'relative' }}>
              {savedSessions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowSessionsMenu((prev) => !prev)}
                  title="Lịch sử các phiên tư vấn"
                  style={{
                    background: showSessionsMenu ? 'rgba(236, 72, 153, 0.25)' : 'rgba(255,255,255,0.1)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: '#e2e8f0',
                    borderRadius: '50%',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <History size={15} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                title={isExpanded ? 'Thu nhỏ về góc phải (ESC)' : 'Phóng to ra giữa màn hình'}
                style={{
                  background: isExpanded ? 'rgba(236, 72, 153, 0.25)' : 'rgba(255,255,255,0.12)',
                  border: isExpanded ? '1px solid rgba(244, 114, 182, 0.55)' : '1px solid rgba(255,255,255,0.15)',
                  color: '#ffffff',
                  borderRadius: '9999px',
                  height: '32px',
                  padding: '0 11px',
                  fontSize: '11.5px',
                  fontWeight: 650,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 150ms ease'
                }}
              >
                {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                <span>{isExpanded ? 'Thu nhỏ' : 'Phóng to'}</span>
              </button>
              <button
                type="button"
                onClick={handleResetChat}
                title="Cuộc trò chuyện mới"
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
                <Plus size={16} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsExpanded(false);
                  setIsOpen(false);
                }}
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

              {showSessionsMenu && savedSessions.length > 0 && (
                <div
                  style={{
                    position: 'absolute',
                    top: '40px',
                    right: 0,
                    width: '270px',
                    maxHeight: '280px',
                    overflowY: 'auto',
                    background: '#ffffff',
                    color: '#0f172a',
                    borderRadius: '14px',
                    boxShadow: '0 16px 36px rgba(15, 23, 42, 0.25)',
                    border: '1px solid #e2e8f0',
                    padding: '8px',
                    zIndex: 50
                  }}
                >
                  <div style={{ fontSize: '11px', fontWeight: 750, color: '#64748b', padding: '4px 8px 6px 8px', borderBottom: '1px solid #f1f5f9' }}>
                    Các phiên tư vấn gần đây
                  </div>
                  {savedSessions.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleLoadSession(s)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        background: s.id === conversationId ? '#fdf2f8' : 'transparent',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '7px 8px',
                        cursor: 'pointer',
                        display: 'block',
                        marginTop: '3px'
                      }}
                    >
                      <div style={{ fontSize: '12px', fontWeight: 650, color: s.id === conversationId ? '#be185d' : '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {s.title}
                      </div>
                      <div style={{ fontSize: '10px', color: '#94a3b8' }}>
                        {s.messages?.length || 0} tin nhắn
                      </div>
                    </button>
                  ))}
                </div>
              )}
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

          {/* Main Body: Cột chat + Cột Hồ sơ phiên tư vấn (khi phóng to) */}
          <div style={{ flex: 1, minHeight: 0, display: 'flex', overflow: 'hidden', background: '#f8fafc' }}>
            {/* Messages Body */}
            <div
              style={{
                flex: 1,
                minWidth: 0,
                padding: isExpanded ? '20px 24px' : '16px',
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

                  <div style={{ maxWidth: isExpanded ? '92%' : '88%', width: isAi ? (isExpanded ? '92%' : '88%') : 'auto' }}>
                    <div
                      style={{
                        padding: isExpanded ? '16px 20px' : '14px 18px',
                        borderRadius: '18px',
                        borderTopLeftRadius: isAi ? '4px' : '18px',
                        borderTopRightRadius: !isAi ? '4px' : '18px',
                        background: isAi ? '#ffffff' : '#0f172a',
                        color: isAi ? '#1f2937' : '#ffffff',
                        fontSize: isExpanded ? '14.5px' : '13px',
                        boxShadow: isAi ? '0 3px 12px rgba(0,0,0,0.05), 0 0 0 1px #e2e8f0' : 'none'
                      }}
                    >
                    {(() => {
                      const { cleanedText, products: extractedProds } = extractProductsFromMessage(
                        m.text,
                        m.recommendedProducts || []
                      );
                      // Chỉ hiển thị sản phẩm khi câu trả lời thực sự có đề xuất sản phẩm
                      const shouldShowProducts = m.metaPayload?.intentMeta?.blueprint?.shouldShowProducts ?? (m.recommendedProducts && m.recommendedProducts.length > 0);
                      const resolvedProducts = shouldShowProducts ? extractedProds : [];
                      const modeInfo = m.metaPayload?.intentMeta || m.intentMeta;

                      return (
                        <>
                          {/* 1. Nhãn chủ đề tư vấn */}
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

                          {/* 2. Trạng thái Dược sĩ đang phân tích */}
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
                                  fontWeight: 700
                                }}
                              >
                                <RefreshCw size={13} className="animate-spin" />
                                <span>Dược Sĩ AI đang phân tích hồ sơ da &amp; đối chiếu thành phần...</span>
                              </div>
                            </div>
                          )}

                          {/* 3. Ảnh khách đính kèm (nếu có) & Nội dung câu trả lời */}
                          {!isAi && m.imageUrl && (
                            <div style={{ marginBottom: '8px' }}>
                              <img
                                src={m.imageUrl}
                                alt="Ảnh bảng thành phần đính kèm"
                                style={{
                                  maxWidth: '220px',
                                  maxHeight: '160px',
                                  borderRadius: '10px',
                                  objectFit: 'cover',
                                  border: '1px solid rgba(255,255,255,0.25)'
                                }}
                              />
                            </div>
                          )}
                          {formatMessageContent(cleanedText, isAi, isExpanded) || (isStreaming ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8', padding: '6px 0' }}>
                              <RefreshCw size={14} className="animate-spin" />
                              <span>Dược sĩ AI đang tổng hợp phương án phù hợp nhất...</span>
                            </div>
                          ) : null)}

                          {/* 4. LƯU Ý AN TOÀN TỪ DƯỢC SĨ (Tiếng Việt tự nhiên, không đồ thị kỹ thuật) */}
                          {isAi && m.metaPayload?.safetyCallout && (
                            <div
                              style={{
                                marginTop: '12px',
                                marginBottom: '8px',
                                padding: '11px 14px',
                                borderRadius: '12px',
                                background: m.metaPayload.safetyCallout.level === 'danger' ? '#fef2f2' : '#fffbeb',
                                border: m.metaPayload.safetyCallout.level === 'danger' ? '1px solid #fecaca' : '1px solid #fde68a',
                                color: m.metaPayload.safetyCallout.level === 'danger' ? '#991b1b' : '#92400e'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 800, marginBottom: '4px' }}>
                                <AlertTriangle size={14} />
                                <span>{m.metaPayload.safetyCallout.title}</span>
                              </div>
                              <p style={{ margin: 0, fontSize: isExpanded ? '13px' : '12px', lineHeight: 1.5, whiteSpace: 'pre-line' }}>
                                {m.metaPayload.safetyCallout.detail}
                              </p>
                            </div>
                          )}

                          {/* 5. BẢNG SO SÁNH SẢN PHẨM TRỰC QUAN (PRODUCT COMPARISON MATRIX) */}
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
                                <span>Bảng Đối Chiếu Hai Sản Phẩm</span>
                              </div>
                              <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: isExpanded ? '12.5px' : '11.5px', textAlign: 'left' }}>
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
                                <span>Lịch Trình Luân Phiên 4 Đêm (Chu Kỳ 28 Ngày)</span>
                              </div>
                              <p style={{ fontSize: '11.5px', color: '#475569', margin: '0 0 8px 0', lineHeight: 1.4 }}>
                                {m.metaPayload.routine28Days.scheduleSummary || 'Chu trình 4 đêm luân phiên khoa học giúp tối ưu hiệu năng và bảo vệ hàng rào ẩm.'}
                              </p>
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px', fontSize: '11px' }}>
                                <div style={{ padding: '6px 8px', background: '#ffffff', borderRadius: '8px', border: '1px solid #fce7f3' }}>
                                  <strong style={{ color: '#db2777' }}>Đêm 1:</strong> Tẩy tế bào chết (BHA/AHA)
                                </div>
                                <div style={{ padding: '6px 8px', background: '#ffffff', borderRadius: '8px', border: '1px solid #fce7f3' }}>
                                  <strong style={{ color: '#db2777' }}>Đêm 2:</strong> Retinoid tái tạo bề mặt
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

                          {/* 7. KHỐI ĐỀ XUẤT SẢN PHẨM CHÍNH HÃNG */}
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
                                  fontSize: isExpanded ? '13px' : '12px',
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

                              <div
                                style={
                                  isExpanded
                                    ? {
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                                        gap: '12px'
                                      }
                                    : {
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '10px'
                                      }
                                }
                              >
                                {resolvedProducts.map((prod) => (
                                  <ProductChatCard
                                    key={prod.id}
                                    product={prod}
                                    expanded={isExpanded}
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

            {/* Cột Hồ Sơ Phiên Tư Vấn (Chỉ hiển thị khi Phóng to ra giữa màn hình) */}
            {isExpanded && (
              <aside
                className="support-chat-memory-panel"
                style={{
                  width: '280px',
                  flexShrink: 0,
                  borderLeft: '1px solid #e2e8f0',
                  background: '#ffffff',
                  padding: '16px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                  <ClipboardList size={16} style={{ color: '#ec4899' }} />
                  <h5 style={{ margin: 0, fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>
                    Hồ Sơ Phiên Tư Vấn
                  </h5>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12px' }}>
                  <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                    <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                      Nền da ghi nhận (chạm để đổi nhanh)
                    </span>
                    <strong style={{ color: '#0f172a', fontSize: '13px', display: 'block', marginBottom: '6px' }}>
                      {liveMemory.skinTypeLabel}
                      {liveMemory.oilZone ? ` · ${liveMemory.oilZone}` : ''}
                    </strong>
                    {onUpdateSkinProfile && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {SKIN_QUICK_OPTIONS.map((opt) => {
                          const active = (skinProfile?.skinType || liveMemory.skinType) === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleQuickSkinChange(opt.id)}
                              style={{
                                fontSize: '10.5px',
                                fontWeight: active ? 700 : 500,
                                padding: '2px 7px',
                                borderRadius: '9999px',
                                border: active ? '1px solid #db2777' : '1px solid #cbd5e1',
                                background: active ? '#fdf2f8' : '#ffffff',
                                color: active ? '#be185d' : '#475569',
                                cursor: 'pointer'
                              }}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {onUpdateSkinProfile && (
                    <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                      <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                        Kiêng / Dị ứng thành phần
                      </span>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {ALLERGY_QUICK_OPTIONS.map((alg) => {
                          const active = (skinProfile?.allergies || []).includes(alg);
                          return (
                            <button
                              key={alg}
                              type="button"
                              onClick={() => handleQuickAllergyToggle(alg)}
                              style={{
                                fontSize: '10.5px',
                                fontWeight: active ? 700 : 500,
                                padding: '2px 7px',
                                borderRadius: '9999px',
                                border: active ? '1px solid #dc2626' : '1px solid #cbd5e1',
                                background: active ? '#fef2f2' : '#ffffff',
                                color: active ? '#b91c1c' : '#475569',
                                cursor: 'pointer'
                              }}
                            >
                              {active ? `✕ ${alg}` : `+ ${alg}`}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                    <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>
                      Vấn đề đang theo dõi
                    </span>
                    {liveMemory.concerns.length > 0 ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                        {liveMemory.concerns.map((c, idx) => (
                          <span key={idx} style={{ background: '#fdf2f8', color: '#be185d', border: '1px solid #fbcfe8', padding: '2px 8px', borderRadius: '9999px', fontSize: '11px', fontWeight: 650 }}>
                            {c}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span style={{ color: '#94a3b8' }}>Chưa nêu triệu chứng cụ thể</span>
                    )}
                  </div>

                  {liveMemory.habits.length > 0 && (
                    <div style={{ background: '#fffbeb', padding: '10px 12px', borderRadius: '10px', border: '1px solid #fde68a' }}>
                      <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>
                        Điểm Dược sĩ lưu ý
                      </span>
                      <ul style={{ margin: 0, paddingLeft: '16px', color: '#78350f', fontSize: '11.5px', lineHeight: 1.45 }}>
                        {liveMemory.habits.map((h, idx) => (
                          <li key={idx}>{h.label}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {liveMemory.currentActives.length > 0 && (
                    <div style={{ background: '#f0fdf4', padding: '10px 12px', borderRadius: '10px', border: '1px solid #bbf7d0' }}>
                      <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#166534', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>
                        Hoạt chất đã đề cập
                      </span>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                        {liveMemory.currentActives.map((a, idx) => (
                          <span key={idx} style={{ background: '#ffffff', color: '#15803d', border: '1px solid #86efac', padding: '2px 8px', borderRadius: '9999px', fontSize: '11px', fontWeight: 650 }}>
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                    <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '3px' }}>
                      Ngân sách mục tiêu
                    </span>
                    <strong style={{ color: '#0f172a', fontSize: '12.5px' }}>
                      {liveMemory.budget?.label || 'Chưa giới hạn (có thể hỏi theo tầm giá)'}
                    </strong>
                  </div>
                </div>

                <div style={{ marginTop: 'auto', paddingTop: '10px', borderTop: '1px dashed #e2e8f0', fontSize: '11px', color: '#64748b', lineHeight: 1.45 }}>
                  Bấm <strong>Thu nhỏ</strong> hoặc phím <strong>ESC</strong> để thu gọn khung chat về góc phải bất kỳ lúc nào.
                </div>
              </aside>
            )}
          </div>

          {/* Page-Aware Active Product Context Bar & Attached Image Preview */}
          {(activeProduct && activeProduct.id !== dismissedProductId) && (
            <div
              style={{
                padding: '7px 14px',
                background: '#fdf2f8',
                borderTop: '1px solid #fbcfe8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                fontSize: '12px'
              }}
            >
              <span style={{ color: '#9d174d', fontWeight: 650, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                Đang xem: <strong>{activeProduct.name}</strong>
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                <button
                  type="button"
                  disabled={isStreaming}
                  onClick={() => handleSendMessage(`Sản phẩm ${activeProduct.name} có hợp với hồ sơ của mình không? Đánh giá nhanh ưu nhược điểm giúp mình.`)}
                  style={{
                    background: '#db2777',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '9999px',
                    padding: '4px 10px',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: isStreaming ? 'not-allowed' : 'pointer'
                  }}
                >
                  Hỏi về SP này
                </button>
                <button
                  type="button"
                  onClick={() => setDismissedProductId(activeProduct.id)}
                  title="Ẩn ngữ cảnh sản phẩm"
                  style={{ background: 'transparent', border: 'none', color: '#9d174d', cursor: 'pointer', padding: '2px' }}
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          )}

          {attachedImage && (
            <div
              style={{
                padding: '8px 14px',
                background: '#f8fafc',
                borderTop: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}
            >
              <img
                src={attachedImage.dataUrl}
                alt={attachedImage.name}
                style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover', border: '1px solid #cbd5e1' }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '12px', fontWeight: 650, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {attachedImage.name}
                </div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>Ảnh đính kèm để soi thành phần / sản phẩm</div>
              </div>
              <button
                type="button"
                onClick={() => setAttachedImage(null)}
                style={{ background: '#e2e8f0', border: 'none', borderRadius: '50%', width: '24px', height: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={13} />
              </button>
            </div>
          )}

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
              gap: '8px',
              background: '#ffffff'
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelected}
              style={{ display: 'none' }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isStreaming}
              title="Đính kèm ảnh sản phẩm / bảng thành phần INCI"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                border: '1px solid #e2e8f0',
                background: '#f8fafc',
                color: '#475569',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                cursor: isStreaming ? 'not-allowed' : 'pointer'
              }}
            >
              <ImagePlus size={18} />
            </button>
            <input
              type="text"
              placeholder="Hỏi bất kỳ điều gì (da mụn, nước hoa, tóc, đơn hàng...)"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              disabled={isStreaming}
              style={{
                flex: 1,
                borderRadius: '24px',
                padding: '10px 16px',
                fontSize: '13px',
                border: '1px solid #cbd5e1',
                outline: 'none',
                background: '#f8fafc',
                transition: 'border-color 0.2s ease'
              }}
              onFocus={(e) => (e.target.style.borderColor = '#ec4899')}
              onBlur={(e) => (e.target.style.borderColor = '#cbd5e1')}
            />
            {isStreaming ? (
              <button
                type="button"
                onClick={handleStopStreaming}
                title="Dừng phản hồi"
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  background: '#ef4444',
                  color: '#ffffff',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(239, 68, 68, 0.35)'
                }}
              >
                <Square size={15} fill="currentColor" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!inputMessage.trim() && !attachedImage}
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  background: !inputMessage.trim() && !attachedImage ? '#cbd5e1' : 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
                  color: '#ffffff',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  cursor: !inputMessage.trim() && !attachedImage ? 'not-allowed' : 'pointer',
                  boxShadow: !inputMessage.trim() && !attachedImage ? 'none' : '0 4px 12px rgba(236, 72, 153, 0.4)',
                  transition: 'all 0.2s ease'
                }}
              >
                <Send size={18} />
              </button>
            )}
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

      <style>{`
        @media (max-width: 880px) {
          .support-chat-memory-panel {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
}
