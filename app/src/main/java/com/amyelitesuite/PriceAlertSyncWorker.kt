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
 * checking latest XAU/USD 1-min prices so alarms pop up even when Amy FX Pro is closed.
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
        FcmDeviceRegistrar.flushPendingSync(applicationContext)
        if (FcmDeviceRegistrar.hasAlarmEvidence(applicationContext)) return@withContext Result.success()
        if (GoldWatchService.paused(applicationContext) || !PriceAlertNativeEvaluator.hasActiveAlerts(applicationContext)) {
            return@withContext Result.success()
        }

        val nowMs = System.currentTimeMillis()
        if (!AmyFxNotificationGate.isGoldMarketOpen(nowMs) || !SessionClock.isGoldMarketOpen()) {
            scheduleNext(applicationContext, delaySeconds = 900L, chain = true)
            return@withContext Result.success()
        }

        try {
            val request = Request.Builder()
                .url(PRICE_URL)
                .header("Accept", "application/json")
                .build()

            client.newCall(request).execute().use { response ->
                if (response.isSuccessful) {
                    val payload = JSONObject(response.body?.string().orEmpty())
                    val values = payload.optJSONArray("values")
                    if (values != null && values.length() > 0) {
                        val checkedAt = System.currentTimeMillis()
                        if (rejected(payload) || !matchesMeta(payload.optJSONObject("meta"))) return@withContext Result.success()
                        val active = payload.optJSONObject("activeCandle")?.let { parseIsoUtcMillis(it.optString("datetime")) }
                        if (active == 0L || !payload.optBoolean("closedOnly", true) && active == null) return@withContext Result.success()
                        val bars = (0 until values.length()).mapNotNull { values.optJSONObject(it) }
                            .filter { !it.optBoolean("amyfxSyntheticCurrent") && !it.optBoolean("synthetic") && !rejected(it) &&
                                it.optBoolean("isClosed", true) && it.optBoolean("is_closed", true) && it.optBoolean("closed", true) &&
                                matchesMeta(it) && matchesMeta(it.optJSONObject("meta")) }
                            .mapNotNull { bar ->
                                val open = bar.optString("open").toDoubleOrNull() ?: return@mapNotNull null
                                val close = bar.optString("close").toDoubleOrNull() ?: return@mapNotNull null
                                val high = bar.optString("high").toDoubleOrNull() ?: return@mapNotNull null
                                val low = bar.optString("low").toDoubleOrNull() ?: return@mapNotNull null
                                PriceAlarmEvidence.Bar(parseIsoUtcMillis(bar.optString("datetime")), open, high, low, close)
                            }
                        for (bar in PriceAlarmEvidence.closedBars(bars, active, checkedAt)) {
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
        private const val PRICE_URL = "https://amy-fx.vercel.app/api/twelvedata?symbol=XAU/USD&interval=1min&outputsize=15"

        fun scheduleNext(context: Context, delaySeconds: Long = 60L, chain: Boolean = false) {
            if (!PriceAlertNativeEvaluator.hasActiveAlerts(context)) return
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

        fun cancel(context: Context) {
            WorkManager.getInstance(context).cancelUniqueWork(UNIQUE_WORK_NAME)
        }
    }
}
