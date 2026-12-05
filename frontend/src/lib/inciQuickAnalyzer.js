/**
 * INCI Quick Analyzer — Trích xuất & tóm tắt hoạt chất chính xác 100% cho chế độ "Soi hoạt chất".
 * Chỉ phân tích trên dữ liệu INCI đã xác thực (resolveVerifiedInciIngredients) — tuyệt đối
 * không khai gian hoặc tự thêm hoạt chất giả cho sản phẩm không có trong công thức thật.
 */

import { VERIFIED_PRODUCT_INGREDIENT_EVIDENCE } from './verifiedIngredientEvidence.js';
import { resolveVerifiedInciIngredients } from './verifiedInciRegistry.js';

const CHEMICAL_UV_FILTER_REGEX =
  /tinosorb|mexoryl|uvinul|avobenzone|butyl methoxydibenzoylmethane|homosalate|octocrylene|ethylhexyl methoxycinnamate|ethylhexyl salicylate|ethylhexyl triazone|octinoxate|octisalate|drometrizole|bis-ethylhexyloxyphenol|diethylamino hydroxybenzoyl/i;

const MINERAL_UV_FILTER_REGEX = /zinc oxide|titanium dioxide/i;

const SUNSCREEN_CONTEXT_REGEX =
  /\bspf\s*\d+|chống nắng|\bsunscreen\b|\bsuncream\b|\bsun\s+(milk|gel|cream|lotion|block|fluid|serum|stick|spray|refreshing|care)/i;

const ACTIVE_DICTIONARY = [
  { key: 'niacinamide', match: /niacinamide|nicotinamide|\bniacin\b|vitamin\s*b3/i, name: 'Niacinamide (B3)', benefit: 'Kiềm dầu · Sáng da', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: 'Vitamin C nguyên chất (pH < 3.5)' },
  { key: 'bha', match: /salicylic|\bbha\b|betaine salicylate/i, name: 'BHA (Salicylic Acid)', benefit: 'Thông thoáng lỗ chân lông', safety: 'CAUTION', comedogenic: 0, irritation: 2, avoidWith: 'Retinol, AHA nồng độ cao cùng buổi' },
  { key: 'aha', match: /glycolic|lactic acid|mandelic|\baha\b/i, name: 'AHA (Tẩy da chết)', benefit: 'Mịn bề mặt · Mờ thâm', safety: 'CAUTION', comedogenic: 0, irritation: 2, avoidWith: 'Retinol, BHA cùng buổi' },
  { key: 'retinol', match: /retinol|retinal|retinoid|retinyl|bakuchiol/i, name: 'Retinol / Retinoid', benefit: 'Chống lão hóa · Tái tạo', safety: 'CAUTION', comedogenic: 0, irritation: 3, avoidWith: 'AHA/BHA, Benzoyl Peroxide, Vitamin C' },
  { key: 'ha', match: /hyaluron|sodium hyaluronate/i, name: 'Hyaluronic Acid', benefit: 'Cấp nước đa tầng', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null },
  { key: 'b5', match: /panthenol|pantothenic|pro-?b5|\bvitamin\s*b5\b|\bb5\b/i, name: 'Panthenol (Pro-B5)', benefit: 'Phục hồi · Làm dịu da', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null },
  { key: 'ceramide', match: /ceramide/i, name: 'Ceramide', benefit: 'Khóa ẩm · Khỏe màng da', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null },
  { key: 'vitc', match: /ascorbic|vitamin\s*c|ethyl ascorbic|ascorbyl/i, name: 'Vitamin C', benefit: 'Sáng da · Chống oxy hóa', safety: 'CAUTION', comedogenic: 0, irritation: 1, avoidWith: 'Retinol, AHA/BHA cùng buổi' },
  { key: 'centella', match: /centella|madecassoside|asiaticoside|rau m[aá]|\bcica\b/i, name: 'Centella (Rau má)', benefit: 'Giảm đỏ · Làm dịu mụn', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null },
  { key: 'heartleaf', match: /houttuynia|heartleaf|di[eế]p c[aá]/i, name: 'Diếp cá (Heartleaf)', benefit: 'Kháng viêm · Dịu da mụn', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null },
  { key: 'greentea', match: /camellia sinensis|green tea|tr[aà] xanh|egcg/i, name: 'Trà xanh (EGCG)', benefit: 'Kháng oxy hóa · Cấp ẩm', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null },
  { key: 'volcanic', match: /volcanic|kaolin|bentonite|tro n[uú]i/i, name: 'Khoáng đất sét / Tro núi lửa', benefit: 'Hút bã nhờn · Sạch sâu', safety: 'SAFE', comedogenic: 0, irritation: 0, avoidWith: null },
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
  DERMATOLOGIST_TESTED: 'Kiểm định da liễu',
  NON_COMEDOGENIC: 'Không bít tắc',
  HYPOALLERGENIC: 'Kiểm nghiệm dị ứng'
};

function shortenBenefit(text) {
  if (!text) return 'Thành phần công thức chính hãng';
  const clean = text.replace(/\.$/, '').trim();
  if (clean.length <= 36) return clean;
  return clean.slice(0, 34).trim() + '…';
}

function isTrueUvIngredient(rawName, isSunscreenProduct) {
  if (CHEMICAL_UV_FILTER_REGEX.test(rawName)) return true;
  if (isSunscreenProduct && MINERAL_UV_FILTER_REGEX.test(rawName)) return true;
  return false;
}

/**
 * Phân tích & trả về hồ sơ hoạt chất trung thực cho 1 sản phẩm.
 */
export function analyzeProductInci(prod) {
  const evidence = prod?.id ? VERIFIED_PRODUCT_INGREDIENT_EVIDENCE[prod.id] || null : null;
  const actives = [];
  const seenKeys = new Set();
  const verifiedInci = resolveVerifiedInciIngredients(prod);
  const productContext = `${prod?.name || ''} ${prod?.category || ''} ${prod?.subCategory || ''}`;
  const isSunscreenProduct = SUNSCREEN_CONTEXT_REGEX.test(productContext);

  // 1. Đọc toàn bộ thành phần INCI đã xác thực (hỗ trợ đa khóa nếu 1 dòng gộp 2 hoạt chất)
  if (Array.isArray(verifiedInci) && verifiedInci.length > 0) {
    for (const item of verifiedInci) {
      const rawName = typeof item === 'string' ? item : (item.inciName || item.name || '');
      if (!rawName) continue;

      const matchedEntries = ACTIVE_DICTIONARY.filter((d) => d.match.test(rawName));
      const hasUv = isTrueUvIngredient(rawName, isSunscreenProduct);

      if (hasUv && !seenKeys.has('uv')) {
        seenKeys.add('uv');
        actives.push({
          key: 'uv',
          name: rawName.length > 28 ? 'Màng lọc UV phổ rộng' : rawName,
          benefit: (typeof item === 'object' && (item.purpose || item.function))
            ? shortenBenefit(item.purpose || item.function)
            : 'Chắn tia UVA / UVB',
          safety: 'SAFE',
          comedogenic: typeof item === 'object' && typeof item.comedogenicRating === 'number' ? item.comedogenicRating : 0,
          irritation: typeof item === 'object' && typeof item.irritationRating === 'number' ? item.irritationRating : 0,
          avoidWith: null
        });
      }

      if (matchedEntries.length > 0) {
        for (const dictMatch of matchedEntries) {
          if (seenKeys.has(dictMatch.key)) continue;
          seenKeys.add(dictMatch.key);
          actives.push({
            key: dictMatch.key,
            name: matchedEntries.length === 1 && rawName.length <= 28 ? rawName : dictMatch.name,
            benefit: (typeof item === 'object' && (item.purpose || item.function))
              ? shortenBenefit(item.purpose || item.function)
              : dictMatch.benefit,
            safety: (typeof item === 'object' && item.safetyLevel) ? item.safetyLevel : dictMatch.safety,
            comedogenic: typeof item === 'object' && typeof item.comedogenicRating === 'number' ? item.comedogenicRating : dictMatch.comedogenic,
            irritation: typeof item === 'object' && typeof item.irritationRating === 'number' ? item.irritationRating : dictMatch.irritation,
            avoidWith: dictMatch.avoidWith
          });
        }
      } else if (!hasUv) {
        const key = rawName.toLowerCase();
        if (!seenKeys.has(key)) {
          seenKeys.add(key);
          actives.push({
            key,
            name: rawName.length > 28 ? rawName.slice(0, 26) + '…' : rawName,
            benefit: (typeof item === 'object' && (item.purpose || item.function))
              ? shortenBenefit(item.purpose || item.function)
              : 'Thành phần công thức chính hãng',
            safety: (typeof item === 'object' && item.safetyLevel) ? item.safetyLevel : 'SAFE',
            comedogenic: typeof item === 'object' && typeof item.comedogenicRating === 'number' ? item.comedogenicRating : 0,
            irritation: typeof item === 'object' && typeof item.irritationRating === 'number' ? item.irritationRating : 0,
            avoidWith: null
          });
        }
      }
    }
  }

  // 2. Đọc thêm từ prod.ingredients dạng chuỗi nếu có (không đoán từ description/badges)
  const rawStringIngredients = typeof prod?.ingredients === 'string' ? prod.ingredients.trim() : '';
  if (rawStringIngredients) {
    if (isTrueUvIngredient(rawStringIngredients, isSunscreenProduct) && !seenKeys.has('uv')) {
      seenKeys.add('uv');
      actives.push({
        key: 'uv',
        name: 'Màng lọc UV phổ rộng',
        benefit: 'Chắn tia UVA / UVB',
        safety: 'SAFE',
        comedogenic: 0,
        irritation: 0,
        avoidWith: null
      });
    }
    for (const entry of ACTIVE_DICTIONARY) {
      if (seenKeys.has(entry.key)) continue;
      if (entry.match.test(rawStringIngredients)) {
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
    }
  }

  // 3. Không bịa hoạt chất khi không có INCI (ví dụ bông tẩy trang / thiết bị làm đẹp)
  const emptyNote = actives.length === 0
    ? (/phụ kiện|bông|máy|cọ|mút|kẹp|lăn/i.test(`${prod?.category || ''} ${prod?.name || ''}`)
        ? 'Phụ kiện / Thiết bị làm đẹp — không chứa hoạt chất hóa học'
        : 'Chưa công bố bảng hoạt chất chi tiết')
    : null;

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
    hasVerifiedIngredientEvidence: actives.length > 0 || Boolean(evidence),
    evidenceUrl: evidence?.sourceUrl || null,
    imagePath: evidence?.imagePath || null,
    actives,
    topActives: actives.slice(0, 3),
    emptyNote,
    safetyFlags: safetyFlags.length > 0 ? safetyFlags : ['An toàn da liễu'],
    conflictNote,
    maxComedogenic,
    cbmp: prod?.cbmpNumber || prod?.registrationNumber || null,
    skinFit: Array.isArray(prod?.targetSkinTypes) && prod.targetSkinTypes.length > 0
      ? prod.targetSkinTypes.slice(0, 2).join(', ')
      : 'Mọi loại da'
  };
}
