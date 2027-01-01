package com.amyelitesuite

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONObject
import java.util.concurrent.TimeUnit

class NewsSyncWorker(
    appContext: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(appContext, workerParams) {

    private val client = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .retryOnConnectionFailure(true)
        .build()

    override suspend fun doWork(): Result = withContext(Dispatchers.IO) {
        try {
            if (!NewsNotificationDispatcher.enabled(applicationContext)) return@withContext Result.success()
            // Primary: Cloudflare Worker SEA-LION (/api/news-sm) for Indonesian feedText.
            // Fallback: direct SM News fetch while Vercel (amy-fx.vercel.app) is HTTP 402.
            val payload = fetchWorkerSmNews() ?: SmNewsDirectProxy.fetchNewsPayload(30, rawOnly = true) ?: run {
                val request = Request.Builder()
                    .url(NEWS_URL)
                    .header("Accept", "application/json")
                    .build()
                client.newCall(request).execute().use { response ->
                    if (!response.isSuccessful) return@withContext Result.retry()
                    JSONObject(response.body?.string().orEmpty())
                }
            }

            if (payload.optString("backend").endsWith("_cache") || payload.optBoolean("staleFallback")) return@withContext Result.retry()
            val items = payload.optJSONArray("news") ?: return@withContext Result.success()
            if (items.length() == 0) return@withContext Result.success()

            var latestRelevant: JSONObject? = null
            var latestRelevantId = Long.MIN_VALUE
            var highestId = Long.MIN_VALUE

            for (index in 0 until items.length()) {
                val item = items.optJSONObject(index) ?: continue
                val numericId = item.optString("id").toLongOrNull()?.takeIf { it > 0 } ?: continue
                val itemSource=item.optString("source").ifBlank { payload.optString("source") }
                if (NewsNotificationDispatcher.sourceKey(itemSource,numericId.toString())!="sm") continue
                val original=item.optString("textOriginal").trim().ifBlank { item.optString("text").trim() }
                if (!NewsNotificationDispatcher.validOriginal(original)) continue
                val time=runCatching{java.time.Instant.parse(item.optString("time")).toEpochMilli()}.getOrNull()?:continue
                val now=System.currentTimeMillis()
                if (time>now) continue
                if (numericId > highestId) highestId = numericId
                if (NewsNotificationDispatcher.fresh(item.optString("time"),now) && isNewsRelevant(item)) {
                    if (latestRelevant == null || numericId > latestRelevantId) {
                        latestRelevant = item
                        latestRelevantId = numericId
                    }
                }
            }

            val prefs = applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            val storedIdStr = prefs.getString(KEY_LAST_NEWS_ID, null)

            if (storedIdStr == null) {
                val seedId = if (highestId > 0) highestId.toString() else "0"
                prefs.edit().putString(KEY_LAST_NEWS_ID, seedId).apply()
                return@withContext Result.success()
            }

            val storedId = storedIdStr.toLongOrNull() ?: 0L

            if (latestRelevant != null && latestRelevantId > storedId) {
                val original = latestRelevant.optString("textOriginal").trim().ifBlank { latestRelevant.optString("text").trim() }
                val feed = latestRelevant.optString("feedText").ifBlank { latestRelevant.optString("text") }
                if (NewsNotificationDispatcher.validOriginal(original) &&
                    NewsNotificationDispatcher.fresh(latestRelevant.optString("time"))) {
                    val title = if (latestRelevant.optString("impact").equals("high", true))
                        "🚨 Breaking News Penting XAU/USD" else "📰 Breaking News XAU/USD"
                    val outcome=NewsNotificationDispatcher.dispatch(applicationContext, "SM_News_24h", latestRelevantId.toString(),
                        title, original, feed, latestRelevant.optString("language"), latestRelevant.optString("time"))
                    if(outcome==NewsNotificationDispatcher.Outcome.RETRY)return@withContext Result.retry()
                }
            }

            if (highestId > storedId) {
                prefs.edit().putString(KEY_LAST_NEWS_ID, highestId.toString()).apply()
            }
            Result.success()
        } catch (error: kotlinx.coroutines.CancellationException) {
            throw error
        } catch (error: Exception) {
            android.util.Log.w("AmyFX-NewsWorker", "News fallback check failed", error)
            Result.retry()
        }
    }

    private fun fetchWorkerSmNews(): JSONObject? {
        return try {
            val request = Request.Builder()
                .url(WORKER_NEWS_URL)
                .header("Accept", "application/json")
                .header("Origin", "https://appassets.androidplatform.net")
                .build()
            client.newCall(request).execute().use { response ->
                if (!response.isSuccessful) return null
                val json = JSONObject(response.body?.string().orEmpty())
                val arr = json.optJSONArray("news")
                if (arr != null && arr.length() > 0 && !json.optBoolean("staleFallback")) json else null
            }
        } catch (_: Exception) {
            null
        }
    }

    private fun isNewsRelevant(item: JSONObject): Boolean {
        if (item.optBoolean("relevant", false)) return true
        val text = (item.optString("text") + " " + item.optString("textOriginal")).lowercase()
        val goldKeywords = listOf(
            "gold", "xau", "emas", "bullion", "fed", "fomc", "powell",
            "inflation", "cpi", "pce", "treasury", "yield", "dxy", "dollar",
            "dolar", "nfp", "payroll", "jobless", "claims", "war", "perang",
            "geopolit", "safe haven", "central bank", "bank sentral",
            "suku bunga", "rate cut", "rate hike", "iran", "israel", "middle east",
            "timur tengah", "oil", "minyak", "houthi", "russia", "rusia", "ukraine", "ukraina"
        )
        return goldKeywords.any { text.contains(it) }
    }

    companion object {
        const val UNIQUE_WORK_NAME = "amy_fx_news_fallback"

        private const val WORKER_NEWS_URL = "https://amy-news-translation.suhaimitoamy.workers.dev/api/news-sm?limit=30"
        private const val NEWS_URL = "https://amy-fx.vercel.app/api/news"
        private const val PREFS = "amy_news_worker"
        private const val KEY_LAST_NEWS_ID = "last_news_id"
    }
}
