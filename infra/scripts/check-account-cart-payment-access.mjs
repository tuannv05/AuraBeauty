import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const project=process.env.AURA_QA_PROJECT||'aura-order-access-qa', users={}, run=randomUUID().slice(0,8);
let checks=0;
function sql(db,q) {
 const r=spawnSync('docker',['compose','-p',project,'-f','infra/docker-compose.yml','exec','-T','postgres','psql','-XqAt','-v','ON_ERROR_STOP=1','-U','app','-d',db],{input:q,encoding:'utf8',timeout:10000});
 assert.equal(r.status,0,r.stderr);return r.stdout.trim();
}
async function req(port,who,path,method='GET',body,headers={},attempt=0){
 const r=await fetch('http://localhost:'+port+'/api'+path,{method,headers:{'Content-Type':'application/json',...(who?{Authorization:'Bearer '+users[who].accessToken}:{}),...headers},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(12000)});
 if(r.status===429&&attempt<2){const delay=Math.min(60,Number(r.headers.get('Retry-After'))||60);await r.body?.cancel();await new Promise(x=>setTimeout(x,delay*1000+100));return req(port,who,path,method,body,headers,attempt+1);}
 return {status:r.status,body:await r.json().catch(()=>null)};
}
async function check(port,who,path,status,method='GET',body,headers){
 const r=await req(port,who,path,method,body,headers);assert.equal(r.status,status,who+' '+method+' '+path+' '+JSON.stringify(r.body));checks++;return r.body?.data;
}
async function main() {
assert.equal(sql('account_db','SELECT 1;'),'1');
if (process.argv.includes('--sandbox-disabled')) {
 users.admin=await check(8080,null,'/auth/login',200,'POST',{email:'admin@cosmetics.com',password:'admin123456'});
 for (const port of [8080,8085]) {
  await check(port,'admin','/payments/webhook/sandbox-sign',404,'POST',{});
  await check(port,'admin','/payments/'+randomUUID()+'/mock-pay',404,'POST');
  await check(port,null,'/payments/webhook/MOMO',503,'POST',{orderId:randomUUID(),amount:200,status:'SUCCESS'});
 }
 console.log('PASS '+checks+' sandbox-disabled checks');
 return;
}
for(const [name,role] of [['buyerA','BUYER'],['buyerB','BUYER'],['sellerA','SELLER'],['sellerB','SELLER']]){
 users[name]=await check(8080,null,'/auth/register',201,'POST',{email:name+run+'@example.com',password:'AccessTest123!',fullName:name,phone:'0900000003',role,shopName:name+run});
}
users.admin=await check(8080,null,'/auth/login',200,'POST',{email:'admin@cosmetics.com',password:'admin123456'});
const uid=n=>users[n].userId;
const spoof={'X-User-Id':uid('buyerA'),'X-Buyer-Id':uid('buyerA'),'X-User-Roles':'ROLE_ADMIN'};
const address=await check(8081,'buyerA','/users/addresses',201,'POST',{recipientName:'QA',phone:'0900000003',province:'HCM',district:'Q1',ward:'Ward',streetAddress:'QA',isDefault:true});
const shop=randomUUID(), order=randomUUID(), payment=randomUUID();
sql('order_db',"INSERT INTO orders(id,buyer_id,status,total_amount,recipient_name,recipient_phone,shipping_address,payment_method) VALUES ('"+order+"','"+uid('buyerA')+"','PENDING_PAYMENT',200,'QA','0900000003','QA','MOMO');");
sql('payment_db',"INSERT INTO payments(id,order_id,buyer_id,amount,payment_method,status) VALUES ('"+payment+"','"+order+"','"+uid('buyerA')+"',200,'MOMO','PENDING');");
const cart={skuCode:'QA-'+run,productName:'QA',shopId:shop,unitPrice:100,quantity:1};
await check(8084,'buyerA','/cart/items',200,'POST',cart);
function digest(db,table){return sql(db,"SELECT md5(coalesce(string_agg(row_to_json(t)::text,'' ORDER BY id),'none')) FROM "+table+" t;");}
function snapshot(){return JSON.stringify([digest('account_db','users'),digest('account_db','user_addresses'),digest('order_db','cart_items'),digest('payment_db','payments'),digest('payment_db','ledger_entries'),digest('payment_db','outbox_messages')]);}
const before=snapshot();
for(const port of [8080,8081]){
 for(const [path,method,body] of [['/users/me','GET'],['/users/profile','PUT',{fullName:'HACK',phone:'0900000003'}],['/users/skin-profile','GET'],['/users/skin-profile','PUT',{skinType:'DRY'}],['/users/addresses','GET'],['/users/addresses','POST',{recipientName:'HACK'}],['/users/addresses/'+address.id,'DELETE'],['/users/addresses/'+address.id+'/default','PUT'],['/users/change-password','PUT',{currentPassword:'AccessTest123!',newPassword:'ChangedTest123!'}]]){
  for(const headers of [spoof,{...spoof,Authorization:'Bearer '+users.buyerA.refreshToken},{Authorization:'Bearer broken'}])await check(port,null,path,401,method,body,headers);
 }
 for(const who of ['buyerB','sellerA','sellerB','admin']){
  await check(port,who,'/users/addresses/'+address.id,403,'DELETE',null,spoof);
  await check(port,who,'/users/addresses/'+address.id+'/default',403,'PUT',null,spoof);
 }
 await check(port,'buyerB','/admin/shops/pending',403,'GET',null,spoof);
}
for(const port of [8080,8084]){
 for(const [path,method,body] of [['/cart','GET'],['/cart/items','POST',cart],['/cart/items/'+cart.skuCode,'DELETE'],['/cart','DELETE']]){
  await check(port,null,path,401,method,body,spoof);
  await check(port,null,path,401,method,body,{Authorization:'Bearer '+users.buyerA.refreshToken});
 }
}
for(const port of [8080,8085]){
 for(const [path,method,body] of [['/payments/'+order,'GET'],['/payments/'+order+'/escrow-qr?amount=1','GET'],['/payments/'+order+'/mock-pay','POST'],['/ledger/entries','GET'],['/ledger/summary','GET'],['/payments/webhook/sandbox-sign','POST',{orderId:order,amount:200}]]){
  await check(port,null,path,401,method,body,spoof);
  for(const who of ['buyerB','sellerA','sellerB'])await check(port,who,path,403,method,body,spoof);
 }
 await check(port,'buyerA','/payments/'+order+'/mock-pay',403,'POST');
}
assert.equal(snapshot(),before,'Denied operations modified protected rows');
for(const port of [8080,8081]){
 for(const who of ['buyerA','buyerB','sellerA','sellerB','admin']){
  const me=await check(port,who,'/users/me',200,'GET',null,spoof);assert.equal(me.id||me.userId,uid(who));
  const profile=await check(port,who,'/users/profile',200,'PUT',{fullName:who+' Updated',phone:'0900000003'},spoof);assert.equal(profile.fullName,who+' Updated');
 }
 const defaults=await check(port,'buyerA','/users/addresses',200);assert.equal(defaults.find(x=>x.id===address.id).isDefault,true);
 await check(port,'buyerA','/users/addresses/'+address.id+'/default',200,'PUT');
}
for(const port of [8080,8084]){
 for(const who of ['buyerB','sellerA','sellerB','admin']){
  const own=await check(port,who,'/cart',200,'GET',null,spoof);assert.equal(own.length,0);
  await check(port,who,'/cart/items',200,'POST',cart,spoof);
  await check(port,who,'/cart/items/'+cart.skuCode,200,'DELETE',null,spoof);
 }
 const original=await check(port,'buyerA','/cart',200);assert.equal(original.length,1);
 await check(port,'buyerB','/cart',200,'DELETE',null,spoof);
 assert.equal((await check(port,'buyerA','/cart',200)).length,1);
}
for(const port of [8080,8085]){
 for(const who of ['buyerA','admin']){
  const pay=await check(port,who,'/payments/'+order,200);assert.equal(pay.orderId,order);
  const qr=await check(port,who,'/payments/'+order+'/escrow-qr?amount=1&gateway=VIETQR',200);assert.equal(Number(qr.amount),200);assert.equal(qr.gateway,'MOMO');
 }
 await check(port,'admin','/ledger/entries',200);
 await check(port,'admin','/ledger/summary',200);
}
for(const port of [8080,8081]){
 await check(port,'buyerB','/users/skin-profile',200,'PUT',{userId:uid('buyerA'),skinType:'DRY',concerns:[],allergies:[]},spoof);
 const skin=await check(port,'buyerB','/users/skin-profile',200);
 assert.equal(skin.userId,uid('buyerB'));
 await check(port,'buyerB','/users/change-password',200,'PUT',{currentPassword:'AccessTest123!',newPassword:'ChangedTest123!'},spoof);
 await check(8081,null,'/auth/login',200,'POST',{email:'buyerB'+run+'@example.com',password:'ChangedTest123!'});
 await check(8081,null,'/auth/login',200,'POST',{email:'buyerA'+run+'@example.com',password:'AccessTest123!'});
 await check(port,'buyerB','/users/change-password',200,'PUT',{currentPassword:'ChangedTest123!',newPassword:'AccessTest123!'});
}
const payload={orderId:order,amount:200,status:'SUCCESS',gateway:'MOMO'};
const signature=(await check(8085,'admin','/payments/webhook/sandbox-sign',200,'POST',payload)).signature;
const paymentBefore=JSON.stringify([digest('payment_db','payments'),digest('payment_db','ledger_entries')]);
await check(8085,null,'/payments/webhook/MOMO',401,'POST',payload,{'X-Aura-Signature':'broken'});
const wrongPayload={...payload,amount:1};
const wrongSignature=(await check(8085,'admin','/payments/webhook/sandbox-sign',200,'POST',wrongPayload)).signature;
await check(8085,null,'/payments/webhook/MOMO',400,'POST',wrongPayload,{'X-Aura-Signature':wrongSignature});
assert.equal(JSON.stringify([digest('payment_db','payments'),digest('payment_db','ledger_entries')]),paymentBefore);
const headers={'X-Aura-Signature':signature,'X-Webhook-Event-Id':randomUUID()};
await check(8080,null,'/payments/webhook/MOMO',200,'POST',payload,headers);
const paidState=digest('payment_db','ledger_entries');
await check(8080,null,'/payments/webhook/MOMO',200,'POST',payload,headers);
assert.equal(digest('payment_db','ledger_entries'),paidState);
await check(8085,'admin','/payments/'+order+'/mock-pay',200,'POST');
assert.equal(digest('payment_db','ledger_entries'),paidState);
sql('account_db',"UPDATE users SET status='LOCKED' WHERE id='"+uid('buyerB')+"';");
for (const port of [8080,8081]) await check(port,'buyerB','/users/me',403);
for (const port of [8080,8084]) await check(port,'buyerB','/cart',403);
for (const port of [8080,8085]) await check(port,'buyerB','/payments/'+order,403);
sql('account_db',"UPDATE users SET status='ACTIVE' WHERE id='"+uid('buyerB')+"';");
sql('account_db',"UPDATE users SET roles='ROLE_BUYER' WHERE id='"+uid('admin')+"';");
for (const port of [8080,8085]) await check(port,'admin','/ledger/entries',403);
sql('account_db',"UPDATE users SET roles='ROLE_ADMIN,ROLE_BUYER' WHERE id='"+uid('admin')+"';");
console.log('PASS '+checks+' cart/payment/profile role checks and protected-state comparison');
}
await main();
