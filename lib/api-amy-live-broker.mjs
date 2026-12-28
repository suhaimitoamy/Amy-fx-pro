import {validJwk,installId,verifyProof,networkHash,mintToken} from './amy-live-token-broker.mjs';
const origins=new Set(['https://suhaimitoamy.github.io','https://appassets.androidplatform.net','https://amy-fx.vercel.app']);
export default async function handler(req,res){
  const env=process.env,origin=req.headers.origin;
  if(origin&&!origins.has(origin)&&origin!==env.AMY_LIVE_PREVIEW_ORIGIN)return res.status(403).json({ok:false});
  if(origin)res.setHeader('Access-Control-Allow-Origin',origin);
  res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Headers','Content-Type');res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS');res.setHeader('Cache-Control','no-store');
  if(req.method==='OPTIONS')return res.status(204).end();
  const route=String(req.query.__route||'');
  const configured=Boolean(env.AMY_LIVE_GEMINI_API_KEY&&env.AMY_LIVE_QUOTA_URL&&env.AMY_LIVE_QUOTA_SECRET&&env.AMY_LIVE_NETWORK_SECRET&&env.AMY_LIVE_TURNSTILE_SECRET&&env.AMY_LIVE_TURNSTILE_SITE_KEY&&env.AMY_LIVE_TURNSTILE_HOST);
  if(route==='amy-live-status')return res.status(200).json({ok:true,available:configured,siteKey:configured?env.AMY_LIVE_TURNSTILE_SITE_KEY:'',verifyUrl:configured?(env.AMY_LIVE_VERIFY_URL||'https://amy-fx.vercel.app/amy-live-verify.html'):''});
  if(!configured)return res.status(503).json({ok:false,code:'UNCONFIGURED'});
  if(req.method!=='POST')return res.status(405).json({ok:false});
  try{
    let b=typeof req.body==='string'?JSON.parse(req.body):req.body;
    if(!b||JSON.stringify(b).length>4096||!(/^[a-f0-9]{64}$/.test(b.install||'')))return res.status(400).json({ok:false});
    const ip=String(req.headers['x-vercel-forwarded-for']||'').split(',')[0].trim();if(!ip)return res.status(403).json({ok:false});
    async function ledger(path,body){const r=await fetch(new URL(path,env.AMY_LIVE_QUOTA_URL),{method:'POST',headers:{Authorization:'Bearer '+env.AMY_LIVE_QUOTA_SECRET,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(8000)});return {status:r.status,data:await r.json()};}
    if(route==='amy-live-register'){
      if(!validJwk(b.jwk)||installId(b.jwk)!==b.install||typeof b.turnstile!=='string'||b.turnstile.length>2048)return res.status(400).json({ok:false});
      const rr=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({secret:env.AMY_LIVE_TURNSTILE_SECRET,response:b.turnstile,remoteip:ip}),signal:AbortSignal.timeout(8000)});
      const checked=await rr.json();if(!checked.success||checked.hostname!==env.AMY_LIVE_TURNSTILE_HOST||checked.action!=='amy_live_register'||checked.cdata!==b.install)return res.status(403).json({ok:false});
      const jwk=JSON.stringify({kty:b.jwk.kty,crv:b.jwk.crv,x:b.jwk.x,y:b.jwk.y});const r=await ledger('/register',{install:b.install,jwk});return res.status(r.status).json(r.data);
    }
    if(route==='amy-live-challenge'){const r=await ledger('/challenge',{install:b.install});return res.status(r.status).json({ok:r.data.ok,id:r.data.id,nonce:r.data.nonce,until:r.data.until,code:r.data.code});}
    if(route==='amy-live-token'){
      if(typeof b.id!=='string'||typeof b.sig!=='string')return res.status(400).json({ok:false});
      const c=await ledger('/lookup',{install:b.install,id:b.id});
      if(!c.data.ok||!(await verifyProof(JSON.parse(c.data.jwk),b.install,b.id,c.data.nonce,b.sig)))return res.status(403).json({ok:false});
      const r=await ledger('/reserve',{install:b.install,id:b.id,nonce:c.data.nonce,network:networkHash(ip,env.AMY_LIVE_NETWORK_SECRET)});
      if(!r.data.ok)return res.status(r.status).json(r.data);
      const ticket=await mintToken(env.AMY_LIVE_GEMINI_API_KEY);return ticket?res.status(200).json({ok:true,...ticket}):res.status(503).json({ok:false,code:'PROVIDER_UNAVAILABLE'});
    }
    return res.status(404).json({ok:false});
  }catch{return res.status(503).json({ok:false,code:'UNAVAILABLE'});}
}
