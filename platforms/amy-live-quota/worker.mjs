import {PERMIT_MS,CHALLENGE_MS,RESERVATION_MS,quotaStatus} from './ledger.mjs';
const json=(o,status=200)=>Response.json(o,{status,headers:{'Cache-Control':'no-store'}});
export default {async fetch(req,env) {
  if(!env.AMY_LIVE_QUOTA_SECRET||req.headers.get('Authorization')!=='Bearer '+env.AMY_LIVE_QUOTA_SECRET) return json({ok:false},403);
  return env.LEDGER.get(env.LEDGER.idFromName('global-v1')).fetch(req);
}};
export class AmyLiveLedger {
  constructor(state,env){
    this.state=state; this.sql=state.storage.sql; this.env=env;
    this.sql.exec('CREATE TABLE IF NOT EXISTS permits (id TEXT PRIMARY KEY,jwk TEXT NOT NULL,until INTEGER NOT NULL)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS challenges (id TEXT PRIMARY KEY,nonce TEXT NOT NULL,install TEXT NOT NULL,until INTEGER NOT NULL)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS reservations (id TEXT PRIMARY KEY,install TEXT NOT NULL,network TEXT NOT NULL,created INTEGER NOT NULL,expires INTEGER NOT NULL)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS guest_revocations (install TEXT PRIMARY KEY,until INTEGER NOT NULL)');
  }
  async fetch(req){
    if(!this.env.AMY_LIVE_QUOTA_SECRET||req.headers.get('Authorization')!=='Bearer '+this.env.AMY_LIVE_QUOTA_SECRET) return json({ok:false},403);
    if(req.method!=='POST')return json({ok:false},405);
    const b=await req.json().catch(()=>null); if(!b||typeof b.install!=='string'||!(/^[a-f0-9]{64}$/.test(b.install)))return json({ok:false},400);
    const op=new URL(req.url).pathname,now=Date.now(),s=this.sql,one=(q,...args)=>Array.from(s.exec(q,...args))[0];
    return this.state.storage.transactionSync(()=>{
      if(op==='/revoke'){
        // Worker-only authenticated operation; never expose through the public Vercel broker.
        s.exec('DELETE FROM challenges WHERE install=?',b.install);
        s.exec('DELETE FROM permits WHERE id=?',b.install);
        s.exec('INSERT INTO guest_revocations VALUES (?,?) ON CONFLICT(install) DO UPDATE SET until=excluded.until',b.install,now+86400000);
        return json({ok:true});
      }
      if(op==='/reserve-guest'){
        // Stateless challenges create no ledger rows until a valid signed proof is admitted.
        if(typeof b.id!=='string'||!/^[0-9a-f-]{36}$/.test(b.id)||typeof b.network!=='string'||!/^[a-f0-9]{64}$/.test(b.network))return json({ok:false},400);
        const cap=Number(this.env.AMY_LIVE_GLOBAL_CAP);
        if(!Number.isInteger(cap)||cap<1||cap>1000)return json({ok:false,code:'UNCONFIGURED'},503);
        const start=Math.floor(now/86400000)*86400000;
        s.exec('DELETE FROM reservations WHERE created<? AND expires<=?',start,now);
        s.exec('DELETE FROM guest_revocations WHERE until<=?',now);
        if(one('SELECT install FROM guest_revocations WHERE install=? AND until>?',b.install,now))return json({ok:false,code:'REVOKED'},403);
        if(one('SELECT id FROM reservations WHERE id=?',b.id))return json({ok:false,code:'REPLAY'},403);
        const rows=Array.from(s.exec('SELECT * FROM reservations'));
        const active=rows.filter(r=>r.expires>now);
        if(active.filter(r=>r.install===b.install).length>=2||active.filter(r=>r.network===b.network).length>=4||active.length>=Math.min(8,cap)||quotaStatus(rows,now,b.install,b.network,cap))return json({ok:false,code:'QUOTA_LIMIT'},429);
        s.exec('INSERT INTO reservations VALUES (?,?,?,?,?)',b.id,b.install,b.network,now,now+RESERVATION_MS);
        return json({ok:true});
      }
      if(op==='/register'){
        const old=one('SELECT jwk FROM permits WHERE id=?',b.install);
        if(old&&old.jwk!==b.jwk)return json({ok:false},409);
        if(typeof b.jwk!=='string'||b.jwk.length>1024)return json({ok:false},400);
        s.exec('INSERT INTO permits VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET until=excluded.until',b.install,b.jwk,now+PERMIT_MS);
        return json({ok:true,until:now+PERMIT_MS});
      }
      const p=one('SELECT * FROM permits WHERE id=? AND until>?',b.install,now);
      if(!p)return json({ok:false,code:'VERIFY_REQUIRED'},403);
      if(op==='/challenge'){
        s.exec('DELETE FROM challenges WHERE until<=?',now);
        const existing=one('SELECT * FROM challenges WHERE install=? AND until>?',b.install,now);
        if(existing)return json({ok:true,id:existing.id,nonce:existing.nonce,until:existing.until,jwk:p.jwk});
        const cid=crypto.randomUUID(),nonce=crypto.randomUUID()+crypto.randomUUID();
        s.exec('INSERT INTO challenges VALUES (?,?,?,?)',cid,nonce,b.install,now+CHALLENGE_MS);
        return json({ok:true,id:cid,nonce,until:now+CHALLENGE_MS,jwk:p.jwk});
      }
      if(op==='/lookup'){
        const c=one('SELECT * FROM challenges WHERE id=? AND install=? AND until>?',b.id,b.install,now);
        return c?json({ok:true,nonce:c.nonce,jwk:p.jwk}):json({ok:false},403);
      }
      if(op==='/reserve'){
        const c=one('SELECT * FROM challenges WHERE id=? AND install=? AND until>?',b.id,b.install,now);
        if(!c||c.nonce!==b.nonce||typeof b.network!=='string'||!(/^[a-f0-9]{64}$/.test(b.network)))return json({ok:false},403);
        s.exec('DELETE FROM challenges WHERE id=?',b.id);
        const cap=Number(this.env.AMY_LIVE_GLOBAL_CAP);
        if(!Number.isInteger(cap)||cap<1||cap>1000)return json({ok:false,code:'UNCONFIGURED'},503);
        const start=Math.floor(now/86400000)*86400000;
        s.exec('DELETE FROM reservations WHERE created<? AND expires<=?',start,now);
        const status=quotaStatus(Array.from(s.exec('SELECT * FROM reservations')),now,b.install,b.network,cap);
        if(status)return json({ok:false,code:'QUOTA_LIMIT'},429);
        s.exec('INSERT INTO reservations VALUES (?,?,?,?,?)',crypto.randomUUID(),b.install,b.network,now,now+RESERVATION_MS);
        return json({ok:true});
      }
      return json({ok:false},404);
    });
  }
}
