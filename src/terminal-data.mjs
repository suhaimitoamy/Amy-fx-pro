import {PilotError,isAccount,validatedAccessPoint,checkIdentity,checkRate,signedGetHeaders,limitedJson,retryDelayMs,newBudget,loadSigner,loadApi,closeExposure} from './core.mjs';
import {freshVerified} from './device.mjs';
const fail=(code,status=502)=>{throw new PilotError(code,status)};
const tfSeconds=Object.freeze({M1:60,M5:300,M15:900,M30:1800,H1:3600,H4:14400});
const bothTfSeconds=Object.freeze({...tfSeconds,M3:180});
const bothPageLimit=60, bothResponseBytes=32*1024;
export const terminalRoutes=new Set(['/demo/terminal/positions','/demo/terminal/candles','/demo/terminal/history']);
const timestamp=s=>typeof s==='string'&&Number.isFinite(Date.parse(s))?new Date(s).toISOString():fail('TERMINAL_DATA_INVALID');
const decimal=v=>v===null||v===undefined?null:((typeof v==='string'&&/^-?\d+(?:\.\d+)?$/.test(v)||typeof v==='number'&&Number.isFinite(v))?String(v):fail('TERMINAL_DATA_INVALID'));
const positive=v=>{const s=decimal(v);if(s===null||!Number.isFinite(Number(s))||Number(s)<=0)fail('TERMINAL_DATA_INVALID');return s};
const id=v=>{const s=typeof v==='number'&&Number.isSafeInteger(v)?String(v):v;if(!isAccount(s))fail('TERMINAL_DATA_INVALID');return s};
const str=(v,max=64)=>typeof v==='string'&&v.length<=max?v:null;
function position(p,order=false){if(!p||typeof p!=='object'||!str(p.instrument))fail('TERMINAL_DATA_INVALID');return {id:id(order?p.order_id:p.position_id),instrument:p.instrument,direction:str(p.direction),state:str(p.state),volume:decimal(p.volume),price:decimal(order?(p.price??p.open_price):p.open_price),currentPrice:decimal(p.current_price),orderType:str(p.order_type),closeEligible:!order&&!!closeExposure(p),profit:decimal(p.profit?.amount??(typeof p.profit==='string'?p.profit:null)),currency:str(p.profit?.currency),sl:decimal(p.sl),tp:decimal(p.tp)};}
export function cleanSnapshot(raw,currency){if(!Array.isArray(raw.positions)||!Array.isArray(raw.orders)||raw.positions.length>100||raw.orders.length>100||!raw.account_state)fail('TERMINAL_DATA_INVALID');const s=raw.account_state;const balance=decimal(s.balance),equity=decimal(s.equity),usedMargin=decimal(s.used_margin);if(balance===null||equity===null||usedMargin===null||!str(currency,3))fail("TERMINAL_DATA_INVALID");return {currency,balance,equity,usedMargin,freeMargin:decimal(s.free_margin),marginLevel:decimal(s.margin_level),floatingProfit:decimal(s.floating_profit??(typeof s.profit==='string'?s.profit:s.profit?.amount)),positions:raw.positions.map(p=>position(p)),orders:raw.orders.map(p=>position(p,true))};}
export function cleanCandles(raw,lo,hi,step,tf=null){if(raw.instrument!=null&&raw.instrument!=="XAUUSD"||raw.timeframe!=null&&tf!==null&&raw.timeframe!==tf||raw.price_type!=null&&!['both','bid'].includes(raw.price_type))fail("CANDLE_METADATA_INVALID");if(!Array.isArray(raw.candles)||raw.candles.length>1000)fail('TERMINAL_DATA_INVALID');const rows=new Map();for(const r of raw.candles){if(r.instrument!=null&&r.instrument!=="XAUUSD"||r.timeframe!=null&&tf!==null&&r.timeframe!==tf||r.price_type!=null&&!['both','bid'].includes(r.price_type))fail("CANDLE_METADATA_INVALID");const time=timestamp(r.time),t=Date.parse(time)/1000;if(t<lo||t>hi||t%step!==0)fail('CANDLE_RANGE_INVALID');if(t===hi)continue;const bid=r.bid;if(!bid)fail('TERMINAL_DATA_INVALID');const open=positive(bid.open),high=positive(bid.high),low=positive(bid.low),close=positive(bid.close);if(Number(high)<Math.max(Number(open),Number(close))||Number(low)>Math.min(Number(open),Number(close)))fail('CANDLE_OHLC_INVALID');const row={time,open,high,low,close};if(rows.has(t)&&JSON.stringify(rows.get(t))!==JSON.stringify(row))fail('CANDLE_CONFLICT');rows.set(t,row)}return [...rows.entries()].sort((a,b)=>a[0]-b[0]).map(x=>x[1]);}
// The opt-in contract follows Exness CandleBidAsk. The legacy Bid projection
// above is intentionally unchanged: old Android clients still request just timeframe.
function bothMetadata(value,tf){
 if(!value||typeof value!=='object'||Array.isArray(value))fail('TERMINAL_DATA_INVALID');
 for(const [key,expected] of [['instrument','XAUUSD'],['timeframe',tf],['price_type','both']]){
  if(Object.hasOwn(value,key)&&value[key]!==expected)fail('CANDLE_METADATA_INVALID');
 }
}
function candleOpenTime(value){
 // RFC3339 with explicit timezone; whole seconds only (fractional zero OK).
 // Reject impossible calendar dates instead of relying on Date.parse rollover.
 const m=typeof value==='string'&&/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,9}))?(Z|[+-]\d{2}:\d{2})$/.exec(value);
 if(!m||/[1-9]/.test(m[7]??''))fail('CANDLE_TIME_INVALID');
 const [year,month,day,hour,minute,second]=m.slice(1,7).map(Number);
 const local=new Date(Date.UTC(year,month-1,day,hour,minute,second));
 if(local.getUTCFullYear()!==year||local.getUTCMonth()!==month-1||local.getUTCDate()!==day||local.getUTCHours()!==hour||local.getUTCMinutes()!==minute||local.getUTCSeconds()!==second)fail('CANDLE_TIME_INVALID');
 const millis=Date.parse(value);if(!Number.isFinite(millis))fail('CANDLE_TIME_INVALID');
 return new Date(millis).toISOString();
}
function candlePrice(value){
 // Keep the quoted decimal as a string, not an arithmetic reconstruction.
 // A 40-byte field ceiling bounds the opt-in JSON response even at 60 rows.
 const price=positive(value);
 if(price.length>40||!/^\d+(?:\.\d+)?$/.test(price))fail('CANDLE_PRICE_INVALID');
 return price;
}
function comparePrice(a,b){
 // Exact decimal comparison also handles distinct input strings that round
 // to the same JavaScript Number. Numeric upstream values are already doubles.
 const [aw,af='']=a.split('.'),[bw,bf='']=b.split('.'),n=Math.max(af.length,bf.length);
 const aa=BigInt(aw+af.padEnd(n,'0')),bb=BigInt(bw+bf.padEnd(n,'0'));
 return aa<bb?-1:aa>bb?1:0;
}
function candleSide(side){
 if(!side||typeof side!=='object'||Array.isArray(side))fail('CANDLE_SIDE_MISSING');
 const open=candlePrice(side.open),high=candlePrice(side.high),low=candlePrice(side.low),close=candlePrice(side.close);
 if(comparePrice(high,open)<0||comparePrice(high,close)<0||comparePrice(low,open)>0||comparePrice(low,close)>0)fail('CANDLE_OHLC_INVALID');
 return {open,high,low,close};
}
export function cleanBothCandles(raw,lo,hi,step,tf){
 bothMetadata(raw,tf);
 if(!Array.isArray(raw.candles)||raw.candles.length>1000)fail('TERMINAL_DATA_INVALID');
 const rows=new Map();let previous=-Infinity;
 for(const r of raw.candles){
  bothMetadata(r,tf);
  const time=candleOpenTime(r.time),t=Date.parse(time)/1000;
  if(t<lo||t>hi||t%step!==0)fail('CANDLE_RANGE_INVALID');
  if(t<previous)fail('CANDLE_ORDER_INVALID');previous=t;
  if(t===hi)continue; // Defensive exclusion if an upstream boundary row leaks.
  const bid=candleSide(r.bid),ask=candleSide(r.ask);
  // Two genuine sides at the same candle open time; reject a crossed side.
  // Never infer the Ask from Bid, a quote or a spread.
  if(['open','high','low','close'].some(k=>comparePrice(ask[k],bid[k])<0))fail('CANDLE_SIDE_ORDER_INVALID');
  const row={time,bid,ask};
  if(rows.has(t)&&JSON.stringify(rows.get(t))!==JSON.stringify(row))fail('CANDLE_CONFLICT');
  rows.set(t,row);
 }
 if(rows.size>bothPageLimit)fail('CANDLE_PAGE_INVALID');
 return [...rows.values()];
}
function bothCandleRequest(input,account,details,now){
 if(input.priceSide!=='both'||typeof input.timeframe!=='string'||!Object.hasOwn(bothTfSeconds,input.timeframe))fail('BAD_REQUEST',400);
 const step=bothTfSeconds[input.timeframe],endpoint=`/v1/market-data/accounts/${account}/candles`;
 const methods=details?.limits?.rest?.methods;
 if(!Array.isArray(methods))fail('LIMITS_INVALID');
 const rule=methods.filter(x=>x?.http_method==='GET'&&typeof x.path==='string'&&x.path.replace('{account_id}',account)===endpoint);
 const max=rule[0]?.limits?.max_candles_per_request;
 if(rule.length!==1||!Number.isSafeInteger(max)||max<1)fail('LIMITS_INVALID');
 const hi=Math.floor((now/1000-5)/step)*step,page=Math.min(bothPageLimit,1000,max),lo=hi-page*step;
 const stamp=t=>new Date(t*1000).toISOString().replace('.000Z','Z');
 return {
  url:endpoint+'?'+new URLSearchParams({instrument:'XAUUSD',price_type:'both',timeframe:input.timeframe,from:stamp(lo),to:stamp(hi)}),
  parse:raw=>({contractVersion:3,timeframe:input.timeframe,priceSide:'both',rows:cleanBothCandles(raw,lo,hi,step,input.timeframe),activeCandleAvailable:false})
 };
}
export function cleanHistory(raw){if(!Array.isArray(raw.items)||raw.items.length>40||typeof raw.has_more!=='boolean')fail('TERMINAL_DATA_INVALID');const cursor=raw.next_cursor??raw.cursor??null;if(raw.has_more&&(typeof cursor!=='string'||cursor.length<1||cursor.length>512||/[\x00-\x1f\x7f]/.test(cursor)))fail('TERMINAL_CURSOR_INVALID');const rows=[],seen=new Map();for(const x of raw.items){const d=x?.deal;if(!d||!str(d.type))fail('TERMINAL_DATA_INVALID');if(!['open','close','admin_fee','swap_fee'].includes(d.type))continue;const clean={id:id(d.deal_id),positionId:d.position_id==null?null:id(d.position_id),type:d.type,instrument:str(d.instrument),direction:str(d.direction),time:timestamp(x.event_time),volume:decimal(d.volume),price:decimal(d.price),profit:decimal(d.profit?.amount),currency:str(d.profit?.currency)};const old=seen.get(clean.id);if(old&&JSON.stringify(old)!==JSON.stringify(clean))fail("HISTORY_CONFLICT");if(!old){seen.set(clean.id,clean);rows.push(clean)}}return {rows,hasMore:raw.has_more,cursor:raw.has_more?cursor:null};}
export function terminalRequest(path,input,account,details,now){if(!terminalRoutes.has(path)||!isAccount(account)||!input||Array.isArray(input)||typeof input!=='object')fail('ROUTE_DENIED',403);const shape=Object.keys(input).sort().join(',');
 if(path.endsWith('/positions')){if(shape!=='')fail('BAD_REQUEST',400);return {url:`/v1/trading/accounts/${account}/snapshot`,parse:r=>cleanSnapshot(r,details.settings.currency)}}
 if(path.endsWith('/candles')){if(shape==='priceSide,timeframe')return bothCandleRequest(input,account,details,now);if(shape!=='timeframe'||!Object.hasOwn(tfSeconds,input.timeframe))fail('BAD_REQUEST',400);const step=tfSeconds[input.timeframe],endpoint=`/v1/market-data/accounts/${account}/candles`,rule=details.limits.rest.methods.filter(x=>x.http_method==='GET'&&x.path.replace('{account_id}',account)===endpoint);const max=rule[0]?.limits?.max_candles_per_request;if(rule.length!==1||!Number.isInteger(max)||max<2)fail('LIMITS_INVALID');const hi=Math.floor((now/1000-5)/step)*step,lo=hi-Math.min(100,max-1)*step;const stamp=t=>new Date(t*1000).toISOString().replace('.000Z','Z');return {url:endpoint+'?'+new URLSearchParams({instrument:'XAUUSD',price_type:'both',timeframe:input.timeframe,from:stamp(lo),to:stamp(hi)}),parse:r=>({timeframe:input.timeframe,priceSide:'bid',rows:cleanCandles(r,lo,hi,step,input.timeframe).slice(-60),activeCandleAvailable:false})}}
 if(shape!==''&&shape!=='cursor')fail('BAD_REQUEST',400);const endpoint=`/v1/history/accounts/${account}/deals`,rule=details.limits.rest.methods.filter(x=>x.http_method==='GET'&&x.path.replace('{account_id}',account)===endpoint);if(rule.length!==1)fail('LIMITS_INVALID');let query={limit:'30'};if(shape==='cursor'){if(typeof input.cursor!=='string'||input.cursor.length<1||input.cursor.length>512||/[\x00-\x1f\x7f]/.test(input.cursor))fail('BAD_REQUEST',400);query.cursor=input.cursor}else{const limits=rule[0].limits??{};if(![limits.history_range_days,limits.history_age_days].every(x=>Number.isInteger(x)&&x>0))fail("LIMITS_INVALID");const days=Math.min(30,limits.history_range_days,limits.history_age_days);query.from=new Date(now-days*86400000+60000).toISOString().replace(/\.\d{3}Z$/,'Z')}return {url:endpoint+'?'+new URLSearchParams(query),parse:cleanHistory};}
export async function readTerminal(storage,env,path,device,{fetcher=fetch,clock=Date.now}={}){const account=env.DEMO_ACCOUNT_ID;await freshVerified(storage,account,clock());const record=await storage.get('pilot'),details=await storage.get('brokerDetails'),known=await storage.get('verifiedIdentity');if(record?.account!==account||known?.account!==account||!details||!details.stream||details.stream!==known.stream||device.account!==account)fail('VERIFY_FIRST',409);const request=terminalRequest(path,device.payload,account,details,clock()),origin=validatedAccessPoint(details.accessPoint),budget=await storage.get('rateBudget')??newBudget(),now=clock();if(now<budget.blockedUntil)throw new PilotError('BROKER_COOLDOWN',429,budget.blockedUntil-now);budget.hits=budget.hits.filter(h=>now-h.at<600000);const ratePath=request.url.split('?')[0],rateKey=checkRate(budget.limits,ratePath,account,budget.hits,now);budget.hits.push({at:now,path:ratePath,rateKey});await storage.put('rateBudget',budget);const api=await loadApi(env.PILOT_MASTER_KEY,account,record.api),key=await loadSigner(env.PILOT_MASTER_KEY,account,record.signer);const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),12000);try{const headers=await signedGetHeaders(api,key,request.url,clock()),r=await fetcher(origin+request.url,{method:'GET',headers,redirect:'manual',signal:ctl.signal});if(r.status===401||r.status===403)fail('TERMINAL_AUTH_'+r.status);if(r.status===429){let info;try{info=await limitedJson(r)}catch{}budget.blockedUntil=Math.min(Number.MAX_SAFE_INTEGER,clock()+retryDelayMs(r.headers.get('Retry-After'),info,clock()));await storage.put('rateBudget',budget);throw new PilotError('BROKER_COOLDOWN',429,budget.blockedUntil-clock())}if(r.status!==200)fail('TERMINAL_HTTP_'+r.status);const raw=await limitedJson(r);checkIdentity(raw,account,details.stream);const result={ok:true,isDemo:true,checkedAt:new Date(clock()).toISOString(),...request.parse(raw)};if(result.priceSide==='both'&&result.contractVersion===3&&new TextEncoder().encode(JSON.stringify(result)).byteLength>bothResponseBytes)fail('CANDLE_RESPONSE_TOO_LARGE');return result}finally{clearTimeout(timer)}}
