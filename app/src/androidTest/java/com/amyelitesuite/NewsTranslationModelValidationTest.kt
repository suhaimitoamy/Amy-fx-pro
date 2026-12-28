package com.amyelitesuite

import android.annotation.SuppressLint
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import com.google.android.gms.tasks.Tasks
import com.google.mlkit.common.model.DownloadConditions
import com.google.mlkit.nl.translate.TranslateLanguage
import com.google.mlkit.nl.translate.Translation
import com.google.mlkit.nl.translate.Translator
import com.google.mlkit.nl.translate.TranslatorOptions
import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Assume.assumeNoException
import org.junit.Test
import org.junit.runner.RunWith
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicReference

/** Synthetic-only. Use the production JS validator and real ML Kit in an isolated WebView. */
@RunWith(AndroidJUnit4::class)
class NewsTranslationModelValidationTest {
    class ModelFixture(private val model: Translator, private val done: CountDownLatch,
                       private val result: AtomicReference<String>) {
        @JavascriptInterface
        fun translate(text: String): String =
            Tasks.await(model.translate(text), 10, TimeUnit.SECONDS)

        @JavascriptInterface
        fun finish(json: String) {
            result.set(json)
            done.countDown()
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Test
    fun realModelUsesProductionFinancialValidationAndSegmentFallback() {
        val opts = TranslatorOptions.Builder()
            .setSourceLanguage(TranslateLanguage.ENGLISH)
            .setTargetLanguage(TranslateLanguage.INDONESIAN).build()
        val model = Translation.getClient(opts)
        val instrumentation = InstrumentationRegistry.getInstrumentation()
        val context = instrumentation.targetContext
        var web: WebView? = null
        try {
            try {
                Tasks.await(model.downloadModelIfNeeded(DownloadConditions.Builder().requireWifi().build()), 150, TimeUnit.SECONDS)
            } catch (e: Exception) {
                assumeNoException("Official model download not available on emulator", e)
                return
            }
            val plain = "Gold prices rise after economic data."
            val actual = Tasks.await(model.translate(plain), 30, TimeUnit.SECONDS).trim()
            assertNotEquals(plain, actual)
            assertTrue(Regex("(?i)\\b(?:emas|harga|naik|meningkat|menguat)\\b").containsMatchIn(actual))
            val source = context.assets.open("apps/market-intel/news-translation.js")
                .bufferedReader().use { it.readText() }.replace(Regex("(?m)^export "), "")
            val script = source + """
                ;(async()=>{
                  const run=async original=>{
                    let calls=0;
                    const result=await translateFinancialHeadline(original,async text=>{calls++;return Fixture.translate(text);});
                    return {original,result,calls,safe:result===null||validateDirectTranslation(original,result)===result};
                  };
                  const samples=[
                    'Gold rises +0.3% and XAU/USD falls -15 bps.',
                    'CPI rises +0.2%.',
                    'NFP does not rise: −0.2% and -15 basis points; XAU/USD falls.',
                    'FOMC keeps rates unchanged.'
                  ];
                  const outputs=[];
                  for(const original of samples) outputs.push(await run(original));
                  let segments=0;
                  const simple='Gold rises +0.3%';
                  const forced=await translateFinancialHeadline(simple,async text=>{
                    if(text===simple)return 'Emas naik 999%';
                    segments++;return Fixture.translate(text);
                  });
                  Fixture.finish(JSON.stringify({outputs,forced,segments,forcedSafe:forced!==null&&validateDirectTranslation(simple,forced)===forced}));
                })().catch(error=>Fixture.finish(JSON.stringify({error:String(error)})));
            """.trimIndent()
            val done = CountDownLatch(1)
            val result = AtomicReference<String>("")
            instrumentation.runOnMainSync {
                web = WebView(context).apply {
                    settings.javaScriptEnabled = true
                    addJavascriptInterface(ModelFixture(model, done, result), "Fixture")
                    webViewClient = object: WebViewClient() {
                        override fun onPageFinished(view: WebView, url: String) {
                            view.evaluateJavascript(script, null)
                        }
                    }
                    loadDataWithBaseURL(null, "<html><body>synthetic validation</body></html>", "text/html", "UTF-8", null)
                }
            }
            assertTrue("Production validator did not return", done.await(120, TimeUnit.SECONDS))
            val outcome = JSONObject(result.get())
            assertFalse(outcome.optString("error"), outcome.has("error"))
            val outputs = outcome.getJSONArray("outputs")
            var accepted = 0
            for (i in 0 until outputs.length()) {
                val row = outputs.getJSONObject(i)
                assertTrue("Unsafe financial translation accepted", row.getBoolean("safe"))
                assertTrue("Exceeded per-title call bound", row.getInt("calls") <= 7)
                if (!row.isNull("result")) accepted++
            }
            assertTrue("No financial sample could be translated safely", accepted > 0)
            assertTrue("Real model did not produce safe segment fallback", outcome.getBoolean("forcedSafe"))
            assertEquals(1, outcome.getInt("segments"))
            android.util.Log.i("AmyNewsValidation", "SYNTHETIC_MODEL_FINANCIAL_PASS accepted=$accepted/${outputs.length()} segments=1")
        } finally {
            instrumentation.runOnMainSync { web?.destroy() }
            model.close()
        }
    }
}
