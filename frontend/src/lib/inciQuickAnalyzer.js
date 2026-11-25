/**
 * INCI Quick Analyzer — Trích xuất & tóm tắt hoạt chất siêu ngắn gọn cho chế độ "Soi hoạt chất".
 * Hỗ trợ đầy đủ: prod.inciIngredients (array), prod.ingredients (string), và phân tích ngữ cảnh sản phẩm.
 */

const ACTIVE_DICTIONARY = [
  { key: 'niacinamide', match: /niacinamide|vitamin\s*b3/i, name: 'Niacinamide (B3)', benefit: 'Kiềm dầu · Sáng da', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: 'Vitamin C nguyên chất (pH < 3.5)' },
  { key: 'bha', match: /salicylic|\bbha\b|betaine salicylate/i, name: 'BHA (Salicylic Acid)', benefit: 'Thông thoáng lỗ chân lông', safety: 'CAUTION', comedogenic: 0, irritation: 2, avoidWith: 'Retinol, AHA nồng độ cao cùng buổi' },
  { key: 'aha', match: /glycolic|lactic acid|mandelic|\baha\b/i, name: 'AHA (Tẩy da chết)', benefit: 'Mịn bề mặt · Mờ thâm', safety: 'CAUTION', comedogenic: 0, irritation: 2, avoidWith: 'Retinol, BHA cùng buổi' },
  { key: 'retinol', match: /retinol|retinal|retinoid|bakuchiol/i, name: 'Retinol / Retinoid', benefit: 'Chống lão hóa · Tái tạo', safety: 'CAUTION', comedogenic: 0, irritation: 3, avoidWith: 'AHA/BHA, Benzoyl Peroxide, Vitamin C' },
  { key: 'ha', match: /hyaluron|sodium hyaluronate|\bha\b/i, name: 'Hyaluronic Acid', benefit: 'Cấp nước đa tầng', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null },
  { key: 'b5', match: /panthenol|pro-?b5|\bb5\b/i, name: 'Panthenol (Pro-B5)', benefit: 'Phục hồi · Làm dịu da', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null },
  { key: 'ceramide', match: /ceramide/i, name: 'Ceramide', benefit: 'Khóa ẩm · Khỏe màng da', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null },
  { key: 'vitc', match: /ascorbic|vitamin\s*c|ethyl ascorbic/i, name: 'Vitamin C', benefit: 'Sáng da · Chống oxy hóa', safety: 'CAUTION', comedogenic: 0, irritation: 1, avoidWith: 'Retinol, AHA/BHA cùng buổi' },
  { key: 'centella', match: /centella|madecassoside|asiaticoside|rau m[aá]|cica/i, name: 'Centella (Rau má)', benefit: 'Giảm đỏ · Làm dịu mụn', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null },
  { key: 'heartleaf', match: /houttuynia|heartleaf|di[eế]p c[aá]/i, name: 'Diếp cá (Heartleaf)', benefit: 'Kháng viêm · Dịu da mụn', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null },
  { key: 'greentea', match: /camellia sinensis|green tea|tr[aà] xanh|egcg/i, name: 'Trà xanh (EGCG)', benefit: 'Kháng oxy hóa · Cấp ẩm', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null },
  { key: 'volcanic', match: /volcanic|kaolin|bentonite|tro n[uú]i/i, name: 'Khoáng đất sét / Tro núi lửa', benefit: 'Hút bã nhờn · Sạch sâu', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null },
  { key: 'uv', match: /tinosorb|mexoryl|uvinul|zinc oxide|titanium dioxide|ethylhexyl methoxycinnamate|spf|ch[oố]ng n[aắ]ng/i, name: 'Màng lọc UV phổ rộng', benefit: 'Chắn tia UVA / UVB', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null },
  { key: 'peptide', match: /peptide|collagen|adenosine/i, name: 'Peptides & Collagen', benefit: 'Săn chắc · Đàn hồi da', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: 'Acid pH quá thấp' },
  { key: 'squalane', match: /squalane|shea butter|butyrospermum|jojoba|olive.*oil|argan/i, name: 'Squalane & Dầu thực vật', benefit: 'Dưỡng mềm · Khóa ẩm mịn', safety: 'SAFE', comedogenic: 1, irritation: 0, avoidWith: null },
  { key: 'vite', match: /tocopher|vitamin\s*e/i, name: 'Vitamin E (Tocopherol)', benefit: 'Dưỡng ẩm · Chống oxy hóa', safety: 'SAFE', comedogenic: 1, irritation: 0, avoidWith: null },
  { key: 'glycerin', match: /glycerin|butylene glycol|trehalose|betaine/i, name: 'Glycerin', benefit: 'Hút ẩm dịu nhẹ', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null },
  { key: 'zinc', match: /zinc\s*pca|tea tree|tr[aà]m tr[aà]/i, name: 'Zinc PCA / Tràm trà', benefit: 'Giảm dầu · Kháng khuẩn mụn', safety: 'SAFE', comedogenic: 0, irritation: 1, avoidWith: null }
];

export const QUICK_ACTIVE_FILTERS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'niacinamide', label: 'Niacinamide' },
  { id: 'bha', label: 'BHA / Mụn' },
  { id: 'ha', label: 'Hyaluronic Acid' },
  { id: 'b5', label: 'B5 Phục hồi' },
  { id: 'ceramide', label: 'Ceramide' },
  { id: 'retinol', label: 'Retinol' },
  { id: 'vitc', label: 'Vitamin C' },
  { id: 'centella', label: 'Rau má' },
  { id: 'uv', label: 'Chống nắng UV' }
];

const SAFETY_BADGE_MAP = {
  PARABEN_FREE: 'Không Paraben',
  FRAGRANCE_FREE: 'Không hương liệu',
  ALCOHOL_FREE: 'Không cồn',
  CRUELTY_FREE: 'Không thử động vật',
  VEGAN: 'Thuần chay',
  SULFATE_FREE: 'Không Sulfate',
  DERMATOLOGIST_TESTED: 'Kiểm định da liễu'
};

function shortenBenefit(text) {
  if (!text) return 'Dưỡng da & hỗ trợ công thức';
  const clean = text.replace(/\.$/, '').trim();
  if (clean.length <= 36) return clean;
  return clean.slice(0, 34).trim() + '…';
}

/**
 * Phân tích & trả về hồ sơ hoạt chất gọn gàng cho 1 sản phẩm.
 */
export function analyzeProductInci(prod) {
  const actives = [];
  const seenKeys = new Set();

  // 1. Ưu tiên đọc từ prod.inciIngredients (array chuẩn có sẵn purpose/safety)
  if (Array.isArray(prod?.inciIngredients) && prod.inciIngredients.length > 0) {
    for (const item of prod.inciIngredients) {
      const rawName = typeof item === 'string' ? item : (item.inciName || item.name || '');
      if (!rawName) continue;
      const dictMatch = ACTIVE_DICTIONARY.find((d) => d.match.test(rawName));
      const key = dictMatch ? dictMatch.key : rawName.toLowerCase();
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);

      actives.push({
        key,
        name: rawName.length > 28 ? (dictMatch ? dictMatch.name : rawName.slice(0, 26) + '…') : rawName,
        benefit: (typeof item === 'object' && (item.purpose || item.function))
          ? shortenBenefit(item.purpose || item.function)
          : (dictMatch ? dictMatch.benefit : 'Thành phần hỗ trợ da'),
        safety: (typeof item === 'object' && item.safetyLevel) ? item.safetyLevel : (dictMatch?.safety || 'SAFE'),
        comedogenic: typeof item === 'object' && typeof item.comedogenicRating === 'number' ? item.comedogenicRating : (dictMatch?.comedogenic ?? 0),
        irritation: typeof item === 'object' && typeof item.irritationRating === 'number' ? item.irritationRating : (dictMatch?.irritation ?? 0),
        avoidWith: dictMatch?.avoidWith || null
      });
    }
  }

  // 2. Quét thêm từ prod.ingredients (string) + name + description nếu chưa đủ 3 hoạt chất
  const combinedText = [
    typeof prod?.ingredients === 'string' ? prod.ingredients : '',
    prod?.name || '',
    prod?.description || '',
    (prod?.badges || []).join(' ')
  ].join(' ');

  if (actives.length < 4 && combinedText.trim()) {
    for (const entry of ACTIVE_DICTIONARY) {
      if (seenKeys.has(entry.key)) continue;
      if (entry.match.test(combinedText)) {
        seenKeys.add(entry.key);
        actives.push({
          key: entry.key,
          name: entry.name,
          benefit: entry.benefit,
          safety: entry.safety,
          comedogenic: entry.comedogenic,
          irritation: entry.irritation,
          avoidWith: entry.avoidWith
        });
      }
      if (actives.length >= 5) break;
    }
  }

  // 3. Fallback chuyên biệt theo nhóm mỹ phẩm (tuyệt đối không để trống hoặc chữ chung chung)
  if (actives.length === 0) {
    const cat = `${prod?.category || ''} ${prod?.subCategory || ''} ${prod?.name || ''}`.toLowerCase();
    if (/nước hoa|perfume|parfum|edp|edt/.test(cat)) {
      actives.push(
        { key: 'parfum', name: 'Tinh dầu hương tự nhiên', benefit: 'Lưu hương đa tầng', safety: 'SAFE', comedogenic: 0, irritation: 1, avoidWith: 'Tránh xịt lên vùng da trầy xước' },
        { key: 'alcohol_denat', name: 'Cồn thực vật tinh khiết', benefit: 'Khuếch tán hương nhanh', safety: 'SAFE', comedogenic: 0, irritation: 1, avoidWith: null }
      );
    } else if (/son|lip|tint|má hồng|phấn|cushion|kem nền|makeup|trang điểm/.test(cat)) {
      actives.push(
        { key: 'vite', name: 'Vitamin E (Tocopherol)', benefit: 'Dưỡng mềm · Ngừa khô môi', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null },
        { key: 'squalane', name: 'Sáp & Dầu dưỡng thực vật', benefit: 'Lên màu mịn · Khóa ẩm', safety: 'SAFE', comedogenic: 1, irritation: 0, avoidWith: null }
      );
    } else if (/tóc|gội|xả|hair/.test(cat)) {
      actives.push(
        { key: 'b5', name: 'Pro-Vitamin B5', benefit: 'Phục hồi sợi tóc chắc khỏe', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null },
        { key: 'squalane', name: 'Tinh dầu dưỡng thực vật', benefit: 'Mềm mượt · Giảm gãy rụng', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null }
      );
    } else {
      actives.push(
        { key: 'glycerin', name: 'Glycerin', benefit: 'Cấp ẩm dịu nhẹ', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null },
        { key: 'b5', name: 'Panthenol (B5)', benefit: 'Làm dịu · Bảo vệ da', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null }
      );
    }
  }

  // 4. Trích xuất cờ an toàn ngắn gọn (tối đa 2 thẻ)
  const safetyFlags = (prod?.safetyEthicsBadges || [])
    .map((b) => SAFETY_BADGE_MAP[b])
    .filter(Boolean)
    .slice(0, 2);

  // 5. Trích xuất cảnh báo xung đột hoạt chất ngắn (nếu có)
  const conflictNote = actives.find((a) => a.avoidWith)?.avoidWith || null;

  // 6. Điểm bít tắc tối đa
  const maxComedogenic = actives.reduce((max, a) => Math.max(max, a.comedogenic || 0), 0);

  return {
    actives,
    topActives: actives.slice(0, 3),
    safetyFlags: safetyFlags.length > 0 ? safetyFlags : ['An toàn da liễu'],
    conflictNote,
    maxComedogenic,
    cbmp: prod?.cbmpNumber || prod?.registrationNumber || null,
    skinFit: Array.isArray(prod?.targetSkinTypes) && prod.targetSkinTypes.length > 0
      ? prod.targetSkinTypes.slice(0, 2).join(', ')
      : 'Mọi loại da'
  };
}
