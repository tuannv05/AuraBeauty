// Inventory identities are global by SKU. Never infer ownership from a product name or brand.
function collectStockCandidates(products) {
  const uuid = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
  const bySku = new Map();
  const duplicates = new Set();
  let missingSku = 0;
  let missingOwner = 0;
  for (const product of products) {
    if (product.status !== 'PUBLISHED') continue;
    for (const variant of product.variants ?? []) {
      const sku = variant?.skuCode;
      if (typeof sku !== 'string' || !sku.trim() || sku.length > 100) {
        missingSku++;
        continue;
      }
      if (bySku.has(sku)) duplicates.add(sku);
      const ownerValid = typeof product.id === 'string' && product.id.trim() &&
        product.id.length <= 100 && uuid.test(product.shopId);
      if (!ownerValid) missingOwner++;
      bySku.set(sku, ownerValid ? { sku, product: product.id, shop: product.shopId } : null);
    }
  }
  console.log(`Catalog variants without a valid SKU: ${missingSku}; SKU rows without an owner: ${missingOwner}`);
  for (const sku of duplicates) {
    console.warn(`Multiple catalog variants: ${sku}`);
    bySku.delete(sku);
  }
  return [...bySku.values()].filter(Boolean);
}

// The caller supplies the catalog input as a parameter or as a relation, never as executable product data.
function stockInsertSql(candidateQuery) {
  return `WITH candidates(sku, product, shop) AS (
    ${candidateQuery}
  ), inserted AS (
    INSERT INTO stock_items (sku_code, product_id, shop_id, on_hand, reserved)
    SELECT sku, product, shop, 0, 0 FROM candidates ORDER BY sku
    ON CONFLICT (sku_code) DO NOTHING RETURNING sku_code
  )
  SELECT 'Inserted zero-stock rows: ' || count(*) AS result FROM inserted
  UNION ALL
  SELECT 'Existing SKU belongs to a different product/shop: ' || c.sku
  FROM candidates c JOIN stock_items s ON s.sku_code = c.sku
  WHERE (c.product, c.shop) IS DISTINCT FROM (s.product_id, s.shop_id);`;
}

async function insertPublishedStock(client, products) {
  const rows = collectStockCandidates(products);
  const query = stockInsertSql('SELECT * FROM jsonb_to_recordset($1::jsonb) AS item(sku text, product text, shop uuid)');
  const result = await client.query(query, [JSON.stringify(rows)]);
  for (const row of result.rows) console.log(row.result);
}

function stockSeedSql(rows) {
  if (!rows.length) return '-- No eligible published SKUs.';
  const literal = value => "E'" + value.replaceAll('\\', '\\\\').replaceAll("'", "''") + "'";
  const values = rows.map(row => `(${literal(row.sku)}, ${literal(row.product)}, ${literal(row.shop)}::uuid)`);
  return stockInsertSql('VALUES\n    ' + values.join(',\n    '));
}

module.exports = { collectStockCandidates, stockInsertSql, insertPublishedStock, stockSeedSql };
