import assert from 'node:assert/strict';
import {
 apiUpdateProfile, apiChangePassword, apiGetSkinProfile, apiSaveSkinProfile,
 apiGetAddresses, apiAddAddress, apiDeleteAddress, apiSetDefaultAddress
} from '../src/api.js';
const user={accessToken:'access'};
const calls=[
 ()=>apiUpdateProfile(user,{fullName:'QA',phone:'0900000003'}),
 ()=>apiChangePassword(user,{currentPassword:'old',newPassword:'new'}),
 ()=>apiGetSkinProfile(user),()=>apiSaveSkinProfile(user,{skinType:'DRY'}),
 ()=>apiGetAddresses(user),()=>apiAddAddress(user,{recipientName:'QA'}),
 ()=>apiDeleteAddress(user,'address'),()=>apiSetDefaultAddress(user,'address')
];
const original=globalThis.fetch;
let checks=0;
try {
 for(const status of [401,403,500]){
  globalThis.fetch=async()=>new Response(JSON.stringify({success:false,message:'Denied'}),{status,headers:{'Content-Type':'application/json'}});
  for(const call of calls){await assert.rejects(call);checks++;}
 }
 globalThis.fetch=async()=>{throw new TypeError('Failed to fetch');};
 for(const call of calls){await assert.rejects(call);checks++;}
} finally {globalThis.fetch=original;}
console.log('PASS '+checks+' frontend profile API rejection checks');
