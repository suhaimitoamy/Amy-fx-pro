const DB='amyfx.exness-demo-journal.v1',STORE='closed';
const fail=m=>{throw Error(m)};
const text=v=>typeof v==='string'&&v.length>0&&v.length<160;
const money=v=>{if(typeof v!=='number'&&!/^-?\d+(?:\.\d+)?$/.test(String(v)))fail('Nilai jurnal tidak valid');const n=Number(v);if(!Number.isFinite(n))fail('Nilai jurnal tidak valid');return n;};
export function normalizeDemoDeal(row,{fixture=false}={}){
 if(row?.sourceId!==(fixture?'exness-demo-fixture-v1':'exness-demo')||Boolean(row.isFixture)!==Boolean(fixture)||row.environment!=='demo'||row.isDemo!==true||!text(row.accountRef)||!text(row.dealId)||!text(row.positionId)||row.instrument!=='XAUUSD'||row.type!=='close'||!['buy','sell'].includes(row.direction))fail('Bukan transaksi demo tertutup');
 const date=Date.parse(row.closedAt);if(!Number.isFinite(date))fail('Waktu jurnal tidak valid');
 const volume=money(row.volume),price=money(row.price),profit=money(row.profit),commission=money(row.commission),swap=money(row.swap);
 if(typeof row.currency!=='string'||! /^[A-Z]{3}$/.test(row.currency))fail('Mata uang belum terverifikasi');
 if(volume<=0||price<=0)fail('Volume/harga tidak valid');
 // The server sends signed realized components in account currency, not inferred from tick data.
 return {id:JSON.stringify([row.sourceId,row.accountRef,row.dealId]),sourceId:row.sourceId,isFixture:Boolean(fixture),environment:'demo',accountRef:row.accountRef,dealId:row.dealId,positionId:row.positionId,instrument:row.instrument,type:'close',direction:row.direction,closedAt:new Date(date).toISOString(),volume,price,currency:row.currency,profit,commission,swap,net:Math.round((profit+commission+swap)*100)/100};
}
export function createDemoJournalStore(indexedDB=globalThis.indexedDB,{fixture=false}={}){
 const open=()=>new Promise((res,rej)=>{if(!indexedDB)return rej(Error('Penyimpanan lokal tidak tersedia'));const r=indexedDB.open(fixture?"amyfx.exness-demo-fixture-journal.v1":DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
 async function run(mode,op){const db=await open();try{return await new Promise((res,rej)=>{const tx=db.transaction(STORE,mode),store=tx.objectStore(STORE);let result;
 const r=op(store);r.onsuccess=()=>result=r.result;r.onerror=()=>rej(r.error);tx.oncomplete=()=>res(result);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error||Error('Tidak tersimpan'));});}finally{db.close();}}
 return {import:async row=>run('readwrite',s=>s.add(normalizeDemoDeal(row,{fixture}))),list:async account=>(await run('readonly',s=>s.getAll())).filter(d=>d.accountRef===account),remove:async(id,account)=>{const old=await run('readonly',s=>s.get(id));if(!old||old.accountRef!==account)throw Error('Catatan akun tidak cocok');return run('readwrite',s=>s.delete(id));}};
}
