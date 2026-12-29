package com.amyelitesuite

import android.content.Context
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONObject
import java.time.Instant
import java.util.concurrent.TimeUnit

/**
 * Lightweight background worker that runs only while at least one Custom Price Alarm is ACTIVE,
 * checking closed XAU/USD 1-min prices when Android schedules work (not an exact timer).
 */
class PriceAlertSyncWorker(
    appContext: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(appContext, workerParams) {

    private val client = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(12, TimeUnit.SECONDS)
        .retryOnConnectionFailure(true)
        .build()

    override suspend fun doWork(): Result = withContext(Dispatchers.IO) {
        if (GoldWatchService.paused(applicationContext) || !PriceAlertNativeEvaluator.hasActiveAlerts(applicationContext)) {
            return@withContext Result.success()
        }

        val nowMs = System.currentTimeMillis()
        if (!AmyFxNotificationGate.isGoldMarketOpen(nowMs) || !SessionClock.isGoldMarketOpen()) {
            scheduleNext(applicationContext, delaySeconds = 900L, chain = true)
            return@withContext Result.success()
        }

        try {
            // Direct Biquote 1m OHLC check (Vercel /api/twelvedata is HTTP 402 until 27 Jan 2027).
            val request = Request.Builder()
                .url(BIQUOTE_PRICE_URL)
                .header("Accept", "application/json")
                .build()

            client.newCall(request).execute().use { response ->
                if (response.isSuccessful) {
                    val payload = JSONObject(response.body?.string().orEmpty())
                    val symbolOk = payload.optString("symbol").replace("/", "").equals("XAUUSD", ignoreCase = true)
                    val intervalOk = payload.optString("interval").equals("1m", ignoreCase = true)
                    val rawBars = payload.optJSONArray("bars")
                    if (symbolOk && intervalOk && rawBars != null && rawBars.length() > 0 && !rejected(payload)) {
                        val checkedAt = System.currentTimeMillis()
                        var activeOpenMs: Long? = null
                        val closed = mutableListOf<PriceAlarmEvidence.Bar>()
                        for (i in 0 until rawBars.length()) {
                            val item = rawBars.optJSONObject(i) ?: continue
                            if (item.optBoolean("synthetic") || item.optBoolean("amyfxSyntheticCurrent") || rejected(item)) continue
                            val openMs = parseIsoUtcMillis(item.optString("openTime"))
                            if (openMs <= 0L) continue
                            if (item.optBoolean("isOpen", false)) {
                                activeOpenMs = openMs
                                continue
                            }
                            if (!item.has("isOpen")) continue
                            val open = item.optDouble("open", Double.NaN)
                            val close = item.optDouble("close", Double.NaN)
                            val high = item.optDouble("high", Double.NaN)
                            val low = item.optDouble("low", Double.NaN)
                            closed.add(PriceAlarmEvidence.Bar(openMs, open, high, low, close))
                        }
                        for (bar in PriceAlarmEvidence.closedBars(closed, activeOpenMs, checkedAt)) {
                            PriceAlertNativeEvaluator.evaluate(
                                context = applicationContext,
                                currentPrice = bar.close,
                                windowHigh = bar.high,
                                windowLow = bar.low,
                                windowFromMs = bar.openMs,
                                nowMs = checkedAt,
                                sampleMs = bar.openMs + 60000L
                            )
                        }
                    }
                }
            }
        } catch (error: Exception) {
            android.util.Log.w("AmyFX-PriceAlertWorker", "Background price alert check failed", error)
        } finally {
            if (PriceAlertNativeEvaluator.hasActiveAlerts(applicationContext)) {
                scheduleNext(applicationContext, delaySeconds = 60L, chain = true)
            }
        }

        Result.success()
    }

    private fun rejected(row: JSONObject): Boolean = row.optBoolean("staleFallback") || row.optBoolean("degraded") ||
        Regex("stale|offline|degraded", RegexOption.IGNORE_CASE).containsMatchIn(row.optString("source") + " " + row.optString("amyfxCacheState"))

    private fun matchesMeta(meta: JSONObject?): Boolean =
        meta?.optString("interval", "1min")?.let { it == "1min" } != false &&
            meta?.optString("symbol", "XAU/USD")?.replace("/", "")?.let { it == "XAUUSD" } != false

    private fun parseIsoUtcMillis(raw: String?): Long {
        val text = raw?.trim().orEmpty()
        if (text.isEmpty()) return 0L
        return try {
            val normalized = if (text.endsWith("Z") || Regex("[+-][0-9]{2}:?[0-9]{2}$").containsMatchIn(text)) {
                text.replace(" ", "T")
            } else {
                "${text.replace(" ", "T")}Z"
            }
            Instant.parse(normalized).toEpochMilli()
        } catch (_: Exception) {
            0L
        }
    }

    companion object {
        const val UNIQUE_WORK_NAME = "amy_fx_price_alert_monitor"
        private const val BIQUOTE_PRICE_URL = "https://biquote.io/api/XAUUSD/ohlc?interval=1m&limit=15"

        @Synchronized fun reconcile(context: Context, delaySeconds: Long = 30L) {
            if (GoldWatchService.paused(context) || !PriceAlertNativeEvaluator.hasActiveAlerts(context)) cancel(context)
            else scheduleNext(context, delaySeconds)
        }

        @Synchronized fun scheduleNext(context: Context, delaySeconds: Long = 60L, chain: Boolean = false) {
            if (GoldWatchService.paused(context) || !PriceAlertNativeEvaluator.hasActiveAlerts(context)) return
            val request = OneTimeWorkRequestBuilder<PriceAlertSyncWorker>()
                .setInitialDelay(delaySeconds.coerceAtLeast(15L), TimeUnit.SECONDS)
                .setConstraints(
                    Constraints.Builder()
                        .setRequiredNetworkType(NetworkType.CONNECTED)
                        .build()
                )
                .build()

            WorkManager.getInstance(context).enqueueUniqueWork(
                UNIQUE_WORK_NAME,
                if (chain) ExistingWorkPolicy.APPEND_OR_REPLACE else ExistingWorkPolicy.KEEP,
                request
            )
        }

        @Synchronized fun cancel(context: Context) {
            WorkManager.getInstance(context).cancelUniqueWork(UNIQUE_WORK_NAME)
        }
    }
}
