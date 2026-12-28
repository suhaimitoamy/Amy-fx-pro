(function(root){
'use strict';
const rootApi='https://amy-live-broker.suhaimitoamy.workers.dev';
const enc=new TextEncoder(), b64=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
async function identity(){
 const db=await new Promise((ok,no)=>{const r=indexedDB.open('amy-live-install',1);r.onupgradeneeded=()=>r.result.createObjectStore('identity');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
 const run=(mode,fn)=>new Promise((ok,no)=>{const t=db.transaction('identity',mode);const r=fn(t.objectStore('identity'));t.oncomplete=()=>ok(r.result);t.onerror=()=>no(t.error);});
 try {
  let stored=await run('readonly',o=>o.get('v1'));if(stored)return stored;
  const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);
  const j=await crypto.subtle.exportKey('jwk',pair.publicKey),jwk={kty:j.kty,crv:j.crv,x:j.x,y:j.y};
  const candidate={install:hex(await crypto.subtle.digest('SHA-256',enc.encode(JSON.stringify(jwk)))),jwk,privateKey:pair.privateKey};
  try{await run('readwrite',o=>o.add(candidate,'v1'));return candidate;}catch{stored=await run('readonly',o=>o.get('v1'));if(stored)return stored;throw Error('identity');}
 } finally {db.close();}
}
async function api(path,body){const r=await fetch(rootApi+'/api/amy-live-'+path,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined,cache:'no-store'});return await r.json();}
async function token(){
 const i=await identity(),challenge=await api('challenge',{install:i.install,jwk:i.jwk});
 if(!challenge.ok)return {ok:false,code:challenge.code||'UNAVAILABLE'};
 if(challenge.until<=Date.now())return {ok:false,code:'CHALLENGE_EXPIRED'};
 const msg=['amy-live-v1',i.install,challenge.id,challenge.nonce].join(':');
 const sig=b64(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},i.privateKey,enc.encode(msg)));
 return await api('token',{install:i.install,jwk:i.jwk,id:challenge.id,nonce:challenge.nonce,until:challenge.until,sig});
}
root.AmyLiveGuest=Object.freeze({token,identity});
})(window);
