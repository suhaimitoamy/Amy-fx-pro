import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const main=read('app/src/main/assets/app.js');
const activity=read('app/src/main/java/com/amyelitesuite/MainActivity.kt');
const client=read('app/src/brokerBeta/java/com/amyelitesuite/ExnessDemoClient.kt');
const beta=read('app/src/brokerBeta/java/com/amyelitesuite/ExnessDemoActivity.kt');
const gradle=read('app/build.gradle.kts');
test('Exness profile button only for native beta listener, no web credentials',()=>{
 assert.match(main,/typeof window\.AmyExnessBeta\?\.postMessage === 'function'/);
 assert.match(main,/bridge\.postMessage\('open'\)/);
 assert.match(activity,/WEB_MESSAGE_LISTENER/);
 assert.match(activity,/page\.path == "\/assets\/index\.html"/);
 assert.match(activity,/message\.data == "open"/);
 assert.match(activity,/removeWebMessageListener\(webView, "AmyExnessBeta"\)/);
 assert.doesNotMatch(main,/exnsk-[0-9a-f]{40}|BEGIN PRIVATE KEY/);
});
test('Native demo only explicit fixed GET endpoints and post-connect signer',()=>{
 assert.match(client,/\.addNetworkInterceptor/);
 assert.match(client,/request\.method != "GET" \|\| request\.body != null \|\| !allowed/);
 assert.match(client,/session\.requireActive\(\)/);
 assert.match(client,/terminalAuth\(response\.code\)/);
 assert.match(client,/code==401\|\|code==403/);
 assert.match(client,/verifiedStream\(account,a\.opt\("account_id"\),a\.opt\("is_demo"\),a\.opt\("stream_id"\)\)/);
 assert.match(client,/demo!=true/);
 assert.match(client,/\.followRedirects\(false\)\.followSslRedirects\(false\)/);
 assert.doesNotMatch(client,/newWebSocket|\.post\(|\.put\(|\.delete\(|127\.0\.0\.1/);
});
test('Private beta isolated package, no backup, secure activity, no active session after stop',()=>{
 assert.match(gradle,/applicationIdSuffix = "\.brokerbeta"/);
 assert.match(gradle,/isDebuggable = false/);
 const manifest=read('app/src/brokerBeta/AndroidManifest.xml');
 assert.match(manifest,/ExnessDemoActivity" android:exported="false"/);
 assert.match(manifest,/allowBackup="false"/);
 assert.match(beta,/FLAG_SECURE/);
 assert.match(beta,/override fun onStop\(\)\{[\s\S]*?mayKeepDraft=!isFinishing&&!isChangingConfigurations&&!busy&&session==null&&broker==null/);
 assert.match(beta,/if\(draftWindow.background\(SystemClock.elapsedRealtime\(\),mayKeepDraft\)\)\{\s*main.postDelayed\(expireDraft,ExnessDemoDraftWindow.GRACE_MS\)\s*\}else reset/);
 assert.match(beta,/override fun onStart\(\)\{[\s\S]*?draftWindow.resume\(SystemClock.elapsedRealtime\(\)\)/);
 assert.match(beta,/override fun onDestroy\(\)\{\s*reset\(/);
 assert.match(beta,/private fun reset\(message:String\)\{[\s\S]*?generation.incrementAndGet\(\);session\?\.close\(\);session=null;broker\?\.close\(\);broker=null/);
 assert.match(beta,/key.text.clear\(\);api.text.clear\(\);account.text.clear\(\);confirm.isChecked=false/);
 assert.match(beta,/isSaveEnabled=false/);
 assert.doesNotMatch(beta,/onSaveInstanceState|ViewModel|SavedStateHandle|putString|putCharSequence/);
 assert.doesNotMatch(beta,/SharedPreferences|evaluateJavascript|ClipboardManager/);
 assert.equal(JSON.parse(read('vercel.json')).git.deploymentEnabled['experiment/exness-android-native-dec30'],false);
});

test('beta disables production updater even when manual check is forced',()=>{
 const updater=read('app/src/main/assets/update-checker.js');
 assert.match(updater,/window.Android\?\.isBrokerBeta\?\.\(\) === true/);
 assert.match(updater,/if \(isBrokerBeta\(\)\) return \{ status: 'beta_disabled' \}/);
 assert.match(activity,/fun isBrokerBeta\(\): Boolean = BuildConfig\.BROKER_BETA/);
});

test('fresh beta launcher directly opens native activity, not on resume',()=>{
 assert.match(activity,/else if \(savedInstanceState == null && intent.action == Intent.ACTION_MAIN && intent.hasCategory\(Intent.CATEGORY_LAUNCHER\)\) \{\s*[^}]*openExnessBetaActivity\(\)/);
 const resume=activity.slice(activity.indexOf('override fun onResume()'),activity.indexOf('override fun onDestroy()'));
 assert.doesNotMatch(resume,/openExnessBetaActivity/);
});
