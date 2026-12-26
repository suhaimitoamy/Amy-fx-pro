import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateDeviceAlerts} from '../lib/fcm/alert-evaluator.mjs';
import {createMemoryStore,hashSecret,deviceKeyFor} from '../lib/fcm/device-store.mjs';
import {handlePresence} from '../lib/fcm/presence.mjs';
import {previousPair,previousSession,tradingDate,closedHour} from '../app/src/main/assets/apps/shared/market-time.js';
import {frameHealth,completeH4} from '../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-policy.js';
import {aggregateBarsByPeriod} from '../app/src/main/assets/apps/mapping/js/ict-workspace/adaptive-playbook-engine.js';
import {mergeReleases,matchPublished,calendarRows,dayKey} from '../app/src/main/assets/apps/market-intel/intel-model.js';
import '../app/src/main/assets/apps/academy/trading-practice/assets/js/indicator-engine.js';
const instant=s=>Date.parse(s)/1000;
const at=Date.parse('2026-12-21T06:00Z');
const armed=(targetPrice,direction='CROSS_ABOVE')=>({targetPrice,id:String(targetPrice),direction,createdAt:at,createdPrice:3640,status:'ACTIVE'});
function check(alerts,price,offset,rows=[],stale=false){
  return evaluateDeviceAlerts({device:{alerts,enabled:true},livePrice:price,quoteAt:at+offset,nowMs:at+offset,
    recentPriceBars:rows,isStale:stale,inputs:{m5Candles:[],m15Candles:[],h1Candles:[],degraded:true}});
}
test('two alerts use the correct side, equality, gaps, duplicate samples and reconnect baseline',()=>{
  const alerts=[armed(3644),armed(3652)];
  const first=check(alerts,3644,10000);
  assert.deepEqual(first.notifications.map(n=>n.extraData.alarm_id),['3644']);
  const second=check(first.nextDevice.alerts,3656,20000);
  assert.deepEqual(second.notifications.map(n=>n.extraData.alarm_id),['3652']);
  assert.equal(check(second.nextDevice.alerts,3660,30000).notifications.length,0);
  assert.equal(check([armed(3630,'CROSS_BELOW')],3629,10000).notifications.length,1);
  for(const old of [-1000,0,180000])assert.equal(check(alerts,3670.37,old).notifications.length,0);
  assert.equal(check(alerts,3670.37,60000,[],true).notifications.length,0);
});
test('stale/partial pre-arm or conflicting bars never contribute to a touch',()=>{
  const bar={c:3642,l:3638,h:3644,tMs:at};
  const old={...bar,tMs:at-60000,h:3670.37};
  for(const rows of [[old,bar],[bar,old]]){
    const r=check([armed(3644),armed(3652)],3642,60000,rows);
    assert.deepEqual(r.notifications.map(n=>n.extraData.alarm_id),['3644']);
  }
  for(const rows of [[{...bar,is_closed:false}],[bar,{...bar,h:3660}],[{...bar,synthetic:true}],[{...bar,tMs:at-1}]]){
    assert.equal(check([armed(3644)],3642,60000,rows).notifications.length,0);
  }
});
test('Friday is the sole previous complete session across DST reopen, even without Monday prices',()=>{
  for(const time of ['2027-03-12T22:00Z','2027-03-14T20:59Z','2027-03-14T21:00Z','2027-03-15T05:00Z']){
    const t=instant(time),s=previousSession(t);
    assert.equal(s.tradingDate,'2027-03-12');
    const common={time:s.start,close_time:s.end};
    const daily=[{...common,high:110},{...common,low:90}];
    assert.equal(previousPair({at:t,daily}),null);
    const bars=Array.from({length:24},(_,i)=>({time:s.start+i*3600,high:108,low:92}));
    const pair=previousPair({at:t,daily,bars});
    assert.deepEqual([pair.high,pair.low,pair.tradingDate,pair.path],[108,92,s.tradingDate,'intraday/3600']);
    assert.equal(previousPair({at:t,daily,bars:bars.slice(0,-1)}),null);
    assert.equal(previousSession(t,['2027-03-12']).tradingDate,'2027-03-11');
  }
  for(const [date,cut] of [['2027-03-12',22],['2027-03-15',21],['2027-11-05',21],['2027-11-08',22]]){
    const t=instant(date+'T'+cut+':00Z');
    assert.equal(tradingDate(t-1),date);assert.notEqual(tradingDate(t),date);
  }
  assert.equal(dayKey(Date.parse('2027-03-12T19:00Z')),dayKey(Date.parse('2027-03-13T00:00Z')));
});
test('H4 requires all hourly bars and recovers after an unexpected gap, excluding a partial bucket',()=>{
  const end=instant('2027-03-15T12:00Z');
  const h1=Array.from({length:170},(_,i)=>({t:end+(i-168)*3600,o:2,h:3,l:1,c:2})).filter(b=>!closedHour(b.t));
  const h4=completeH4(h1,aggregateBarsByPeriod);
  const health=a=>frameHealth({m5:[],m15:[],h1,h4:a,nowMs:(end+8100)*1000}).H4;
  assert.equal(h4.at(-1).t,end-14400);
  assert.equal(health(h4).valid,true);
  assert.equal(health(h4.filter(b=>b.t!==end-28800)).gap,true);
  assert.equal(health(h4).valid,true);
});
test('calendar retains zero, pending, first actual and revisions across rotation',()=>{
  const ev=calendarRows([{title:'Nonfarm Payrolls',date:'2026-12-21T06:00Z',country:'USD',forecast:'25K'}])[0];
  const early=mergeReleases([], [{...ev,actual:'12K'}],at-1);
  assert.equal(early[0].actual,'');
  const pending=mergeReleases(early,[ev],at);
  const late=mergeReleases(pending,[{...ev,actual:0}],at+100);
  assert.equal(late[0].actual,'0');
  assert.equal(mergeReleases(late,[],at+1000)[0].actual,'0');
  const rev=mergeReleases(late,[{...ev,actual:'2K',revisionAt:new Date(at+500).toISOString()}],at+1000)[0];
  assert.deepEqual([rev.firstActual,rev.actual,rev.initialForecast,rev.revisions.length],['0','2K','25K',1]);
});
test('only one licensed, structured release with exact PCE dimensions may match',()=>{
  const e={date:'2026-12-23T13:30:00Z',series:'PCE price index',country:'USD',releaseId:'pce-11-26',
    period:'2026-11',unit:'%',frequency:'MoM',variant:'headline',adjustment:'SA'};
  const story={time:e.date,id:'1',resultLicensed:true,release:{...e,kind:'actual',value:'+0.1%',releaseAt:e.date}};
  const now=Date.parse(e.date)+200;
  assert.equal(matchPublished(e,[story],now).value,'+0.1%');
  for(const rows of [[story,story],[{...story,resultLicensed:false}],[{text:'PCE +0.4%'}],
    [{...story,release:{...story.release,series:'PCE spending',value:'+0.4%'}}]])
    assert.equal(matchPublished(e,rows,now),null);
  for(const k of ['frequency','country','period','releaseId','unit','variant','adjustment'])assert.equal(matchPublished({...e,[k]:'other'},[story],now),null);
});
test('consent, ownership, timeouts, revoked presence, privacy projection and admin authorization',async()=>{
  const store=createMemoryStore(),secret='a'.repeat(64),deviceId='local-1';
  await store.putDevice(deviceKeyFor(deviceId),{tokenHash:hashSecret(secret)});
  const env={AMY_PRESENCE_ENABLED:'1',AMY_ADMIN_ORIGIN:'https://example.invalid'};
  async function request(admin,extra={},now=at,authorize=false){
    const req={method:admin?'GET':'POST',headers:{'x-amy-device-token':secret,authorization:'Bearer test'},
      body:{consent:1,installation:'1'.repeat(36),deviceId,state:'foreground',seq:1,appVersion:'515',...extra},query:{}};
    const res={setHeader(){},status(s){this.code=s;return this},json(doc){return {code:this.code,doc}}};
    return handlePresence(req,res,admin,{env,now,store,authorize:async()=>authorize});
  }
  assert.equal((await request(true)).code,403);
  assert.equal((await request(false,{consent:0})).code,400);
  assert.equal((await request(false)).code,200);
  assert.equal((await request(false)).doc.ignored,true);
  const stats=(await request(true,{},at+1,true)).doc;
  assert.equal(stats.totals.foreground,1);
  assert.deepEqual(Object.keys(stats.rows[0]).sort(),['installation','seenAt','state','version']);
  assert.equal((await request(true,{},at+720001,true)).doc.totals.offline,1);
  assert.equal((await request(false,{state:'revoke',seq:2})).doc.removed,true);
  assert.equal((await request(true,{},at+730001,true)).doc.count,0);
});
const {calculate,rsi}=globalThis.AmyIndicatorEngine;
const pack=h=>Array.from({length:12},(_,i)=>({time:3600+300*i,high:i===11?h:100+i,low:92,open:95,close:96}));
const custom=(source,bars=pack(111))=>calculate({id:'custom',source,bars,step:300});
test('BLIND vectors never use final H1 high, custom syntax cannot import, traverse, invoke the bridge or read future samples',()=>{
  const source='let h = mtf(H1, high)\nplot(h)\nplot(close[1])';
  assert.equal(custom(source,pack(150).slice(0,4)).lines[0].values.at(-1),103);
  for(const n of [4,11,2,4])assert.deepEqual(custom(source,pack(111).slice(0,n)),custom(source,pack(150).slice(0,n)));
  assert.deepEqual(custom(source,pack(150)).lines[0].values.slice(0,11),custom(source,pack(111)).lines[0].values.slice(0,11));
  for(const h of [111,150])assert.equal(custom(source,pack(h)).lines[0].values.at(-1),h);
  for(const s of ['plot(fetch(1))','plot(close[-1])','plot(Android.token)','plot(constructor)','plot(ema(close,0))','plot(Date.now())'])
    assert.throws(()=>custom(s),/Baris 1/);
  assert.equal(custom('//\n'.repeat(12000)+'plot(ema(close,2))').lines[0].values.at(-1),96);
});
test('RSI, Fibonacci, CRT, profile, volume and full overlay catalog from visible OHLC only',()=>{
  for(const [v,y] of [[1,100],[-1,0],[0,50]])assert.equal(rsi(Array.from({length:15},(_,i)=>100+i*v),14).at(-1),y);
  const b=[110,105,101,105,108,115,119,116,115].map((close,i)=>({time:i*300,high:close+1,low:close-1,close,open:close}));
  const run=(id,bars=b,param=2)=>calculate({id,bars,param});
  const fib=run('Fibonacci').zones;
  assert.equal(fib.find(x=>x.name==='50%').lo,110);
  assert.equal(fib.find(x=>x.name==='61.8%').lo,107.64);
  assert.equal(run('CRT',[b[0],{high:112,low:109.5,close:110}],1).zones.length,2);
  assert.equal(run('CRT',[b[0],{high:112,low:108,close:110}],1).zones.length,0);
  assert.match(run('Volume').note,/tidak tersedia/);
  assert.match(run('Order Flow').note,/TPO/);
  const data=Array.from({length:260},(_,i)=>({...b[i%b.length],time:1700000000+i*300,volume:i}));
  for(const id of ['Fibonacci','CRT','SNR','SND','RSI','AMD','Volume','NeoWave','Elliott Wave','Chart Pattern','Order Flow','SMC']){
    for(const n of [4,11])assert.deepEqual(run(id,pack(111).slice(0,n)),run(id,pack(150).slice(0,n)));
    assert.ok(run(id,data).zones);
  }
});


import {navigatorWindow} from '../app/src/main/assets/apps/shared/market-time.js';
import {goldSessionDetail} from '../lib/scalper-engine/market-context.mjs';
import {sessionCountdownPill} from '../app/src/main/assets/apps/mapping/js/engine/market-session-clock.js';
test('NY display labels and boundaries agree including the London Close and the DST mismatch weeks',()=>{
  for(const [date,utc] of [['2027-03-12',15],['2027-03-15',14],['2027-11-01',14],['2027-11-08',15]]){
    const t=instant(date+'T'+utc+':00Z');
    assert.equal(navigatorWindow(t-1).id,'NY_KZ');
    assert.equal(navigatorWindow(t).label,'London Close');
    assert.equal(goldSessionDetail(t).label,sessionCountdownPill(t).label);
    assert.equal(goldSessionDetail(t+7200).isKillzone,false);
    assert.equal(navigatorWindow(t-7*3600).witaWindow,utc===14?'14:00–17:00 WITA':'15:00–18:00 WITA');
  }
});
test('real pack adapter trims a running H1 to the requested M5 cursor on rewind and reopen',async()=>{
  await import('../app/src/main/assets/apps/academy/trading-practice/assets/js/practice-core.js');
  globalThis.AmyPracticeStorage={loadHistoricalPack:async id=>{
    const h=id.endsWith('a')?111:150;
    const csv=['timestamp,open,high,low,close,volume',...pack(110).concat(pack(h)).map((r,i)=>[at/1000+(i-12)*300,r.open,r.high,r.low,r.close,1].join(','))].join('\n');
    return {meta:{symbol:'XAUUSD',timeframe:'M5',format:'csv'},blob:new Blob([csv])};
  }};
  for(const reload of [1,2]){
    delete globalThis.AmyPracticeData;
    await import('../app/src/main/assets/apps/academy/trading-practice/assets/js/data-provider.js?test='+reload);
    for(const count of [4,11,12,4]){
      for(const [name,high] of [['a',111],['b',150]]){
        const {candles}=await AmyPracticeData.getCandles({symbol:'XAUUSD',sourceId:'pack:'+name,timeframe:'H1',cursor:at/1000+(count-1)*300});
        assert.equal(candles.length,2);assert.equal(candles[1].high,count===12?high:99+count);
        assert.equal(candles[1].sourceCount,count);
        assert.equal(candles[1].volume,count);
      }
    }
  }
});

test('AMD marks the NY 20:00–00:00 window in EST and EDT; incomplete windows are not asserted',()=>{
  for(const utc of ['2026-12-21T01:00:00Z','2027-03-15T00:00:00Z','2027-11-08T01:00:00Z']){
    const t=Date.parse(utc)/1000;
    const bars=Array.from({length:49},(_,i)=>({time:t+i*300,open:101,high:102,low:100,close:101}));
    const get=b=>calculate({id:'AMD',bars:b,param:14,step:300}).zones.filter(z=>z.name==='Akumulasi');
    const z=get(bars);
    assert.equal(z.length,1);assert.deepEqual([z[0].at,z[0].lo,z[0].hi],[48,100,102]);
    assert.equal(get(bars.filter((_,i)=>i!==20)).length,0);
    assert.equal(get(bars.slice(1)).length,0);
  }
});
