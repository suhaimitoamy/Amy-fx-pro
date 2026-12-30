// Demo-only gates, derived from verified broker data; no client supplied margin/session boolean.
import {PilotError} from "./core.mjs";
import {validateVolume} from "./execution.mjs";
const fail=(code,status=409)=>{throw new PilotError(code,status)};
const S=100000000n;
const rate=v=>{
 if(typeof v!=="string"||!/^\d{1,12}(?:\.\d{1,8})?$/.test(v))fail("MARGIN_UNVERIFIED");
 const [a,b=""]=v.split(".");return BigInt(a)*S+BigInt(b.padEnd(8,"0"));
};
const ceil=(a,b)=>{if(a<0n||b<=0n)fail("MARGIN_UNVERIFIED");return (a+b-1n)/b};
const str=v=>`${v/S}.${(v%S).toString().padStart(8,"0")}`;
const weekDays=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],W=7*86400000;
const weekTime=v=>{
 if(typeof v!=="string")fail("SESSION_UNKNOWN");
 const m=/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat), ([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/.exec(v);
 if(!m)fail("SESSION_UNKNOWN");
 return (weekDays.indexOf(m[1])*86400+Number(m[2])*3600+Number(m[3])*60+Number(m[4]))*1000;
};
export const holidayCalendar=Object.freeze({
 // Broker's published 2026/27 New Year schedule, XAU/XAG except XAUUSD247.
 source:"https://get.exness.help/hc/en-us/articles/17923046759836-Holiday-trading-hours",
 validFrom:Date.parse("2026-12-30T00:00:00Z"),validUntil:Date.parse("2027-01-05T00:00:00Z"),
 blocked:[{start:Date.parse("2026-12-31T21:58:00Z"),end:Date.parse("2027-01-03T23:05:00Z")}]
});
export function marketSession(condition,now=Date.now(),calendar=holidayCalendar){
 if(!Number.isFinite(now)||!calendar||now<calendar.validFrom||now>=calendar.validUntil||!Array.isArray(calendar.blocked))fail("HOLIDAY_UNKNOWN");
 if(calendar.blocked.some(x=>!Number.isFinite(x.start)||!Number.isFinite(x.end)||x.end<=x.start))fail("HOLIDAY_UNKNOWN");
 if(calendar.blocked.some(x=>now>=x.start&&now<x.end))fail("MARKET_CLOSED");
 if(condition?.instrument!=="XAUUSD"||condition.trade_mode!=="enabled"||condition.exec_mode!=="market"||!Array.isArray(condition.trade_sessions)||!condition.trade_sessions.length||(Object.hasOwn(condition,"order_types")&&(!Array.isArray(condition.order_types)||condition.order_types.length>0&&!condition.order_types.includes("market"))))fail("SESSION_UNKNOWN");
 const d=new Date(now),point=d.getUTCDay()*86400000+d.getUTCHours()*3600000+d.getUTCMinutes()*60000+d.getUTCSeconds()*1000+d.getUTCMilliseconds();
 // Broker's first reopening windows are quote/close-only even where API labels simply enabled.
 if(point>=weekTime("Sun, 23:01:30")&&point<weekTime("Sun, 23:05:00"))fail("MARKET_CLOSED");
 for(const day of ["Mon","Tue","Wed","Thu"])if(point>=weekTime(day+", 23:00:30")&&point<weekTime(day+", 23:02:00"))fail("MARKET_CLOSED");
 const matches=condition.trade_sessions.filter(x=>{
  const start=weekTime(x.week_start_time),end=weekTime(x.week_end_time);if(start===end)fail("SESSION_UNKNOWN");
  return start<end?point>=start&&point<end:point>=start||point<end;
 });
 if(matches.length!==1||matches[0].trade_mode!=="enabled")fail("MARKET_CLOSED");
 return true;
}
function hmrTime(v){
 if(typeof v!=="string"||!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(v))fail("HMR_UNKNOWN");
 const n=Date.parse(v.replace(" ","T")+"Z");if(!Number.isFinite(n)||new Date(n).toISOString().slice(0,19)!==v.replace(" ","T"))fail("HMR_UNKNOWN");return n;
}
export function validateHmr(snapshot,now=Date.now()){
 if(!snapshot||snapshot.instrument!=="XAUUSD"||snapshot.complete!==true||!Number.isFinite(snapshot.receivedAt)||snapshot.receivedAt>now||now-snapshot.receivedAt>30000||!Array.isArray(snapshot.periods))fail("HMR_UNKNOWN");
 for(const p of snapshot.periods){
  if(!Array.isArray(p.instruments)||p.instruments.some(i=>typeof i!=="string"))fail("HMR_UNKNOWN");
  if(!p.instruments.includes("XAUUSD"))continue;
  if(p.event_type==="regular"){
   const start=hmrTime(p.start_time),end=hmrTime(p.end_time);
   if(start>=end)fail("HMR_UNKNOWN");if(now>=start&&now<end)fail("HMR_ACTIVE");
  }else if(p.event_type==="periodic"){
   // Exness trading servers use UTC+0; periodic HMR is weekly server time.
   const start=weekTime(p.start_time),end=weekTime(p.end_time);
   if(start===end)fail("HMR_UNKNOWN");
   const d=new Date(now),point=d.getUTCDay()*86400000+d.getUTCHours()*3600000+d.getUTCMinutes()*60000+d.getUTCSeconds()*1000+d.getUTCMilliseconds();
   if(start<end?point>=start&&point<end:point>=start||point<end)fail("HMR_ACTIVE");
  }else fail("HMR_UNKNOWN");
 }
 return true;
}
export function canonicalPrice(value,digits){
 if(typeof value!=="number"||!Number.isSafeInteger(digits)||digits<0||digits>8||!Number.isFinite(value)||value<=0||value>=1e12)fail("QUOTE_UNAVAILABLE");
 const text=value.toFixed(digits);if(Number(text)!==value)fail("QUOTE_PRECISION");return text;
}
export function riskContext({verified,details,quote,hmr,side,volume,now=Date.now(),calendar=holidayCalendar}){
 const c=details?.conditions,s=details?.settings,a=details?.state;
 if(verified?.isDemo!==true||!Number.isFinite(Date.parse(verified.checkedAt))||Date.parse(verified.checkedAt)>now||now-Date.parse(verified.checkedAt)>60000||verified.positions!==0||verified.orders!==0)fail("DEMO_VERIFICATION_REQUIRED");
 if(s?.currency!=="USD"||s.trade_mode!=="enabled"||s.account_status!=="active"||s.execution_mode!=="market"||c?.base_currency!=="XAU"||c.quote_currency!=="USD")fail("TRADING_CONDITIONS_UNVERIFIED");
 if(!["buy","sell"].includes(side))fail("SIDE_INVALID",400);validateVolume(volume,c);marketSession(c,now,calendar);validateHmr(hmr,now);
 if(quote?.isDemo!==true||quote.instrument!=="XAUUSD"||!Number.isFinite(Date.parse(quote.timestamp))||Date.parse(quote.timestamp)>now||now-Date.parse(quote.timestamp)>5000)fail("QUOTE_UNAVAILABLE");
 const bid=canonicalPrice(quote.bid,c.point_digits),ask=canonicalPrice(quote.ask,c.point_digits);if(rate(ask)<rate(bid))fail("QUOTE_UNAVAILABLE");
 // Only documented leverage-based modes supported. Conservative conversion uses ask (larger).
 const vol=rate(volume),contract=rate(c.contract_size),lev=rate(s.leverage);
 if(lev<=0n||contract<=0n||!["forex","cfd_leverage"].includes(c.calc_mode))fail("MARGIN_UNVERIFIED");
 let conversion,price;
 if(c.margin_currency==="USD")conversion=S;else if(c.margin_currency==="XAU"&&c.calc_mode==="forex")conversion=rate(ask);else fail("MARGIN_CURRENCY_UNKNOWN");
 price=c.calc_mode==="cfd_leverage"?rate(ask):S;
 // Each input is scaled by S; output scaled by S. Round upward.
 const margin=ceil(vol*contract*conversion*price,lev*S*S);
 const commission=c.commission_settings;
 let fee,commissionEvidence;
 if(!Object.hasOwn(c,"commission_settings")&&details.accountType==="Standard"){
  // Verified broker account type; Exness Standard accounts are commission-free.
  // Source: https://get.exness.help/hc/en-us/articles/360012007919-Are-trading-accounts-charged-a-commission-fee
  fee=0n;commissionEvidence="STANDARD_DOCUMENTED_NO_COMMISSION";
 }else{
  if(!commission?.commission_value||commission.commission_value.currency!=="USD"||!["per_lot_per_side","per_lot_per_trade"].includes(commission.commission_type))fail("COMMISSION_UNKNOWN");
  fee=ceil(rate(commission.commission_value.amount)*vol,S);
  if(commission.commission_type==="per_lot_per_side")fee*=2n;
  if(details.accountType==="Standard"&&fee!==0n)fail("COMMISSION_CONFLICT");
  commissionEvidence="BROKER_EXPLICIT_COMMISSION";
 }
 const free=rate(a?.equity)-rate(a?.used_margin);
 // USD quote currency is verified. Reserve opening spread and round margin upward to cents.
 const spread=ceil(vol*contract*(rate(ask)-rate(bid)),S*S);
 const cent=1000000n,roundedMargin=ceil(margin,cent)*cent,required=ceil(roundedMargin+spread+fee,cent)*cent;
 if(free<=0n||free<required)fail("MARGIN_INSUFFICIENT");
 return {verified,condition:c,quote,marketOpen:true,marginAllowed:true,marginEstimate:str(required),marginOnly:str(roundedMargin),spreadReserve:str(spread),commissionEvidence,bid,ask};
}
