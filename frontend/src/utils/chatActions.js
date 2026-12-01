/**
 * Aura Beauty Mall - Chat Action Metadata & Parser Utilities
 * Handles dual-format action cards: SSE structured events and inline [ACTION:type|label] tags.
 */

export function stripActionTags(text) {
  if (!text) return '';
  return text
    .replace(/\[ACTION:[A-Za-z0-9_-]+\|[^\]]+\]/g, '')
    .replace(/\[(Yêu Cầu Hoàn Tiền|Xem Lộ Trình Vận Đơn|Thử Màu AR 60 FPS|Thử Màu Trực Tiếp|Xem Phác Đồ Phục Hồi 72H|Hotline CSKH 1900 6868|Vào Kênh Người Bán)\]/g, '')
    .trim();
}

export function parseActionsFromMessage(text, structuredActions = []) {
  const actionsMap = new Map();

  const addAction = (id, type, label, variant = 'neutral', icon = 'ExternalLink', payload = {}) => {
    const cleanId = id || type;
    if (!cleanId || actionsMap.has(cleanId)) return;

    let finalVariant = variant;
    let finalIcon = icon;

    if (type === 'REFUND_REQUEST' || label.includes('Hoàn Tiền')) {
      finalVariant = 'danger';
      finalIcon = 'RotateCcw';
    } else if (type === 'ORDER_TRACKING' || label.includes('Lộ Trình') || label.includes('Vận Đơn')) {
      finalVariant = 'success';
      finalIcon = 'Truck';
    } else if (type === 'AR_TRYON' || type === 'VTO_TRYON' || label.includes('Thử Màu') || label.includes('AR')) {
      finalVariant = 'accent';
      finalIcon = 'Sparkles';
    } else if (type === 'RECOVERY_72H' || label.includes('Phục Hồi 72H')) {
      finalVariant = 'warning';
      finalIcon = 'ShieldCheck';
    } else if (type === 'HOTLINE_SUPPORT' || label.includes('1900 6868')) {
      finalVariant = 'info';
      finalIcon = 'PhoneCall';
    } else if (type === 'SELLER_CENTER' || label.includes('Kênh Người Bán') || label.includes('Official Mall')) {
      finalVariant = 'accent';
      finalIcon = 'ExternalLink';
    }

    actionsMap.set(cleanId, {
      id: cleanId,
      type: type || cleanId,
      label: label.replace(/^\[/, '').replace(/\]$/, '').trim(),
      variant: finalVariant,
      icon: finalIcon,
      payload: payload || {}
    });
  };

  // 1. Process structured actions from SSE event
  if (Array.isArray(structuredActions)) {
    for (const a of structuredActions) {
      if (!a) continue;
      const type = a.type || a.id || a.actionId || 'ACTION';
      const label = a.title || a.label || a.id || 'Thao Tác';
      addAction(a.id || type, type, label, a.variant, a.icon, a.payload || a.params);
    }
  }

  // 2. Process inline tags: [ACTION:type|label]
  const inlineRegex = /\[ACTION:([A-Za-z0-9_-]+)\|([^\]]+)\]/g;
  let match;
  while ((match = inlineRegex.exec(text || '')) !== null) {
    const type = match[1].trim();
    const label = match[2].trim();
    addAction(type, type, label);
  }

  // 3. Process bracketed titles
  const bracketedPatterns = [
    { regex: /\[Yêu Cầu Hoàn Tiền\]/i, type: 'REFUND_REQUEST', label: 'Yêu Cầu Hoàn Tiền' },
    { regex: /\[Xem Lộ Trình Vận Đơn\]/i, type: 'ORDER_TRACKING', label: 'Xem Lộ Trình Vận Đơn' },
    { regex: /\[Thử Màu (?:AR 60 FPS|Trực Tiếp)\]/i, type: 'AR_TRYON', label: 'Thử Màu Trực Tiếp' },
    { regex: /\[Xem Phác Đồ Phục Hồi 72H\]/i, type: 'RECOVERY_72H', label: 'Xem Phác Đồ Phục Hồi 72H' },
    { regex: /\[Hotline CSKH 1900 6868\]/i, type: 'HOTLINE_SUPPORT', label: 'Hotline CSKH 1900 6868' },
    { regex: /\[Vào Kênh Người Bán\]/i, type: 'SELLER_CENTER', label: 'Vào Kênh Người Bán' }
  ];

  for (const bp of bracketedPatterns) {
    if (bp.regex.test(text || '')) {
      addAction(bp.type, bp.type, bp.label);
    }
  }

  return Array.from(actionsMap.values());
}
