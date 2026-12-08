import assert from 'node:assert/strict';
import {spawn, spawnSync} from 'node:child_process';
import {closeSync, mkdirSync, openSync, existsSync, writeSync} from 'node:fs';
import {freemem} from 'node:os';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createConnection} from 'node:net';
import {setTimeout as delay} from 'node:timers/promises';

// Dedicated disposable infrastructure only; never reuse an application database.
const suite = process.argv[2];
assert.ok(['access', 'fulfillment'].includes(suite), 'Usage: node infra/scripts/ci-role-tests.mjs access|fulfillment [--allow-local]');
assert.ok(process.env.CI === 'true' || process.argv.includes('--allow-local'), 'Local execution requires --allow-local and free application/database ports.');
assert.ok(!process.env.PAYMENT_WEBHOOK_SECRET, 'Run without a payment provider secret.');
assert.ok(freemem() > 3 * 1024 ** 3, 'More than 3 GiB free memory is required.');
const root = fileURLToPath(new URL('../../', import.meta.url));
process.chdir(root);
const project = process.env.AURA_QA_PROJECT || `aura-ci-${suite}-${Date.now()}`;
assert.match(project, /^aura-ci-[a-z0-9-]+$/);
const output = resolve(root, 'infra/test-output', `ci-${project}`);
mkdirSync(output, {recursive: true});
const env = {...process.env, AURA_QA_PROJECT: project, NODE_OPTIONS: '--max-old-space-size=1024'};
// JAVA_HOME avoids Windows launcher shims that create an untracked child JVM.
const java = process.env.JAVA_HOME ? resolve(process.env.JAVA_HOME, 'bin', process.platform === 'win32' ? 'java.exe' : 'java') : 'java';
const composeArgs = ['compose', '-p', project, '-f', 'infra/docker-compose.yml'];
const services = suite === 'access'
  ? ['account-service', 'order-service', 'payment-service', 'api-gateway']
  : ['account-service', 'catalog-service', 'inventory-service', 'order-service', 'payment-service', 'api-gateway'];
const ports = {'api-gateway': 8080, 'account-service': 8081, 'catalog-service': 8082, 'inventory-service': 8083, 'order-service': 8084, 'payment-service': 8085};
const running = new Map();
let infrastructureStarted = false;
let stopping = false;

async function command(bin, args, name, timeout = 120000, quiet = false) {
  console.log(`Running ${name}`);
  const fd = openSync(resolve(output, `${name}.log`), 'a');
  try {
    await new Promise((resolveCommand, reject) => {
      const child = spawn(bin, args, {cwd: root, env, timeout, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe']});
      child.stdout.on('data', data => { writeSync(fd, data); if (!quiet) process.stdout.write(data); });
      child.stderr.on('data', data => { writeSync(fd, data); if (!quiet) process.stderr.write(data); });
      child.once('error', reject);
      child.once('close', (code, signal) => code === 0 ? resolveCommand() : reject(new Error(`${name} failed (exit ${code}, signal ${signal})`)));
    });
  } finally {
    closeSync(fd);
  }
}

function sql(db, query) {
  const result = spawnSync('docker', [...composeArgs, 'exec', '-T', 'postgres', 'psql', '-XqAt', '-v', 'ON_ERROR_STOP=1', '-U', 'app', '-d', db], {input: query, encoding: 'utf8', timeout: 10000, windowsHide: true});
  return result.status === 0 ? result.stdout.trim() : '';
}

async function waitFor(check, label, timeout = 120000) {
  const deadline = Date.now() + timeout;
  do {
    for (const [name, child] of running) {
      assert.ok(child.exitCode === null && child.signalCode === null && !child.startError, `${name} exited during startup; see service log.`);
    }
    if (await check()) return;
    await delay(1000);
  } while (Date.now() < deadline);
  throw new Error(`Timed out waiting for ${label}; see ${output}.`);
}

async function healthy(name) {
  const path = name === 'catalog-service' ? '/q/health' : '/health';
  await waitFor(async () => {
    try {
      const response = await fetch(`http://localhost:${ports[name]}${path}`, {signal: AbortSignal.timeout(2000)});
      const health = await response.json();
      return response.ok && health.status === 'UP';
    } catch { return false; }
  }, name);
}

function start(name, sandbox = false) {
  const jar = resolve(root, 'BE-Microservices', name, 'target/quarkus-app/quarkus-run.jar');
  assert.ok(existsSync(jar), `Missing ${jar}; run Maven package first.`);
  const fd = openSync(resolve(output, `${name}${sandbox ? '-sandbox' : ''}.log`), 'a');
  try {
    const child = spawn(java, ['-Xms32m', '-Xmx256m', '-XX:ActiveProcessorCount=2', ...(sandbox ? ['-Dpayment.sandbox.enabled=true'] : []), '-jar', jar], {cwd: root, env, windowsHide: true, stdio: ['ignore', fd, fd]});
    child.on('error', error => { child.startError = error; });
    running.set(name, child);
  } finally { closeSync(fd); }
}

async function stop(name) {
  const child = running.get(name);
  if (!child) return;
  running.delete(name);
  if (child.exitCode !== null || child.signalCode !== null || child.startError) return;
  child.kill('SIGTERM');
  for (let attempt = 0; attempt < 60 && child.exitCode === null && child.signalCode === null; attempt++) await delay(100);
  if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
  for (let attempt = 0; attempt < 30 && child.exitCode === null && child.signalCode === null; attempt++) await delay(100);
  assert.ok(child.exitCode !== null || child.signalCode !== null, `Failed to stop owned process ${name}`);
}

async function cleanup() {
  if (stopping) return;
  stopping = true;
  const results = await Promise.allSettled([...running.keys()].map(stop));
  if (infrastructureStarted) {
    try {
      await command('docker', [...composeArgs, 'logs', '--no-color', '--tail', '300'], 'infrastructure-logs', 30000, true);
    } finally {
      await command('docker', [...composeArgs, 'stop', '-t', '8'], 'infrastructure-stop', 60000);
    }
  }
  for (const result of results) if (result.status === 'rejected') throw result.reason;
}

for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => {
  cleanup().finally(() => process.exit(1));
});

try {
  // Refuse reused volumes and occupied ports, including on developer machines.
  const volumes = spawnSync('docker', ['volume', 'ls', '--filter', `label=com.docker.compose.project=${project}`, '--format', '{{.Name}}'], {encoding: 'utf8', timeout: 15000, windowsHide: true});
  assert.equal(volumes.status, 0, 'Docker must be running.');
  assert.equal(volumes.stdout.trim(), '', 'Choose a new AURA_QA_PROJECT: this project already has data.');
  for (const port of [...services.map(name => ports[name]), 5432, ...(suite === 'fulfillment' ? [27017, 9092] : [])]) {
    const occupied = await new Promise(resolvePort => {
      const socket = createConnection({host: '127.0.0.1', port});
      socket.setTimeout(1000);
      socket.once('connect', () => { socket.destroy(); resolvePort(true); });
      socket.once('error', () => resolvePort(false));
      socket.once('timeout', () => { socket.destroy(); resolvePort(false); });
    });
    assert.equal(occupied, false, `Port ${port} is occupied; no existing service was stopped.`);
  }
  infrastructureStarted = true;
  await command('docker', [...composeArgs, 'up', '-d', '--wait', '--wait-timeout', '180', 'postgres', ...(suite === 'fulfillment' ? ['mongo', 'kafka'] : [])], 'infrastructure-start', 240000);
  for (const name of services) start(name, name === 'payment-service');
  await Promise.all(services.map(healthy));
  for (const [db, tables] of [
    ['account_db', ['users', 'shops', 'user_addresses']],
    ['order_db', ['orders', 'sub_orders', 'order_lines', 'cart_items', 'order_disputes', 'outbox_messages']],
    ['payment_db', ['payments', 'ledger_entries', 'sub_order_financials', 'outbox_messages']],
    ...(suite === 'fulfillment' ? [['inventory_db', ['stock_items', 'reservations', 'processed_events', 'outbox_messages']]] : [])
  ]) {
    await waitFor(() => sql(db, `SELECT bool_and(to_regclass(name) IS NOT NULL) FROM unnest(ARRAY[${tables.map(t => `'${t}'`).join(',')}]) name;`) === 't', `${db} schema`);
  }
  await waitFor(() => sql('account_db', "SELECT count(*) FROM users WHERE email='admin@cosmetics.com' AND status='ACTIVE';") === '1', 'admin seed');
  if (suite === 'access') {
    await command(process.execPath, ['infra/scripts/check-order-access.mjs'], 'order-access', 600000);
    await command(process.execPath, ['infra/scripts/check-account-cart-payment-access.mjs'], 'account-cart-payment', 600000);
    await stop('payment-service');
    start('payment-service');
    await healthy('payment-service');
    await command(process.execPath, ['infra/scripts/check-account-cart-payment-access.mjs', '--sandbox-disabled'], 'sandbox-disabled', 120000);
  } else {
    await command(process.execPath, ['infra/scripts/check-fulfillment-disputes.mjs'], 'fulfillment-disputes', 900000);
  }
  console.log(`PASS ${suite}: buyer, seller and admin regressions`);
} finally {
  await cleanup();
}
