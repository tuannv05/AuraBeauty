import React from 'react';
import { Bot, User, Sparkles, Shield, AlertTriangle, Lightbulb, CheckCircle2 } from 'lucide-react';
import { extractProductsFromMessage } from '../utils/productExtractor.js';
import { stripActionTags, parseActionsFromMessage, ActionButtonsList } from './ChatActionModals.jsx';
import ProductChatCard from './ProductChatCard.jsx';

export default function RichChatMessage({
  message,
  isStreaming = false,
  isLast = false,
  onSelectProduct,
  onOpenTryOn,
  onAddToCart,
  onExecuteAction,
  onAddToast
}) {
  if (!message) return null;

  const isAi = message.sender === 'ai' || message.role === 'assistant';
  const rawText = message.text || message.content || '';

  // Extract products and clean prose text
  const { cleanedText, products } = extractProductsFromMessage(
    rawText,
    message.recommendedProducts || []
  );

  // Extract interactive action buttons
  const actionCards = parseActionsFromMessage(rawText, message.actionCards || []);

  if (!isAi) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          marginBottom: '14px'
        }}
      >
        <div
          style={{
            maxWidth: '82%',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
            color: '#ffffff',
            padding: '12px 18px',
            borderRadius: '18px',
            borderTopRightRadius: '4px',
            fontSize: '13.5px',
            lineHeight: 1.5,
            boxShadow: '0 4px 12px rgba(15,23,42,0.15)'
          }}
        >
          {stripActionTags(rawText)}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        marginBottom: '18px'
      }}
    >
      {/* AI Specialist Avatar */}
      <div
        style={{
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)',
          border: '1.5px solid #fbcfe8',
          color: '#db2777',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 2px 8px rgba(236,72,153,0.15)'
        }}
      >
        <Bot size={20} />
      </div>

      {/* AI Message Bubble Body */}
      <div style={{ flex: 1, maxWidth: '90%' }}>
        <div
          style={{
            background: '#ffffff',
            borderRadius: '18px',
            borderTopLeftRadius: '4px',
            border: '1px solid #e2e8f0',
            padding: '16px 18px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}
        >
          {/* 1. Specialist Header Badge */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid #f1f5f9',
              paddingBottom: '8px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
                  color: '#ffffff',
                  fontSize: '10px',
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: '999px',
                  letterSpacing: '0.3px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px'
                }}
              >
                <Sparkles size={10} /> CHUYÊN GIA DA LIỄU
              </span>
              <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>
                Aura Beauty Clinic
              </span>
            </div>
            <span
              style={{
                fontSize: '10px',
                color: '#10b981',
                background: '#ecfdf5',
                padding: '2px 6px',
                borderRadius: '6px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px'
              }}
              title="Đã đối chiếu kiến thức da liễu chuyên môn"
            >
              <CheckCircle2 size={10} />{' '}
              Chuẩn Chuyên Môn
            </span>
          </div>

          {/* 2. Structured Prose Text (Formatted without walls of text) */}
          <FormattedProseContent text={cleanedText} />

          {/* 3. Visual Product Cards Grid / Deck (Images, Colors, Action Buttons) */}
          {products && products.length > 0 && (
            <div
              style={{
                marginTop: '4px',
                paddingTop: '12px',
                borderTop: '1px dashed #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '2px'
                }}
              >
                <span
                  style={{
                    fontSize: '12.5px',
                    fontWeight: 800,
                    color: '#0f172a',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Sparkles size={14} style={{ color: '#ec4899' }} />
                  Gợi ý sản phẩm chính hãng phù hợp ({products.length}):
                </span>
                <span style={{ fontSize: '11px', color: '#db2777', fontWeight: 700 }}>
                  100% Chuẩn CBMP
                </span>
              </div>

              {/* Cards Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                  gap: '12px'
                }}
              >
                {products.map((p) => (
                  <ProductChatCard
                    key={p.id}
                    product={p}
                    onSelectProduct={onSelectProduct}
                    onOpenTryOn={onOpenTryOn}
                    onAddToCart={onAddToCart}
                    onAddToast={onAddToast}
                  />
                ))}
              </div>
            </div>
          )}

          {/* 4. Streaming Indicator */}
          {isStreaming && isLast && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ec4899', fontSize: '12px', fontStyle: 'italic', padding: '4px 0' }}>
              <span className="animate-spin">⚡</span>
              <span>Chuyên gia đang phân tích và tìm giải pháp phù hợp...</span>
            </div>
          )}

          {/* 5. Interactive Action Buttons (1-Click Actions) */}
          {actionCards && actionCards.length > 0 && (
            <div style={{ marginTop: '6px', paddingTop: '8px', borderTop: '1px solid #f8fafc' }}>
              <ActionButtonsList
                actions={actionCards}
                onExecuteAction={onExecuteAction}
                isStreaming={isStreaming && isLast}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Parses and renders prose text with colors, badges, callouts, and clean formatting.
 * Eliminates walls of text completely.
 */
function FormattedProseContent({ text }) {
  if (!text) return null;

  const lines = text.split('\n');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', lineHeight: 1.55, color: '#334155' }}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} style={{ height: '4px' }} />;

        // Header lines: ### or 1. Thấu Cảm...
        if (/^(?:###|\d+\.\s*[🔬🩺🛍️📦⚡🎁🔄💯⚖️🏪📋🚀💰🌿💧✨🌟💳🏧🎟️💡🛡️]|☀️|🌙)/.test(trimmed)) {
          return (
            <div
              key={idx}
              style={{
                fontSize: '13.5px',
                fontWeight: 800,
                color: '#be185d',
                marginTop: '6px',
                marginBottom: '2px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              {renderBoldText(trimmed.replace(/^###\s*/, ''))}
            </div>
          );
        }

        // Callout box: 💡 Lời khuyên or 🚨 Cấp cứu or ⚠️ Cảnh báo
        if (trimmed.startsWith('💡') || trimmed.startsWith('🚨') || trimmed.startsWith('⚠️') || trimmed.startsWith('👉')) {
          const isDanger = trimmed.startsWith('🚨') || trimmed.startsWith('⚠️');
          return (
            <div
              key={idx}
              style={{
                marginTop: '6px',
                marginBottom: '4px',
                padding: '10px 14px',
                background: isDanger ? '#fff1f2' : '#fefce8',
                border: isDanger ? '1px solid #fecdd3' : '1px solid #fef08a',
                borderRadius: '12px',
                fontSize: '12.5px',
                lineHeight: 1.55,
                color: isDanger ? '#9f1239' : '#854d0e',
                boxShadow: '0 2px 6px rgba(0,0,0,0.02)'
              }}
            >
              {renderBoldText(trimmed)}
            </div>
          );
        }

        // Skin Profile pill callout: e.g. "Dựa trên hồ sơ làn da của bạn (COMBINATION)..."
        if (/hồ sơ làn da|skin profile|da của bạn/i.test(trimmed) && trimmed.length < 140) {
          return (
            <div
              key={idx}
              style={{
                padding: '6px 12px',
                background: 'linear-gradient(135deg, #fdf2f8 0%, #f5f3ff 100%)',
                border: '1px solid #fbcfe8',
                borderRadius: '10px',
                color: '#831843',
                fontSize: '12.5px',
                fontWeight: 650,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>🧬</span>
              <span>{renderBoldText(trimmed)}</span>
            </div>
          );
        }

        // Bullet points
        if (trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('*')) {
          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                paddingLeft: '4px'
              }}
            >
              <span style={{ color: '#ec4899', fontSize: '11px', lineHeight: '1.8' }}>●</span>
              <div style={{ flex: 1 }}>{renderBoldText(trimmed.replace(/^[•\-*]\s*/, ''))}</div>
            </div>
          );
        }

        // Standard prose line
        return (
          <div key={idx} style={{ color: '#334155' }}>
            {renderBoldText(trimmed)}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Highlights **bold** markdown segments with a soft tint
 */
function renderBoldText(str) {
  if (!str) return '';
  const parts = str.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, pIdx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong
          key={pIdx}
          style={{
            color: '#0f172a',
            fontWeight: 750,
            background: 'rgba(236, 72, 153, 0.08)',
            padding: '1px 4px',
            borderRadius: '4px'
          }}
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}
