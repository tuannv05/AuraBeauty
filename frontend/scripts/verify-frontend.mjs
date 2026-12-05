/**
 * Automated Frontend Integrity & Regression Audit
 * Checks:
 *  1. Relative ES imports resolve cleanly
 *  2. Local public assets exist with exact case sensitivity
 *  3. 355-product catalog integrity (unique IDs, unique SKUs, valid prices, non-empty descriptions)
 *  4. Verified INCI quick filters (all 9 actives return > 0 matching products)
 *  5. Zero React Rules-of-Hooks early-return-before-hook violations
 *  6. Zero native alert() calls or internal RAG SSE/RAG Verified jargon
 *  7. Multi-turn Dược Sĩ AI non-repetitive clinical responses
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { MOCK_PRODUCTS } from '../src/api.js';
import { getEnrichedCatalog } from '../src/lib/submenuCatalogMapper.js';
import { QUICK_ACTIVE_FILTERS, analyzeProductInci } from '../src/lib/inciQuickAnalyzer.js';
import { generateConsultativeReply } from '../src/lib/aiDermatologistEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const feRoot = path.resolve(__dirname, '..');
const feSrc = path.join(feRoot, 'src');
const fePub = path.join(feRoot, 'public');

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

const failures = [];
const srcFiles = walk(feSrc).filter((f) => /\.(js|jsx|css)$/.test(f));

// Check 1: Relative ES imports
const brokenImports = [];
for (const f of srcFiles.filter((x) => /\.(js|jsx)$/.test(x))) {
  const txt = fs.readFileSync(f, 'utf8');
  const re = /(?:import|export)\s+(?:[^'"`]*?\s+from\s+)?['"](\.[^'"]+)['"]|import\s*\(\s*['"](\.[^'"]+)['"]\s*\)/g;
  let m;
  while ((m = re.exec(txt)) !== null) {
    const spec = m[1] || m[2];
    const base = path.resolve(path.dirname(f), spec);
    const candidates = [
      base,
      `${base}.js`,
      `${base}.jsx`,
      `${base}.json`,
      path.join(base, 'index.js'),
      path.join(base, 'index.jsx')
    ];
    if (!candidates.some((c) => fs.existsSync(c) && fs.statSync(c).isFile())) {
      brokenImports.push(`${path.relative(feRoot, f)} -> ${spec}`);
    }
  }
}
if (brokenImports.length > 0) {
  failures.push(`Broken ES imports (${brokenImports.length}): ${brokenImports.slice(0, 5).join(', ')}`);
}
console.log(`[1/7] Relative ES imports checked (${srcFiles.length} src files): ${brokenImports.length} broken`);

// Check 2: Static public assets & exact case-sensitivity
const pubFiles = new Set();
function walkPub(dir, rel = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const r = `${rel}/${entry.name}`;
    if (entry.isDirectory()) walkPub(path.join(dir, entry.name), r);
    else pubFiles.add(r);
  }
}
walkPub(fePub);

const missingAssets = [];
for (const f of srcFiles) {
  const txt = fs.readFileSync(f, 'utf8');
  const re = /['"`](\/(?:products|images|wasm|brand)\/[^'"`\s?$]+)['"`]/g;
  let m;
  while ((m = re.exec(txt)) !== null) {
    const assetPath = m[1];
    if (assetPath.endsWith('/')) continue;
    if (!pubFiles.has(assetPath)) {
      missingAssets.push(`${path.relative(feRoot, f)}: ${assetPath}`);
    }
  }
}
if (missingAssets.length > 0) {
  failures.push(`Missing/case-mismatched public assets (${missingAssets.length}): ${missingAssets.slice(0, 5).join(', ')}`);
}
console.log(`[2/7] Public asset references checked (case-sensitive): ${missingAssets.length} missing`);

// Check 3: Catalog integrity
const enriched = getEnrichedCatalog(MOCK_PRODUCTS);
const idCounts = new Map();
const skuCounts = new Map();
let badPrice = 0;
let priceGtOrig = 0;
let missingVariants = 0;
let emptyDesc = 0;
let missingCatalogImgs = 0;

for (const p of enriched) {
  idCounts.set(p.id, (idCounts.get(p.id) || 0) + 1);
  if (typeof p.price !== 'number' || Number.isNaN(p.price) || p.price <= 0) badPrice++;
  if (p.originalPrice && p.price > p.originalPrice) priceGtOrig++;
  if (!p.description || p.description.trim().length < 10) emptyDesc++;
  if (!Array.isArray(p.variants) || p.variants.length === 0) {
    missingVariants++;
  } else {
    for (const v of p.variants) {
      const sku = v.skuCode || v.sku;
      if (sku) skuCounts.set(sku, (skuCounts.get(sku) || 0) + 1);
    }
  }
  const imgs = [p.image, ...(p.images || [])].filter((x) => typeof x === 'string' && x.startsWith('/'));
  for (const img of imgs) {
    if (!pubFiles.has(img)) missingCatalogImgs++;
  }
}
const dupIds = [...idCounts.entries()].filter(([, c]) => c > 1);
const dupSkus = [...skuCounts.entries()].filter(([, c]) => c > 1);
if (dupIds.length || dupSkus.length || badPrice || priceGtOrig || missingVariants || emptyDesc || missingCatalogImgs) {
  failures.push(
    `Catalog integrity error: dupIds=${dupIds.length}, dupSkus=${dupSkus.length}, badPrice=${badPrice}, priceGtOrig=${priceGtOrig}, missingVariants=${missingVariants}, emptyDesc=${emptyDesc}, missingImgs=${missingCatalogImgs}`
  );
}
console.log(`[3/7] Catalog integrity (${enriched.length} products): dupIds=${dupIds.length}, dupSkus=${dupSkus.length}, emptyDesc=${emptyDesc}, badPrice=${badPrice}, missingImgs=${missingCatalogImgs}`);

// Check 4: 9 Verified Active Ingredient filters
const activeCounts = {};
for (const filter of QUICK_ACTIVE_FILTERS) {
  if (filter.id === 'all') continue;
  const count = enriched.filter((p) => analyzeProductInci(p).actives.some((a) => a.key === filter.id)).length;
  activeCounts[filter.id] = count;
  if (count === 0) {
    failures.push(`Active ingredient filter '${filter.id}' returned 0 products`);
  }
}
console.log(`[4/7] INCI verified active filter counts:`, activeCounts);

// Check 5: React Rules of Hooks (early return before hook in default exported component)
const hookViolations = [];
for (const f of srcFiles.filter((x) => x.endsWith('.jsx'))) {
  const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/);
  let inComp = false;
  let sawEarlyReturn = false;
  let earlyLine = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/export\s+default\s+function\s+[A-Z]/.test(line)) {
      inComp = true;
      sawEarlyReturn = false;
      continue;
    }
    if (!inComp) continue;
    if (/^\s{2}if\s*\([^)]+\)\s*return\s+null;/.test(line) && !sawEarlyReturn) {
      sawEarlyReturn = true;
      earlyLine = i + 1;
    }
    if (sawEarlyReturn && /\buse(State|Memo|Effect|Callback|Ref)\s*\(/.test(line)) {
      hookViolations.push(`${path.relative(feRoot, f)}: early return L${earlyLine} before hook L${i + 1}`);
      sawEarlyReturn = false;
    }
  }
}
if (hookViolations.length > 0) {
  failures.push(`React Hooks violations: ${hookViolations.join('; ')}`);
}
console.log(`[5/7] React Rules-of-Hooks check: ${hookViolations.length} violations`);

// Check 6: UI smells (alert(), RAG SSE / RAG Verified)
const uiSmells = [];
for (const f of srcFiles.filter((x) => /\.(js|jsx)$/.test(x))) {
  const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (/\b(?:window\.)?alert\s*\(/.test(line)) {
      uiSmells.push(`${path.relative(feRoot, f)}:${idx + 1}: native alert()`);
    }
    if (/RAG\s*SSE|RAG Verified/i.test(line)) {
      uiSmells.push(`${path.relative(feRoot, f)}:${idx + 1}: internal RAG jargon`);
    }
  });
}
if (uiSmells.length > 0) {
  failures.push(`UI/code smells: ${uiSmells.join('; ')}`);
}
console.log(`[6/7] UI jargon & alert() check: ${uiSmells.length} issues`);

// Check 7: Multi-turn AI Dermatologist non-repetitive clinical responses
const turns = [
  'Da mình rất dầu vùng chữ T, sáng ngủ dậy bóng nhờn và hay lên mụn ẩn ở cằm.',
  'Mình hay rửa mặt ngày 4 lần bằng sữa rửa mặt tạo bọt mạnh cho đỡ dầu nhưng càng rửa càng đổ dầu.',
  'Mình cũng hay dùng giấy thấm dầu liên tục và không bôi kem dưỡng vì sợ bí da.',
  'Ngân sách của mình khoảng dưới 400k mỗi món, có BHA hay Niacinamide nào dịu nhẹ không?',
  'Cảm ơn dược sĩ, mình có nên dùng chung BHA và Retinol mỗi tối cho nhanh hết mụn không?',
  'Cho mình xin phác đồ sáng tối chi tiết luôn nhé.'
];
const history = [];
const replies = [];
for (const q of turns) {
  const res = generateConsultativeReply({
    question: q,
    history,
    skinProfile: { skinType: 'OILY', concerns: ['Mụn ẩn'], allergies: [] },
    catalogProducts: enriched
  });
  replies.push(res.fullReply);
  history.push({ sender: 'user', text: q });
  history.push({ sender: 'ai', text: res.fullReply });
}
const uniqueReplies = new Set(replies.map((r) => r.trim().slice(0, 180))).size;
if (uniqueReplies < turns.length) {
  failures.push(`AI consultative replies had duplicate openings (${uniqueReplies}/${turns.length} unique)`);
}
console.log(`[7/7] AI Dermatologist 6-turn check: ${uniqueReplies}/${turns.length} distinct responses`);

if (failures.length > 0) {
  console.error('\nFRONTEND VERIFY FAILED:');
  failures.forEach((f) => console.error(` - ${f}`));
  process.exit(1);
}

console.log('\nALL 7 FRONTEND CHECKS PASSED.');
