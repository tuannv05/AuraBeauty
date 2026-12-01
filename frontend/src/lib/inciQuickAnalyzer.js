import { VERIFIED_PRODUCT_INGREDIENT_EVIDENCE } from './verifiedIngredientEvidence.js';

const ACTIVE_DICTIONARY = [
  { key: 'niacinamide', match: /\bniacinamide\b/i },
  { key: 'bha', match: /\bsalicylic acid\b|\bbetaine salicylate\b|\bcapryloyl salicylic acid\b/i },
  { key: 'aha', match: /\bglycolic acid\b|\blactic acid\b|\bmandelic acid\b/i },
  { key: 'retinol', match: /\bretinol\b/i },
  { key: 'ha', match: /\bhyaluronic acid\b|\bsodium hyaluronate\b|\bhydrolyzed hyaluronic acid\b|\bhyaluronate crosspolymer\b/i },
  { key: 'b5', match: /\bpanthenol\b|\bdexpanthenol\b|\bpantothenic acid\b/i },
  { key: 'ceramide', match: /\bceramide\b/i },
  { key: 'vitc', match: /\bascorbic acid\b|\bascorbyl\b|\bascorbate\b/i },
  { key: 'centella', match: /\bcentella asiatica\b|\bmadecassoside\b|\basiaticoside\b|\basiatic acid\b|\bmadecassic acid\b/i },
  { key: 'heartleaf', match: /\bhouttuynia cordata\b/i },
  { key: 'greentea', match: /\bcamellia sinensis\b/i },
  { key: 'uv', match: /\bzinc oxide\b|\btitanium dioxide\b|\btinosorb\b|\bmexoryl\b|\buvinul\b|\bethylhexyl methoxycinnamate\b|\boctinoxate\b|\boctocrylene\b|\bavobenzone\b|\bbemotrizinol\b|\bbisoctrizole\b|\bethylhexyl triazone\b/i }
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

/**
 * Only reports ingredient names paired with an explicit manufacturer source.
 * Product names, marketing copy, category labels, and generic fallbacks are
 * intentionally excluded from ingredient matching.
 */
export function analyzeProductInci(prod) {
  const evidence = VERIFIED_PRODUCT_INGREDIENT_EVIDENCE[prod?.id];
  if (!evidence) {
    return {
      hasVerifiedIngredientEvidence: false,
      evidenceUrl: null,
      imagePath: null,
      actives: [],
      topActives: [],
      safetyFlags: [],
      conflictNote: null,
      maxComedogenic: null
    };
  }

  const isSunProtectionProduct = /\bspf\s*\d+|sunscreen|sun\s*cream|suncream|sunblock|suncare|ch[oố]ng n[aắ]ng/i
    .test(`${prod.name || ''} ${prod.category || ''} ${prod.subCategory || ''}`);
  const seenKeys = new Set();
  const actives = [];

  for (const inciName of evidence.inciNames) {
    const group = ACTIVE_DICTIONARY.find((entry) => entry.match.test(inciName));
    if (!group || seenKeys.has(group.key)) continue;
    if (group.key === 'uv' && !isSunProtectionProduct) continue;
    seenKeys.add(group.key);
    actives.push({
      key: group.key,
      name: inciName,
      benefit: 'Có trong thành phần do hãng công bố',
      safety: 'UNRATED',
      comedogenic: null,
      irritation: null,
      avoidWith: null
    });
  }

  return {
    hasVerifiedIngredientEvidence: actives.length > 0,
    evidenceUrl: evidence.sourceUrl,
    imagePath: evidence.imagePath || null,
    actives,
    topActives: actives.slice(0, 3),
    safetyFlags: [],
    conflictNote: null,
    maxComedogenic: null
  };
}
