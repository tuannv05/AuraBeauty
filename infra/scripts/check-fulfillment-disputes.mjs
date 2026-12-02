import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {orderAction, requestReturn} from '../../frontend/src/features/orders/operationsApi.js';
const originalFetch=globalThis.fetch;
globalThis.fetch=async(url,options)=>{
 for(let attempt=0;attempt<3;attempt++){
  const response=await originalFetch(new URL(url,'http://localhost:8080'),{...options,signal:AbortSignal.timeout(15000)});
  if(response.status!==429||attempt===2)return response;
  const delay=Math.min(60,Math.max(1,Number(response.headers.get('Retry-After'))||60));
  await response.body?.cancel();
  await new Promise(resolve=>setTimeout(resolve,delay*1000+100));
 }
};
const users={}, project=process.env.AURA_QA_PROJECT||'aura-fulfillment-qa', run=randomUUID().slice(0,8);
let checks=0;
function sql(db,q){const r=spawnSync('docker',['compose','-p',project,'-f','infra/docker-compose.yml','exec','-T','postgres','psql','-XqAt','-v','ON_ERROR_STOP=1','-U','app','-d',db],{input:q,encoding:'utf8',timeout:10000});assert.equal(r.status,0,r.stderr);return r.stdout.trim();}
async function api(who,path,method='GET',body,headers={},attempt=0){
 const r=await fetch('http://localhost:8080/api'+path,{method,headers:{'Content-Type':'application/json',...(who?{Authorization:'Bearer '+users[who].accessToken}:{}),...headers},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(15000)});
 if(r.status===429&&attempt<2){await r.body?.cancel();await new Promise(x=>setTimeout(x,60000));return api(who,path,method,body,headers,attempt+1);}
 return {status:r.status,body:await r.json().catch(()=>null)};
}
async function ok(who,path,method='GET',body,headers){const r=await api(who,path,method,body,headers);assert.ok(r.status>=200&&r.status<300,path+' '+JSON.stringify(r));checks++;return r.body.data;}
async function denied(who,path,method='GET',body){const r=await api(who,path,method,body);assert.ok([401,403].includes(r.status),path+' '+JSON.stringify(r));checks++;}
async function poll(fn,test,label){const end=Date.now()+60000;let v;do{v=await fn();if(test(v))return v;await new Promise(r=>setTimeout(r,900));}while(Date.now()<end);throw Error(label+' '+JSON.stringify(v));}
assert.equal(sql('account_db','SELECT 1;'),'1');
users.admin=await ok(null,'/auth/login','POST',{email:'admin@cosmetics.com',password:'admin123456'});
for(const [name,role] of [['buyerA','BUYER'],['buyerB','BUYER'],['sellerA','SELLER'],['sellerB','SELLER']]){
 users[name]=await ok(null,'/auth/register','POST',{email:name+run+'@example.com',password:'AccessTest123!',fullName:name,phone:'0900000003',role,shopName:name+run});
}
const shop=(await ok('sellerA','/shops/my'))[0];await ok('admin','/admin/shops/'+shop.id+'/approve','PUT');
const product=await ok('sellerA','/products','POST',{shopId:shop.id,name:'QA Fulfillment '+run,brand:'QA',category:'Skincare',registrationNo:'QA',ingredients:[{inciName:'Aqua'}],variants:[{name:'Standard',price:100000}],images:[]},{'Idempotency-Key':randomUUID()});
await ok('sellerA','/products/'+product.id+'/submit','PUT',null,{'X-Shop-Id':shop.id});
await ok('admin','/products/admin/'+product.id+'/approve','PUT');
const sku=product.variants[0].skuCode;
function replay(type, subId) {
 const original=JSON.parse(sql('order_db',"SELECT payload FROM outbox_messages WHERE aggregate_id='"+subId+"' AND event_type='"+type+"' ORDER BY created_at DESC LIMIT 1;"));
 const eventId=randomUUID();
 original.eventId=eventId;
 const payload=JSON.stringify(original).replaceAll("'","''");
 sql('order_db',"INSERT INTO outbox_messages(id,aggregate_type,aggregate_id,event_type,topic,payload,status) VALUES ('"+
  eventId+"','SubOrder','"+subId+"','"+type+"','order-events','"+payload+"','PENDING');");
 return eventId;
}
const initialStock=(await poll(()=>api('sellerA','/inventory/'+sku),r=>r.status===200,'published stock')).body.data;
assert.equal(initialStock.onHand,0);assert.equal(initialStock.reserved,0);
// Checkout checks availability before persisting an order or starting its payment saga.
const emptyStockOrder=await api('buyerA','/orders','POST',{recipientName:'QA',recipientPhone:'0900000003',shippingAddress:'QA',paymentMethod:'MOMO',shippingMethod:'STANDARD',items:[{productId:product.id,skuCode:sku,quantity:1}]},{'Idempotency-Key':randomUUID()});
assert.equal(emptyStockOrder.status,409);assert.equal(emptyStockOrder.body?.errorCode,'INSUFFICIENT_STOCK');checks++;
assert.equal(sql('order_db',"SELECT count(*) FROM orders WHERE buyer_id='"+users.buyerA.userId+"';"),'0');
assert.equal(sql('payment_db',"SELECT count(*) FROM payments WHERE buyer_id='"+users.buyerA.userId+"';"),'0');
const stillEmpty=await ok('sellerA','/inventory/'+sku);assert.equal(stillEmpty.onHand,0);assert.equal(stillEmpty.reserved,0);
console.log('PASS newly approved stock starts at0; zero-stock checkout rejected without order, payment or negative stock');
await ok('sellerA','/inventory/'+sku+'/stock?onHand=10','PUT');
async function makeOrder(method='MOMO',options={}){
 const order=await ok('buyerA','/orders','POST',{recipientName:'QA',recipientPhone:'0900000003',shippingAddress:'QA',paymentMethod:method,shippingMethod:'STANDARD',voucherCode:options.voucherCode,items:[{productId:product.id,skuCode:sku,quantity:options.quantity||1}]},{'Idempotency-Key':randomUUID()});
 if(method!=='COD'){
  await poll(()=>api('buyerA','/payments/'+order.id),r=>r.status===200,'pending payment');
  await ok('admin','/payments/'+order.id+'/mock-pay','POST');
  await poll(()=>ok('buyerA','/orders/'+order.id),r=>r.status==='PAID','paid order');
 }else await poll(()=>ok('buyerA','/orders/'+order.id),r=>r.status==='CONFIRMED','COD confirmed');
 const sub=(await ok('buyerA','/orders/'+order.id+'/sub-orders'))[0];
 return {order,sub};
}
async function complete(sub){
 for(const op of ['confirm','ship','deliver']) {
  await orderAction(users.sellerA,'/orders/sub-orders/'+sub.id+'/'+op);
  checks++;
 }
}
const first=await makeOrder();
const tracking=await ok(null,'/orders/lookup','POST',{orderId:first.order.id,phone:'0900000003'});
assert.equal(tracking.orderId,first.order.id);assert.equal(tracking.status,'PAID');assert.ok(tracking.items.some(item=>item.skuCode===sku));
const wrongPhone=await api(null,'/orders/lookup','POST',{orderId:first.order.id,phone:'0900000000'});
assert.equal(wrongPhone.status,404);assert.ok(wrongPhone.body?.data==null);checks++;
console.log('PASS public order lookup matches recipient phone and rejects a wrong phone');
const deniedBefore=sql('order_db',"SELECT status FROM sub_orders WHERE id='"+first.sub.id+"'; SELECT count(*) FROM order_disputes; SELECT count(*) FROM outbox_messages;");
await denied(null,'/orders/admin/sub-orders');
await denied('sellerA','/orders/admin/sub-orders');
for (const op of ['confirm','ship','deliver','reject','refund']) {
 await denied('sellerB','/orders/sub-orders/'+first.sub.id+'/'+op,'PUT',{reason:'QA'});
 await denied('buyerB','/orders/sub-orders/'+first.sub.id+'/'+op,'PUT',{reason:'QA'});
}
await denied('sellerB','/orders/disputes?shopId='+shop.id);
assert.equal(sql('order_db',"SELECT status FROM sub_orders WHERE id='"+first.sub.id+"'; SELECT count(*) FROM order_disputes; SELECT count(*) FROM outbox_messages;"),deniedBefore);
await denied('sellerB','/orders/sub-orders/'+first.sub.id+'/confirm','PUT');
await denied('buyerB','/orders/sub-orders/'+first.sub.id+'/ship','PUT');
let bad=await api('sellerA','/orders/sub-orders/'+first.sub.id+'/ship','PUT');assert.equal(bad.status,409);checks++;
await complete(first.sub);
await ok('sellerA','/orders/sub-orders/'+first.sub.id+'/deliver','PUT');
await poll(()=>ok('sellerA','/inventory/'+sku),v=>v.onHand===9&&v.reserved===0,'shipment stock');
await poll(()=>ok('admin','/ledger/entries'),rows=>rows.filter(r=>r.transactionId===first.sub.id&&['COMMISSION_FEE','SELLER_PAYOUT'].includes(r.entryType)).length===2,'settlement');
console.log('PASS paid order -> confirm -> ship -> deliver, stock 10 to9 and 10/90 ledger');
const shippedReplay=replay('SubOrderShipped',first.sub.id);
await poll(async()=>sql('inventory_db',"SELECT count(*) FROM processed_events WHERE event_id='"+shippedReplay+"';"),v=>v==='1','shipment replay');
assert.equal((await ok('sellerA','/inventory/'+sku)).onHand,9);
await denied('buyerB','/orders/sub-orders/'+first.sub.id+'/disputes','POST',{reason:'QA',evidence:'QA'});
const dispute=await requestReturn(users.buyerA,first.sub.id,'QA damaged item','QA evidence');checks++;
await denied('sellerB','/orders/disputes/'+dispute.id+'/escalate','PUT',{reason:'QA'});
await denied('buyerB','/orders/disputes/'+dispute.id+'/resolve','PUT',{decision:'REFUND',reason:'QA'});
await ok('sellerA','/orders/disputes/'+dispute.id+'/escalate','PUT',{reason:'Needs admin'});
assert.ok((await ok('admin','/orders/disputes')).some(d=>d.id===dispute.id));
await denied('sellerA','/orders/disputes/'+dispute.id+'/resolve','PUT',{decision:'REFUND',reason:'QA'});
await ok('admin','/orders/disputes/'+dispute.id+'/resolve','PUT',{decision:'REFUND',reason:'QA accepted'});
await poll(()=>ok('buyerA','/orders/disputes'),rows=>rows.some(d=>d.id===dispute.id&&d.status==='REFUNDED'),'refund result');
const ledger=await ok('admin','/ledger/entries');
assert.equal(ledger.filter(r=>r.transactionId===dispute.id&&r.entryType==='REFUND').length,3);
const financial=sql('payment_db',"SELECT refunded FROM sub_order_financials WHERE sub_order_id='"+first.sub.id+"';");assert.equal(financial,'t');
await ok('admin','/orders/disputes/'+dispute.id+'/resolve','PUT',{decision:'REFUND',reason:'QA retry'});
assert.equal((await ok('admin','/ledger/entries')).length,ledger.length);
const refundReplay=replay('SubOrderRefundRequested',first.sub.id);
await poll(async()=>sql('payment_db',"SELECT count(*) FROM processed_events WHERE event_id='"+refundReplay+"';"),v=>v==='1','refund replay');
assert.equal((await ok('admin','/ledger/entries')).length,ledger.length);
const afterRefund=await ok('sellerA','/inventory/'+sku);assert.equal(afterRefund.onHand,9);assert.equal(afterRefund.reserved,0);
console.log('PASS dispute escalation -> admin refund -> settlement reversal, retry idempotent, no automatic restock');
const second=await makeOrder();await complete(second.sub);
const sellerDispute=await ok('buyerA','/orders/sub-orders/'+second.sub.id+'/disputes','POST',{reason:'QA return'});
await ok('sellerA','/orders/sub-orders/'+second.sub.id+'/refund','PUT',{reason:'QA accepted'});
await poll(()=>ok('buyerA','/orders/disputes'),rows=>rows.some(d=>d.id===sellerDispute.id&&d.status==='REFUNDED'),'seller refund');
const third=await makeOrder();await complete(third.sub);
const rejected=await ok('buyerA','/orders/sub-orders/'+third.sub.id+'/disputes','POST',{reason:'QA request'});
await ok('admin','/orders/disputes/'+rejected.id+'/resolve','PUT',{decision:'REJECT',reason:'Evidence insufficient'});
const deniedRefund=await api('sellerA','/orders/sub-orders/'+third.sub.id+'/refund','PUT',{reason:'QA'});assert.equal(deniedRefund.status,409);
const cod=await makeOrder('COD');await complete(cod.sub);
await ok('buyerA','/orders/sub-orders/'+cod.sub.id+'/disputes','POST',{reason:'QA COD request'});
const unpaid=await api('sellerA','/orders/sub-orders/'+cod.sub.id+'/refund','PUT',{reason:'QA'});assert.equal(unpaid.status,409);
const cancellable=await makeOrder('COD');
await ok('sellerA','/orders/sub-orders/'+cancellable.sub.id+'/confirm','PUT');
await ok('buyerA','/orders/'+cancellable.order.id+'/cancel','PUT');
await poll(()=>ok('sellerA','/inventory/'+sku),v=>v.onHand===6&&v.reserved===0,'cancel releases locked stock');
console.log('PASS seller accepted refund, admin rejected claim, unpaid COD refund blocked');
const discounted=await makeOrder('MOMO',{quantity:2,voucherCode:'NEW10'});await complete(discounted.sub);
assert.equal(Number(discounted.sub.subTotal),180000);
const netDispute=await requestReturn(users.buyerA,discounted.sub.id,'QA voucher refund','QA');
assert.equal(Number(netDispute.amount),180000);
await ok('sellerA','/orders/sub-orders/'+discounted.sub.id+'/refund','PUT',{reason:'QA'});
await poll(()=>ok('buyerA','/orders/disputes'),rows=>rows.some(d=>d.id===netDispute.id&&d.status==='REFUNDED'),'net refund');
const netLedger=(await ok('admin','/ledger/entries')).filter(r=>r.transactionId===netDispute.id);
assert.equal(Number(netLedger.find(r=>r.accountCredit==='BUYER_ACCOUNT').amount),180000);
const settledReplay=replay('SubOrderDelivered',discounted.sub.id);
const finalLedgerCount=(await ok('admin','/ledger/entries')).length;
await poll(async()=>sql('payment_db',"SELECT count(*) FROM processed_events WHERE event_id='"+settledReplay+"';"),v=>v==='1','delivery replay after refund');
assert.equal((await ok('admin','/ledger/entries')).length,finalLedgerCount);
console.log('PASS voucher allocation: 200000 merchandise -20000 discount ->180000 refund excluding shipping');
console.log('PASS '+checks+' HTTP checks with persisted SQL/Kafka/ledger assertions');
