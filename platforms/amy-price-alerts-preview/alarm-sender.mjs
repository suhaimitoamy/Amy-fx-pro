// FCM sender restricted to fixed alarm protocol, never a general-purpose relay.
const enc=new TextEncoder(),PROJECT='amy-e6ea0';
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
const from64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0));
let cached;
async function oauth(env,now,fetchImpl) {
  const sa=JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON||'null');
  if(sa?.project_id!==PROJECT||sa?.client_email!=='amy-fcm-sender@amy-e6ea0.iam.gserviceaccount.com'||typeof sa.private_key!=='string')throw Error('sender_unavailable');
  if(cached?.until>now && cached?.keyId===sa.private_key_id && cached?.fetchImpl===fetchImpl)return cached.token;
  const pk=await crypto.subtle.importKey('pkcs8',from64(sa.private_key.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g,'')),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
  const tokenUrl='https://oauth2.googleapis.com/token',iat=Math.floor(now/1000);
  const jwt=[{alg:'RS256',typ:'JWT'},{iss:sa.client_email,scope:'https://www.googleapis.com/auth/firebase.messaging',aud:tokenUrl,iat,exp:iat+300}].map(v=>b64(enc.encode(JSON.stringify(v)))).join('.');
  const assertion=jwt+'.'+b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',pk,enc.encode(jwt)));
  const response=await fetchImpl(tokenUrl,{method:'POST',redirect:'error',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion}),signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw Error('oauth_failure');
  const j=await response.json();if(typeof j.access_token!=='string'||!j.access_token)throw Error('oauth_failure');
  cached={token:j.access_token,keyId:sa.private_key_id,until:now+Math.max(0,Math.min(2700,Number(j.expires_in)||0)-60)*1000,fetchImpl};
  return j.access_token;
}
export async function sendAlarmProtocol(env,token,data,now=Date.now(),fetchImpl=fetch){
  if(!['price_alarm','alarm_enroll_proof'].includes(data?.notification_type))throw Error('unsupported_message');
  if(!Object.values(data).every(x=>typeof x==='string'))throw Error('invalid_message');
  const ttl=Math.min(120,Math.floor((Number(data.expires_at)-now)/1000));
  if(!Number.isFinite(ttl)||ttl<1)return 'CANCELLED';
  const access=await oauth(env,now,fetchImpl);
  if(Date.now()>Number(data.expires_at)&&fetchImpl===fetch)return 'CANCELLED';
  const r=await fetchImpl('https://fcm.googleapis.com/v1/projects/'+PROJECT+'/messages:send',{
    method:'POST',redirect:'error',headers:{Authorization:'Bearer '+access,'Content-Type':'application/json'},
    body:JSON.stringify({message:{token,data,android:{priority:'HIGH',ttl:ttl+'s'}}}),signal:AbortSignal.timeout(8000)});
  if(!r.ok)return 'FAILED';
  const j=await r.json().catch(()=>null);return typeof j?.name==='string'?'SENT':'UNKNOWN';
}
