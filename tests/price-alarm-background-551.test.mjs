import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../app/src/main/java/com/amyelitesuite/'+name+'.kt',import.meta.url),'utf8');
test('retired monitor and setup jobs cannot start foreground or network polling',()=>{
 const watch=read('GoldWatchService'),setup=read('DriverSetupSyncWorker');
 assert.doesNotMatch(watch,/startForeground|START_STICKY|OkHttp|vercel|live-price/);
 assert.match(watch,/stopSelf\(\)[\s\S]*START_NOT_STICKY/);assert.match(watch,/stopService\(Intent\(c, GoldWatchService::class.java\)\)/);
 for(const name of ['UNIQUE_WORK_NAME','NEXT_CANDLE_WORK_NAME'])assert.match(setup,new RegExp('cancelUniqueWork\\('+name+'\\)'));
 assert.doesNotMatch(setup,/enqueueUnique|GoldWatchService\.poll/);
 for(const name of ['AmyFxApplication','MainActivity','BootReceiver'])assert.match(read(name),/GoldWatchService\.ensure/);
});
test('local alarm worker checks only active alarms, cancels after last completion and never trusts stale push flags',()=>{
 const worker=read('PriceAlertSyncWorker'),evaluator=read('PriceAlertNativeEvaluator'),reg=read('FcmDeviceRegistrar');
 assert.match(worker,/if \(GoldWatchService\.paused\(context\) \|\| !PriceAlertNativeEvaluator\.hasActiveAlerts\(context\)\) cancel\(context\)/);
 assert.match(worker,/BIQUOTE_PRICE_URL = "https:\/\/biquote\.io\/api\/XAUUSD\/ohlc\?interval=1m&limit=15"/);
 assert.doesNotMatch(worker,/FcmDeviceRegistrar/);
 assert.match(evaluator,/if \(triggeredToNotify\.isNotEmpty\(\)\) PriceAlertSyncWorker\.reconcile/);
 assert.match(evaluator,/if \(updated\) PriceAlertSyncWorker\.reconcile/);
 assert.match(reg,/fun hasAlarmEvidence\(context: Context\): Boolean = false/);
 assert.match(reg,/remove\(KEY_SERVER_PUSH_READY\)\.remove\("alarm_evidence_v1"\)/);
 assert.doesNotMatch(reg,/amy-fx\.vercel\.app|fcm-register|alert-sync/);
 assert.match(reg,/LEGACY_NEWS_ENDPOINT/);
});
