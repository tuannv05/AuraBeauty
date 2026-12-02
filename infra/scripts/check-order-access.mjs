import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';

// Chỉ chạy với PostgreSQL thử riêng đã được khởi động bằng cùng compose project.
const project = process.env.AURA_QA_PROJECT || 'aura-order-access-qa';
const users = {};
let checks = 0;
function sql(database, query) {
  const result = spawnSync('docker', ['compose', '-p', project, '-f', 'infra/docker-compose.yml',
    'exec', '-T', 'postgres', 'psql', '-XqAt', '-v', 'ON_ERROR_STOP=1', '-U', 'app', '-d', database],
    { input: query, encoding: 'utf8', timeout: 10000 });
  assert.equal(result.status, 0, result.stderr || result.error?.message);
  return result.stdout.trim();
}
async function request(port, role, path, method = 'GET', body, headers = {}, attempt = 0) {
  const res = await fetch('http://localhost:' + port + '/api' + path, {
    method, headers: { 'Content-Type': 'application/json',
      ...(role ? { Authorization: 'Bearer ' + users[role].accessToken } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(10000)
  });
  if (res.status === 429 && attempt < 2) {
    const seconds = Math.min(60, Math.max(1, Number(res.headers.get('Retry-After')) || 60));
    await res.body?.cancel();
    await new Promise(resolve => setTimeout(resolve, seconds * 1000 + 100));
    return request(port, role, path, method, body, headers, attempt + 1);
  }
  return { status: res.status, json: await res.json().catch(() => null) };
}
async function expect(port, role, path, status, method = 'GET', body, headers) {
  const response = await request(port, role, path, method, body, headers);
  assert.equal(response.status, status, role + ' ' + method + ' ' + path + ' ' + JSON.stringify(response.json));
  checks++;
  return response.json;
}
const run = randomUUID().slice(0, 8);
assert.equal(sql('account_db', 'SELECT 1;'), '1', 'QA PostgreSQL must be running before API fixtures');
for (const [name, role] of [['buyerA','BUYER'],['buyerB','BUYER'],['sellerA','SELLER'],['sellerB','SELLER']]) {
  const response = await expect(8080, null, '/auth/register', 201, 'POST', {
    email: name + run + '@example.com', fullName: 'QA ' + name,
    password: 'AccessTest123!', phone: '0900000003', role, shopName: name + run
  });
  users[name] = response.data;
}
users.admin = (await expect(8080, null, '/auth/login', 200, 'POST',
  { email: 'admin@cosmetics.com', password: 'admin123456' })).data;
const shops = [randomUUID(), randomUUID()];
for (const [index, role] of ['sellerA', 'sellerB'].entries()) {
  sql('account_db', "INSERT INTO shops (id,owner_id,shop_name,description,status,business_registration_no) VALUES ('" +
    shops[index] + "','" + users[role].userId + "','QA " + role + run + "','QA','APPROVED','QA');");
}
function fixture(buyer = 'buyerA') {
  const id = randomUUID(), sub = [randomUUID(), randomUUID()];
  sql('order_db', "INSERT INTO orders(id,buyer_id,status,total_amount,recipient_name,recipient_phone,shipping_address,payment_method) VALUES ('" +
    id + "','" + users[buyer].userId + "','CONFIRMED',200,'QA','0900000003','QA','COD');" +
    sub.map((s, i) => "INSERT INTO sub_orders(id,order_id,shop_id,status,sub_total) VALUES ('" + s + "','" + id + "','" + shops[i] +
      "','PENDING',100); INSERT INTO order_lines(id,sub_order_id,sku_code,product_name,quantity,unit_price,line_total) VALUES ('" +
      randomUUID() + "','" + s + "','QA','QA',1,100,100);").join(''));
  return { id, sub };
}
const f = fixture();
const snapshot = () => sql('order_db', "SELECT md5(coalesce(string_agg(row_to_json(t)::text,'' ORDER BY id),'none')) FROM orders t;" +
  "SELECT md5(coalesce(string_agg(row_to_json(t)::text,'' ORDER BY id),'none')) FROM sub_orders t;" +
  "SELECT md5(coalesce(string_agg(row_to_json(t)::text,'' ORDER BY id),'none')) FROM outbox_messages t;");
const before = snapshot();
for (const port of [8080,8084]) {
  const reads = ['/' + f.id, '/' + f.id + '/sub-orders', '/sub-orders/' + f.sub[0] + '/lines', '/sub-orders/shop/' + shops[0]];
  for (const path of reads) {
    await expect(port, null, '/orders' + path, 401);
    await expect(port, 'buyerB', '/orders' + path, 403);
    await expect(port, 'sellerB', '/orders' + path, 403);
  }
  for (const op of ['cancel','expire']) await expect(port,'buyerB','/orders/'+f.id+'/'+op,403,'PUT');
  for (const op of ['confirm','ship','reject','deliver']) {
    for (const role of ['buyerB','sellerB']) await expect(port,role,'/orders/sub-orders/'+f.sub[0]+'/'+op,403,'PUT');
  }
  await expect(port,'buyerA','/orders/sub-orders/'+f.sub[0]+'/confirm',403,'PUT');
  await expect(port,'sellerA','/orders/'+f.id,403);
  await expect(port,'sellerA','/orders/'+f.id+'/cancel',403,'PUT');
  await expect(port,null,'/orders/'+f.id,401,'GET',null,{'X-User-Id':users.buyerA.userId,'X-User-Roles':'ROLE_ADMIN'});
  await expect(port,'buyerB','/orders/'+f.id,403,'GET',null,{'X-User-Id':users.buyerA.userId,'X-User-Roles':'ROLE_ADMIN'});
  await expect(port,null,'/orders/'+f.id,401,'GET',null,{Authorization:'Bearer '+users.buyerA.refreshToken});
  await expect(port,null,'/orders/'+f.id,401,'GET',null,{Authorization:'Bearer broken'});
  await expect(port,null,'/orders/my',401);
  await expect(port,null,'/orders',401,'POST',{});
  await expect(port,'buyerA','/orders/'+f.id,200);
  await expect(port,'admin','/orders/'+f.id,200);
  await expect(port,'buyerA','/orders/'+f.id+'/sub-orders',200);
  for (const role of ['buyerA','admin','sellerA']) await expect(port,role,'/orders/sub-orders/'+f.sub[0]+'/lines',200);
  for (const role of ['sellerA','admin']) await expect(port,role,'/orders/sub-orders/shop/'+shops[0],200);
  await expect(port,'sellerB','/orders/sub-orders/'+f.sub[1]+'/lines',200);
  await expect(port,'sellerB','/orders/sub-orders/shop/'+shops[1],200);
  await expect(port,'buyerA','/orders/'+randomUUID(),404);
  await expect(port,null,'/orders/lookup',200,'POST',{orderId:f.id,phone:'0900000003'});
  await expect(port,null,'/orders/lookup',404,'POST',{orderId:f.id,phone:'0900000000'});
}
assert.equal(snapshot(), before, 'Denied operations changed order/sub-order/outbox');
for (const port of [8080,8084]) {
  for (const [role, action] of [['buyerA','cancel'],['buyerA','expire'],['admin','cancel']]) {
    const item=fixture();
    await expect(port,role,'/orders/'+item.id+'/'+action,200,'PUT');
  }
  for (const [role, action] of [['sellerA','confirm'],['sellerA','ship'],['sellerA','reject'],['sellerA','deliver'],['buyerA','deliver'],['admin','confirm']]) {
    const item=fixture();
    if (action === 'ship' || action === 'deliver') sql('order_db',
      "UPDATE sub_orders SET status='" + (action === 'ship' ? 'CONFIRMED' : 'SHIPPED') + "' WHERE id='" + item.sub[0] + "';");
    await expect(port,role,'/orders/sub-orders/'+item.sub[0]+'/'+action,200,'PUT');
  }
}
console.log('PASS '+checks+' HTTP role checks via Gateway and direct Order, denied state/outbox unchanged.');
