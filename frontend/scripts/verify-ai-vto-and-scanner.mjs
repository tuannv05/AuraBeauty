/**
 * Aura Beauty Mall — Track 2 & Track 3 Benchmark (AI Virtual Try-On + AI Skin Scanner)
 * Verifies: 85 real makeup catalog wiring, cover-crop landmark mapping, CIELAB 4-season harmony,
 * Personal Colorist answer-first analysis, and 100% Skincare-only VISIA Scanner prescriptions.
 */
import assert from 'assert';
import { MOCK_PRODUCTS } from '../src/api.js';
import { getEnrichedCatalog } from '../src/lib/submenuCatalogMapper.js';
import {
  computeCoverCrop,
  mapLandmarksToCoverCanvas
} from '../src/features/vto/engine/faceLandmarkerService.js';
import {
  classifyPersonalColorSeason,
  computeShadeHarmonyScore,
  recommendBestShadeForSkin,
  analyzeFacialSkinZones
} from '../src/features/vto/engine/skinToneDetector.js';
import {
  getRealVtoCatalog,
  getDefaultRealVtoProducts,
  buildRealCuratedLooks,
  buildVtoColoristAnalysis
} from '../src/features/vto/vtoCatalogMapper.js';
import {
  buildVerifiedSkincareRoutine,
  buildDynamicScanReport
} from '../src/lib/skinScannerEngine.js';

const catalog = getEnrichedCatalog(MOCK_PRODUCTS);
const validIds = new Set(catalog.map((p) => p.id));

let passed = 0;
function check(label, fn) {
  fn();
  passed++;
  console.log(`  PASS: ${label}`);
}

// 1. 85 Real Makeup Products Mapped
check('01. All 85 VTO makeup products mapped across 4 categories', () => {
  const realCat = getRealVtoCatalog();
  const total =
    realCat.LIPSTICK.length +
    realCat.BLUSH.length +
    realCat.EYESHADOW.length +
    realCat.FOUNDATION.length;
  assert.strictEqual(realCat.LIPSTICK.length, 34, 'Expected 34 lipsticks');
  assert.strictEqual(realCat.BLUSH.length, 17, 'Expected 17 blushes');
  assert.strictEqual(realCat.EYESHADOW.length, 17, 'Expected 17 eyeshadows');
  assert.strictEqual(realCat.FOUNDATION.length, 17, 'Expected 17 foundations');
  assert.strictEqual(total, 85, 'Expected 85 total VTO makeup products');

  for (const list of Object.values(realCat)) {
    for (const prod of list) {
      assert.ok(validIds.has(prod.id), `Invalid product id: ${prod.id}`);
      assert.ok(prod.price > 0, `Missing price on ${prod.id}`);
      for (const s of prod.vtoConfig.shades) {
        assert.match(s.hexColor, /^#[0-9A-Fa-f]{6}$/, `Invalid hexColor ${s.hexColor} on ${prod.id}`);
      }
    }
  }
});

// 2. Zero fake prod-vto-* IDs in defaults & curated looks
check('02. Default VTO slots & curated looks use 100% real catalog product IDs', () => {
  const defaults = getDefaultRealVtoProducts();
  for (const [k, prod] of Object.entries(defaults)) {
    assert.ok(prod && validIds.has(prod.id), `Default ${k} invalid`);
    assert.ok(!String(prod.id).startsWith('prod-vto-'), `Placeholder found in ${k}: ${prod.id}`);
  }
  const curated = buildRealCuratedLooks();
  assert.strictEqual(curated.length, 4);
  for (const look of curated) {
    for (const [k, prod] of Object.entries(look.products)) {
      assert.ok(prod && validIds.has(prod.id), `Curated ${look.id}.${k} invalid`);
    }
  }
});

// 3. Cover-crop & landmark projection geometry
check('03. Cover-crop & landmark mapping preserve center alignment for 3:4, 16:9, 1:1', () => {
  const sq = computeCoverCrop(560, 560, 560, 560);
  assert.deepStrictEqual(sq, { sx: 0, sy: 0, sw: 560, sh: 560 });

  const portrait = computeCoverCrop(750, 1000, 560, 560);
  assert.strictEqual(portrait.sw, 750);
  assert.strictEqual(portrait.sh, 750);
  assert.strictEqual(portrait.sy, 125);

  const landscape = computeCoverCrop(1280, 720, 560, 560);
  assert.strictEqual(landscape.sh, 720);
  assert.strictEqual(landscape.sw, 720);
  assert.strictEqual(landscape.sx, 280);

  const centerMapped = mapLandmarksToCoverCanvas([{ x: 0.5, y: 0.5, z: -0.02 }], 1280, 720, 560, 560);
  assert.ok(Math.abs(centerMapped[0].x - 0.5) < 0.0001);
  assert.ok(Math.abs(centerMapped[0].y - 0.5) < 0.0001);
});

// 4. 4-Season Personal Color classification
check('04. CIELAB 4-season Personal Color classifies all 4 seasons cleanly', () => {
  assert.strictEqual(classifyPersonalColorSeason(36, 'WARM').id, 'SPRING_WARM');
  assert.strictEqual(classifyPersonalColorSeason(26, 'WARM').id, 'AUTUMN_WARM');
  assert.strictEqual(classifyPersonalColorSeason(38, 'COOL').id, 'SUMMER_COOL');
  assert.strictEqual(classifyPersonalColorSeason(28, 'COOL').id, 'WINTER_COOL');
});

// 5. CIELAB ΔE Foundation & Warm/Cool Lipstick Harmony Accuracy
check('05. CIELAB shade harmony ranks true-match foundation and warm/cool lipsticks accurately', () => {
  const warmFairSkin = { hexColor: '#E8C6A8', undertone: 'WARM', itaAngle: 35 };
  const closeSand = { shadeName: '23W Sand', hexColor: '#E5B899', bestUndertone: 'WARM' };
  const farPorcelain = { shadeName: '19C Porcelain', hexColor: '#FCE8DC', bestUndertone: 'COOL' };
  const sandScore = computeShadeHarmonyScore(warmFairSkin, closeSand, 'FOUNDATION');
  const porcScore = computeShadeHarmonyScore(warmFairSkin, farPorcelain, 'FOUNDATION');
  assert.ok(sandScore.score > porcScore.score, `Expected matching 23W Sand (${sandScore.score}) > 19C Porcelain (${porcScore.score})`);

  const warmLip = { shadeName: 'Đỏ Cam Đất', hexColor: '#C34937', bestUndertone: 'WARM' };
  const coolPlum = { shadeName: 'Hồng Mận Lạnh', hexColor: '#7A203E', bestUndertone: 'COOL' };
  assert.ok(
    computeShadeHarmonyScore(warmFairSkin, warmLip, 'LIPSTICK').score >
      computeShadeHarmonyScore(warmFairSkin, coolPlum, 'LIPSTICK').score,
    'Warm lip should outscore Cool plum on Warm skin'
  );

  const coolSkin = { hexColor: '#F6DDD0', undertone: 'COOL', itaAngle: 41 };
  const bestCool = recommendBestShadeForSkin(coolSkin, [warmLip, coolPlum], 'LIPSTICK');
  assert.strictEqual(bestCool.shade.shadeName, 'Hồng Mận Lạnh');
});

// 6. VTO Personal Colorist Analysis is Answer-First & jargon-free
check('06. VTO AI Colorist produces answer-first multi-layer evaluation without technical jargon', () => {
  const defaults = getDefaultRealVtoProducts();
  const reply = buildVtoColoristAnalysis({
    activeLooks: {
      LIPSTICK: defaults.LIPSTICK.vtoConfig.shades[0],
      BLUSH: defaults.BLUSH.vtoConfig.shades[0]
    },
    activeProducts: defaults,
    detectedSkin: { hexColor: '#E8C6A8', undertone: 'WARM', itaAngle: 34.5 },
    season: classifyPersonalColorSeason(34.5, 'WARM'),
    activeTab: 'LIPSTICK',
    userFollowUp: 'Màu này đi làm hợp không hay nên đổi màu nào?'
  });
  assert.ok(/Xuân Ấm/i.test(reply), 'Must mention personal color season');
  assert.ok(/Chấm điểm toàn diện/i.test(reply), 'Must include harmony breakdown');
  assert.ok(!/\b(RAG|SSE|LLM|VectorStore|pgvector)\b/i.test(reply), 'Zero technical jargon allowed');
});

// 7. AI Skin Scanner prescribes 100% real Skincare/Cleanser products (0 Perfumes!)
check('07. AI Skin Scanner prescribes 100% Skincare/Cleanser routines across all 5 profiles', () => {
  const allowed = new Set(['Skincare', 'Cleanser', 'Chăm sóc da mặt']);
  for (const key of ['OILY', 'SENSITIVE', 'DRY', 'COMBINATION', 'NORMAL']) {
    const routine = buildVerifiedSkincareRoutine(key, catalog);
    assert.strictEqual(routine.length, 3, `Expected 3 steps for ${key}`);
    const ids = new Set();
    for (const step of routine) {
      assert.ok(allowed.has(step.product.category), `Non-skincare item in ${key}: ${step.product.name} (${step.product.category})`);
      assert.ok(!ids.has(step.product.id), `Duplicate product in ${key}: ${step.product.id}`);
      ids.add(step.product.id);
    }

    const report = buildDynamicScanReport({ ...analyzeFacialSkinZones(null, null, 560, 560), profileKey: key }, catalog);
    assert.strictEqual(report.profileKey, key);
    assert.strictEqual(report.metrics.length, 5);
    assert.strictEqual(report.zones.length, 3);
    assert.strictEqual(report.prescribedRoutine.length, 3);
  }
});

console.log(`\nVTO & Skin Scanner Benchmark Score: ${passed}/7 checks passed.`);
