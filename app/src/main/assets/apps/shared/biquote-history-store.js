// IndexedDB is optional on Android WebView and browsers. A failed/blocked
// database must never delay the provider's request or prevent localStorage fallback.
export const BIQUOTE_DB='amyfx.biquote.scorecm.history.v1';
const STORE='closedCandles';
let database=null,opening=null;
const TIMEOUT=400;
export function openBiquoteHistory(){
 if(database)return Promise.resolve(database);
 if(opening)return opening;
 const idb=globalThis.indexedDB;if(!idb)return Promise.resolve(null);
 opening=new Promise(resolve=>{
  let req,done=false;
  const finish=db=>{if(done){db?.close?.();return;}done=true;clearTimeout(timer);resolve(db);};
  const timer=setTimeout(()=>finish(null),TIMEOUT);
  try{
   req=idb.open(BIQUOTE_DB,1);
   req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE);};
   req.onsuccess=()=>{
    const db=req.result;if(done){db.close();return;}
    database=db;db.onversionchange=()=>{db.close();if(database===db)database=null;};
    db.onclose=()=>{if(database===db)database=null;};finish(db);
   };
   req.onerror=req.onblocked=()=>finish(null);
  }catch{finish(null);}
 }).finally(()=>{opening=null;});
 return opening;
}
export async function readBiquoteHistory(key){
 const db=await openBiquoteHistory();if(!db)return null;
 return new Promise(resolve=>{
  let timer,done=false;
  const finish=value=>{if(done)return;done=true;clearTimeout(timer);resolve(value);};
  timer=setTimeout(()=>finish(null),TIMEOUT);
  try{
   const tx=db.transaction(STORE,'readonly'),req=tx.objectStore(STORE).get(key);
   req.onsuccess=()=>finish(req.result||null);req.onerror=tx.onerror=tx.onabort=()=>finish(null);
  }catch{finish(null);}
 });
}
// The read/merge/put shares one readwrite transaction. Independent tabs do not
// overwrite accumulated history with their smaller in-memory window.
export async function mergeBiquoteHistory(key,row,merge){
 const db=await openBiquoteHistory();if(!db)return null;
 return new Promise(resolve=>{
  let tx,timer,merged=null,done=false;
  const finish=value=>{if(done)return;done=true;clearTimeout(timer);resolve(value);};
  timer=setTimeout(()=>{try{tx?.abort();}catch{}finish(null);},TIMEOUT);
  try{
   tx=db.transaction(STORE,'readwrite');
   const store=tx.objectStore(STORE),req=store.get(key);
   req.onsuccess=()=>{try{merged=merge(req.result||null,row);store.put(merged,key);}catch{try{tx.abort();}catch{}finish(null);}};
   tx.oncomplete=()=>finish(merged);req.onerror=tx.onerror=tx.onabort=()=>finish(null);
  }catch{finish(null);}
 });
}
