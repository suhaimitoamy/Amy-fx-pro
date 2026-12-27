import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {allowedEndpoint,validKeys,canonical,publicIdentity,encode,b64} from '../../../supabase/functions/web-push-guest/protocol.mjs';
import {deliverGuestNews} from '../../../supabase/functions/web-push-delivery/guest-delivery.mjs';

const EP='https://fcm.googleapis.com/fcm/send/abc';
const key=encode(Uint8Array.from([4,...new Uint8Array(64)]));
const auth=encode(new Uint8Array(16));
test('only known exact HTTPS push-provider endpoints and proper keys accepted',()=>{
  for(const e of [EP,'https://web.push.apple.com/Qwerty','https://updates.push.services.mozilla.com/wpush/v2/abc'])assert.equal(allowedEndpoint(e),true,e);
  for(const e of ['http://fcm.googleapis.com/fcm/send/a','https://localhost/fcm/send/a','https://127.0.0.1/fcm/send/a','https://fcm.googleapis.com.evil.test/fcm/send/a','https://user@fcm.googleapis.com/fcm/send/a','https://fcm.googleapis.com:444/fcm/send/a','https://fcm.googleapis.com/fcm/send/a#frag','https://fcm.googleapis.com/a'])assert.equal(allowedEndpoint(e),false,e);
  assert.equal(validKeys(key,auth),true);
  assert.equal(validKeys('foo',auth),false);
});
test('nonexportable installation key signs operation, prevents alteration, key binding and nonce replay differ',async()=>{
 const kp=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);
 assert.equal(kp.privateKey.extractable,false);
 const jwk=await crypto.subtle.exportKey('jwk',kp.publicKey);
 const id=crypto.randomUUID(), nonce=crypto.randomUUID();
 const msg=canonical(id,nonce,'register',EP,key,auth,null,true);
 const signature=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},kp.privateKey,new TextEncoder().encode(msg));
 const {key:verifyKey,fingerprint}=await publicIdentity(jwk);
 assert.equal((await publicIdentity(jwk)).fingerprint,fingerprint);
 assert.equal(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},verifyKey,b64(encode(signature)),new TextEncoder().encode(msg)),true);
 assert.equal(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},verifyKey,signature,new TextEncoder().encode(canonical(id,crypto.randomUUID(),'register',EP,key,auth,null,true))),false);
 assert.equal(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},verifyKey,signature,new TextEncoder().encode(canonical(id,nonce,'revoke',EP))),false);
 await assert.rejects(publicIdentity({...jwk,d:'forbidden'}));
});
test('guest delivery sends public relevant news only, claims once, disables invalid endpoints',async()=>{
 const s={id:'a',endpoint:EP,p256dh:key,auth,expiration_time:null,failure_count:0};
 const bad={...s,id:'bad',endpoint:'https://localhost/foo'};
 const claimed=new Set(), sends=[],patches=[];
 const rest=async(path,init)=>{
   if(path.includes('select=id,endpoint'))return [s,bad];
   if(path.includes('select=enabled'))return [{enabled:true}];
   if(path.includes('on_conflict')){const b=JSON.parse(init.body);const k=b.news_id+'|'+b.subscription_id;if(claimed.has(k))return [];claimed.add(k);return [b];}
   patches.push([path,JSON.parse(init.body)]);return null;
 };
 const send=async(sub,payload,opts)=>sends.push({sub,payload:JSON.parse(payload),opts});
 const rows=[{id:1,text_original:'US Federal Reserve interest rate decision and gold XAU/USD',impact:'high'},{id:2,text_original:'hello good morning everyone'}];
 await deliverGuestNews(rows,rest,send);
 await deliverGuestNews(rows,rest,send);
 assert.equal(sends.length,1);
 assert.equal(sends[0].payload.type,'news');
 assert.equal(sends[0].payload.news_id,'1');
 assert.equal('source' in sends[0].payload,false);
 assert.ok(patches.some(([path,p])=>path.includes('bad')&&p.enabled===false));
});
test('migration denies browser access and consumes one-time nonce before applying ownership update',()=>{
 const s=readFileSync(new URL('../../../supabase/migrations/20261227193000_guest_web_push.sql',import.meta.url),'utf8');
 assert.match(s,/revoke all on public\.guest_push_installations.*from public,anon,authenticated/);
 assert.match(s,/consumed_at is null/);
 assert.match(s,/pg_advisory_xact_lock\(hashtextextended\(p_endpoint,0\)\)/);
 assert.match(s,/web_push_member_endpoint_guard/);
});

test('guest opt in is in Settings, never a floating control that covers navigation',()=>{
 const bootstrap=readFileSync(new URL('../pwa-bootstrap.js',import.meta.url),'utf8');
 const builder=readFileSync(new URL('../../../tools/build-pwa.mjs',import.meta.url),'utf8');
 assert.match(bootstrap,/getElementById\('amy-pwa-guest-control-host'\)/);
 assert.match(builder,/id="amy-pwa-guest-control-host"/);
 assert.doesNotMatch(bootstrap,/\.amy-pwa-guest-control\{position:fixed/);
 assert.match(bootstrap,/permissionRequest = Notification\.requestPermission\(\)/);
});
