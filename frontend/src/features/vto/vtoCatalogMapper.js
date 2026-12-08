// frontend/src/features/vto/vtoCatalogMapper.js
/**
 * Real Store VTO Catalog Mapper (85 Verified VTO Makeup Products)
 * Bridges MOCK_PRODUCTS -> VirtualTryOnModal without hardcoded placeholder products.
 */
import { MOCK_PRODUCTS } from '../../api.js';
import { computeShadeHarmonyScore, recommendBestShadeForSkin } from './engine/skinToneDetector.js';

export const VTO_CATEGORY_MAP = {
  LIPSTICK: 'Lipstick',
  BLUSH: 'Blush',
  EYESHADOW: 'Eyeshadow',
  FOUNDATION: 'Foundation'
};

const VISIBILITY_FLOORS = {
  LIPSTICK: { minOpacity: 0.78, defaultFinish: 'VELVET' },
  BLUSH: { minOpacity: 0.56, defaultFinish: 'MATTE' },
  EYESHADOW: { minOpacity: 0.68, defaultFinish: 'SHIMMER' },
  FOUNDATION: { minOpacity: 0.36, defaultFinish: 'SATIN' }
};

/**
 * Normalizes shades from a real catalog product with calibrated PBR floors
 * so every real SKU renders vividly on 478-landmark canvas.
 */
export function normalizeVtoShades(product, catKey = 'LIPSTICK') {
  const upperCat = String(catKey || 'LIPSTICK').toUpperCase();
  const floor = VISIBILITY_FLOORS[upperCat] || VISIBILITY_FLOORS.LIPSTICK;
  const rawShades = product?.vtoConfig?.shades;

  if (Array.isArray(rawShades) && rawShades.length > 0) {
    return rawShades.map((s, idx) => {
      const finish = String(s.finishType || product?.vtoConfig?.finishType || floor.defaultFinish).toUpperCase();
      const baseOpacity = Number(s.opacity);
      const opacity = Number.isFinite(baseOpacity)
        ? Math.max(floor.minOpacity, Math.min(0.95, baseOpacity))
        : floor.minOpacity;

      const defaultGloss = finish === 'GLOSSY' ? 0.82 : finish === 'DEWY' ? 0.65 : finish === 'SATIN' ? 0.34 : finish === 'VELVET' ? 0.16 : 0.08;
      const defaultShimmer = finish === 'SHIMMER' ? 0.72 : finish === 'GLOSSY' ? 0.15 : 0.0;

      return {
        skuCode: s.skuCode || `${product?.id || 'SKU'}-${idx + 1}`,
        shadeName: s.shadeName || s.name || `Tông ${idx + 1}`,
        hexColor: s.hexColor || '#B83D2B',
        finishType: finish,
        opacity,
        glossiness: Number.isFinite(Number(s.glossiness)) ? Number(s.glossiness) : defaultGloss,
        shimmerIntensity: Number.isFinite(Number(s.shimmerIntensity)) ? Number(s.shimmerIntensity) : defaultShimmer,
        bestUndertone: String(s.bestUndertone || 'ALL').toUpperCase()
      };
    });
  }

  return [];
}

let cachedCatalog = null;

/**
 * Returns all real VTO-ready products grouped by { LIPSTICK, BLUSH, EYESHADOW, FOUNDATION }.
 */
export function getRealVtoCatalog(products = MOCK_PRODUCTS) {
  if (products === MOCK_PRODUCTS && cachedCatalog) return cachedCatalog;

  const grouped = {
    LIPSTICK: [],
    BLUSH: [],
    EYESHADOW: [],
    FOUNDATION: []
  };

  for (const prod of products || []) {
    if (!prod || !prod.vtoConfig?.shades?.length) continue;
    const catEntry = Object.entries(VTO_CATEGORY_MAP).find(
      ([vtoKey, prodCat]) =>
        prod.category === prodCat ||
        String(prod.vtoConfig?.category || '').toUpperCase() === vtoKey
    );
    if (!catEntry) continue;
    const [vtoKey] = catEntry;
    const price = prod.price || prod.variants?.[0]?.price || 295000;
    grouped[vtoKey].push({
      ...prod,
      price,
      image: prod.image || prod.images?.[0] || '/aura-brand-logo-official.jpg',
      vtoConfig: {
        ...prod.vtoConfig,
        category: vtoKey,
        shades: normalizeVtoShades(prod, vtoKey)
      }
    });
  }

  if (products === MOCK_PRODUCTS) {
    cachedCatalog = grouped;
  }
  return grouped;
}

const FLAGSHIP_IDS = {
  LIPSTICK: 'PROD-CRW-001',
  BLUSH: 'PROD-CRW-031',
  EYESHADOW: 'PROD-CRW-061',
  FOUNDATION: 'PROD-CRW-046'
};

/**
 * Returns real flagship store products for the 4 VTO makeup slots.
 */
export function getDefaultRealVtoProducts(products = MOCK_PRODUCTS) {
  const realCat = getRealVtoCatalog(products);
  const pick = (key) =>
    realCat[key].find((p) => p.id === FLAGSHIP_IDS[key]) ||
    realCat[key][0] ||
    null;

  return {
    LIPSTICK: pick('LIPSTICK'),
    BLUSH: pick('BLUSH'),
    EYESHADOW: pick('EYESHADOW'),
    FOUNDATION: pick('FOUNDATION')
  };
}

/**
 * Resolves curated 1-click makeup looks backed 100% by REAL products & SKUs in MOCK_PRODUCTS.
 */
export function buildRealCuratedLooks(products = MOCK_PRODUCTS) {
  const defaults = getDefaultRealVtoProducts(products);
  const realCat = getRealVtoCatalog(products);

  const lipRomand = defaults.LIPSTICK;
  const lipGloss = realCat.LIPSTICK.find((p) => p.vtoConfig.shades.some((s) => s.finishType === 'GLOSSY')) || lipRomand;
  const blush3ce = defaults.BLUSH;
  const blushNars = realCat.BLUSH.find((p) => p.id === 'PROD-CRW-032') || blush3ce;
  const eye3ce = defaults.EYESHADOW;
  const cushionClio = defaults.FOUNDATION;

  const findShade = (prod, rx, fallbackIdx = 0) => {
    const shades = prod?.vtoConfig?.shades || [];
    return shades.find((s) => rx.test(`${s.shadeName} ${s.finishType}`)) || shades[fallbackIdx] || shades[0];
  };

  return [
    {
      id: 'paris-muse',
      name: 'Nàng Thơ Paris',
      products: {
        LIPSTICK: lipRomand,
        BLUSH: blush3ce,
        EYESHADOW: eye3ce,
        FOUNDATION: cushionClio
      },
      looks: {
        LIPSTICK: findShade(lipRomand, /hồng|petal|taupe/i, 3),
        BLUSH: findShade(blush3ce, /hồng|pink|rose/i, 1),
        EYESHADOW: findShade(eye3ce, /hồng|rose|dusty/i, 1),
        FOUNDATION: findShade(cushionClio, /21N|Ivory/i, 1)
      }
    },
    {
      id: 'red-carpet',
      name: 'Thảm Đỏ Quyền Lực',
      products: {
        LIPSTICK: lipRomand,
        BLUSH: blushNars,
        EYESHADOW: eye3ce,
        FOUNDATION: cushionClio
      },
      looks: {
        LIPSTICK: findShade(lipRomand, /deep|nâu trầm|witty|đỏ gạch/i, 2),
        BLUSH: findShade(blushNars, /orgasm|hồng|đào/i, 0),
        EYESHADOW: findShade(eye3ce, /bronze|đồng/i, 0),
        FOUNDATION: findShade(cushionClio, /19C|Porcelain/i, 0)
      }
    },
    {
      id: 'seoul-glass',
      name: 'Trong Veo Hàn Quốc',
      products: {
        LIPSTICK: lipGloss,
        BLUSH: blush3ce,
        EYESHADOW: eye3ce,
        FOUNDATION: cushionClio
      },
      looks: {
        LIPSTICK: { ...findShade(lipGloss, /cam|đào|hồng|gloss/i, 0), lipStyle: 'gradient' },
        BLUSH: findShade(blush3ce, /baby|coral|đào/i, 0),
        EYESHADOW: findShade(eye3ce, /champagne|lấp lánh/i, 2),
        FOUNDATION: findShade(cushionClio, /21N|Ivory/i, 1)
      }
    },
    {
      id: 'summer-bronze',
      name: 'Nắng Hạ San Hô',
      products: {
        LIPSTICK: lipRomand,
        BLUSH: blush3ce,
        EYESHADOW: eye3ce,
        FOUNDATION: cushionClio
      },
      looks: {
        LIPSTICK: findShade(lipRomand, /joyful|đỏ cam|cam/i, 0),
        BLUSH: findShade(blush3ce, /coral|terracotta|cam/i, 2),
        EYESHADOW: findShade(eye3ce, /bronze|đồng/i, 0),
        FOUNDATION: findShade(cushionClio, /23W|Sand/i, 2)
      }
    }
  ];
}

/**
 * Builds an Answer-First Personal Colorist breakdown for the current VTO look.
 */
export function buildVtoColoristAnalysis({
  activeLooks = {},
  activeProducts = {},
  detectedSkin = {},
  season = {},
  activeTab = 'LIPSTICK',
  userFollowUp = ''
}) {
  const focusShade = activeLooks[activeTab];
  const focusProduct = activeProducts[activeTab];
  const skinLabel = `${detectedSkin.undertone || 'WARM'} (ITA ${detectedSkin.itaAngle || 34.5}° • ${detectedSkin.hexColor || '#E8C6A8'})`;
  const seasonLabel = season?.label || 'Xuân Ấm • Warm Spring';

  const catNames = {
    LIPSTICK: 'Son môi',
    BLUSH: 'Phấn má',
    EYESHADOW: 'Phấn mắt',
    FOUNDATION: 'Kem nền / Cushion'
  };

  const layerEvaluations = [];
  let sumScore = 0;
  let layerCount = 0;

  for (const [catKey, shade] of Object.entries(activeLooks)) {
    if (!shade) continue;
    const prod = activeProducts[catKey];
    const h = computeShadeHarmonyScore(detectedSkin, shade, catKey);
    sumScore += h.score;
    layerCount++;
    layerEvaluations.push(
      `• **${catNames[catKey]}** — ${prod?.name || 'Sản phẩm đang thử'} (${shade.shadeName}): **${h.score}% (${h.badgeText})** — ${h.reason}.`
    );
  }

  const avgScore = layerCount > 0 ? Math.round(sumScore / layerCount) : 85;
  const focusHarmony = focusShade ? computeShadeHarmonyScore(detectedSkin, focusShade, activeTab) : null;
  const altBest = focusProduct?.vtoConfig?.shades?.length
    ? recommendBestShadeForSkin(detectedSkin, focusProduct.vtoConfig.shades, activeTab)
    : null;

  const q = String(userFollowUp || '').trim();
  const isSwapQuestion = /(đổi màu|nên chọn|hợp hơn|thay bằng|tối|nhợt|bị sến|đi làm|tiệc|hẹn hò)/i.test(q);

  let leadAnswer = '';
  if (isSwapQuestion && altBest?.shade) {
    leadAnswer = `✅ **Gợi ý nâng cấp ngay trên ${focusProduct?.name || catNames[activeTab]}**: Với tông da **${seasonLabel}** [${skinLabel}], sắc độ đạt điểm hài hòa cao nhất là **${altBest.shade.shadeName}** (**${altBest.harmony.score}%** — ${altBest.harmony.badgeText}).`;
  } else if (focusHarmony) {
    const verdict = focusHarmony.score >= 88
      ? `✅ **RẤT HỢP** (${focusHarmony.score}% — ${focusHarmony.badgeText})`
      : focusHarmony.score >= 80
        ? `👌 **HÀI HÒA** (${focusHarmony.score}% — hợp đánh tự nhiên)`
        : `⚖️ **TƯƠNG PHẢN CÁ TÍNH** (${focusHarmony.score}% — nên cân bằng lớp nền/má)`;
    leadAnswer = `${verdict} cho làn da **${seasonLabel}** [${skinLabel}].\n**Màu đang thử**: **${focusShade.shadeName}** của **${focusProduct?.name || catNames[activeTab]}** (${(focusProduct?.price || 295000).toLocaleString('vi-VN')} ₫).`;
  } else {
    leadAnswer = `🎨 Bạn đang có hồ sơ sắc tố **${seasonLabel}** [${skinLabel}]. Hãy chọn ít nhất 1 màu son hoặc má để mình chấm điểm hài hòa chi tiết ngay nhé.`;
  }

  const altTip =
    altBest?.shade && focusShade && altBest.shade.skuCode !== focusShade.skuCode
      ? `\n\n💡 **Mẹo từ Chuyên gia**: Trong cùng thỏi **${focusProduct?.name}**, mã **${altBest.shade.shadeName}** đạt **${altBest.harmony.score}%** cho sắc tố da này — bạn có thể bấm nút **"✨ AI Chọn Màu Hợp Da Nhất"** để so sánh trực tiếp trên gương.`
      : '';

  const paletteAdvice = `\n\n🧭 **Định hướng phối màu cho ${seasonLabel}**: ${season?.paletteHint || 'Ưu tiên các gam cân bằng sắc tố vàng ấm của làn da Châu Á.'}`;

  return `${leadAnswer}\n\n📊 **Chấm điểm toàn diện (${avgScore}% hài hòa • ${layerCount} lớp đang phối)**:\n${layerEvaluations.join('\n')}${altTip}${paletteAdvice}`;
}
