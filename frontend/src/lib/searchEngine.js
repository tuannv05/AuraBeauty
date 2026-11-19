/**
 * Aura Beauty Mall - Smart Search Engine (Multi-Field & Token-Based Matching)
 * Handles Vietnamese text normalization, accent stripping, special characters, and ranking.
 */

// 1. Vietnamese Accent Stripping
export function removeVietnameseAccents(str = '') {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd');
}

// 2. Search Text Normalization
export function normalizeSearchText(str = '') {
  return removeVietnameseAccents(str)
    .toLowerCase()
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .trim();
}

// 3. Safe Regex Escaping
export function escapeRegex(str = '') {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// 4. Common Active Ingredients Synonyms & Vietnamese Keyword Mapping
export const ACTIVE_GROUP_SYNONYMS = {
  HYDRATION: [
    'ha', 'hyaluronic', 'hyaluronic acid', 'b5', 'panthenol',
    'ceramide', 'cap am', 'duong am', 'giu am', 'khoa am'
  ],
  EXFOLIATION: [
    'bha', 'aha', 'pha', 'lha', 'salicylic', 'salicylic acid',
    'glycolic', 'glycolic acid', 'lactic acid', 'tay da chet', 'tay te bao chet'
  ],
  BRIGHTENING: [
    'vitamin c', 'vit c', 'ascorbic', 'niacinamide', 'arbutin',
    'alpha arbutin', 'tranexamic acid', 'sang da', 'mo tham', 'trang da', 'deu mau da'
  ],
  ANTI_AGING: [
    'retinol', 'retinoid', 'retinal', 'peptide', 'peptides',
    'bakuchiol', 'collagen', 'chong lao hoa', 'tre hoa', 'cang bong'
  ],
  SOOTHING_BOTANICAL: [
    'rau ma', 'centella', 'diep ca', 'heartleaf', 'tram tra',
    'tea tree', 'hoa cuc', 'calendula', 'aloe', 'nha dam', 'lam diu', 'phuc hoi'
  ],
  UV_FILTERS: [
    'chong nang', 'kem chong nang', 'sunscreen', 'sunblock',
    'zinc oxide', 'titanium dioxide', 'mexoryl', 'tinosorb'
  ]
};

// 5. Build Comprehensive Search Haystack for a Product
export function getProductSearchHaystack(p) {
  if (!p) return { raw: '', normalized: '', nameNorm: '', brandNorm: '' };

  const inciTexts = (p.inciIngredients || []).map((i) => {
    if (!i) return '';
    if (typeof i === 'string') return i;
    return i.inciName || i.name || '';
  });

  const variantTexts = (p.variants || []).flatMap((v) => [
    v.name,
    v.skuCode,
    v.attributes?.Shade,
    v.attributes?.Color,
    v.attributes?.Finish
  ]).filter(Boolean);

  const shadeTexts = (p.vtoConfig?.shades || []).map((s) => s.shadeName).filter(Boolean);

  const activeSynonyms = (p.keyActiveGroups || []).flatMap((g) => ACTIVE_GROUP_SYNONYMS[g] || []);

  const concernsTexts = [
    ...(p.skinConcerns || []),
    ...(p.concerns || []),
    ...(p.targetSkinTypes || [])
  ];

  const rawParts = [
    p.name,
    p.title,
    p.brand,
    p.category,
    p.subCategory,
    ...(Array.isArray(p.categoryPath) ? p.categoryPath : typeof p.categoryPath === 'string' ? [p.categoryPath] : []),
    p.description,
    ...concernsTexts,
    ...(p.keyActiveGroups || []),
    ...activeSynonyms,
    ...inciTexts,
    ...variantTexts,
    ...shadeTexts
  ].filter(Boolean);

  const raw = rawParts.join(' ');
  const normalized = normalizeSearchText(raw);
  const nameNorm = normalizeSearchText(p.name || p.title || '');
  const brandNorm = normalizeSearchText(p.brand || '');

  return { raw, normalized, nameNorm, brandNorm };
}

// 5.1 Main Category Resolver for Category Isolation
export function getProductMainCategory(p) {
  if (!p) return 'UNKNOWN';
  const name = (p.name || '').toLowerCase();
  const cat = (p.category || '').toLowerCase();
  const subCat = (p.subCategory || '').toLowerCase();
  const rawPaths = Array.isArray(p.categoryPath)
    ? p.categoryPath
    : typeof p.categoryPath === 'string'
    ? p.categoryPath.split('>').map((s) => s.trim())
    : [];
  const paths = rawPaths.map((x) => String(x).toLowerCase());

  // 1. Phụ kiện làm đẹp (Beauty Tools)
  if (
    cat.includes('phụ kiện') ||
    paths.includes('beauty_tools') ||
    paths.includes('tools') ||
    name.includes('bông tẩy trang') ||
    name.includes('cọ trang điểm') ||
    name.includes('mút tán') ||
    name.includes('bấm mi') ||
    name.includes('máy rửa mặt') ||
    name.includes('máy massage')
  ) {
    return 'BEAUTY_TOOLS';
  }

  // 2. Trang điểm (Makeup & Son môi)
  const isLipstick =
    cat === 'lipstick' ||
    paths.includes('lip') ||
    /(?:^|[\s_.,/-])son(?:[\s_.,/-]|$)/i.test(name) ||
    name.includes('lipstick') ||
    name.includes('lip tint') ||
    name.includes('lip balm') ||
    name.includes('lip gloss') ||
    name.includes('son thỏi') ||
    name.includes('son kem') ||
    name.includes('son lì') ||
    name.includes('son dưỡng') ||
    name.includes('son bóng');

  if (
    cat.includes('trang điểm') ||
    cat === 'makeup' ||
    isLipstick ||
    cat === 'blush' ||
    cat === 'foundation' ||
    cat === 'eyeshadow' ||
    paths.includes('makeup') ||
    name.includes('kem nền') ||
    name.includes('cushion') ||
    name.includes('che khuyết điểm') ||
    name.includes('phấn phủ') ||
    name.includes('má hồng') ||
    name.includes('mascara') ||
    name.includes('kẻ mắt') ||
    name.includes('eyeliner') ||
    name.includes('chì kẻ mày')
  ) {
    return 'MAKEUP';
  }

  // 3. Thực phẩm chức năng (Supplements)
  if (
    cat.includes('thực phẩm chức năng') ||
    paths.includes('supplement') ||
    subCat.includes('viên uống') ||
    name.includes('viên uống') ||
    name.includes('nước uống collagen') ||
    name.includes('thực phẩm bảo vệ sức khỏe') ||
    (name.includes('collagen') && (name.includes('uống') || name.includes('viên') || cat.includes('thực phẩm')))
  ) {
    return 'SUPPLEMENTS';
  }

  // 4. Chăm sóc tóc & Da đầu (Haircare)
  if (
    cat.includes('tóc') ||
    cat.includes('da đầu') ||
    paths.includes('hair') ||
    subCat.includes('tóc') ||
    subCat.includes('gội') ||
    subCat.includes('xả') ||
    name.includes('dầu gội') ||
    name.includes('dầu xả') ||
    name.includes('kem ủ tóc') ||
    name.includes('mặt nạ tóc') ||
    name.includes('xịt mọc tóc') ||
    name.includes('thuốc nhuộm tóc') ||
    name.includes('tinh dầu dưỡng tóc')
  ) {
    return 'HAIRCARE';
  }

  // 5. Nước hoa (Perfume) - Loại trừ nước hoa hồng và sữa tắm hương nước hoa
  const isToner = name.includes('nước hoa hồng') || name.includes('toner') || subCat.includes('toner');
  const isShowerGel = name.includes('sữa tắm') || subCat.includes('sữa tắm');
  if (
    !isToner &&
    !isShowerGel &&
    (cat.includes('nước hoa') ||
      cat.includes('perfume') ||
      paths.includes('perfume') ||
      paths.includes('fragrance') ||
      subCat.includes('nước hoa') ||
      subCat.includes('body mist') ||
      name.includes('nước hoa') ||
      name.includes('body mist') ||
      name.includes('eau de parfum') ||
      name.includes('eau de toilette') ||
      name.includes('cologne') ||
      name.includes('tinh dầu nước hoa'))
  ) {
    return 'PERFUME';
  }

  // 6. Chăm sóc cơ thể (Bodycare)
  if (
    cat.includes('cơ thể') ||
    paths.includes('body') ||
    subCat.includes('body') ||
    name.includes('sữa tắm') ||
    name.includes('dưỡng thể') ||
    name.includes('tẩy da chết body') ||
    name.includes('muối tắm') ||
    name.includes('lăn khử mùi') ||
    name.includes('xịt khử mùi') ||
    name.includes('kem dưỡng da tay')
  ) {
    return 'BODYCARE';
  }

  // 7. Chăm sóc da mặt (Skincare)
  return 'SKINCARE';
}

// 6. Match Single Product Against Query (Exact, Subphrase & Token-Based)
export function matchProduct(product, rawQuery) {
  if (!rawQuery || !rawQuery.trim()) return { matched: true, score: 0 };
  const query = rawQuery.trim();
  const qNorm = normalizeSearchText(query);
  if (!qNorm) return { matched: true, score: 0 };

  const pCat = getProductMainCategory(product);
  const { normalized, nameNorm, brandNorm } = getProductSearchHaystack(product);
  const pSubCat = normalizeSearchText(product.subCategory || '');

  // 1. Semantic Category & Compound Phrase Disambiguation (Chống lẫn lộn thực thể)
  // Query tìm Nước hoa (không phải nước hoa hồng, không phải sữa tắm)
  const isPerfumeQuery = (qNorm.includes('nuoc hoa') || qNorm.includes('perfume')) && !qNorm.includes('nuoc hoa hong') && !qNorm.includes('sua tam');
  if (isPerfumeQuery) {
    if (pCat !== 'PERFUME') return { matched: false, score: 0 };
    const isNuSearch = /(?:^|[\s_.,/-])(nữ|nu|women|for her)(?:[\s_.,/-]|$)/i.test(query);
    const isNamSearch = /(?:^|[\s_.,/-])(nam|men|for him|homme)(?:[\s_.,/-]|$)/i.test(query);

    if (isNuSearch && !isNamSearch) {
      const isFemale =
        /(?:^|[\s_.,/-])(nữ|nu|women|for her)(?:[\s_.,/-]|$)/i.test(product.name + ' ' + (product.subCategory || '')) ||
        (product.categoryPath || []).includes('women_perfume');
      if (!isFemale) return { matched: false, score: 0 };
    }
    if (isNamSearch && !isNuSearch) {
      const isMale =
        /(?:^|[\s_.,/-])(nam|men|for him|homme)(?:[\s_.,/-]|$)/i.test(product.name + ' ' + (product.subCategory || '')) ||
        (product.categoryPath || []).includes('men_perfume');
      if (!isMale) return { matched: false, score: 0 };
    }
    if (qNorm.includes('unisex')) {
      const isUnisex = pSubCat.includes('unisex') || nameNorm.includes('unisex') || (product.categoryPath || []).includes('unisex_perfume');
      if (!isUnisex) return { matched: false, score: 0 };
    }
  }

  // Query tìm Son (Lipstick / Lip tint / Lip balm)
  const isLipQuery = /(?:^|[\s_.,/-])son(?:[\s_.,/-]|$)/i.test(query) || qNorm.includes('lipstick') || qNorm.includes('lip tint') || qNorm.includes('lip balm');
  if (isLipQuery) {
    const isLip =
      /(?:^|[\s_.,/-])son(?:[\s_.,/-]|$)/i.test(product.name || '') ||
      (product.category || '').toLowerCase() === 'lipstick' ||
      /(?:^|[\s_.,/-])son(?:[\s_.,/-]|$)/i.test(product.subCategory || '') ||
      (product.categoryPath || []).includes('lip');
    if (!isLip || pCat !== 'MAKEUP') return { matched: false, score: 0 };
  }

  // Query tìm Mặt nạ (không phải mặt nạ tóc)
  const isMaskQuery = qNorm.includes('mat na') || qNorm.includes('mask');
  if (isMaskQuery && !qNorm.includes('toc') && !qNorm.includes('hair')) {
    const isFaceMask = (nameNorm.includes('mat na') || pSubCat.includes('mat na')) && !nameNorm.includes('toc') && !pSubCat.includes('toc');
    if (!isFaceMask) return { matched: false, score: 0 };
  }

  // Query tìm Dầu gội / Dầu xả
  if (qNorm.includes('dau goi')) {
    if (pCat !== 'HAIRCARE' || (!nameNorm.includes('dau goi') && !pSubCat.includes('dau goi') && !nameNorm.includes('shampoo'))) {
      return { matched: false, score: 0 };
    }
  }
  if (qNorm.includes('dau xa')) {
    if (pCat !== 'HAIRCARE' || (!nameNorm.includes('dau xa') && !pSubCat.includes('dau xa') && !nameNorm.includes('conditioner'))) {
      return { matched: false, score: 0 };
    }
  }

  // Query tìm Sữa rửa mặt vs Sữa tắm
  if (qNorm.includes('sua rua mat') || qNorm.includes('cleanser')) {
    if (pCat === 'BODYCARE' || nameNorm.includes('sua tam')) return { matched: false, score: 0 };
  }
  if (qNorm.includes('sua tam') || qNorm.includes('shower gel') || qNorm.includes('body wash')) {
    if (pCat === 'SKINCARE' || nameNorm.includes('sua rua mat')) return { matched: false, score: 0 };
  }

  // Priority 1: Exact or Substring match
  const isExactName = nameNorm === qNorm;
  const isSubstringName = nameNorm.includes(qNorm);
  const isBrandMatch = brandNorm.includes(qNorm);
  const isSubCatMatch = pSubCat.includes(qNorm);
  const isSubstringHaystack = normalized.includes(qNorm);

  if (isExactName) return { matched: true, score: 2000 };
  if (isSubstringName) return { matched: true, score: 1000 };
  if (isSubCatMatch) return { matched: true, score: 900 };
  if (isBrandMatch) return { matched: true, score: 500 };
  if (isSubstringHaystack) return { matched: true, score: 300 };

  // Priority 2: Sub-phrases if query contains '/' or '(' or ')' or ';'
  const subPhrases = query
    .split(/[\/\(\)\[\],;+]/)
    .map((s) => normalizeSearchText(s))
    .filter((s) => s.length >= 2);

  for (const phrase of subPhrases) {
    if (nameNorm.includes(phrase)) return { matched: true, score: 850 };
    if (pSubCat.includes(phrase)) return { matched: true, score: 800 };
    if (normalized.includes(phrase)) return { matched: true, score: 350 };
  }

  // Priority 3: Clean alphanumeric word tokens (ALL words must match for queries <= 3 words)
  const tokens = qNorm.replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter((t) => t.length > 0);
  if (tokens.length > 0) {
    const allInName = tokens.every((t) => nameNorm.includes(t));
    const allInHaystack = tokens.every((t) => normalized.includes(t));
    if (allInName) return { matched: true, score: 800 };
    if (allInHaystack) return { matched: true, score: 200 };

    // Cho phép khớp một phần chỉ với câu truy vấn dài (>= 4 từ, khớp >= 75%)
    if (tokens.length >= 4) {
      const matchCount = tokens.filter((t) => normalized.includes(t)).length;
      if (matchCount / tokens.length >= 0.75) {
        return { matched: true, score: 150 };
      }
    }
  }

  return { matched: false, score: 0 };
}

// 7. Search & Rank Entire Catalog
export function searchCatalogProducts(products = [], query = '') {
  if (!query || !query.trim()) return products;
  const matches = [];
  for (const p of products) {
    if (!p) continue;
    const res = matchProduct(p, query);
    if (res.matched) {
      matches.push({ product: p, score: res.score });
    }
  }
  matches.sort((a, b) => b.score - a.score);
  return matches.map((m) => m.product);
}
