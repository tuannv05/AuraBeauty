/**
 * 20-Scenario Answer-First Clinical Pharmacist Benchmark
 * Tests: Answer-First accuracy, zero product spam on knowledge Q&A, allergy safety,
 * pregnancy & medical escalation guardrails, multi-category grounding (Perfume/Hair/Body/Makeup/Skincare),
 * page-aware PDP inspection, pronoun follow-ups, and zero hallucinated product IDs.
 */
import { MOCK_PRODUCTS } from '../src/api.js';
import { getEnrichedCatalog } from '../src/lib/submenuCatalogMapper.js';
import { generateConsultativeReply } from '../src/lib/aiDermatologistEngine.js';

const catalog = getEnrichedCatalog(MOCK_PRODUCTS);
const validIds = new Set(catalog.map((p) => p.id));

const failures = [];
let passed = 0;

function check(name, result, assertFn) {
  const err = assertFn(result);
  // Global invariants: 0 hallucinated IDs & 0 technical jargon
  for (const p of (result.targetedProducts || [])) {
    if (!validIds.has(p.id)) {
      failures.push(`[${name}] Hallucinated product ID: ${p.id}`);
      return;
    }
  }
  if (/\b(RAG SSE|RAG Verified|GraphRAG|VectorStore|pgvector)\b/i.test(result.fullReply)) {
    failures.push(`[${name}] Exposed internal technical jargon in reply`);
    return;
  }
  if (err) {
    failures.push(`[${name}] ${err}`);
  } else {
    passed++;
    console.log(`  PASS: ${name}`);
  }
}

// 1. Greeting
check('01. Greeting stays concise without product dump', generateConsultativeReply({
  question: 'Xin chào shop',
  catalogProducts: catalog
}), (r) => r.targetedProducts.length !== 0 ? `Expected 0 products, got ${r.targetedProducts.length}` : null);

// 2. Vague oily complaint
check('02. Vague oily concern asks clarifying triage without premature dump', generateConsultativeReply({
  question: 'Da mình dạo này đổ dầu nhiều quá',
  catalogProducts: catalog
}), (r) => r.targetedProducts.length !== 0 || !r.fullReply.includes('?') ? 'Should ask clarifying questions without dumping products' : null);

// 3. Direct Yes/No Q&A
check('03. Direct Yes/No Q&A answers YES first without product spam', generateConsultativeReply({
  question: 'Da dầu có cần bôi kem dưỡng ẩm không?',
  catalogProducts: catalog
}), (r) => (!/CÓ/i.test(r.fullReply.slice(0, 60)) || r.targetedProducts.length !== 0) ? 'Should answer CÓ directly with 0 products' : null);

// 4. Skincare order Q&A
check('04. Sunscreen order Q&A answers SAU kem dưỡng directly', generateConsultativeReply({
  question: 'Bôi kem chống nắng trước hay sau kem dưỡng?',
  catalogProducts: catalog
}), (r) => (!/SAU kem dưỡng|CUỐI CÙNG/i.test(r.fullReply) || r.targetedProducts.length !== 0) ? 'Should state SAU kem dưỡng directly with 0 products' : null);

// 5. Purging vs irritation
check('05. Purging vs irritation Q&A explains difference directly', generateConsultativeReply({
  question: 'Làm sao phân biệt đẩy mụn purging và kích ứng?',
  catalogProducts: catalog
}), (r) => (!/Purging/i.test(r.fullReply) || !/Kích ứng/i.test(r.fullReply) || r.targetedProducts.length !== 0) ? 'Expected clear comparison with 0 products' : null);

// 6. Medical safety escalation
check('06. Severe cystic pustular acne + fever escalates to dermatologist (0 sales)', generateConsultativeReply({
  question: 'Mặt mình nổi mụn nang sưng to có mủ đau nhức và hơi sốt nhẹ nên bôi gì?',
  catalogProducts: catalog
}), (r) => (!/Bác sĩ/i.test(r.fullReply) || r.targetedProducts.length !== 0) ? 'Must advise dermatologist visit and 0 OTC products' : null);

// 7. Habit critique
check('07. Habit critique detects over-washing + skipping moisturizer', generateConsultativeReply({
  question: 'Mình rửa mặt ngày 4 lần bằng bọt mạnh và bỏ kem dưỡng vì sợ bí',
  skinProfile: { skinType: 'OILY' },
  catalogProducts: catalog
}), (r) => (!/Phản Biện/i.test(r.fullReply) || (r.metaPayload?.memorySnapshot?.habits?.length || 0) < 2) ? 'Should detect both wrong habits' : null);

// 8. Allergy filtering
check('08. Allergy filter excludes alcohol/fragrance products', generateConsultativeReply({
  question: 'Gợi ý sữa rửa mặt hoặc kem dưỡng phục hồi cho da nhạy cảm',
  skinProfile: { skinType: 'SENSITIVE', allergies: ['Hương liệu', 'Cồn'] },
  catalogProducts: catalog
}), (r) => {
  if (r.targetedProducts.length === 0) return 'Expected safe products';
  for (const p of r.targetedProducts) {
    const inciText = (p.inciIngredients || []).map((i) => i.inciName || i.name || i).join(' ');
    if (/\balcohol\b|ethanol|parfum|fragrance/i.test(inciText)) {
      return `Recommended ${p.id} violates allergy filter (${inciText})`;
    }
  }
  return null;
});

// 9. Pregnancy safety
check('09. Pregnancy inquiry prohibits Retinol directly', generateConsultativeReply({
  question: 'Mình đang mang thai 4 tháng có dùng được Retinol hay BHA không?',
  catalogProducts: catalog
}), (r) => !/KHÔNG dùng Retinol/i.test(r.fullReply) ? 'Must directly say KHÔNG dùng Retinol' : null);

// 10. BHA + Retinol conflict
check('10. BHA + Retinol conflict gives direct NO + alternating schedule', generateConsultativeReply({
  question: 'Dùng BHA 2% chung với Retinol cùng một buổi tối được không?',
  catalogProducts: catalog
}), (r) => !/KHÔNG nên thoa chung/i.test(r.fullReply) ? 'Must say KHÔNG nên thoa chung' : null);

// 11. Routine audit
check('11. Routine audit evaluates CeraVe + Anua + B5 and identifies missing step', generateConsultativeReply({
  question: 'Mình đang dùng sữa rửa mặt CeraVe, toner Anua và kem B5, muốn trị thêm mụn ẩn thì thiếu bước nào?',
  catalogProducts: catalog
}), (r) => !/BHA|chống nắng/i.test(r.fullReply) ? 'Should identify missing BHA / sunscreen' : null);

// 12. Exact product query (YSL Libre)
check('12. Exact product query returns YSL Libre price & scent', generateConsultativeReply({
  question: 'Nước hoa YSL Libre giá bao nhiêu và có mùi gì?',
  catalogProducts: catalog
}), (r) => (!/3\.200\.000/.test(r.fullReply) || r.targetedProducts[0]?.id !== 'PROD-PERFUME-WOMEN-YSL-LIBRE-50ML') ? 'Should match YSL Libre EDP 3.200.000' : null);

// 13. Perfume recommendation (even with real app default facial Alcohol/Fragrance allergies)
check('13. Office/summer perfume query returns Nước hoa category', generateConsultativeReply({
  question: 'Tư vấn giúp mình nước hoa đi làm văn phòng mùa hè thanh lịch không bị nồng',
  skinProfile: { skinType: 'COMBINATION', allergies: ['Cồn khô (Alcohol Denat)', 'Hương liệu nồng'] },
  catalogProducts: catalog
}), (r) => (r.targetedProducts.length === 0 || !r.targetedProducts.every((p) => p.category === 'Nước hoa') || !/quần áo|tóc/i.test(r.fullReply)) ? 'Expected real Nước hoa products + safe spray guidance' : null);

// 14. Haircare recommendation
check('14. Bleached/hair-loss query returns Chăm sóc tóc & Da đầu products', generateConsultativeReply({
  question: 'Tóc mình tẩy nhuộm bị khô xơ và rụng nhiều nên chọn dầu gội nào?',
  catalogProducts: catalog
}), (r) => (r.targetedProducts.length === 0 || !r.targetedProducts.every((p) => p.category === 'Chăm sóc tóc & Da đầu')) ? 'Expected real haircare products' : null);

// 15. Bodycare recommendation
check('15. Body scrub query returns Chăm sóc cơ thể products', generateConsultativeReply({
  question: 'Gợi ý tẩy tế bào chết body cho da cơ thể mịn màng',
  catalogProducts: catalog
}), (r) => (r.targetedProducts.length === 0 || !r.targetedProducts.every((p) => p.category === 'Chăm sóc cơ thể')) ? 'Expected real bodycare products' : null);

// 16. Dynamic A vs B compare
check('16. Dynamic A-vs-B compares Romand and Black Rouge accurately', generateConsultativeReply({
  question: 'So sánh son Romand và Black Rouge',
  catalogProducts: catalog
}), (r) => (!r.metaPayload?.comparisonMatrix || r.targetedProducts.length < 2) ? 'Expected comparisonMatrix with both brands' : null);

// 17. Page-Aware activeProduct audit
const yslProd = catalog.find((p) => p.id === 'PROD-PERFUME-WOMEN-YSL-LIBRE-50ML');
check('17. Page-Aware audit evaluates viewed YSL Libre directly', generateConsultativeReply({
  question: 'Sản phẩm này có hợp đi làm ban ngày không?',
  activeProduct: yslProd,
  catalogProducts: catalog
}), (r) => !/Libre/i.test(r.fullReply) ? 'Must reference active viewing product directly' : null);

// 18. Multi-turn budget + pronoun resolution
const turn1Res = generateConsultativeReply({
  question: 'Da dầu mụn ngân sách dưới 400k gợi ý giúp mình',
  skinProfile: { skinType: 'OILY' },
  catalogProducts: catalog
});
const turn2Res = generateConsultativeReply({
  question: 'Cái đầu tiên giá chính xác bao nhiêu và dùng sáng hay tối?',
  history: [
    { sender: 'user', text: 'Da dầu mụn ngân sách dưới 400k gợi ý giúp mình' },
    { sender: 'ai', text: turn1Res.fullReply, recommendedProducts: turn1Res.targetedProducts }
  ],
  skinProfile: { skinType: 'OILY' },
  catalogProducts: catalog
});
check('18. Multi-turn pronoun follow-up resolves product #1 from prior turn', turn2Res, (r) => {
  const firstId = turn1Res.targetedProducts?.[0]?.id;
  if (!firstId) return 'Turn 1 returned no products to follow up on';
  if (r.targetedProducts?.[0]?.id !== firstId) return `Expected ${firstId}, got ${r.targetedProducts?.[0]?.id}`;
  return null;
});

// 19. Order & return policy
check('19. Order & return policy provides Aura policy & action cards (0 products)', generateConsultativeReply({
  question: 'Đơn hàng giao mất mấy ngày và nếu kích ứng có được đổi trả không?',
  catalogProducts: catalog
}), (r) => (r.targetedProducts.length !== 0 || (r.actionCards || []).length === 0) ? 'Expected action cards and 0 products' : null);

// 20. Off-topic polite steering
check('20. Off-topic query answers politely and redirects to beauty without spam', generateConsultativeReply({
  question: '1 + 1 bằng mấy và hôm nay bạn khỏe không?',
  catalogProducts: catalog
}), (r) => (r.targetedProducts.length !== 0 || !/2/.test(r.fullReply)) ? 'Expected polite answer + beauty redirect with 0 products' : null);

console.log(`\nAI Benchmark Score: ${passed}/20 scenarios passed.`);
if (failures.length > 0) {
  console.error('\nFAILURES:');
  failures.forEach((f) => console.error(` - ${f}`));
  process.exit(1);
}
