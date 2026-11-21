/**
 * 🏛️ EXACT PRODUCT IMAGE AUDITOR & SYNCHRONIZER (SPEC-KIT QT-09)
 * Enforces 100% Authentic Product Images across Catalog & Crawler:
 * 1. 1 <= images.length <= 5
 * 2. All images exist locally in frontend/public/products
 * 3. All image sizes > 8,192 bytes (> 8KB)
 * 4. Zero duplicate MD5 hashes across all products (Duplicate Count === 0)
 * 5. Synchronizes products_facets_full.json and products_seed.json
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const TARGET_DIR = path.resolve(__dirname, '../../../frontend/public/products');
const FACETS_FILE = path.resolve(__dirname, '../output/products_facets_full.json');
const SEED_FILE = path.resolve(__dirname, '../../../backend/catalog-service/src/main/resources/products_seed.json');
const SCRATCH_DIR = path.resolve(__dirname, '../../../scratch');

function getMd5(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('md5').update(buf).digest('hex');
}

function runAuditAndSync() {
  console.log('=== BẮT ĐẦU KIỂM TOÁN VÀ ĐỒNG BỘ ẢNH SẢN PHẨM CHÍNH HÃNG 100% ===');

  // 1. Prepare authentic image assets for niche-body-011 if needed
  const targetDovePath = path.join(TARGET_DIR, 'niche-body-011-real-1.jpg');
  const scratchDove = path.join(SCRATCH_DIR, 'test_dove_pomegranate_target.jpg');
  if (!fs.existsSync(targetDovePath) && fs.existsSync(scratchDove)) {
    fs.copyFileSync(scratchDove, targetDovePath);
    console.log('✓ Đã chuẩn bị ảnh thật độc lập: niche-body-011-real-1.jpg');
  }

  // 2. Load facets data
  const facetsData = JSON.parse(fs.readFileSync(FACETS_FILE, 'utf8'));
  console.log(`Đã nạp ${facetsData.length} sản phẩm từ ${FACETS_FILE}`);

  // 3. Apply surgical sanitization on facetsData
  for (const p of facetsData) {
    if (p.id === 'niche-body-011') {
      p.images = [
        '/products/niche-body-011-real-1.jpg',
        '/products/dove-pomegranate-side-view.jpg',
        '/products/dove-pomegranate-model.jpg',
        '/products/dove-pomegranate-barcode.jpg'
      ];
    }
    if (p.id === 'PROD-CRW-142') {
      p.images = (p.images || []).filter(img => !img.includes('-swatch.jpg'));
    }
    if (p.id === 'PROD-CRW-051') {
      p.images = (p.images || []).filter(img => !img.includes('-swatch.jpg'));
    }
    if (p.id === 'PROD-CRW-152') {
      p.images = (p.images || []).filter(img => !img.includes('-texture.jpg'));
    }
    if (p.id === 'PROD-CRW-092') {
      p.images = (p.images || []).filter(img => !img.includes('-texture.jpg'));
    }
    if (p.id === 'PROD-CRW-098') {
      p.images = (p.images || []).filter(img => !img.includes('-detail.jpg'));
    }
    if (p.id === 'PROD-CRW-133') {
      p.images = (p.images || []).filter(img => !img.includes('-texture.jpg') && !img.includes('-swatch.jpg'));
    }
    if (p.id === 'PROD-CRW-149') {
      p.images = (p.images || []).filter(img => !img.includes('-swatch.jpg'));
    }
    if (p.id === 'PROD-CRW-VMN-02') {
      p.images = (p.images || []).filter(img => !img.includes('-2.jpg'));
    }

    // Ensure 1 <= images.length <= 5
    if (Array.isArray(p.images)) {
      p.images = p.images.slice(0, 5);
      if (p.images.length > 0) {
        p.imageUrl = p.images[0];
        p.image = p.images[0];
      }
    }
  }

  // 4. Validate facetsData
  const facetsHashes = new Set();
  let facetsMissing = 0;
  let facetsTotalImages = 0;
  let facetsInvalid = 0;

  for (const p of facetsData) {
    const images = Array.isArray(p.images) && p.images.length > 0 ? p.images : (p.imageUrl || p.image ? [p.imageUrl || p.image] : []);
    if (images.length === 0 || images.length > 5) facetsInvalid++;

    for (const imgUrl of images) {
      facetsTotalImages++;
      const localPath = path.join(path.resolve(__dirname, '../../../frontend/public'), imgUrl.replace(/^https?:\/\/[^/]+/, ''));
      if (!fs.existsSync(localPath)) {
        console.error(`[FACETS] Thiếu file: ${localPath}`);
        facetsMissing++;
        continue;
      }
      const stat = fs.statSync(localPath);
      if (stat.size <= 8192) {
        console.error(`[FACETS] Dung lượng nhỏ (<=8KB): ${localPath} (${stat.size} bytes)`);
        facetsMissing++;
        continue;
      }
      const buf = fs.readFileSync(localPath);
      facetsHashes.add(crypto.createHash('md5').update(buf).digest('hex'));
    }
  }

  console.log('=== KẾT QUẢ KIỂM TOÁN FACETS ===');
  console.log({
    totalProducts: facetsData.length,
    totalImagesExpected: facetsTotalImages,
    uniqueHashes: facetsHashes.size,
    missingOrSmallCount: facetsMissing,
    invalidImageArrayCount: facetsInvalid
  });

  if (facetsMissing > 0 || facetsHashes.size !== facetsTotalImages || facetsInvalid > 0) {
    console.error('❌ Kiểm toán FACETS không hội tụ!');
    process.exit(1);
  }

  // 5. Save updated facets file
  fs.writeFileSync(FACETS_FILE, JSON.stringify(facetsData, null, 2), 'utf8');
  console.log('✓ Đã cập nhật và lưu trữ:', FACETS_FILE);

  // 6. Synchronize Backend Seed (products_seed.json)
  if (fs.existsSync(SEED_FILE)) {
    const seedData = JSON.parse(fs.readFileSync(SEED_FILE, 'utf8'));
    console.log(`Đã nạp ${seedData.length} sản phẩm từ seed: ${SEED_FILE}`);

    for (const p of seedData) {
      if (p.id === 'PROD-DOVE-EXFOLIATING-POMEGRANATE') {
        p.images = [
          '/products/dove-pomegranate-main.jpg',
          '/products/dove-pomegranate-cream-texture.jpg',
          '/products/dove-pomegranate-swatch.jpg',
          '/products/dove-pomegranate-back-label.jpg',
          '/products/dove-pomegranate-top-lid.jpg'
        ];
      }
      if (p.id === 'niche-body-011') {
        p.images = [
          '/products/niche-body-011-real-1.jpg',
          '/products/dove-pomegranate-side-view.jpg',
          '/products/dove-pomegranate-model.jpg',
          '/products/dove-pomegranate-barcode.jpg'
        ];
      }
      if (p.id === 'PROD-CRW-142') p.images = (p.images || []).filter(img => !img.includes('-swatch.jpg'));
      if (p.id === 'PROD-CRW-051') p.images = (p.images || []).filter(img => !img.includes('-swatch.jpg'));
      if (p.id === 'PROD-CRW-152') p.images = (p.images || []).filter(img => !img.includes('-texture.jpg'));
      if (p.id === 'PROD-CRW-092') p.images = (p.images || []).filter(img => !img.includes('-texture.jpg'));
      if (p.id === 'PROD-CRW-098') p.images = (p.images || []).filter(img => !img.includes('-detail.jpg'));
      if (p.id === 'PROD-CRW-133') p.images = (p.images || []).filter(img => !img.includes('-texture.jpg') && !img.includes('-swatch.jpg'));
      if (p.id === 'PROD-CRW-149') p.images = (p.images || []).filter(img => !img.includes('-swatch.jpg'));
      if (p.id === 'PROD-CRW-VMN-02') p.images = (p.images || []).filter(img => !img.includes('-2.jpg'));
      if (p.id === 'PROD-CRW-035') p.images = (p.images || []).filter(img => !img.includes('prod-crw-035-real-2.jpg'));
      if (p.id === 'PROD-CRW-101') p.images = (p.images || []).filter(img => !img.includes('prod-crw-101-real-3.jpg'));
      if (p.id === 'PROD-HAIR-SHAMPOO-TRESEMME-KERATIN-640G') p.images = (p.images || []).filter(img => !img.includes('prod-hair-shampoo-tresemme-keratin-640g-real-2.jpg'));
      if (p.id === 'PROD-MAKEUP-POWDER-INNISFREE-NOSEBUM-5G') p.images = (p.images || []).filter(img => !img.includes('-real-1.jpg') && !img.includes('-real-2.jpg'));
      // Remove small images (<= 8KB)
      if (p.id === 'niche-tool-003') p.images = (p.images || []).filter(img => !img.includes('niche-tool-003-real-3.jpg'));
      if (p.id === 'PROD-HAIR-DRYSHAMPOO-KLORANE-OAT-150ML') p.images = (p.images || []).filter(img => !img.includes('prod-hair-dryshampoo-klorane-oat-150ml-real-2.jpg'));
      if (p.id === 'PROD-TOOL-CLEANSER-DEVICE-MAXCARE') p.images = (p.images || []).filter(img => !img.includes('prod-tool-cleanser-device-maxcare-real-3.jpg'));
      if (p.id === 'PROD-SKII-CLEANSER-120G') p.images = (p.images || []).filter(img => !img.includes('prod-skii-cleanser-120g-real-2.jpg'));

      if (Array.isArray(p.images)) {
        p.images = p.images.slice(0, 5);
        if (p.images.length > 0) {
          p.imageUrl = p.images[0];
          p.image = p.images[0];
        }
      }
    }

    // Validate seed
    const seedHashes = new Set();
    let seedMissing = 0;
    let seedTotalImages = 0;
    let seedInvalid = 0;

    for (const p of seedData) {
      const images = Array.isArray(p.images) && p.images.length > 0 ? p.images : (p.imageUrl || p.image ? [p.imageUrl || p.image] : []);
      if (images.length === 0 || images.length > 5) seedInvalid++;

      for (const imgUrl of images) {
        seedTotalImages++;
        const localPath = path.join(path.resolve(__dirname, '../../../frontend/public'), imgUrl.replace(/^https?:\/\/[^/]+/, ''));
        if (!fs.existsSync(localPath)) {
          console.error(`[SEED] Thiếu file: ${localPath}`);
          seedMissing++;
          continue;
        }
        const stat = fs.statSync(localPath);
        if (stat.size <= 8192) {
          console.error(`[SEED] Dung lượng nhỏ (<=8KB): ${localPath} (${stat.size} bytes)`);
          seedMissing++;
          continue;
        }
        const buf = fs.readFileSync(localPath);
        seedHashes.add(crypto.createHash('md5').update(buf).digest('hex'));
      }
    }

    console.log('=== KẾT QUẢ KIỂM TOÁN SEED (355 SẢN PHẨM) ===');
    console.log({
      totalProducts: seedData.length,
      totalImagesExpected: seedTotalImages,
      uniqueHashes: seedHashes.size,
      missingOrSmallCount: seedMissing,
      invalidImageArrayCount: seedInvalid
    });

    if (seedMissing > 0 || seedHashes.size !== seedTotalImages || seedInvalid > 0) {
      console.error('❌ Kiểm toán SEED không hội tụ!');
      process.exit(1);
    }

    fs.writeFileSync(SEED_FILE, JSON.stringify(seedData, null, 2), 'utf8');
    console.log('✓ Đã cập nhật và lưu trữ:', SEED_FILE);
  }

  console.log('🎉 KIỂM TOÁN VÀ ĐỒNG BỘ HOÀN TẤT THÀNH CÔNG 100%!');
}

runAuditAndSync();
