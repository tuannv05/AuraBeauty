/**
 * Aura Beauty Mall — Bộ Não Dược Sĩ AI Tư Vấn Trọng Tâm Đa Chủ Đề (Answer-First Clinical Brain)
 * - Trả lời thẳng câu hỏi/yêu cầu của khách hàng ngay từ câu đầu tiên (Answer-First)
 * - Tương xứng với từng loại câu hỏi (không spam sản phẩm khi khách hỏi kiến thức/chính sách/chào hỏi)
 * - Kết nối truy hồi lai 355 sản phẩm thật đa ngành hàng (Skincare, Nước hoa, Tóc, Cơ thể, Makeup, Viên uống)
 * - Tuyệt đối tôn trọng dị ứng, thai kỳ, độ tuổi, sản phẩm đang xem & lịch sử hội thoại
 */

import { analyzeProductInci } from './inciQuickAnalyzer.js';
import {
  findProductsMentionedInText,
  retrieveGroundedProducts,
  filterProductsByAllergies,
  serializeProductsForLlm,
  stripVietnameseAccents
} from './catalogRagRetriever.js';

const SKIN_TYPE_LABELS = {
  OILY: 'Da dầu',
  DEHYDRATED_OILY: 'Da dầu thiếu nước',
  DRY: 'Da khô',
  COMBINATION: 'Da hỗn hợp',
  SENSITIVE: 'Da nhạy cảm / kích ứng',
  NORMAL: 'Da thường'
};

function formatVnd(val) {
  return Number(val || 0).toLocaleString('vi-VN') + ' ₫';
}

function parseBudget(text = '') {
  const lower = text.toLowerCase();
  const underK = lower.match(/(?:dưới|tầm|khoảng|tối đa|ngân sách|budget|rẻ hơn|<=?)\s*(\d{2,4})\s*k\b/);
  if (underK) {
    const max = Number(underK[1]) * 1000;
    return { max, label: `Dưới ${Number(underK[1]).toLocaleString('vi-VN')}k` };
  }
  const underTrieu = lower.match(/(?:dưới|tầm|khoảng|tối đa|ngân sách|<=?)\s*(\d(?:[.,]\d)?)\s*(?:triệu|tr|củ)\b/);
  if (underTrieu) {
    const val = parseFloat(underTrieu[1].replace(',', '.')) * 1000000;
    return { max: Math.round(val), label: `Dưới ${underTrieu[1]} triệu` };
  }
  if (/(học sinh|sinh viên|tiết kiệm|bình dân|giá rẻ)/i.test(lower)) {
    return { max: 350000, label: 'Tiết kiệm (≤ 350k/món)' };
  }
  if (/(cao cấp|luxury|hi-end|xịn nhất|không giới hạn)/i.test(lower)) {
    return { max: 5000000, label: 'Cao cấp / Chuyên sâu' };
  }
  return null;
}

/**
 * Trích xuất bộ nhớ tư vấn xuyên suốt lịch sử hội thoại hiện tại + hồ sơ da + dị ứng.
 */
export function extractConsultationMemory(messages = [], skinProfile = {}) {
  const userMessages = (messages || []).filter(
    (m) => m && (m.sender === 'user' || m.role === 'user')
  );
  const aiMessages = (messages || []).filter(
    (m) => m && (m.sender === 'ai' || m.role === 'assistant')
  );

  const combinedUserText = userMessages.map((m) => m.text || m.content || '').join('\n');
  const lower = combinedUserText.toLowerCase();

  let skinType = skinProfile?.skinType || null;
  if (/(dầu.*thiếu nước|bóng dầu.*căng|rửa.*căng.*nhờn)/i.test(lower)) {
    skinType = 'DEHYDRATED_OILY';
  } else if (/(hỗn hợp|dầu vùng chữ t.*má khô|má khô.*chữ t dầu)/i.test(lower)) {
    skinType = 'COMBINATION';
  } else if (/(nhạy cảm|kích ứng|đỏ rát|châm chích|dễ mẩn đỏ)/i.test(lower)) {
    skinType = 'SENSITIVE';
  } else if (/(da khô|khô ráp|bong tróc|nứt nẻ)/i.test(lower)) {
    skinType = 'DRY';
  } else if (/(da.*(?:rất |quá |hơi |siêu |nhiều )?dầu|rất dầu|bóng nhờn|nhờn rít|tiết nhiều dầu|đổ dầu)/i.test(lower)) {
    skinType = 'OILY';
  }

  let oilZone = null;
  if (/(cả mặt|toàn mặt|khắp mặt|chữ u)/i.test(lower)) oilZone = 'Toàn mặt';
  else if (/(chữ t|vùng mũi|trán|cằm)/i.test(lower)) oilZone = 'Vùng chữ T';

  const concernRules = [
    { key: 'Mụn ẩn', rx: /mụn ẩn|liti|sần sùi/i },
    { key: 'Mụn viêm sưng', rx: /mụn viêm|mụn sưng|mụn mủ|mụn bọc|sưng đỏ/i },
    { key: 'Mụn đầu đen / LCL to', rx: /mụn đầu đen|mụn cám|lỗ chân lông|bít tắc/i },
    { key: 'Đổ dầu thừa', rx: /đổ dầu|bóng nhờn|tiết dầu|kiềm dầu/i },
    { key: 'Thâm mụn', rx: /thâm mụn|vết thâm|thâm đỏ|thâm đen/i },
    { key: 'Nám / Xỉn màu', rx: /nám|tàn nhang|sạm da|không đều màu|xỉn màu/i },
    { key: 'Khô căng / Bong tróc', rx: /bong tróc|khô căng|mất nước|nứt nẻ/i },
    { key: 'Đỏ rát / Tổn thương màng da', rx: /đỏ rát|kích ứng|châm chích|yếu da|sau peel|nhiễm corti/i },
    { key: 'Lão hóa / Nếp nhăn', rx: /lão hóa|nếp nhăn|chảy xệ|kém đàn hồi/i },
    { key: 'Chống nắng hàng ngày', rx: /chống nắng|spf|tia uv/i },
    { key: 'An toàn thai kỳ', rx: /bà bầu|mang thai|mẹ bầu|cho con bú/i }
  ];
  const concerns = concernRules.filter((r) => r.rx.test(lower)).map((r) => r.key);

  // Merge user-stated allergies + skinProfile allergies
  const allergySet = new Set(
    Array.isArray(skinProfile?.allergies) ? skinProfile.allergies.filter(Boolean) : []
  );
  if (/dị ứng.*cồn|kiêng cồn|không cồn|nhạy cảm.*cồn/i.test(lower)) allergySet.add('Cồn (Alcohol)');
  if (/dị ứng.*hương liệu|kiêng hương liệu|không hương liệu|fragrance/i.test(lower)) allergySet.add('Hương liệu (Fragrance)');
  if (/dị ứng.*paraben|không paraben/i.test(lower)) allergySet.add('Paraben');
  if (/dị ứng.*silicone|không silicone/i.test(lower)) allergySet.add('Silicone');
  const allergies = Array.from(allergySet);

  const pregnancy = /(bà bầu|mang thai|mẹ bầu|cho con bú)/i.test(lower);
  const ageGroup = /(dậy thì|13 tuổi|14 tuổi|15 tuổi|16 tuổi|17 tuổi|18 tuổi|cấp 2|cấp 3|học sinh)/i.test(lower)
    ? 'TEEN'
    : null;

  const habits = [];
  if (/(rửa mặt\s*(?:3|4|5|nhiều|liên tục|sạch kin kít)|rửa\s*(?:3|4|5)\s*lần|rửa mặt ngày\s*(?:3|4|5)|tạo bọt mạnh|xà phòng)/i.test(lower)) {
    habits.push({
      id: 'OVER_WASHING',
      label: 'Rửa mặt quá nhiều lần/ngày hoặc dùng bọt tẩy mạnh',
      rx: /(rửa mặt\s*(?:3|4|5|nhiều|liên tục|sạch kin kít)|rửa\s*(?:3|4|5)\s*lần|rửa mặt ngày\s*(?:3|4|5)|tạo bọt mạnh|xà phòng)/i,
      critique: 'Rửa mặt từ 3 lần/ngày hoặc dùng sữa rửa mặt kiềm cao làm mất lớp màng lipid tự nhiên, khiến tuyến bã nhờn phản ứng tiết dầu bù nhiều hơn.'
    });
  }
  if (/(không bôi kem dưỡng|không thoa kem dưỡng|bỏ kem dưỡng|không dùng dưỡng ẩm|không cần dưỡng ẩm|ngại dưỡng ẩm|sợ bí)/i.test(lower)) {
    habits.push({
      id: 'SKIPPING_MOISTURIZER',
      label: 'Bỏ bước kem dưỡng ẩm vì sợ bí da',
      rx: /(không bôi kem dưỡng|không thoa kem dưỡng|bỏ kem dưỡng|không dùng dưỡng ẩm|không cần dưỡng ẩm|ngại dưỡng ẩm|sợ bí)/i,
      critique: 'Da dầu bỏ dưỡng ẩm làm thiếu nước bề mặt, tuyến bã nhờn càng tiết dầu bù nhiều hơn. Bạn chỉ cần đổi sang kết cấu gel/lotion thấm thoáng không dầu.'
    });
  }
  if (/(giấy thấm dầu.*(?:liên tục|cả ngày|nhiều lần)|thấm dầu liên tục)/i.test(lower)) {
    habits.push({
      id: 'OVER_BLOTTING',
      label: 'Lạm dụng giấy thấm dầu liên tục',
      rx: /(giấy thấm dầu.*(?:liên tục|cả ngày|nhiều lần)|thấm dầu liên tục)/i,
      critique: 'Ép giấy thấm dầu quá nhiều lần/ngày kích thích tuyến bã nhờn tăng tiết dầu nhanh hơn; chỉ nên thấm nhẹ 1–2 lần vào trưa/chiều.'
    });
  }
  if (/(không chống nắng|lười chống nắng|không bôi kcn|ngại kem chống nắng)/i.test(lower)) {
    habits.push({
      id: 'NO_SUNSCREEN',
      label: 'Chưa dùng kem chống nắng',
      rx: /(không chống nắng|lười chống nắng|không bôi kcn|ngại kem chống nắng)/i,
      critique: 'Tia UV làm oxy hóa bã nhờn thành mụn đầu đen và làm vết thâm mụn đậm màu kéo dài nhiều tháng.'
    });
  }
  if (/(nặn mụn|tẩy da chết hạt|scrub|cà phê.*mặt)/i.test(lower) && /(mụn|viêm|sưng)/i.test(lower)) {
    habits.push({
      id: 'HARSH_PHYSICAL',
      label: 'Tẩy hạt vật lý / tự nặn mụn',
      rx: /(nặn mụn|tẩy da chết hạt|scrub|cà phê.*mặt)/i,
      critique: 'Hạt scrub vật lý hoặc nặn tay trên vùng mụn dễ làm rách nang lông, đẩy vi khuẩn lan rộng và để lại sẹo rỗ.'
    });
  }
  if (/(bha|aha|salicylic)/i.test(lower) && /(retinol|retinoid)/i.test(lower)) {
    habits.push({
      id: 'CONFLICT_BHA_RETINOL',
      label: 'Dùng chung BHA + Retinol',
      rx: /(bha|aha|salicylic)/i,
      critique: 'Dùng BHA/AHA và Retinol cùng một buổi tối dễ phá vỡ màng ẩm và gây đỏ rát. Cần tách cách ngày hoặc luân phiên tối chẵn – lẻ.'
    });
  }
  if (/(vitamin\s*c|ascorbic)/i.test(lower) && /(retinol|bha|aha)/i.test(lower)) {
    habits.push({
      id: 'CONFLICT_VITC_ACID',
      label: 'Dùng Vitamin C + Acid/Retinol',
      rx: /(vitamin\s*c|ascorbic)/i,
      critique: 'Nên đưa Vitamin C lên buổi sáng (kèm kem chống nắng) và để Retinol/BHA vào các buổi tối tách biệt.'
    });
  }

  const currentActives = [];
  if (/\bbha\b|salicylic/i.test(lower)) currentActives.push('BHA');
  if (/\baha\b|glycolic|lactic/i.test(lower)) currentActives.push('AHA');
  if (/retinol|retinoid/i.test(lower)) currentActives.push('Retinol');
  if (/niacinamide|\bb3\b/i.test(lower)) currentActives.push('Niacinamide');
  if (/\bb5\b|panthenol/i.test(lower)) currentActives.push('Vitamin B5');
  if (/ceramide/i.test(lower)) currentActives.push('Ceramide');
  if (/hyaluron|\bha\b/i.test(lower)) currentActives.push('Hyaluronic Acid');
  if (/vitamin\s*c|ascorb/i.test(lower)) currentActives.push('Vitamin C');
  if (/rau má|centella|cica/i.test(lower)) currentActives.push('Rau má');

  let budget = null;
  for (let i = userMessages.length - 1; i >= 0; i--) {
    const parsed = parseBudget(userMessages[i].text || userMessages[i].content || '');
    if (parsed) {
      budget = parsed;
      break;
    }
  }

  const suggestedProductIds = new Set();
  let lastRecommendedProducts = [];
  for (const m of aiMessages) {
    if (Array.isArray(m.recommendedProducts) && m.recommendedProducts.length > 0) {
      lastRecommendedProducts = m.recommendedProducts;
      m.recommendedProducts.forEach((p) => {
        if (p?.id) suggestedProductIds.add(p.id);
      });
    }
  }

  return {
    skinType,
    skinTypeLabel: SKIN_TYPE_LABELS[skinType] || 'Chưa xác định rõ',
    oilZone,
    concerns,
    allergies,
    pregnancy,
    ageGroup,
    habits,
    currentActives,
    budget,
    suggestedProductIds,
    lastRecommendedProducts,
    turnCount: userMessages.length
  };
}

/**
 * Backward-compatible recommendation helper backed by Universal 355-Product Retriever.
 */
export function recommendVerifiedProducts({
  catalogProducts = [],
  neededActives = [],
  categoryHints = [],
  allowedCategories = ['Skincare', 'Cleanser', 'Chăm sóc da mặt'],
  allergies = [],
  maxPrice = null,
  excludeIds = new Set(),
  limit = 3
}) {
  const hintText = categoryHints.map((r) => (r instanceof RegExp ? r.source : String(r))).join(' ');
  const queryText = [...neededActives, hintText].filter(Boolean).join(' ');
  return retrieveGroundedProducts({
    query: queryText,
    catalogProducts,
    neededActives,
    allowedCategories,
    allergies,
    maxPrice,
    excludeIds,
    limit
  });
}

/**
 * Chuẩn bị ngữ cảnh Grounded RAG + Safety Notes để gửi lên Real LLM (Gemini/OpenAI/Ollama).
 */
export function buildLlmGroundingContext({
  question = '',
  history = [],
  skinProfile = {},
  catalogProducts = [],
  activeProduct = null
}) {
  const combinedHistory = [...(history || []), { sender: 'user', text: question }];
  const memory = extractConsultationMemory(combinedHistory, skinProfile);

  const isPureGreeting = /^(xin chào|chào bạn|chào shop|hello|hi\b|cảm ơn|thanks|ok|vâng|dạ)/i.test(question.trim()) && question.trim().length < 40;
  const isMedicalEmergency = /(mụn nang|mụn mạch lươn|nhiễm trùng|chảy mủ|sốt nhẹ|sưng phù mặt|khó thở)/i.test(question);
  const isOrderPolicy = /(đơn hàng|vận đơn|giao hàng|bao lâu tới|freeship|đổi trả|hoàn tiền|hạn sử dụng|fefo|ký quỹ|escrow|mở shop)/i.test(question);
  const isKnowledgeOnly = !/(gợi ý|đề xuất|mua gì|mua loại nào|nên dùng sản phẩm nào|chọn loại nào|giá bao nhiêu|so sánh|tư vấn bộ)/i.test(question) &&
    /(có cần|nên bôi.*trước|hay sau|khác nhau thế nào|phân biệt|bảo quản|vì sao|tại sao|thật giả)/i.test(question);

  const shouldShowProducts = !isPureGreeting && !isMedicalEmergency && !isOrderPolicy && !isKnowledgeOnly;

  const isPerfumeIntent = /(nước hoa|mùi hương|xịt thơm|lưu hương|edp|edt|perfume)/i.test(question);
  const mentioned = findProductsMentionedInText(question, catalogProducts);
  let retrieved = [];
  if (shouldShowProducts) {
    if (mentioned.length > 0) {
      retrieved = (isPerfumeIntent ? mentioned : filterProductsByAllergies(mentioned, memory.allergies)).slice(0, 4);
    }
    if (retrieved.length < 4) {
      const more = retrieveGroundedProducts({
        query: question,
        catalogProducts,
        allowedCategories: isPerfumeIntent ? ['Nước hoa'] : null,
        allergies: memory.allergies,
        skipAllergyFilter: isPerfumeIntent,
        maxPrice: memory.budget?.max || null,
        excludeIds: memory.suggestedProductIds,
        limit: 6
      });
      const seen = new Set(retrieved.map((p) => p.id));
      for (const item of more) {
        if (!seen.has(item.id)) {
          retrieved.push(item);
          seen.add(item.id);
        }
      }
    }
  }

  const safetyNotes = [];
  if (memory.pregnancy) {
    safetyNotes.push('Khách hàng đang mang thai/cho con bú: Cấm tuyệt đối gợi ý Retinol/Retinoid, hạn chế BHA diện rộng.');
  }
  if (memory.allergies.length > 0) {
    safetyNotes.push(`Tuyệt đối tránh các thành phần khách dị ứng: ${memory.allergies.join(', ')}.`);
  }
  if (isPerfumeIntent && memory.allergies.some((a) => /(cồn|alcohol|hương liệu|fragrance|parfum)/i.test(String(a || '')))) {
    safetyNotes.push('Khách hỏi nước hoa nhưng hồ sơ da mặt có tránh Cồn/Hương liệu: hãy tư vấn rõ nên xịt lên quần áo hoặc đuôi tóc (cách 15–20cm) thay vì xịt trực tiếp lên vùng da cổ nhạy cảm.');
  }
  if (isMedicalEmergency) {
    safetyNotes.push('Có dấu hiệu bệnh lý da liễu nặng/nhiễm trùng: Bắt buộc khuyên đi khám bác sĩ chuyên khoa da liễu trực tiếp, KHÔNG bán sản phẩm OTC.');
  }

  const normalizedActive = activeProduct
    ? {
        id: activeProduct.id,
        name: activeProduct.name,
        brand: activeProduct.brand,
        category: activeProduct.category,
        priceVnd: activeProduct.price || activeProduct.variants?.[0]?.price || 0,
        topActives: analyzeProductInci(activeProduct).topActives.map((a) => a.name),
        safetyFlags: analyzeProductInci(activeProduct).safetyFlags
      }
    : null;

  return {
    memory,
    shouldShowProducts,
    matchedProducts: retrieved.slice(0, 3),
    catalogContext: shouldShowProducts ? serializeProductsForLlm(retrieved.slice(0, 6)) : [],
    activeProductContext: normalizedActive,
    safetyNotes: safetyNotes.join(' ')
  };
}

function checkProductAllergyConflict(product, allergies = []) {
  if (!product || !Array.isArray(allergies) || allergies.length === 0) return [];
  const filtered = filterProductsByAllergies([product], allergies);
  if (filtered.length === 0) return allergies;
  return [];
}

/**
 * Hàm sinh câu trả lời Trọng Tâm & Thẩm Định Khoa Học cho Dược Sĩ AI (Local Engine / Seamless Fallback).
 */
export function generateConsultativeReply({
  question = '',
  history = [],
  skinProfile = {},
  currentUser = null,
  catalogProducts = [],
  activeProduct = null,
  hasImage = false
}) {
  const qTrim = (question || '').trim();
  const qLow = qTrim.toLowerCase();
  const qNorm = stripVietnameseAccents(qTrim);
  const userName = currentUser?.name || currentUser?.fullName || 'bạn';

  const combinedHistory = [...(history || []), { sender: 'user', text: qTrim }];
  const memory = extractConsultationMemory(combinedHistory, skinProfile);
  const excludeIds = memory.suggestedProductIds;
  const maxPrice = memory.budget?.max || null;

  let fullReply = '';
  let actionCards = [];
  let targetedProducts = [];
  let comparisonMatrix = null;
  let routine28Days = null;
  let safetyCallout = null;
  let followUpSuggestions = [];
  let intentMeta = {
    intentMode: 'CONSULTATIVE_DIALOG',
    modeTitle: 'Tư vấn đúng trọng tâm'
  };

  // =========================================================================
  // 1. CẢNH BÁO Y KHOA KHẨN CẤP (Mụn nang mủ, nhiễm trùng, sốt, sưng phù)
  // =========================================================================
  if (/(mụn nang|mụn mạch lươn|mụn.*có mủ|mủ đau nhức|nhiễm trùng|sốt nhẹ|sưng phù mặt|khó thở|phỏng rát nặng)/i.test(qLow)) {
    intentMeta = { intentMode: 'MEDICAL_ESCALATION', modeTitle: 'Khuyến cáo thăm khám y khoa' };
    safetyCallout = {
      level: 'danger',
      title: 'Cần thăm khám Bác sĩ Da liễu trực tiếp',
      detail: 'Tình trạng mụn viêm nang/mủ sâu hoặc sưng nóng kèm sốt là dấu hiệu viêm nhiễm mô sâu, không tự điều trị tại nhà bằng mỹ phẩm thông thường.'
    };
    fullReply = `⚠️ **Bạn KHÔNG nên tự ý mua mỹ phẩm hay kem bôi trị mụn để xử lý tình trạng này tại nhà.**

Khi xuất hiện dấu hiệu **mụn nang sưng to, có mủ đau nhức, sưng phù hoặc sốt**, tổn thương đã nằm ở tầng trung bì sâu và có nguy cơ nhiễm khuẩn hoặc để lại sẹo rỗ vĩnh viễn:
• 🏥 **Việc cần làm ngay**: Đặt lịch khám **Bác sĩ chuyên khoa Da liễu** để được soi da, kê đơn kháng sinh/kháng viêm đúng phác đồ hoặc dẫn lưu vô trùng an toàn.
• ❌ **Tuyệt đối tránh**: Tự nặn, chích mủ tại nhà, đắp lá dân gian hay chồng acid/retinol lên vùng đang sưng nóng.
• 💧 **Chăm sóc tạm thời trong lúc chờ đi khám**: Chỉ rửa nhẹ bằng nước sạch hoặc nước muối sinh lý/gel pH 5.5 thật dịu nhẹ, tránh trang điểm đè lên nốt viêm.`;
    followUpSuggestions = [
      'Trong lúc chờ khám bác sĩ mình rửa mặt thế nào?',
      'Dấu hiệu nào cần đi cấp cứu da liễu ngay?',
      'Sau khi bác sĩ điều trị ổn định thì phục hồi da ra sao?'
    ];
  }

  // =========================================================================
  // 2. XỬ LÝ ẢNH THÀNH PHẦN INCI KHI KHÔNG BẬT CỔNG VISION LLM
  // =========================================================================
  else if (hasImage && qTrim.length < 45 && !/(retinol|bha|niacinamide|vitamin|ceramide|aqua|glycerin)/i.test(qLow)) {
    intentMeta = { intentMode: 'IMAGE_INCI_GUIDE', modeTitle: 'Soi ảnh bảng thành phần' };
    fullReply = `📷 Mình đã nhận được hình ảnh bạn vừa gửi! Hiện máy chủ phân tích hình ảnh chuyên sâu đang ở chế độ **tư vấn nội bộ offline**, nên để mình đọc chính xác từng hoạt chất và chấm điểm hợp da cho bạn ngay lập tức, bạn có thể:

1. **Gõ nhanh tên sản phẩm** hoặc **3–5 thành phần đứng đầu trên nhãn chai** — mình sẽ giải mã công dụng, chỉ số gây bít tắc và cảnh báo kích ứng ngay.
2. *(Dành cho quản trị viên/Dev)*: Thêm ` + '`GEMINI_API_KEY`' + ` hoặc ` + '`OPENAI_API_KEY`' + ` vào file ` + '`.env`' + ` để bật chế độ đọc ảnh trực tiếp từ bao bì mỹ phẩm.`;
    followUpSuggestions = [
      'Sản phẩm chứa Alcohol Denat và Parfum có hợp da nhạy cảm?',
      'Kiểm tra giúp mình kem dưỡng La Roche-Posay B5+',
      'Cách đọc thứ tự 5 thành phần đầu bảng INCI'
    ];
  }

  // =========================================================================
  // 3. NHẬN DIỆN SẢN PHẨM KHÁCH ĐANG XEM TRỰC TIẾP (PAGE-AWARE PDP)
  // =========================================================================
  else if (
    activeProduct &&
    /(sản phẩm này|cái này|chai này|hũ này|thỏi này|em này|món này|đang xem|hợp với.*mình|hợp đi làm|ưu nhược điểm|thành phần của nó|giá em này)/i.test(qLow)
  ) {
    intentMeta = { intentMode: 'ACTIVE_PRODUCT_AUDIT', modeTitle: 'Thẩm định sản phẩm đang xem' };
    const prof = analyzeProductInci(activeProduct);
    const conflicts = checkProductAllergyConflict(activeProduct, memory.allergies);
    const activeNames = prof.topActives.map((a) => `**${a.name}**`).join(', ') || 'công thức tiêu chuẩn theo danh mục';
    const price = activeProduct.price || activeProduct.variants?.[0]?.price;

    if (conflicts.length > 0) {
      safetyCallout = {
        level: 'danger',
        title: 'Cảnh báo xung đột hồ sơ dị ứng cá nhân',
        detail: `Sản phẩm này có yếu tố không phù hợp với danh sách cần tránh của bạn (${conflicts.join(', ')}).`
      };
    }

    const isPerfume = /nước hoa/i.test(activeProduct.category || '');
    const contextVerdict = isPerfume
      ? (/văn phòng|ban ngày|đi làm|mùa hè/i.test(qLow)
          ? `**Có thể dùng đi làm ban ngày nếu xịt đúng liều (1–2 shot)** — tuy nhiên ${activeProduct.brand || 'dòng nước hoa này'} thiên về nét sang trọng, lưu hương lâu (8–12h), nên vào phòng kín điều hòa hoặc trưa hè bạn tránh xịt quá 3–4 shot để không gây nồng cho đồng nghiệp.`
          : `Đây là dòng **${activeProduct.category}** chính hãng từ **${activeProduct.brand}** (${price ? formatVnd(price) : 'giá niêm yết trên trang'}), nổi bật với phong cách sang trọng và độ bám tỏa rất tốt.`)
      : `${conflicts.length > 0 ? '⚠️ **Cân nhắc kỹ trước khi mua**' : `✅ **Phù hợp với hồ sơ ${memory.skinTypeLabel}**`}: Bảng thành phần nổi bật gồm ${activeNames}, chỉ số gây bít tắc **${prof.maxComedogenic}/5**${prof.conflictNote ? ` — lưu ý tránh dùng chồng cùng buổi với *${prof.conflictNote}*` : ''}.`;

    fullReply = `🔎 **Đánh Giá Trực Tiếp "${activeProduct.name}" (${price ? formatVnd(price) : 'Chính hãng'})**:

• **Kết luận trọng tâm**: ${contextVerdict}
• **Điểm cộng nổi bật**: ${activeProduct.description ? activeProduct.description.slice(0, 220) : activeNames}.
• **Chứng từ & An toàn**: ${prof.safetyFlags.join(' · ')}${activeProduct.registrationNumber ? ` · Số CBMP: \`${activeProduct.registrationNumber}\`` : ''}.`;

    followUpSuggestions = [
      isPerfume ? 'Gợi ý thêm 2 mùi nước hoa văn phòng nhẹ nhàng hơn' : 'Sản phẩm này dùng vào buổi sáng hay buổi tối tốt hơn?',
      `So sánh ${activeProduct.brand || 'sản phẩm này'} với một lựa chọn tương đương`,
      'Cách dùng chuẩn để đạt hiệu quả tối đa'
    ];
  }

  // =========================================================================
  // 4. HỎI NỐI TIẾP VỀ SẢN PHẨM VỪA GỢI Ý Ở LƯỢT TRƯỚC ("Cái đầu tiên", "Món thứ 2", "Rẻ hơn")
  // =========================================================================
  else if (
    memory.lastRecommendedProducts.length > 0 &&
    /(cái đầu tiên|món đầu tiên|sản phẩm đầu|cái thứ nhất|cái thứ 2|cái thứ hai|món thứ 2|cái thứ 3|món cuối|giá chính xác|dùng sáng hay tối|rẻ hơn|giá mềm hơn)/i.test(qLow)
  ) {
    intentMeta = { intentMode: 'PREVIOUS_PRODUCT_FOLLOWUP', modeTitle: 'Giải đáp chi tiết sản phẩm vừa gợi ý' };
    const wantSecond = /(thứ 2|thứ hai)/i.test(qLow);
    const wantThird = /(thứ 3|thứ ba|cuối)/i.test(qLow);
    const wantCheaper = /(rẻ hơn|mềm hơn|tiết kiệm hơn)/i.test(qLow);
    const idx = wantThird ? Math.min(2, memory.lastRecommendedProducts.length - 1) : wantSecond ? Math.min(1, memory.lastRecommendedProducts.length - 1) : 0;
    const target = memory.lastRecommendedProducts[idx];

    if (wantCheaper) {
      const targetPrice = target.price || target.variants?.[0]?.price || 350000;
      const cap = maxPrice || Math.max(150000, Math.round(targetPrice * 0.8));
      const alternatives = retrieveGroundedProducts({
        query: `${target.category || ''} ${target.subCategory || ''} ${qTrim}`,
        catalogProducts,
        allowedCategories: target.category ? [target.category] : null,
        allergies: memory.allergies,
        maxPrice: cap,
        excludeIds: new Set([...excludeIds, target.id]),
        limit: 2
      });
      fullReply = alternatives.length > 0
        ? `💰 So với **${target.name}** (${formatVnd(targetPrice)}), đây là phương án **giá mềm hơn (≤ ${formatVnd(cap)})** cùng nhóm công dụng mà vẫn hợp nền **${memory.skinTypeLabel}**:`
        : `💰 **${target.name}** hiện đang ở mức giá rất tốt (**${formatVnd(targetPrice)}**) trong phân khúc chính hãng; hiện kho chưa có lựa chọn thấp hơn mà giữ nguyên được hoạt chất tương đương.`;
      targetedProducts = alternatives;
    } else {
      const prof = analyzeProductInci(target);
      const price = target.price || target.variants?.[0]?.price || 295000;
      const catLow = `${target.category || ''} ${target.subCategory || ''} ${target.name || ''}`.toLowerCase();
      let timing = 'dùng được cả **Sáng và Tối** ngay sau bước làm sạch.';
      if (/chống nắng|spf|sun/i.test(catLow)) timing = 'chỉ dùng vào **Buổi Sáng** (bước cuối cùng trước trang điểm, bôi lại sau mỗi 3–4h nếu ra nắng).';
      else if (/retinol|bha|tẩy tế bào|tẩy trang/i.test(catLow)) timing = 'ưu tiên dùng **Buổi Tối** (BHA/Retinol chỉ dùng 2–3 tối/tuần để da không quá tải).';
      else if (/vitamin c/i.test(catLow)) timing = 'tối ưu nhất vào **Buổi Sáng** trước kem chống nắng để tăng khả năng chống oxy hóa.';

      fullReply = `📌 **Thông Tin Chi Tiết "${target.name}"**:

• 💰 **Giá bán hiện tại**: **${formatVnd(price)}**${target.originalPrice && target.originalPrice > price ? ` *(giá gốc ${formatVnd(target.originalPrice)})*` : ''}.
• ⏰ **Thời điểm dùng chuẩn**: Với sản phẩm này, bạn nên ${timing}
• 🧪 **Thành phần chính**: ${prof.topActives.map((a) => `**${a.name}** (${a.benefit})`).join('; ') || 'công thức an toàn theo chuẩn CBMP'} · Số công bố \`${target.registrationNumber || target.cbmpNumber || 'CBMP-QLD'}\`.`;
      targetedProducts = [target];
    }

    followUpSuggestions = [
      'Tìm phiên bản giá mềm hơn sản phẩm này',
      'Có dùng chung được với hoạt chất khác không?',
      'Lên đủ bộ 3 bước sáng – tối quanh mức giá này'
    ];
  }

  // =========================================================================
  // 5. KIỂM TRA & THẨM ĐỊNH ROUTINE KHÁCH ĐANG DÙNG ("Mình đang dùng CeraVe, Anua, B5...")
  // =========================================================================
  else if (
    /(đang dùng|đang xài|routine của mình|chu trình hiện tại)/i.test(qLow) &&
    findProductsMentionedInText(qTrim, catalogProducts).length >= 2
  ) {
    intentMeta = { intentMode: 'ROUTINE_AUDIT', modeTitle: 'Thẩm định chu trình hiện tại' };
    const currentItems = findProductsMentionedInText(qTrim, catalogProducts).slice(0, 4);
    const hasCleanser = currentItems.some((p) => /rửa mặt|cleanser/i.test(`${p.name} ${p.subCategory} ${p.category}`));
    const hasMoisturizer = currentItems.some((p) => /kem dưỡng|baume|cream|b5|ceramide/i.test(`${p.name} ${p.subCategory}`));
    const hasSunscreen = currentItems.some((p) => /chống nắng|spf/i.test(`${p.name} ${p.subCategory}`));
    const hasTreatment = currentItems.some((p) => /bha|retinol|serum|niacinamide/i.test(`${p.name} ${p.subCategory}`));

    const missing = [];
    const needActives = [];
    if (!hasSunscreen) {
      missing.push('**Kem chống nắng buổi sáng** (thiếu bước này mọi bước dưỡng/trị mụn trước đó đều dễ bị sạm và thâm hơn)');
      needActives.push('uv');
    }
    if (!hasTreatment || /mụn ẩn|thâm|trắng da/i.test(qLow)) {
      missing.push(/mụn ẩn|đầu đen/i.test(qLow) ? '**Hoạt chất thông thoáng lỗ chân lông (BHA 2% dùng 2–3 tối/tuần)** để đẩy gọn nhân mụn ẩn' : '**Tinh chất đặc trị mục tiêu (Niacinamide / BHA nhẹ)**');
      needActives.push('bha', 'niacinamide');
    }
    if (!hasCleanser) missing.push('**Sữa rửa mặt dịu nhẹ pH 5.5**');
    if (!hasMoisturizer) missing.push('**Kem/Gel khóa ẩm phục hồi B5**');

    fullReply = `🧪 **Thẩm Định Bộ Sản Phẩm Bạn Đang Dùng (${currentItems.map((i) => i.brand || i.name).join(' · ')})**:

• ✅ **Điểm rất tốt**: Nền chu trình bạn đang có (${currentItems.map((i) => `**${i.name}**`).join(', ')}) đã đảm bảo khá tốt khâu ${hasCleanser ? 'làm sạch' : 'cơ bản'}${hasMoisturizer ? ' & làm dịu phục hồi màng da' : ''} và không gây xung đột lẫn nhau.
• 🧩 **Bước còn thiếu để đạt đúng mục tiêu của bạn**:
${missing.length > 0 ? missing.map((m) => `  - ${m}`).join('\n') : '  - Bộ này đã khá đầy đủ, chỉ cần duy trì đều đặn 4–6 tuần.'}

👉 Nếu bạn muốn bổ sung đúng phần còn thiếu, đây là các gợi ý hợp nhất (không trùng lặp đồ bạn đã có):`;

    if (needActives.length > 0) {
      targetedProducts = retrieveGroundedProducts({
        query: missing.join(' ') + ' ' + qTrim,
        catalogProducts,
        neededActives: needActives,
        allowedCategories: ['Skincare', 'Cleanser', 'Chăm sóc da mặt'],
        allergies: memory.allergies,
        maxPrice,
        excludeIds: new Set([...excludeIds, ...currentItems.map((c) => c.id)]),
        limit: 2
      });
    }
    followUpSuggestions = [
      'Sắp xếp thứ tự thoa sáng – tối cho tất cả các món trên',
      'Khi mới thêm BHA cần chú ý tần suất thế nào?',
      'Gợi ý kem chống nắng mỏng nhẹ không bí'
    ];
  }

  // =========================================================================
  // 6. SO SÁNH 2 SẢN PHẨM HOẶC 2 HOẠT CHẤT BẤT KỲ TRONG 355 SP
  // =========================================================================
  else if (
    /(so sánh|khác nhau|khác gì|giữa .* và|hay là|\bvs\b|nên chọn .* (?:hay|hoặc))/i.test(qLow)
  ) {
    intentMeta = { intentMode: 'PRODUCT_COMPARISON', modeTitle: 'Đối chiếu & Thẩm định trực diện' };
    const mentioned = findProductsMentionedInText(qTrim, catalogProducts);

    if (mentioned.length >= 2) {
      const prodA = mentioned[0];
      const prodB = mentioned[1];
      const inciA = analyzeProductInci(prodA);
      const inciB = analyzeProductInci(prodB);
      const actA = inciA.topActives.map((a) => a.name).join(', ') || 'Công thức chuẩn hãng';
      const actB = inciB.topActives.map((a) => a.name).join(', ') || 'Công thức chuẩn hãng';
      const pA = prodA.price || prodA.variants?.[0]?.price;
      const pB = prodB.price || prodB.variants?.[0]?.price;

      comparisonMatrix = {
        columns: ['Tiêu chí', `${prodA.brand} — ${prodA.name.slice(0, 28)}`, `${prodB.brand} — ${prodB.name.slice(0, 28)}`],
        rows: [
          ['Giá bán hiện tại', formatVnd(pA), formatVnd(pB)],
          ['Danh mục', prodA.subCategory || prodA.category, prodB.subCategory || prodB.category],
          ['Hoạt chất / Thành phần', actA, actB],
          ['Độ bít tắc lỗ chân lông', `${inciA.maxComedogenic}/5`, `${inciB.maxComedogenic}/5`],
          ['Đánh giá người dùng', `${prodA.rating || 4.9}/5`, `${prodB.rating || 4.9}/5`]
        ]
      };

      fullReply = `⚖️ **So Sánh Trực Diện: ${prodA.brand} vs ${prodB.brand}**

• **Chọn ${prodA.name}** (${formatVnd(pA)}) nếu bạn ưu tiên **${actA}** — ${prodA.description ? prodA.description.slice(0, 120) : 'phù hợp nhu cầu hằng ngày'}.
• **Chọn ${prodB.name}** (${formatVnd(pB)}) nếu bạn thích **${actB}** — ${prodB.description ? prodB.description.slice(0, 120) : 'dễ dùng và ổn định'}.

📋 Bảng đối chiếu chi tiết hai sản phẩm thật ở ngay bên dưới:`;
      targetedProducts = [prodA, prodB];
    } else if (/(aha.*bha|bha.*aha|niacinamide.*vitamin c|vitamin c.*niacinamide|retinol.*bakuchiol)/i.test(qNorm)) {
      if (/aha/i.test(qNorm) && /bha/i.test(qNorm)) {
        fullReply = `⚖️ **So Sánh Nhanh: AHA vs BHA — Nên Chọn Loại Nào?**

• **Chọn BHA (Salicylic Acid)** nếu da bạn **đổ dầu, lỗ chân lông to, mụn ẩn, mụn đầu đen**: BHA tan trong dầu nên chui sâu vào lỗ chân lông để hòa tan bã nhờn tắc nghẽn.
• **Chọn AHA (Glycolic / Lactic Acid)** nếu da bạn **khô sần bề mặt, thâm sạm, xỉn màu**: AHA tan trong nước, hoạt động trên bề mặt biểu bì giúp làm mịn vân da và mờ thâm nhanh hơn.
• 💡 Nếu vừa dầu mụn vừa thâm: Ưu tiên **BHA trước** để sạch cổ nang lông; khi hết mụn mới cân nhắc xen kẽ AHA nồng độ thấp.`;
      } else if (/niacinamide/i.test(qNorm) && /vitamin c/i.test(qNorm)) {
        fullReply = `⚖️ **Niacinamide vs Vitamin C — Nên Chọn Hoạt Chất Nào?**

• **Chọn Niacinamide (B3)** nếu da bạn **dầu mụn, dễ nhạy cảm, lỗ chân lông rõ**: Vừa kiềm dầu, củng cố màng ẩm lại làm sáng dịu nhẹ rất ít kích ứng.
• **Chọn Vitamin C** nếu da bạn **xỉn màu, thâm nám rõ, cần chống lão hóa ban ngày**: Hiệu quả làm bật tông và mờ thâm mạnh hơn dưới kem chống nắng, nhưng dễ châm chích hơn ở da đang yếu.
• 💡 **Hoàn toàn có thể kết hợp cả hai**: Dùng **Vitamin C buổi sáng** + **Niacinamide buổi tối** (hoặc lớp sau).`;
      } else {
        fullReply = `⚖️ **Retinol vs Bakuchiol — Khác Biệt Cốt Lõi**:

• **Retinol**: Tác động tái tạo collagen và trị mụn mạnh nhất, đã chứng minh lâm sàng hàng chục năm — nhưng dễ bong tróc/đỏ rát giai đoạn đầu và **không dùng cho mẹ bầu**.
• **Bakuchiol**: Chiết xuất thực vật mô phỏng cơ chế Retinol nhưng êm dịu, ít bắt nắng hơn — phù hợp cho **da quá nhạy cảm** hoặc người chưa sẵn sàng chịu kích ứng Retinol.`;
      }
    } else {
      fullReply = `⚖️ Bạn hãy nêu rõ **tên 2 sản phẩm hoặc 2 hoạt chất** muốn so sánh (ví dụ: *"So sánh son Romand và Black Rouge"* hoặc *"So sánh kem chống nắng Anessa và Beauty of Joseon"*), mình sẽ đối chiếu bảng thành phần, giá bán và độ hợp với nền da của bạn ngay.`;
    }
    followUpSuggestions = [
      'Với nền da hiện tại của tôi thì chọn bên nào?',
      'So sánh La Roche-Posay Anthelios và Beauty of Joseon',
      'So sánh AHA và BHA khác nhau điểm nào?'
    ];
  }

  // =========================================================================
  // 7. TRA CỨU 1 SẢN PHẨM CỤ THỂ TRONG 355 SP (Giá, mùi hương, công dụng)
  // =========================================================================
  else if (
    !/(tư vấn giúp|gợi ý.*một số|chọn loại nào)/i.test(qLow) &&
    findProductsMentionedInText(qTrim, catalogProducts).length >= 1 &&
    /(giá bao nhiêu|bao nhiêu tiền|mấy tiền|có mùi gì|mùi hương|lưu hương|thành phần|công dụng|review|như thế nào|hợp không|đi làm|mùa hè)/i.test(qLow)
  ) {
    intentMeta = { intentMode: 'EXACT_PRODUCT_QUERY', modeTitle: 'Thông tin chính xác sản phẩm' };
    const matched = findProductsMentionedInText(qTrim, catalogProducts);
    const prod = matched[0];
    const prof = analyzeProductInci(prod);
    const price = prod.price || prod.variants?.[0]?.price || 0;
    const isPerfume = /nước hoa/i.test(prod.category || '');

    const directOpening = isPerfume
      ? `✨ **${prod.name}** hiện có giá **${formatVnd(price)}**${/văn phòng|đi làm|mùa hè/i.test(qLow) ? ' — dùng đi làm khá sang trọng nếu bạn xịt gọn **1–2 shot** ở cổ tay/gáy để hương lan tỏa thanh lịch mà không bị nồng trong phòng điều hòa' : ''}.`
      : `🔎 **${prod.name}** hiện có giá **${formatVnd(price)}** — ${prof.maxComedogenic === 0 ? 'bảng thành phần rất thoáng lỗ chân lông (Comedogenic 0/5)' : `độ bít tắc ${prof.maxComedogenic}/5`} và ${checkProductAllergyConflict(prod, memory.allergies).length > 0 ? '⚠️ lưu ý cần cân nhắc vì có yếu tố dị ứng bạn đã khai báo' : `phù hợp để cân nhắc cho nền **${memory.skinTypeLabel}**`}.`;

    fullReply = `${directOpening}

• **Mô tả thực tế**: ${prod.description || 'Sản phẩm chính hãng chuẩn CBMP tại Aura Beauty Mall.'}
• **Thành phần / Ghi chú nổi bật**: ${prof.topActives.map((a) => `**${a.name}**`).join(', ') || (prod.badges || []).join(', ') || 'Chuẩn kiểm định hãng'} · Đánh giá **${prod.rating || 4.9}/5** · Số công bố \`${prod.registrationNumber || prod.cbmpNumber || 'CBMP-QLD'}\`.`;

    targetedProducts = [prod];
    followUpSuggestions = [
      `So sánh ${prod.brand} với một lựa chọn cùng phân khúc`,
      isPerfume ? 'Gợi ý thêm nước hoa đi làm nhẹ nhàng dưới 3 triệu' : 'Sản phẩm này dùng sáng hay tối hiệu quả hơn?',
      'Có mã freeship khi đặt sản phẩm này không?'
    ];
  }

  // =========================================================================
  // 8. AN TOÀN THAI KỲ & XUNG ĐỘT HOẠT CHẤT (Trả lời Có/Không/Cách tách ngay câu 1)
  // =========================================================================
  else if (
    memory.pregnancy ||
    /(xung đột|kết hợp|dùng chung|cùng buổi|chung với|thoa cùng)/i.test(qLow) ||
    (/(bha|aha|salicylic)/i.test(qLow) && /(retinol|retinoid|vitamin c)/i.test(qLow))
  ) {
    intentMeta = { intentMode: 'SAFETY_CRITICAL_CHECK', modeTitle: 'Thẩm định an toàn hoạt chất' };
    const wantProducts = /(gợi ý|mua|nên dùng loại nào|chọn sản phẩm|sản phẩm nào|nào an toàn|nào dịu)/i.test(qLow);

    if (memory.pregnancy && /(bà bầu|mang thai|mẹ bầu|cho con bú)/i.test(qLow)) {
      safetyCallout = {
        level: 'warning',
        title: 'Nguyên tắc vàng cho mẹ bầu & đang cho con bú',
        detail: 'Tránh hoàn toàn Retinol/Retinoid (uống & bôi) và BHA nồng độ cao diện rộng. An toàn cao với Niacinamide (2–5%), Vitamin B5, Hyaluronic Acid, Rau má và chống nắng vật lý Zinc Oxide.'
      };
      fullReply = `⛔ **KHÔNG dùng Retinol/Retinoid và nên tránh BHA nồng độ cao** trong giai đoạn mang thai/cho con bú.

• ❌ **Nhóm cần ngưng ngay**: Mọi dẫn xuất Vitamin A (*Retinol, Retinal, Tretinoin, Adapalene*), Hydroquinone và sản phẩm trị mụn BHA > 2% bôi diện rộng.
• ✅ **Nhóm an toàn thay thế**: **Vitamin B5 (Panthenol), Hyaluronic Acid, Ceramide, Rau má** để phục hồi; **Niacinamide nồng độ vừa (2–5%)** hỗ trợ kiềm dầu nhẹ và **kem chống nắng vật lý (Zinc Oxide / Titanium Dioxide)**.`;
      if (wantProducts) {
        targetedProducts = retrieveGroundedProducts({
          query: 'b5 ceramide rau má dịu nhẹ',
          catalogProducts,
          neededActives: ['b5', 'ceramide', 'centella', 'ha'],
          allowedCategories: ['Skincare', 'Cleanser', 'Chăm sóc da mặt'],
          allergies: memory.allergies,
          maxPrice,
          limit: 3
        });
      }
      followUpSuggestions = [
        'Gợi ý kem chống nắng thuần vật lý dịu nhẹ cho mẹ bầu',
        'Mẹ bầu bị mụn ẩn nên rửa mặt loại nào?',
        'Sau sinh bao lâu thì được dùng lại Retinol?'
      ];
    } else if (/(bha|aha|salicylic)/i.test(qLow) && /(retinol|retinoid)/i.test(qLow)) {
      safetyCallout = {
        level: 'danger',
        title: 'Không thoa BHA và Retinol cùng một buổi tối',
        detail: 'Thoa chồng dễ làm tụt pH và gây bỏng/bong tróc màng da; hãy tách thành các tối xen kẽ.'
      };
      fullReply = `⚖️ **KHÔNG nên thoa chung BHA và Retinol trong cùng một buổi tối**, nhưng **CÓ THỂ dùng luân phiên cách ngày** trong cùng chu trình:

• **Lý do**: BHA (Salicylic Acid) hoạt động ở pH thấp để tẩy tế bào chết, còn Retinol thúc đẩy sừng hóa nhanh — chồng cùng buổi rất dễ gây đỏ rát, châm chích và suy yếu màng lipid.
• **Lịch tách an toàn (4 đêm)**: *Đêm 1* dùng **BHA** → *Đêm 2* dùng **Retinol** → *Đêm 3 & 4* ngưng hoàn toàn acid/retinoid để phục hồi bằng **Vitamin B5 + Ceramide**.`;
      if (wantProducts) {
        targetedProducts = retrieveGroundedProducts({
          query: 'phục hồi b5 ceramide',
          catalogProducts,
          neededActives: ['b5', 'ceramide'],
          allowedCategories: ['Skincare', 'Chăm sóc da mặt'],
          allergies: memory.allergies,
          maxPrice,
          limit: 2
        });
      }
      followUpSuggestions = [
        'Dùng Vitamin C chung với Niacinamide buổi sáng được không?',
        'Gợi ý kem phục hồi B5/Ceramide đi kèm lịch này',
        'Dấu hiệu nhận biết da đang quá tải treatment'
      ];
    } else {
      fullReply = `🧪 **Nguyên tắc tách buổi an toàn**: Luôn giữ **Vitamin C hoặc Niacinamide vào buổi sáng** (trước kem chống nắng) và tách riêng **Acid (BHA/AHA) với Retinol vào các buổi tối khác nhau**, xen kẽ tối dưỡng phục hồi B5/Ceramide.`;
      followUpSuggestions = [
        'Bôi Vitamin C trước hay Niacinamide trước?',
        'Dấu hiệu đẩy mụn khác kích ứng thế nào?'
      ];
    }
  }

  // =========================================================================
  // 9. HỎI ĐÁP KIẾN THỨC THUẦN TÚY (TRẢ LỜI TRỰC DIỆN — 0 SPAM SẢN PHẨM)
  // =========================================================================
  else if (
    /(da dầu có cần.*dưỡng ẩm|bôi kem chống nắng trước hay sau|thứ tự.*skincare|các bước.*sáng tối|purging.*kích ứng|đẩy mụn.*kích ứng|bảo quản.*vitamin c|bảo quản.*retinol|phân biệt.*thật.*giả|tuổi dậy thì|học sinh.*nên làm gì)/i.test(qLow)
  ) {
    intentMeta = { intentMode: 'DIRECT_KNOWLEDGE_QA', modeTitle: 'Giải đáp kiến thức da liễu chuẩn xác' };
    if (/da dầu có cần.*dưỡng ẩm/i.test(qLow)) {
      fullReply = `✅ **CÓ — Da dầu vẫn rất cần bôi kem dưỡng ẩm mỗi ngày.**

• **Vì sao?**: Tuyến "dầu" và độ "nước" của da là hai yếu tố khác nhau. Khi bề mặt thiếu nước, hàng rào da phát tín hiệu kích thích tuyến bã nhờn **tiết dầu bù nhiều hơn**.
• **Cách chọn đúng để không bí mụn**: Thay vì kem đặc dạng balm/dầu khoáng, hãy chọn **Gel-cream hoặc Lotion thấm nhanh chứa Hyaluronic Acid, Vitamin B5 hoặc Niacinamide**; thoa một lớp mỏng ngay sau bước rửa mặt/serum là đủ.`;
      followUpSuggestions = [
        'Gợi ý 2 kem dưỡng dạng gel kiềm dầu dưới 400k',
        'Rửa mặt xong bỏ qua toner bôi kem dưỡng luôn được không?',
        'Thứ tự skincare sáng – tối chuẩn cho da dầu'
      ];
    } else if (/bôi kem chống nắng trước hay sau|thứ tự.*skincare|các bước.*sáng tối/i.test(qLow)) {
      fullReply = `☀️ **Kem chống nắng LUÔN là bước CUỐI CÙNG của chu trình dưỡng da buổi sáng (ngay SAU kem dưỡng ẩm và TRƯỚC trang điểm).**

• **Thứ tự chuẩn buổi sáng**: Sữa rửa mặt dịu nhẹ → Toner/Serum cấp ẩm → Kem dưỡng ẩm (chờ ráo 1–2 phút) → **Kem chống nắng SPF50+ PA++++** (chờ 10–15 phút cho màng lọc ổn định rồi mới đánh phấn/son).
• **Định lượng đủ bảo vệ**: Khoảng 2 đốt ngón tay cho toàn mặt và cổ; thấm nhẹ dầu thừa vào trưa rồi dặm lại một lớp mỏng nếu làm việc ngoài trời.`;
      followUpSuggestions = [
        'Da dầu nên chọn chống nắng dạng Milk hay Gel?',
        'Cuối ngày chỉ dùng kem chống nắng có cần tẩy trang không?'
      ];
    } else if (/purging.*kích ứng|đẩy mụn.*kích ứng/i.test(qLow)) {
      fullReply = `🔍 **Cách phân biệt nhanh Đẩy mụn (Purging) và Kích ứng (Breakout)**:

1. **Vị trí mọc mụn**: *Purging* chỉ mọc tại vùng trước đây đã có mụn ẩn/bít tắc; *Kích ứng* bùng lên cả ở vùng da vốn trơn láng trước đó.
2. **Biểu hiện đi kèm**: *Purging* làm nhân mụn gom cồi trồi lên nhanh và khô dần sau 2–4 tuần, không ngứa rát kéo dài; *Kích ứng* gây đỏ ửng, ngứa châm chích, rát hoặc nổi mụn nước li ti ngay vài ngày đầu.
3. **Hoạt chất gây ra**: Chỉ **BHA, AHA, Retinol/Retinoid, Azelaic Acid** mới có cơ chế đẩy mụn; kem dưỡng ẩm hay sữa rửa mặt nếu gây nổi mụn là dấu hiệu **bít tắc/không hợp**, cần ngưng ngay.`;
      followUpSuggestions = [
        'Nếu bị kích ứng đỏ rát thì phục hồi thế nào?',
        'Đang đẩy mụn BHA có nên nặn không?'
      ];
    } else if (/bảo quản/i.test(qLow)) {
      fullReply = `🧊 **Cách bảo quản Vitamin C & Retinol không bị oxy hóa mất tác dụng**:

• **Đậy kín nắp ngay sau khi nhỏ giọt**, tránh ánh nắng trực tiếp và độ ẩm cao trong nhà tắm.
• **Với Vitamin C (đặc biệt L-Ascorbic Acid)**: Nên cất ngăn mát tủ lạnh (khoảng 4–10°C) và dùng hết trong 3–4 tháng sau khi mở nắp. Nếu dung dịch chuyển sang **vàng nâu đậm như màu cánh gián** thì hoạt chất đã oxy hóa, nên ngưng bôi lên mặt.
• **Với Retinol**: Luôn ưu tiên chai tối màu/tuýp nhôm kín khí và bảo quản nơi khô mát (< 25°C).`;
      followUpSuggestions = [
        'Vitamin C ngả màu vàng nhạt còn dùng được không?',
        'Gợi ý serum Vitamin C bền vững ít oxy hóa'
      ];
    } else if (/thật.*giả|hàng giả/i.test(qLow)) {
      fullReply = `🛡️ **5 Dấu hiệu kiểm tra mỹ phẩm chính hãng & cam kết tại Aura Beauty Mall**:

1. **Số công bố mỹ phẩm (CBMP) & Tem phụ tiếng Việt**: Sản phẩm nhập khẩu chính ngạch phải có số công bố của Cục Quản lý Dược (Bộ Y Tế) và mã vạch/lô sản xuất in sắc nét, khớp giữa vỏ hộp và thân chai.
2. **Hạn sử dụng chuẩn lô**: Kiểm tra mực in dập nổi/in laser ở đáy chai không nhòe tẩy.
3. **Bảo vệ tại Aura Beauty Mall**: Tất cả gian hàng Mall đều được sàn đối soát **Số CBMP**, kiểm soát hạn dùng mới (> 6 tháng), cho kiểm tra hàng trước khi giải ngân và **đền bù 200% nếu phát hiện hàng giả**.`;
      followUpSuggestions = [
        'Chính sách đổi trả 7 ngày nếu không hợp da',
        'Kiểm tra tình trạng đơn hàng của tôi'
      ];
    } else {
      fullReply = `🌱 **Phác đồ tối giản cho tuổi dậy thì / người mới bắt đầu (CHỈ 3 BƯỚC RẺ – AN TOÀN – KHÔNG QUÁ TẢI)**:

Ở độ tuổi này tuyến dầu hoạt động mạnh nhưng hàng rào da còn rất nhạy cảm — **tuyệt đối không chạy theo routine 6–7 bước hay dùng Retinol sớm**:
1. **Sữa rửa mặt dịu nhẹ pH 5.5**: Sáng & tối làm sạch dầu thừa mà không gây khô căng.
2. **Gel dưỡng ẩm mỏng nhẹ (B5 / Rau má / Niacinamide nồng độ thấp)**: Giữ ẩm đủ để hạn chế mụn ẩn.
3. **Kem chống nắng thoáng mặt SPF50+ ban ngày**: Ngừa thâm mụn hiệu quả nhất.

👉 Nếu bạn muốn xem 3 sản phẩm thật phù hợp ngân sách học sinh (≤ 350k/món), cứ nhắn mình lọc giúp nhé!`;
      if (/(gợi ý|mua|chọn)/i.test(qLow)) {
        targetedProducts = retrieveGroundedProducts({
          query: 'sữa rửa mặt dịu nhẹ gel dưỡng ẩm chống nắng học sinh sinh viên',
          catalogProducts,
          neededActives: ['b5', 'centella', 'uv'],
          allowedCategories: ['Skincare', 'Cleanser', 'Chăm sóc da mặt'],
          allergies: memory.allergies,
          maxPrice: maxPrice || 350000,
          limit: 3
        });
      }
      followUpSuggestions = [
        'Gợi ý bộ 3 món cho tuổi dậy thì dưới 350k/món',
        'Tuổi dậy thì có mụn đầu đen ở mũi nên làm gì?'
      ];
    }
  }

  // =========================================================================
  // 10. ĐƠN HÀNG / VẬN CHUYỂN / ĐỔI TRẢ / KÝ QUỸ / CHÍNH SÁCH SÀN
  // =========================================================================
  else if (/(đơn hàng|vận đơn|mã đơn|giao hàng|mấy ngày|bao lâu tới|freeship|đổi trả|hoàn tiền|hạn sử dụng|fefo|ký quỹ|escrow|đền 200%|mở shop|official mall)/i.test(qLow)) {
    intentMeta = { intentMode: 'ORDER_STORE_COPILOT', modeTitle: 'Hỗ trợ đơn hàng & Chính sách sàn' };
    fullReply = `📦 **Thông Tin Giao Nhận & Chính Sách Bảo Vệ Khách Hàng Tại Aura Beauty Mall**:

• 🚚 **Thời gian giao hàng**: Nội thành Hà Nội & TP.HCM hỏa tốc **2 giờ – trong ngày**; các tỉnh thành khác từ **1–3 ngày làm việc**. Tự động **Freeship cho đơn từ 299.000 ₫**.
• 🔁 **Đổi trả & Hoàn tiền trong 7 ngày**: Hỗ trợ đổi trả/hoàn tiền 100% nếu sản phẩm lỗi, giao nhầm, không hợp da (có xác nhận kích ứng) và **đền bù 200% nếu phát hiện hàng giả**.
• 🛡️ **Cam kết date mới & Thanh toán an toàn**: Chỉ xuất kho sản phẩm còn hạn dùng trên 6 tháng; tiền được giữ tạm ký quỹ và chỉ giải ngân cho shop khi bạn nhận hàng hài lòng.`;

    actionCards = [
      { id: 'ORDER_TRACKING', type: 'ORDER_TRACKING', title: '[Xem Lộ Trình Vận Đơn]', variant: 'success', icon: 'Truck' },
      { id: 'REFUND_REQUEST', type: 'REFUND_REQUEST', title: '[Yêu Cầu Hoàn Tiền]', variant: 'danger', icon: 'RotateCcw' },
      { id: 'HOTLINE_SUPPORT', type: 'HOTLINE_SUPPORT', title: '[Hotline CSKH 1900 6868]', variant: 'info', icon: 'PhoneCall' }
    ];
    followUpSuggestions = [
      'Cách gửi yêu cầu hoàn tiền nếu bị kích ứng da',
      'Hướng dẫn mở gian hàng trên Aura Beauty Mall',
      'Quay lại tư vấn chọn sản phẩm'
    ];
  }

  // =========================================================================
  // 11. NƯỚC HOA & TƯ VẤN MÙI HƯƠNG
  // =========================================================================
  else if (/(nước hoa|mùi hương|xịt thơm|lưu hương|edp|edt|perfume)/i.test(qLow)) {
    intentMeta = { intentMode: 'PERFUME_CONSULT', modeTitle: 'Chuyên gia tư vấn hương nước hoa' };
    const isOfficeSummer = /(văn phòng|đi làm|công sở|mùa hè|nóng|thanh lịch|nhẹ nhàng|tinh tế)/i.test(qLow);
    const isDateEvening = /(hẹn hò|tiệc|ban đêm|quyến rũ|ngọt|nồng)/i.test(qLow);
    const hasFragOrAlcAllergy = memory.allergies.some((a) => /(cồn|alcohol|hương liệu|fragrance|parfum)/i.test(String(a || '')));
    const matchedPerfumes = retrieveGroundedProducts({
      query: qTrim + (isOfficeSummer ? ' hoa nhài hoa huệ thanh lịch gucci jadore chanel' : ''),
      catalogProducts,
      allowedCategories: ['Nước hoa'],
      allergies: memory.allergies,
      skipAllergyFilter: true,
      maxPrice,
      excludeIds,
      limit: 3
    });

    const allergyNote = hasFragOrAlcAllergy
      ? `\n\n💡 **Lưu ý theo hồ sơ da nhạy cảm của bạn**: Vì hồ sơ đang tránh Cồn/Hương liệu cho da mặt, khi dùng nước hoa bạn hãy **xịt lên quần áo hoặc đuôi tóc (cách 15–20cm)** thay vì xịt trực tiếp lên da cổ để vẫn thơm thanh lịch mà không lo kích ứng nhé!`
      : '';

    fullReply = isOfficeSummer
      ? `🌸 **Với môi trường văn phòng & thời tiết mùa hè**, bạn nên ưu tiên nhóm hương **Hoa trắng thanh khiết (Hoa nhài, Hoa huệ, Cam chanh) hoặc Xạ hương sạch** và chỉ xịt **1–2 shot** sau gáy/cổ tay để tạo vệt hương tinh tế, không gây ngợp cho đồng nghiệp:${allergyNote}

👉 Dưới đây là những chai nước hoa chính hãng tại sàn phù hợp nhất cho phong cách này:`
      : isDateEvening
        ? `🌙 **Cho buổi tối hẹn hò hoặc dự tiệc**, nhóm hương **Vanilla, Hổ phách, Hoa hồng Đan Mạch hoặc Oải hương + Hoa cam** (nồng độ EDP) sẽ tạo chiều sâu quyến rũ và lưu hương suốt 8–12 giờ:${allergyNote}

👉 Gợi ý các chai nước hoa chính hãng nổi bật trên sàn:`
        : `🌸 **Để chọn được chai nước hoa ưng ý nhất**, tiêu chuẩn vàng gồm 3 yếu tố: hoàn cảnh sử dụng (ban ngày công sở vs tiệc tối), độ lưu hương (EDT 4–6h vs EDP 8–12h) và nhóm hương chủ đạo (Hoa cỏ tươi mát, Gỗ trầm nam tính hay Ngọt ấm quyến rũ).${allergyNote}

👉 Một số dòng nước hoa chính hãng đang có sẵn trên sàn:`;

    targetedProducts = matchedPerfumes;
    followUpSuggestions = [
      'Trong 3 chai này chai nào bám tỏa lâu nhất?',
      'So sánh Dior J\'adore và YSL Libre',
      'Mẹo xịt nước hoa giữ mùi suốt 8 tiếng không bị nồng'
    ];
  }

  // =========================================================================
  // 12. CHĂM SÓC TÓC, DA ĐẦU, CƠ THỂ & VIÊN UỐNG LÀM ĐẸP
  // =========================================================================
  else if (/(dầu gội|rụng tóc|mọc tóc|tóc tẩy|tóc nhuộm|tóc khô|tóc xơ|gàu|da đầu|dầu xả|ủ tóc|tẩy tế bào chết body|tẩy da chết.*cơ thể|mụn lưng|viêm nang lông|sữa tắm|dưỡng thể|viên uống|collagen uống|viên kẽm)/i.test(qLow)) {
    const isHair = /(tóc|gội|xả|rụng|gàu|da đầu)/i.test(qLow);
    const isSupp = /(viên uống|collagen uống|viên kẽm|bổ sung)/i.test(qLow);
    const targetCats = isHair
      ? ['Chăm sóc tóc & Da đầu']
      : isSupp
        ? ['Thực phẩm chức năng']
        : ['Chăm sóc cơ thể'];

    intentMeta = {
      intentMode: isHair ? 'HAIRCARE_CONSULT' : isSupp ? 'SUPPLEMENT_CONSULT' : 'BODYCARE_CONSULT',
      modeTitle: isHair ? 'Chăm sóc tóc & da đầu' : isSupp ? 'Viên uống hỗ trợ làm đẹp' : 'Chăm sóc cơ thể'
    };

    const items = retrieveGroundedProducts({
      query: qTrim,
      catalogProducts,
      allowedCategories: targetCats,
      allergies: memory.allergies,
      maxPrice,
      excludeIds,
      limit: 3
    });

    if (isHair) {
      fullReply = `💆‍♀️ **Với tình trạng ${/tẩy|nhuộm/i.test(qLow) ? 'tóc tẩy nhuộm khô xơ' : 'tóc gãy rụng / yếu chân tóc'}**, nguyên tắc cốt lõi là **gội sạch nhẹ dịu không chứa Sulfate gắt ở phần chân tóc** kết hợp **tinh chất dưỡng nang tóc (tinh dầu bưởi/B5/peptide)** và không xả quá sát da đầu:

👉 Các sản phẩm chăm sóc tóc chính hãng phù hợp nhất trên sàn:`;
    } else if (isSupp) {
      fullReply = `💊 **Viên uống bổ sung (như Kẽm / Collagen)** giúp hỗ trợ giảm tiết bã nhờn hoặc tăng đàn hồi từ bên trong, nhưng lưu ý **luôn uống sau ăn**, đủ 2 lít nước/ngày và vẫn phải kết hợp làm sạch + chống nắng bên ngoài.

👉 Gợi ý sản phẩm bổ sung chính hãng hiện có trên sàn:`;
    } else {
      fullReply = `🛁 **Để da cơ thể mịn màng, giảm thâm sần và hạn chế viêm nang lông/mụn lưng**, bạn nên tẩy tế bào chết cơ thể **1–2 lần/tuần** bằng hạt mịn hoặc muối tắm kết hợp dưỡng ẩm ngay khi da còn hơi ẩm:

👉 Các sản phẩm chăm sóc cơ thể bán chạy nhất trên sàn:`;
    }

    targetedProducts = items;
    followUpSuggestions = [
      'Cách dùng sản phẩm này đạt hiệu quả nhanh nhất',
      'Có lựa chọn giá tiết kiệm hơn không?',
      'Xem chính sách giao hàng hỏa tốc'
    ];
  }

  // =========================================================================
  // 13. PHÂN TÍCH & PHẢN BIỆN CHUYÊN SÂU: DA DẦU / MỤN / NGÂN SÁCH / PHÁC ĐỒ
  // =========================================================================
  else if (
    /(da.*(?:rất |quá |hơi |siêu |nhiều )?dầu|đổ dầu|bóng nhờn|nhờn rít|dầu thừa|lỗ chân lông|mụn ẩn|mụn đầu đen|mụn viêm|mụn cám|kiềm dầu|hỗn hợp|rửa mặt.*lần|tạo bọt mạnh|bỏ kem dưỡng|không bôi kem dưỡng|không thoa kem dưỡng|không dùng dưỡng|giấy thấm dầu)/i.test(qLow) ||
    (['OILY', 'DEHYDRATED_OILY', 'COMBINATION'].includes(memory.skinType) && /(ngân sách|giá|bao nhiêu|chọn sản phẩm|nào hợp|dùng gì|gợi ý|tư vấn tiếp|nên chọn|phác đồ|routine|chu trình|lịch|sáng.*tối|thứ tự)/i.test(qLow))
  ) {
    intentMeta = { intentMode: 'OILY_ACNE_CONSULT', modeTitle: 'Chẩn đoán & Phản biện Da Dầu Mụn' };

    const hasNewHabits = memory.habits.filter((h) => ['OVER_WASHING', 'SKIPPING_MOISTURIZER', 'OVER_BLOTTING', 'NO_SUNSCREEN', 'HARSH_PHYSICAL'].includes(h.id));
    const currentTurnHabits = hasNewHabits.filter((h) => h.rx && h.rx.test(qLow));
    const isRoutineScheduleAsk = /(phác đồ|routine|chu trình|lịch dưỡng|sáng.*tối|thứ tự)/i.test(qLow);
    const hasSymptomDetails =
      Boolean(memory.oilZone) ||
      memory.concerns.some((c) => ['Mụn ẩn', 'Mụn viêm sưng', 'Mụn đầu đen / LCL to', 'Khô căng / Bong tróc'].includes(c)) ||
      hasNewHabits.length > 0 ||
      Boolean(memory.budget) ||
      /(gợi ý|mua|chọn sản phẩm|sản phẩm nào)/i.test(qLow) ||
      memory.turnCount >= 2;

    if (!hasSymptomDetails) {
      fullReply = `🔬 **Phân Tích Nhanh Tình Trạng Da Dầu**:

Da đổ dầu nhiều thực chất chia làm **2 nhóm hoàn toàn trái ngược** cần xử lý khác nhau:
1. **Da dầu thừa thực thụ**: Đổ dầu đều, lỗ chân lông rõ kèm mụn ẩn hoặc mụn đầu đen.
2. **Da dầu thiếu nước**: Mặt bóng dầu nhưng rửa xong lại hơi căng — càng rửa nhiều bằng sữa rửa mặt tạo bọt mạnh hoặc bỏ kem dưỡng thì da càng tiết dầu bù dữ dội hơn.

📋 **Để tư vấn đúng nhất, bạn cho mình biết thêm 2 ý ngắn**:
1. Da bạn đổ dầu **toàn mặt hay chủ yếu vùng chữ T**, và có kèm **mụn ẩn / mụn sưng viêm** không?
2. Hiện mỗi ngày bạn rửa mặt mấy lần và đã có kem dưỡng hay chống nắng chưa?`;

      followUpSuggestions = [
        'Dầu vùng chữ T kèm mụn ẩn, rửa mặt 3 lần/ngày và bỏ kem dưỡng',
        'Da dầu nhiều mụn đầu đen, ngân sách dưới 400k mỗi món',
        'Da vừa bóng dầu vừa căng rát sau khi rửa mặt'
      ];
    } else if (memory.budget && /(ngân sách|giá|tầm|khoảng|dưới|trên|bao nhiêu|tiền|chọn|gợi ý)/i.test(qLow)) {
      const hasAcne = memory.concerns.some((c) => /mụn/i.test(c));
      const cleanPick = retrieveGroundedProducts({
        query: 'sữa rửa mặt dịu nhẹ kiềm dầu mụn',
        catalogProducts,
        neededActives: hasAcne ? ['bha', 'zinc', 'niacinamide'] : ['niacinamide', 'zinc', 'ceramide'],
        allowedCategories: ['Cleanser', 'Skincare', 'Chăm sóc da mặt'],
        allergies: memory.allergies,
        maxPrice: memory.budget.max,
        excludeIds,
        limit: 1
      });
      const treatPick = retrieveGroundedProducts({
        query: hasAcne ? 'serum trị mụn bha niacinamide b5 gel' : 'serum dưỡng ẩm kiềm dầu niacinamide b5',
        catalogProducts,
        neededActives: hasAcne ? ['bha', 'niacinamide', 'centella'] : ['niacinamide', 'ha', 'b5'],
        allowedCategories: ['Skincare', 'Chăm sóc da mặt'],
        allergies: memory.allergies,
        maxPrice: memory.budget.max,
        excludeIds: new Set([...excludeIds, ...cleanPick.map((p) => p.id)]),
        limit: 1
      });
      const sunPick = retrieveGroundedProducts({
        query: 'kem chống nắng kiềm dầu spf uv',
        catalogProducts,
        neededActives: ['uv'],
        allowedCategories: ['Skincare', 'Chăm sóc da mặt'],
        allergies: memory.allergies,
        maxPrice: memory.budget.max,
        excludeIds: new Set([...excludeIds, ...cleanPick.map((p) => p.id), ...treatPick.map((p) => p.id)]),
        limit: 1
      });
      targetedProducts = [...cleanPick, ...treatPick, ...sunPick].filter(Boolean);

      fullReply = `💰 **Lên Bộ 3 Món Chuẩn Y Khoa Trong Tầm Giá ${memory.budget.label} (${memory.skinTypeLabel})**:

Nguyên tắc tiết kiệm mà hiệu quả là **tuyệt đối không mua dàn trải**, chỉ tập trung đúng **3 trụ cột**:
• 🧼 **Làm sạch pH 5.5**: Giữ 2 lần/ngày (sáng & tối), không gây khô căng.
• 🧪 **Điều tiết dầu / Giảm mụn**: Bổ sung **Niacinamide, BHA hoặc B5** kết cấu gel/serum thấm thoáng.
• ☀️ **Chống nắng kiềm dầu**: Ngăn bã nhờn oxy hóa tạo mụn đầu đen & thâm sau mụn.

${targetedProducts.length > 0 ? '👉 Đây là các lựa chọn chính hãng khớp ngân sách và an toàn cho hồ sơ của bạn:' : '👉 Tầm giá này hiện ít sản phẩm đáp ứng đồng thời mọi tiêu chí; bạn có thể nới lên 400k–500k để lọc đủ bộ 3 bước nhé!'}`;

      followUpSuggestions = [
        'Cái đầu tiên giá chính xác bao nhiêu và dùng sáng hay tối?',
        'Thứ tự thoa sáng – tối cho bộ sản phẩm này',
        'Tìm phương án giá mềm hơn nếu cần'
      ];
    } else if (currentTurnHabits.length > 0) {
      const hasAcne = memory.concerns.some((c) => /mụn/i.test(c));
      safetyCallout = {
        level: 'warning',
        title: `Cảnh báo thói quen: ${currentTurnHabits.map((h) => h.label).join(' · ')}`,
        detail: currentTurnHabits.map((h) => `• ${h.label}: ${h.critique}`).join('\n')
      };

      fullReply = `🔎 **Phản Biện Trực Diện Thói Quen: ${currentTurnHabits.map((h) => h.label).join(' & ')}**:

${currentTurnHabits.map((h) => `• ❌ **Vì sao cần sửa ngay**: ${h.critique}`).join('\n')}

✅ **Hướng Khắc Phục Cho Nền ${memory.skinTypeLabel}**:
• ${currentTurnHabits.some((h) => h.id === 'OVER_WASHING') ? 'Giảm xuống **đúng 2 lần rửa mặt/ngày (Sáng & Tối)** bằng gel pH 5.5 dịu nhẹ; trưa bóng dầu chỉ thấm nhẹ giấy thấm dầu 1 lần.' : 'Duy trì bước **Gel dưỡng ẩm thoáng nhẹ không dầu** ngay sau bước làm sạch để tuyến dầu ngừng tiết bù.'}
• ${hasAcne ? 'Xử lý mụn ẩn bằng **BHA 2% (2 tối/tuần)** kết hợp làm dịu **Niacinamide / B5** thay vì bào mòn bề mặt.' : 'Cấp nước với **HA / Panthenol B5** trước chống nắng buổi sáng.'}

👉 Các lựa chọn dịu nhẹ thay thế thói quen cũ:`;

      targetedProducts = retrieveGroundedProducts({
        query: currentTurnHabits.some((h) => h.id === 'OVER_WASHING') ? 'sữa rửa mặt dịu nhẹ ph 5.5' : 'gel dưỡng ẩm b5 kiềm dầu',
        catalogProducts,
        neededActives: ['b5', 'niacinamide', 'ha'],
        allowedCategories: ['Cleanser', 'Skincare', 'Chăm sóc da mặt'],
        allergies: memory.allergies,
        maxPrice,
        excludeIds,
        limit: 3
      });

      followUpSuggestions = [
        'Ngân sách dưới 400k mỗi món thì chọn bộ nào?',
        'Có nên dùng chung BHA và Retinol mỗi tối cho nhanh hết mụn?',
        'Cho mình xin phác đồ sáng tối chi tiết'
      ];
    } else if (isRoutineScheduleAsk) {
      const hasAcne = memory.concerns.some((c) => /mụn/i.test(c));
      const budgetNote = memory.budget ? ` (${memory.budget.label})` : '';
      fullReply = `📅 **Lộ Trình Sáng – Tối Chuẩn Da Liễu Cho ${memory.skinTypeLabel}${budgetNote}**:

☀️ **BUỔI SÁNG (Cân bằng dầu & Bảo vệ — 3 bước)**:
1. Rửa mặt gel dịu nhẹ pH 5.5 (30–45 giây).
2. Thoa **Niacinamide / B5** mỏng nhẹ hạn chế bóng nhờn chữ T.
3. **Kem chống nắng ráo mặt SPF50+ PA++++**.

🌙 **BUỔI TỐI (Sạch sâu & Luân phiên đặc trị)**:
1. Làm sạch kép: Tẩy trang + Sữa rửa mặt dịu nhẹ.
2. Luân phiên hoạt chất (không chồng cùng buổi):
   - *Tối Thứ 2 & Thứ 5*: **${hasAcne ? 'BHA 2% (Salicylic Acid)' : 'Tẩy da chết hóa học dịu nhẹ'}** thông thoáng lỗ chân lông.
   - *Tối Thứ 4 & Thứ 7* (khi da đã khỏe): **Retinol 0.3%–0.5%** hoặc giữ Niacinamide.
   - *Các tối còn lại*: Phục hồi hoàn toàn bằng **Panthenol B5 + Ceramide / Rau má**.
3. Khóa ẩm bằng **Gel/Lotion không dầu**.`;

      targetedProducts = retrieveGroundedProducts({
        query: 'sữa rửa mặt bha b5 kem chống nắng kiềm dầu',
        catalogProducts,
        neededActives: hasAcne ? ['bha', 'b5', 'uv'] : ['niacinamide', 'b5', 'uv'],
        allowedCategories: ['Skincare', 'Cleanser', 'Chăm sóc da mặt'],
        allergies: memory.allergies,
        maxPrice,
        excludeIds,
        limit: 3
      });
      followUpSuggestions = [
        'Cái đầu tiên giá chính xác bao nhiêu?',
        'Cần theo dõi dấu hiệu gì trong 2 tuần đầu?',
        'Nếu da hơi châm chích thì điều chỉnh lịch thế nào?'
      ];
    } else {
      const hasAcne = memory.concerns.some((c) => /mụn/i.test(c));
      const hasInflamed = memory.concerns.includes('Mụn viêm sưng');
      const diagnosisParts = [
        memory.skinTypeLabel,
        memory.oilZone ? `vùng ${memory.oilZone.toLowerCase()}` : null,
        memory.concerns.length > 0 ? memory.concerns.join(', ') : null
      ].filter(Boolean).join(' · ');

      fullReply = `🩺 **Đánh Giá & Phác Đồ Xử Lý (${diagnosisParts})**:

• ☀️ **Buổi Sáng**: Rửa mặt gel pH 5.5 → **Niacinamide / B5** kiềm dầu dịu nhẹ → **Kem chống nắng thoáng nhẹ SPF50+**.
• 🌙 **Buổi Tối**: Tẩy trang + Rửa mặt → ${hasInflamed ? 'Ưu tiên làm dịu kháng viêm **Rau má / Zinc PCA**, tránh chà xát nốt sưng' : '**BHA 2% (2–3 tối/tuần)** làm sạch nhân mụn ẩn, xen kẽ tối phục hồi B5'} → Gel dưỡng ẩm thấm nhanh.

👉 Sản phẩm chính hãng phù hợp hồ sơ của bạn:`;

      targetedProducts = retrieveGroundedProducts({
        query: qTrim,
        catalogProducts,
        neededActives: hasInflamed ? ['centella', 'zinc', 'niacinamide', 'b5'] : hasAcne ? ['bha', 'niacinamide', 'b5'] : ['niacinamide', 'ha', 'uv'],
        allowedCategories: ['Skincare', 'Cleanser', 'Chăm sóc da mặt'],
        allergies: memory.allergies,
        maxPrice,
        excludeIds,
        limit: 3
      });
      followUpSuggestions = [
        'Ngân sách dưới 400k thì nên chọn bộ nào?',
        'Dùng BHA với Retinol cùng buổi tối được không?',
        'Cho mình xin phác đồ sáng – tối chi tiết'
      ];
    }
  }

  // =========================================================================
  // 14. DA KHÔ / NHẠY CẢM / ĐỎ RÁT / PHỤC HỒI MÀNG DA
  // =========================================================================
  else if (/(da khô|bong tróc|kích ứng|đỏ rát|châm chích|nhạy cảm|phục hồi|sau peel|b5|ceramide|màng ẩm)/i.test(qLow)) {
    intentMeta = { intentMode: 'BARRIER_RECOVERY_CONSULT', modeTitle: 'Phục hồi màng da & Làm dịu' };
    const isIrritated = /(kích ứng|đỏ rát|châm chích|sau peel|nóng rát)/i.test(qLow);
    if (isIrritated) {
      safetyCallout = {
        level: 'warning',
        title: 'Phác đồ cấp cứu hàng rào bảo vệ da',
        detail: 'Ngưng toàn bộ BHA, AHA, Retinol, Vitamin C tối thiểu 5–7 ngày. Chỉ giữ 3 bước: Làm sạch dịu nhẹ + Phục hồi B5/Ceramide/Rau má + Chống nắng lành tính.'
      };
    }

    fullReply = `🌿 **Phục Hồi Màng Da Nhạy Cảm (${memory.skinTypeLabel}${memory.allergies.length > 0 ? ` · Lọc dị ứng: ${memory.allergies.join(', ')}` : ''})**:

• ❌ **Cần tránh ngay**: Rửa nước nóng, chồng nhiều lớp acid/retinol, hoặc chỉ xịt khoáng mà thiếu chất khóa ẩm.
• ✅ **Bộ hoạt chất sửa chữa màng lipid**: **Panthenol (B5)** giảm rát tức thì + **Ceramide** khóa ẩm thực sự + **Rau má (Centella)** hạ đỏ nhanh.${memory.allergies.length > 0 ? `\n• 🛡️ **Đã lọc an toàn**: Loại bỏ toàn bộ sản phẩm chứa **${memory.allergies.join(', ')}** khỏi gợi ý bên dưới.` : ''}

👉 Các sản phẩm phục hồi dịu nhẹ đạt chuẩn an toàn cho bạn:`;

    targetedProducts = retrieveGroundedProducts({
      query: 'sữa rửa mặt dịu nhẹ kem phục hồi b5 ceramide rau má không cồn không hương liệu',
      catalogProducts,
      neededActives: ['b5', 'ceramide', 'centella', 'ha'],
      allowedCategories: ['Skincare', 'Cleanser', 'Chăm sóc da mặt'],
      allergies: memory.allergies,
      maxPrice,
      excludeIds,
      limit: 3
    });
    actionCards = [{ id: 'RECOVERY_72H', type: 'RECOVERY_72H', title: '[Xem Phác Đồ Phục Hồi 72H]', variant: 'warning', icon: 'ShieldCheck' }];
    followUpSuggestions = [
      'Khi nào da phục hồi xong để dùng lại đặc trị?',
      'So sánh La Roche-Posay B5+ và Klairs Midnight Blue',
      'Ngân sách dưới 400k chọn món nào?'
    ];
  }

  // =========================================================================
  // 15. SÁNG DA / MỜ THÂM NÁM / CHỐNG LÃO HÓA / CHỐNG NẮNG / TRANG ĐIỂM AR
  // =========================================================================
  else if (/(retinol|vitamin c|trắng da|sáng da|mờ thâm|nám|tàn nhang|lão hóa|nếp nhăn|trẻ hóa)/i.test(qLow)) {
    intentMeta = { intentMode: 'PIGMENT_AGING_CONSULT', modeTitle: 'Mờ thâm & Trẻ hóa da' };
    const wantRetinol = /(retinol|lão hóa|nếp nhăn|trẻ hóa)/i.test(qLow);
    fullReply = wantRetinol
      ? `✨ **Hướng Dẫn Dùng Retinol An Toàn Không Bong Tróc Ồ Ạt**:

• Bắt đầu ở nồng độ thấp (**0.3%–0.5%**) với tần suất **2 tối/tuần** trong 2 tuần đầu; áp dụng kỹ thuật *kẹp ẩm* (Dưỡng ẩm → Retinol → Dưỡng ẩm) và bắt buộc chống nắng ban ngày.

👉 Các sản phẩm phù hợp trên sàn:`
      : `✨ **Phác Đồ Mờ Thâm & Dưỡng Sáng Da Khoa Học**:

• Kết hợp **Vitamin C hoặc Niacinamide buổi sáng** + **Kem chống nắng SPF50+** (nếu thiếu chống nắng, mọi tinh chất sáng da đều giảm 70% hiệu quả).

👉 Các tinh chất dưỡng sáng chính hãng trên sàn:`;

    targetedProducts = retrieveGroundedProducts({
      query: qTrim,
      catalogProducts,
      neededActives: wantRetinol ? ['retinol', 'b5', 'ceramide'] : ['vitc', 'niacinamide'],
      allowedCategories: ['Skincare', 'Chăm sóc da mặt'],
      allergies: memory.allergies,
      maxPrice,
      excludeIds,
      limit: 3
    });
    followUpSuggestions = ['Cách bảo quản Vitamin C không bị oxy hóa?', 'Dùng BHA với Retinol cùng buổi được không?'];
  } else if (/(chống nắng|kcn|\bspf\b|sunscreen|tia uv)/i.test(qLow)) {
    intentMeta = { intentMode: 'SUNSCREEN_CONSULT', modeTitle: 'Chọn Kem Chống Nắng' };
    const isOilyCtx = ['OILY', 'DEHYDRATED_OILY', 'COMBINATION'].includes(memory.skinType) || /kiềm dầu|không bí|da dầu|mụn/i.test(qLow);
    fullReply = `☀️ **Chọn Kem Chống Nắng Phù Hợp (${memory.skinTypeLabel})**:

• ${isOilyCtx ? 'Ưu tiên kết cấu **Milk / Fluid / Dry-Touch** ráo mịn không gây bí mụn' : 'Ưu tiên dòng **Essence / Cream giàu ẩm** hoặc chống nắng vật lý dịu nhẹ không cay mắt'}; thoa đủ 2 đốt ngón tay vào cuối chu trình buổi sáng.

👉 Các dòng kem chống nắng chính hãng kiểm chứng màng lọc UV:`;
    targetedProducts = retrieveGroundedProducts({
      query: 'kem chống nắng ' + qTrim,
      catalogProducts,
      neededActives: isOilyCtx ? ['uv', 'niacinamide', 'centella'] : ['uv', 'ha'],
      allowedCategories: ['Skincare', 'Chăm sóc da mặt'],
      allergies: memory.allergies,
      maxPrice,
      excludeIds,
      limit: 3
    });
    followUpSuggestions = ['Bôi kem chống nắng trước hay sau kem dưỡng?', 'So sánh La Roche-Posay Anthelios và Beauty of Joseon'];
  } else if (/(\bson\b|môi|undertone|\bar\b|vto|thử màu|romand|black rouge|trang điểm|phấn|cushion|má hồng)/i.test(qLow)) {
    intentMeta = { intentMode: 'VIRTUAL_TRY_ON', modeTitle: 'Tư vấn sắc độ & Thử màu AR' };
    fullReply = `💄 **Tư Vấn Màu Sắc Trang Điểm (${memory.skinTypeLabel})**:

• **Da tông ấm (Warm Undertone)**: Hợp nhất với **Cam đất, Đỏ gạch, Hồng đào ấm** giúp rạng rỡ tự nhiên.
• **Da tông lạnh (Cool Undertone)**: Tôn da mạnh với **Đỏ cherry, Hồng lạnh, Mận berry**.

👉 Sản phẩm trang điểm hỗ trợ ướm thử màu AR trực tiếp:`;
    targetedProducts = retrieveGroundedProducts({
      query: qTrim,
      catalogProducts,
      allowedCategories: ['Lipstick', 'Trang điểm', 'Blush', 'Foundation', 'Eyeshadow'],
      allergies: memory.allergies,
      maxPrice,
      excludeIds,
      limit: 3
    });
    actionCards = [{ id: 'AR_TRYON', type: 'AR_TRYON', title: '[Thử Màu AR 60 FPS]', variant: 'accent', icon: 'Sparkles' }];
    followUpSuggestions = ['So sánh son Romand và Black Rouge', 'Cách nhận biết Warm hay Cool Undertone'];
  }

  // =========================================================================
  // 16. CHÀO HỎI, CẢM ƠN, HỎI NGOÀI PHẠM VI & TRUY HỒI MỞ
  // =========================================================================
  else {
    const isGreetingOrThanks = /^(xin chào|chào bạn|chào shop|chào em|hello|hi\b|cảm ơn|thanks|thank you|tks|ok|oke|dạ)/i.test(qLow);
    const isOffTopic = /(\d+\s*[\+\-\*\/x]\s*\d+|bằng mấy|bạn khỏe không|thời tiết|bóng đá|code |lập trình|chính trị|nấu ăn)/i.test(qLow);

    if (isGreetingOrThanks && qTrim.length < 45) {
      intentMeta = { intentMode: 'CONVERSATIONAL_CONSULT', modeTitle: 'Chào hỏi thân thiện' };
      fullReply = /cảm ơn|thanks|tks/i.test(qLow)
        ? `Rất vui được hỗ trợ ${userName}! Nếu cần kiểm tra thêm sản phẩm, hoạt chất hay lộ trình chăm da nào, bạn cứ nhắn cho mình bất kỳ lúc nào nhé.`
        : `Chào ${userName}! Mình là **Dược Sĩ AI** của Aura Beauty Mall. Hôm nay bạn cần tư vấn về tình trạng da, soi hoạt chất mỹ phẩm, chọn nước hoa/trang điểm hay kiểm tra đơn hàng?`;
      followUpSuggestions = [
        'Da dầu có cần bôi kem dưỡng ẩm không?',
        'Tư vấn routine cho da dầu mụn ẩn',
        'Nước hoa YSL Libre giá bao nhiêu?'
      ];
    } else if (isOffTopic) {
      intentMeta = { intentMode: 'POLITE_OFFTOPIC_REDIRECT', modeTitle: 'Điều hướng lịch sự' };
      const simpleMath = qTrim.match(/1\s*\+\s*1/);
      fullReply = `${simpleMath ? '1 + 1 bằng 2 nha bạn! 😊 ' : 'Câu hỏi thú vị quá! '}Tuy nhiên chuyên môn chính của mình là **Dược Sĩ Da Liễu & Chuyên Viên Tư Vấn Mỹ Phẩm** tại Aura Beauty Mall — bạn có cần mình soi bảng thành phần, giải đáp cách chăm sóc da/tóc hay kiểm tra sản phẩm nào trên sàn không?`;
      followUpSuggestions = [
        'Da dầu có cần dưỡng ẩm không?',
        'So sánh AHA và BHA khác nhau thế nào?',
        'Chính sách đổi trả nếu không hợp da'
      ];
    } else {
      // Thử tìm trong toàn bộ 355 sản phẩm nếu là câu hỏi mở về mỹ phẩm/sản phẩm
      const openMatches = retrieveGroundedProducts({
        query: qTrim,
        catalogProducts,
        allergies: memory.allergies,
        maxPrice,
        excludeIds,
        limit: 3
      });
      if (openMatches.length > 0 && /(tìm|mua|có bán|gợi ý|cho xem|nào tốt|loại nào|sản phẩm)/i.test(qLow)) {
        intentMeta = { intentMode: 'CATALOG_SEARCH_QA', modeTitle: 'Tra cứu trực tiếp kho hàng 355 SP' };
        fullReply = `🔎 Dựa trên yêu cầu *"${qTrim}"* và hồ sơ **${memory.skinTypeLabel}**, mình đã lọc ra các sản phẩm chính hãng phù hợp nhất hiện có trên sàn:`;
        targetedProducts = openMatches;
        followUpSuggestions = ['Cái đầu tiên giá và thành phần thế nào?', 'Lọc theo ngân sách dưới 400k'];
      } else {
        intentMeta = { intentMode: 'CONTEXT_FOLLOWUP', modeTitle: 'Hỗ trợ đúng trọng tâm' };
        fullReply = `Mình đang lắng nghe bạn về **${memory.skinTypeLabel}**${memory.concerns.length > 0 ? ` (${memory.concerns.join(', ')})` : ''}. Bạn cho mình biết rõ hơn **bạn đang gặp triệu chứng gì** hoặc **tên sản phẩm/chủ đề cụ thể** bạn muốn hỏi để mình trả lời đúng trọng tâm ngay nhé!`;
        followUpSuggestions = [
          'Đánh giá routine tôi đang dùng xem thiếu bước nào',
          'Tư vấn nước hoa đi làm mùa hè',
          'Chính sách giao hàng & đổi trả 7 ngày'
        ];
      }
    }
  }

  if (actionCards.length > 0) {
    fullReply += '\n\n' + actionCards.map((c) => `[ACTION:${c.type}|${c.title.replace(/^\[/, '').replace(/\]$/, '')}]`).join(' ') + '\n';
  }

  return {
    fullReply,
    targetedProducts,
    actionCards,
    metaPayload: {
      intentMeta,
      graphInsight: null,
      safetyCallout,
      comparisonMatrix,
      routine28Days,
      followUpSuggestions,
      memorySnapshot: {
        skinTypeLabel: memory.skinTypeLabel,
        oilZone: memory.oilZone,
        concerns: memory.concerns,
        allergies: memory.allergies,
        habits: memory.habits.map((h) => h.label),
        currentActives: memory.currentActives,
        budgetLabel: memory.budget?.label || null
      }
    }
  };
}
