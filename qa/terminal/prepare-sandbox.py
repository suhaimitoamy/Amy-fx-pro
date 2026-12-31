"""Transform ONLY an isolated CI checkout under RUNNER_TEMP; never release or connect."""
import os, sys
from pathlib import Path

root=Path(sys.argv[1]).resolve(); version=int(sys.argv[2]); fixture=Path(__file__).parent/'fixtures'/'ExnessUxFixture.kt'
temp=Path(os.environ['RUNNER_TEMP']).resolve()
if not root.is_relative_to(temp) or root==temp or version not in (950554,950555): raise SystemExit('Wrong sandbox root or test version')

def replace_once(path,old,new):
    s=path.read_text();
    if s.count(old)!=1: raise SystemExit(f'Unexpected sandbox source: {path.name}')
    path.write_text(s.replace(old,new,1))

def replace_region(path,start,end,new):
    s=path.read_text(); a=s.index(start); b=s.index(end,a); path.write_text(s[:a]+new+'\n'+s[b:])

gradle=root/'app/build.gradle.kts'
# The pinned baseline and current candidate use different delivery IDs.
# Both disposable fixtures retain the exact same isolated test application ID.
suffix,label,source_version=('.brokerbeta','Amy FX Pro · Exness Beta',950554) if version==950554 else ('.brokerbetafinal','Amy FX Pro · Exness Beta Final',950555)
replace_once(gradle,f'applicationIdSuffix = "{suffix}"','applicationIdSuffix = ".brokerbeta.uitest"')
replace_once(gradle,f'manifestPlaceholders["appLabel"] = "{label}"','manifestPlaceholders["appLabel"] = "FIXTURE DEMO · Exness UI TEST"')
replace_once(gradle,'isDebuggable = false','isDebuggable = true')
replace_once(gradle,'abiFilters += listOf("arm64-v8a", "armeabi-v7a")','abiFilters += listOf("arm64-v8a", "armeabi-v7a", "x86_64")')
replace_once(gradle,f'it.versionCode.set({source_version})',f'it.versionCode.set({version})')
manifest=root/'app/src/brokerBeta/AndroidManifest.xml'
replace_once(manifest,'    <uses-permission android:name="android.permission.USE_BIOMETRIC" />','    <uses-permission android:name="android.permission.USE_BIOMETRIC" />\n    <uses-permission android:name="android.permission.INTERNET" tools:node="remove" />')
# Isolate the regular Beranda live network bridge in this sandbox only.
bridge = root / 'app/src/main/java/com/amyelitesuite' / 'TwelveDataPriceBridge.kt'
replace_once(
    bridge,
    '    @JavascriptInterface @Synchronized fun connect(): Boolean {\n'
    '        if (closed) return false',
    '''    @JavascriptInterface @Synchronized fun connect(): Boolean {
        if (appContext.packageName ==
            "com.amyelitesuite.learningpreview.brokerbeta.uitest") {
            check(BuildConfig.BROKER_BETA)
            check(appContext.checkSelfPermission(
                android.Manifest.permission.INTERNET
            ) == android.content.pm.PackageManager.PERMISSION_DENIED)
            android.util.Log.i("ExnessUxFixture", "HOME_FEED_SUPPRESSED")
            return false
        }
        if (closed) return false'''
)
source=root/'app/src/brokerBeta/java/com/amyelitesuite'; client=source/'ExnessPilotDeviceClient.kt'; activity=source/'ExnessPilotActivity.kt'
replace_once(
    activity,
    'code=EditText(this).apply{hint=',
    'code=EditText(this).apply{'
    'contentDescription="FIXTURE_PAIRING_CODE";'
    'importantForAccessibility='
    'View.IMPORTANT_FOR_ACCESSIBILITY_YES;hint='
)
# Eliminate the network client, including its hostname, from the compiled sandbox class.
replace_region(client,'    private val http=','    private fun key() :','''    private fun request(path:String,json:JSONObject):JSONObject {
        check(context.packageName.endsWith(".brokerbeta.uitest"))
        check(context.checkSelfPermission(android.Manifest.permission.INTERNET)==android.content.pm.PackageManager.PERMISSION_DENIED)
        return ExnessUxFixture.reply(context,path,json)
    }''')
replace_once(client,'if(Build.VERSION.SDK_INT<30||!context.getSystemService(KeyguardManager::class.java).isDeviceSecure)return null','if(Build.VERSION.SDK_INT<30)return null')
replace_once(client,'.setUserAuthenticationRequired(true)\n                    .setUserAuthenticationParameters(0,KeyProperties.AUTH_BIOMETRIC_STRONG or KeyProperties.AUTH_DEVICE_CREDENTIAL)','')
replace_once(activity,'        window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)','        check(packageName.endsWith(".brokerbeta.uitest"))')
replace_once(activity,'root.addView(status)','root.addView(label("FIXTURE DEMO · OFFLINE",12f));root.addView(status)')
replace_region(activity,'    private fun authenticate(intent:JSONObject){','    private fun refreshOrder(id:String){','''    private fun authenticate(intent:JSONObject){
        // This method exists only in the permission-free, disposable fixture copy.
        check(packageName.endsWith(".brokerbeta.uitest"))
        val closing=intent.optString("kind")=="close";val epoch=generation
        val signed=runCatching{val sig=client.confirmationSignature();if(closing)client.signCloseConfirmation(intent,sig)else client.signConfirmation(intent,sig)}.getOrElse{status.text="FIXTURE signature failed";return}
        runTask("FIXTURE konfirmasi sintetis…",{state->paintOrder(state)},{_->tradeEnabled=false;unresolved=true;capabilitiesKnown=false;status.text="FIXTURE hasil belum diketahui"}){
            if(closing)client.confirmClose(intent.getString("id"),signed){foreground&&generation==epoch}else client.confirm(intent.getString("id"),signed){foreground&&generation==epoch}
        }
    }''')
(source/'ExnessUxFixture.kt').write_text(fixture.read_text())
if 'http.newCall' in client.read_text() or 'workers.dev' in client.read_text(): raise SystemExit('Network client still present')
print(f'Prepared isolated offline fixture {version}')
