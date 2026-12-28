// Optional trusted server ingestion; disabled unless redistribution/usage rights
// and exact provider REST URL have been independently confirmed.
import {DAY,MINUTE,hash} from './protocol.mjs';
export const MAX_BIQUOTE_ROWS=40;
export function confirmedBiquoteUrl(value){
 try{const u=new URL(value);return u.protocol==='https:'&&u.hostname==='biquote.io'&&u.pathname==='/api/calendar'&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash?u:null;}catch{return null;}
}
export function exactBiquoteRow(raw,now,from,to){
 if(!raw||raw.countryCode!=='US'||raw.currency!=='USD'||raw.importance!=='high'||raw.timeMode!=='exact'||!['indicator','event'].includes(raw.type))return null;
 const occurrence=raw.id;
 // eventId may be a recurring series; never use it alone as occurrence identity.
 if((typeof occurrence!=='string'&&typeof occurrence!=='number')||String(occurrence).length<1||String(occurrence).length>100)return null;
 if(typeof raw.time!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.000)?Z$/.test(raw.time))return null;
 const at=Date.parse(raw.time);
 if(!Number.isSafeInteger(at)||at<from||at>=to||at<=now||new Date(at).toISOString()!==raw.time.replace(/(?:\.000)?Z$/,'.000Z'))return null;
 const title=String(raw.title||raw.name||'').trim();
 if(!title||title.length>100||/[\x00-\x1f<>]/.test(title))return null;
 if(raw.source!=='biquote')return null;
 // Never infer a release value, use headline text, tentative time, or unknown status.
 if(raw.status!==undefined&&!['scheduled','upcoming','cancelled','canceled','withdrawn'].includes(raw.status))return null;
 return {occurrence:String(occurrence),title,at,state:['cancelled','canceled','withdrawn'].includes(raw.status)?'cancelled':'scheduled'};
}
export async function fetchBiquoteExact(env,now,fetchImpl=fetch){
 if(env.AMY_CALENDAR_BIQUOTE_ENABLE!=='1'||env.AMY_CALENDAR_BIQUOTE_RIGHTS_CONFIRMED!=='1')return {disabled:true};
 const u=confirmedBiquoteUrl(env.AMY_CALENDAR_BIQUOTE_URL);if(!u)return {disabled:true};
 // UTC day range, bounded to 48h; upcoming jobs never rely on raw response text.
 const from=Math.floor(now/DAY)*DAY,to=from+2*DAY;
 u.searchParams.set('from',new Date(from).toISOString().replace('.000Z','Z'));
 u.searchParams.set('to',new Date(to).toISOString().replace('.000Z','Z'));
 u.searchParams.set('countries','US');u.searchParams.set('importance','high');u.searchParams.set('limit',String(MAX_BIQUOTE_ROWS));
 const r=await fetchImpl(u.href,{headers:{Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(7000)});
 if(!r.ok)return {unavailable:true};
 // Prevent a huge response from consuming memory/CPU. No unvetted fallback.
 const reader=r.body?.getReader();if(!reader)return {unavailable:true};
 const chunks=[];let n=0;while(true){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>128000){await reader.cancel();return {unavailable:true};}chunks.push(value);}
 const b=new Uint8Array(n);let p=0;for(const c of chunks){b.set(c,p);p+=c.length;}
 let data;try{data=JSON.parse(new TextDecoder().decode(b));}catch{return {unavailable:true};}
 const rows=Array.isArray(data)?data:data?.events||data?.data||data?.items;
 if(!Array.isArray(rows)||rows.length>=MAX_BIQUOTE_ROWS)return {unavailable:true};
 const events=[],seen=new Set();
 for(const raw of rows){const e=exactBiquoteRow(raw,now,from,to);if(!e)continue;
  const id='bq_'+(await hash(e.occurrence)).slice(0,48);
  if(seen.has(id))return {unavailable:true};seen.add(id);
  events.push({id,title:e.title,at:e.at,state:e.state,currency:'USD',source:'biquote-exact',verifiedAt:now});
 }
 return {events,from,to,verifiedAt:now};
}
export const biquoteFreshAfter=now=>now-25*MINUTE;
