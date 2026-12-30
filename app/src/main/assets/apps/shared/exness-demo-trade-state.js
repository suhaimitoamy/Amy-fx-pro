const valid=s=>s?.sourceId==='exness-demo'&&s.environment==='demo'&&s.isDemo===true&&s.connected===true&&typeof s.accountRef==='string';
export function createDemoTradeState({now=()=>Date.now(),submit,reconcile,id=()=>globalThis.crypto.randomUUID()}={}){
 let state='IDLE',intent=null;
 const status=()=>({state,intent:intent?{...intent}:null});
 function draft(side,volume,sl,tp,session,quote,positions){
   if(!['IDLE','RECONCILED','REJECTED'].includes(state)||!valid(session)||session.capabilities?.trade!==true)throw Error('Trading demo belum diaktifkan');
   if(!['buy','sell'].includes(side)||volume!==0.01||!Array.isArray(positions)||positions.length!==0)throw Error('Batas pilot demo');
   if(quote?.sourceId!=='exness-demo'||quote.accountRef!==session.accountRef||quote.streamId!==session.streamId||!Number.isFinite(quote.timestamp)||now()-quote.timestamp>2000||now()-quote.timestamp<0||!Number.isFinite(quote.bid)||!Number.isFinite(quote.ask)||quote.bid<=0||quote.ask<quote.bid)throw Error('Harga tidak fresh');
   if(!Number.isFinite(sl)||sl<=0||(side==='buy'?sl>=quote.bid:sl<=quote.ask))throw Error('SL wajib dan di luar spread');
   if(tp!=null&&(!Number.isFinite(tp)||tp<=0||(side==='buy'?tp<=quote.ask:tp>=quote.bid)))throw Error('TP tidak valid');
   intent=Object.freeze({clientRequestId:id(),operation:'open',side,volume,sl,tp,accountRef:session.accountRef,createdAt:now()});state='CONFIRMATION';return status();
 }
 async function confirm(approved){
   if(state!=='CONFIRMATION'||approved!==true||typeof submit!=='function')throw Error('Konfirmasi pengguna diperlukan');
   if(now()-intent.createdAt>10000){state='REJECTED';throw Error('Konfirmasi kedaluwarsa');}
   const current=intent;state='SUBMITTING';
   try{const r=await submit(current);
     if(r?.clientRequestId!==current.clientRequestId)throw Error('ACK belum pasti');
     if(r.status==='rejected'){state='REJECTED';return status();}
     if(r.status==='confirmed'){state='CONFIRMED';return status();}
     if(r.status==='accepted'){state='ACK_PENDING';return status();}
     throw Error('Hasil belum pasti');
   }catch(err){state='UNKNOWN';return status();}
 }
 async function resolve(){
   if(!['ACK_PENDING','CONFIRMED','UNKNOWN'].includes(state)||!intent||typeof reconcile!=='function')throw Error('Tidak ada transaksi untuk direkonsiliasi');
   const r=await reconcile(intent);
   if(r?.clientRequestId!==intent.clientRequestId)return status();
   if(r.status==='reconciled')state='RECONCILED';
   else if(r.status==='rejected')state='REJECTED';
   else state='UNKNOWN';
   return status();
 }
 function closeDraft(position,session){
   if(!valid(session)||session.capabilities?.trade!==true||!['IDLE','RECONCILED'].includes(state)||position?.accountRef!==session.accountRef||!/^\d{1,20}$/.test(String(position.positionId))||position.instrument!=='XAUUSD'||position.state!=='open')throw Error('Posisi demo belum terverifikasi');
   intent=Object.freeze({clientRequestId:id(),operation:'close',positionId:String(position.positionId),accountRef:session.accountRef,createdAt:now()});state='CONFIRMATION';return status();
 }
 return {status,draft,closeDraft,confirm,reconcile:resolve,cancel:()=>{if(state==='CONFIRMATION'){intent=null;state='IDLE';}}};
}
