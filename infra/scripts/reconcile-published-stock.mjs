import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import stock from './published-stock.cjs';

const response = await fetch('http://localhost:8082/api/products', {
  signal: AbortSignal.timeout(30_000),
});
if (!response.ok) throw new Error(`Catalog returned HTTP ${response.status}`);
const { success, data: products } = await response.json();
if (!success || !Array.isArray(products)) throw new Error('Invalid catalog response');

const rows = stock.collectStockCandidates(products);

// COPY transfers catalog data independently of SQL syntax, including Unicode SKU codes.
const encoded = Buffer.from(JSON.stringify(rows), 'utf8').toString('base64');
const sql = [
  'BEGIN;',
  "SET LOCAL lock_timeout = '5s';",
  "SET LOCAL statement_timeout = '30s';",
  'CREATE TEMP TABLE payload (b64 text) ON COMMIT DROP;',
  'COPY payload FROM STDIN;',
  encoded,
  '\\.',
  'LOCK TABLE stock_items IN SHARE ROW EXCLUSIVE MODE;',
  stock.stockInsertSql(`SELECT item.* FROM payload,
    LATERAL jsonb_to_recordset(convert_from(decode(b64,'base64'),'UTF8')::jsonb)
      AS item(sku text, product text, shop uuid)`),
  'COMMIT;',
].join('\n') + '\n';

const root = fileURLToPath(new URL('../../', import.meta.url));
const result = spawnSync('docker', ['compose', '-f', 'infra/docker-compose.yml',
  'exec', '-T', 'postgres', 'psql', '-X', '-qAt', '-v', 'ON_ERROR_STOP=1',
  '-U', 'app', '-d', 'inventory_db'], { cwd: root, input: sql, encoding: 'utf8', timeout: 60_000 });
if (result.error) throw result.error;
if (result.status !== 0) throw new Error(result.stderr || 'Stock reconciliation failed');
process.stdout.write(result.stdout);
