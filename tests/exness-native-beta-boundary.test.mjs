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
 assert.match(gradle,/applicationIdSuffix = "\.brokerbetafinal"/);
 assert.match(gradle,/isDebuggable = false/);
 const manifest=read('app/src/brokerBeta/AndroidManifest.xml');
 assert.match(manifest,/ExnessPilotActivity" android:exported="false"/);
 assert.match(manifest,/allowBackup="false"/);
 assert.match(beta,/FLAG_SECURE/);
 assert.match(beta,/override fun onStop\(\)\{[\s\S]*?mayKeepDraft=!isFinishing&&!isChangingConfigurations&&!busy&&session==null&&broker==null/);
 assert.match(beta,/if\(draftWindow.background\(SystemClock.elapsedRealtime\(\),mayKeepDraft\)\)\{\s*main.postDelayed\(expireDraft,ExnessDemoDraftWindow.GRACE_MS\)\s*\}else reset/);
 assert.match(beta,/override fun onStart\(\)\{[\s\S]*?draftWindow.resume\(SystemClock.elapsedRealtime\(\)\)/);
 assert.match(beta,/override fun onDestroy\(\)\{\s*reset\(/);
 assert.match(beta,/private fun clearSession\(\)\{[\s\S]*?generation.incrementAndGet\(\);session\?\.close\(\);session=null[\s\S]*?val old=broker;broker=null;old[\s\S]*?stale\?\.cancelSession\(\)/);
 assert.match(beta,/private fun clearPrivateKey\(\)\{if\(::key.isInitialized\)key.text.clear\(\)\}/);
 assert.match(beta,/private fun reset\(message:String\)\{[\s\S]*?clearSession\(\);clearPrivateKey\(\)[\s\S]*?api.text.clear\(\);account.text.clear\(\);confirm.isChecked=false/);
 assert.match(beta,/isSaveEnabled=false/);
 assert.doesNotMatch(beta,/onSaveInstanceState|ViewModel|SavedStateHandle|putString|putCharSequence/);
 assert.doesNotMatch(beta,/SharedPreferences|evaluateJavascript/);
 assert.equal((beta.match(/setPrimaryClip\(/g)||[]).length,1);
 assert.match(beta,/setPrimaryClip\(ClipData.newPlainText\("Kode kendala",d.code\)\)/);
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

test('connection form discloses safe progress and failure without clearing retry fields',()=>{
 const connect=beta.slice(beta.indexOf('private fun connect(){'),beta.indexOf('private fun <T> fetch'));
 assert.match(connect,/if\(busy\|\|!connectButton.isEnabled/);
 assert.match(connect,/clearSession\(\);clearPrivateKey\(\)/);
 assert.match(connect,/busy=true;setFormEnabled\(false\)/);
 assert.match(connect,/hideSoftInputFromWindow/);
 assert.match(connect,/showFormFeedback\(ExnessConnectStage.KEY.label,working=true,reveal=true\)/);
 assert.match(connect,/connected.connect \{ reached ->[\s\S]*?epoch==generation.get\(\)&&next.isActive\(\)&&!isDestroyed/);
 assert.match(connect,/ExnessConnectDiagnostic.from\(stage,e\)/);
 assert.match(connect,/showFormFeedback\(failure.message\+" Masukkan kembali private key sebelum mencoba lagi.",failure=failure,reveal=true\)/);
 assert.doesNotMatch(connect,/reset\(|account.text.clear|api.text.clear|confirm.isChecked=false/);
 assert.match(beta,/form.addView\(connectButton\)[\s\S]*?form.addView\(loading[\s\S]*?form.addView\(formFeedback\)/);
 assert.match(beta,/requestRectangleOnScreen/);
 assert.match(beta,/host=spinner\(listOf\("https:\/\/api.exness.com","https:\/\/api.exness-api.com"\)\).apply\{setSelection\(1\)\}/);
 for(const name of ['DISCOVERY','ACCOUNT','LIMITS','INSTRUMENT','SNAPSHOT']) assert.match(client,new RegExp('onStage\\(ExnessConnectStage\\.'+name+'\\)'));
});
test('server pairing beta contains no broker credential input and separates user-confirmed demo from strict read-only routes',()=>{
 const pilot=read('app/src/brokerBeta/java/com/amyelitesuite/ExnessPilotActivity.kt');
 const transport=read('app/src/brokerBeta/java/com/amyelitesuite/ExnessPilotDeviceClient.kt');
 assert.match(activity,/com\.amyelitesuite\.ExnessPilotActivity/);
 assert.match(pilot,/FLAG_SECURE/);
 assert.match(pilot,/code\.text\.clear\(\)/);
 assert.match(pilot,/client\.pair\(value\)/);
 assert.match(pilot,/client\.quote\(\)/);
 assert.match(transport,/KeyStore\.getInstance\("AndroidKeyStore"\)/);
 assert.match(transport,/result\.opt\("isDemo"\)==true&&result\.opt\("tradeEnabled"\)==false/);
 assert.match(transport,/setOf\("\/device\/pair","\/device\/challenge","\/demo\/overview","\/demo\/quote","\/demo\/capabilities"/);
 assert.doesNotMatch(pilot,/private\.pem|exnsk-|API Key ID/);
 assert.doesNotMatch(transport,/EXN-SIGN|exnsk-/);
 assert.match(transport,/setUserAuthenticationParameters\(0,KeyProperties.AUTH_BIOMETRIC_STRONG or KeyProperties.AUTH_DEVICE_CREDENTIAL\)/);
 assert.match(transport,/put\("confirmationPublicKey"/);
 assert.match(transport,/put\("bodyHash",hash\)/);
 assert.match(pilot,/BiometricPrompt.CryptoObject\(signature\)/);
 assert.match(pilot,/client.confirm\(intent.getString\("id"\),signed\)\{foreground&&generation==epoch\}/);
 assert.match(pilot,/auth\?\.cancel\(\)/);
});
test('only Beta gets the private signer version code and CI retains unsigned APK',()=>{
 assert.match(gradle,/onVariants\(selector\(\)\.withBuildType\("brokerBeta"\)\)/);
 assert.match(gradle,/versionCode\.set\(950555\)/);
 const cfg=gradle.slice(gradle.indexOf('create("brokerBeta")'),gradle.indexOf("compileOptions"));
 assert.match(cfg,/signingConfig = null/);
 const workflow=read('.github/workflows/build-debug.yml');
 assert.match(workflow,/Amy-FX-Pro-Exness-Beta-UNSIGNED\.apk/);
 assert.match(workflow,/Unexpected signed Beta artifact/);
});
