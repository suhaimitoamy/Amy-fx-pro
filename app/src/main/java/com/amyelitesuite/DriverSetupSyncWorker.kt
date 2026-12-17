package com.amyelitesuite

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import androidx.work.CoroutineWorker
import androidx.work.Constraints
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
import java.util.concurrent.TimeUnit

class DriverSetupSyncWorker(
    appContext: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(appContext, workerParams) {

    private val client = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .retryOnConnectionFailure(true)
        .build()

    override suspend fun doWork(): Result = withContext(Dispatchers.IO) {
        if (!AmyFxNotificationGate.isGoldMarketOpen(System.currentTimeMillis()) || !SessionClock.isGoldMarketOpen()) {
            android.util.Log.d("AmyFX-DriverWorker", "Market closed (weekend/closure), skipping HTTP driver setup sync.")
            return@withContext Result.success()
        }
        try {
            val request = Request.Builder()
                .url(SETUPS_URL)
                .header("Accept", "application/json")
                .build()

            client.newCall(request).execute().use { response ->
                if (!response.isSuccessful) return@withContext Result.retry()

                val payload = JSONObject(response.body?.string().orEmpty())
                if (!payload.optBoolean("ok", false)) return@withContext Result.success()

                val engine = payload.optJSONObject("engine")
                val result = engine?.optJSONObject("result")
                val contextObj = payload.optJSONObject("context") ?: result?.optJSONObject("context")

                if (contextObj?.optString("session")?.trim().equals("PASAR TUTUP", ignoreCase = true)) {
                    scheduleNextCandleSync(applicationContext)
                    return@withContext Result.success()
                }

                val active = payload.optJSONArray("active")
                if (active != null && active.length() > 0) {
                    processActiveSetups(active, contextObj)
                }

                if (result != null) {
                    processMarketAlerts(result)
                }

                if (contextObj != null) {
                    val evalPrice = contextObj.optDouble("price", 0.0)
                    val recentWin = contextObj.optJSONObject("recentWindow")
                        ?: contextObj.optJSONObject("amy")?.optJSONObject("recentWindow")
                    val winHigh = recentWin?.optDouble("high", 0.0) ?: 0.0
                    val winLow = recentWin?.optDouble("low", 0.0) ?: 0.0
                    val winFromMs = (recentWin?.optLong("fromTime", 0L) ?: 0L) * 1000L
                    if (evalPrice > 0.0) {
                        PriceAlertNativeEvaluator.evaluate(
                            context = applicationContext,
                            currentPrice = evalPrice,
                            windowHigh = winHigh,
                            windowLow = winLow,
                            windowFromMs = winFromMs
                        )
                    }
                    processAssistantAlerts(contextObj, payload)
                }

                try {
                    scheduleNextCandleSync(applicationContext)
                } catch (_: Exception) {}

                Result.success()
            }
        } catch (error: Exception) {
            android.util.Log.w("AmyFX-DriverWorker", "Driver setup sync failed", error)
            Result.retry()
        }
    }

    private fun processActiveSetups(active: org.json.JSONArray, contextObj: JSONObject?) {
        // Dinonaktifkan permanen atas instruksi pengguna: setup driver mekanikal ditiadakan (anti-spam & anti-false-signal).
        return
    }

    private fun processMarketAlerts(result: JSONObject) {
        val prefs = applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val news = result.optJSONObject("news")
        if (news?.optString("status") == "NEWS_LOCK") {
            val nowMs = System.currentTimeMillis()
            val newsKey = "news_lock_" + (news.optString("note").hashCode())
            val lastNewsMs = prefs.getLong(newsKey, 0L)
            if (lastNewsMs <= 0L || nowMs - lastNewsMs >= 2L * 3600L * 1000L) {
                showDriverNotification(
                    "🛡️ Tahan Dulu: Pasar Lagi Liar",
                    news.optString("note", "Ada rilis berita USD berdampak tinggi. Menunda eksekusi."),
                    "news_lock"
                )
                prefs.edit().putLong(newsKey, nowMs).apply()
            }
        }
    }

    private fun processAssistantAlerts(contextObj: JSONObject, payload: JSONObject) {
        val now = System.currentTimeMillis()
        if (!AmyFxNotificationGate.isGoldMarketOpen(now) || !contextObj.optBoolean("fresh") ||
            contextObj.optBoolean("degraded") || payload.optBoolean("staleFallback")) return
        val map = contextObj.optJSONObject("liquidityMap") ?: return
        val decision = map.optJSONObject("decision") ?: return
        if (!decision.optBoolean("fresh") || decision.optLong("expiresAt") <= now ||
            decision.optString("news") != "SAFE") return
        val message = when (decision.optString("code")) {
            "IN_POI", "WAIT_MSS" -> {
                val side = map.optJSONObject("poi")?.optString("side").orEmpty()
                val end = decision.optJSONObject("tf")?.optJSONObject("M5")?.optLong("end") ?: 0L
                val sweep = if (ENABLE_SWEEP_ALERTS) contextObj.optJSONObject("amy")?.let {
                    resolveSweepDetails(it, side, end)
                } else null
                when {
                    sweep != null -> String.format(java.util.Locale.US,
                        "%s @ %.2f Swept! Tersapu hingga ekor %.2f. Pantau pembentukan rejection untuk potensi %s. Tunggu konfirmasi M5.",
                        sweep.name, sweep.level, sweep.extreme, side)
                    ENABLE_POI_ALERTS -> "Harga menyentuh POI. Tunggu konfirmasi M5."
                    else -> return
                }
            }
            "WAIT_RETRACEMENT" -> "M5 terkonfirmasi. Periksa area retracement di Mapping."
            "ENTRY_READY" -> {
                val review = "Periksa harga, biaya dan batas risiko di Mapping sebelum entry."
                val plan = map.optJSONObject("executionPlan")
                if (ENABLE_DOL_ALERTS && plan != null && plan.optBoolean("hasSetup") &&
                    plan.optDouble("entry") > 0.0 && plan.optDouble("swingTp") > 0.0) {
                    review + " " + computeDynamicTpString(plan.optDouble("entry"),
                        plan.optDouble("swingTp"), plan.optDouble("maxRunnerPrice", 0.0))
                } else review
            }
            else -> return
        }
        val key = decision.optString("id") + "_" + message.hashCode()
        val prefs = applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        if (prefs.getString("last_liquidity_alert", null) == key) return
        showDriverNotification("XAU/USD · Mapping M5", message, key)
        prefs.edit().putString("last_liquidity_alert", key).apply()
    }

    private fun computeDynamicTpString(entryPrice: Double, tp1Price: Double, tp2Price: Double): String {
        val tp1Pips = Math.abs(tp1Price - entryPrice) * 10.0
        val tpTargetStr = if (tp2Price > 0.0) {
            val tp2Pips = Math.abs(tp2Price - entryPrice) * 10.0
            String.format(
                java.util.Locale.US,
                "TP1: $%.2f (+%.0f Pips) | TP2: $%.2f (+%.0f Pips)",
                tp1Price, tp1Pips, tp2Price, tp2Pips
            )
        } else {
            String.format(
                java.util.Locale.US,
                "TP1: $%.2f (+%.0f Pips)",
                tp1Price, tp1Pips
            )
        }
        return tpTargetStr
    }

    private data class SweepDetails(val name: String, val level: Double, val extreme: Double)

    private fun resolveSweepDetails(amy: JSONObject, side: String, closeTime: Long): SweepDetails? {
        val trigger = amy.optJSONObject("trigger") ?: return null
        val candle = trigger.optJSONObject("candle") ?: return null
        if (closeTime <= 0L || candle.optLong("close_time") != closeTime) return null
        val levels = amy.optJSONObject("levels")
        val buy = side == "BUY"
        if (!buy && side != "SELL") return null
        val wick = candle.optDouble(if (buy) "low" else "high")
        val close = candle.optDouble("close")
        if (!wick.isFinite() || wick <= 0.0 || !close.isFinite()) return null
        val candidates = listOf(
            (if (buy) "Asia Low" else "Asia High") to levels?.optDouble(if (buy) "asiaLow" else "asiaHigh"),
            (if (buy) "PDL" else "PDH") to levels?.optDouble(if (buy) "pdl" else "pdh"),
            (if (buy) "SSL" else "BSL") to trigger.optDouble("sweptPrice")
        )
        for ((label, level) in candidates) {
            if (level == null || !level.isFinite() || level <= 0.0) continue
            if (if (buy) wick < level && close > level else wick > level && close < level) {
                return SweepDetails(label, level, wick)
            }
        }
        return null
    }

    private fun showDriverNotification(title: String, body: String, targetId: String) {
        if (!canPostNotifications()) return

        val gateKey = "driver_worker|$targetId|$title"
        if (!targetId.startsWith("poi_")) {
            if (!ENABLE_SWEEP_ALERTS && (title.contains("Swept", ignoreCase = true) || targetId.contains("SWEPT", ignoreCase = true))) {
                return
            }
            if (!ENABLE_POI_ALERTS && (title.contains("Area POI", ignoreCase = true) || targetId.contains("DI_AREA_POI", ignoreCase = true))) {
                return
            }
            if (!ENABLE_DOL_ALERTS && (title.contains("Target DOL", ignoreCase = true) || targetId.contains("TARGET_DOL", ignoreCase = true))) {
                return
            }
        }
        if (!AmyFxNotificationGate.shouldNotify(applicationContext, gateKey, System.currentTimeMillis())) {
            return
        }
        AmyFxNotificationGate.markNotified(applicationContext, gateKey, System.currentTimeMillis())

        createMarketContextChannel()
        val targetUrl = "https://appassets.androidplatform.net/assets/apps/mapping/index.html#Dashboard"
        val intent = Intent(applicationContext, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra("target_url", targetUrl)
            putExtra("amyfx_route", "Mapping")
        }
        val requestCode = (targetId + title).hashCode()
        val pendingIntent = PendingIntent.getActivity(
            applicationContext,
            requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val isAPlus = title.contains("A+", ignoreCase = true) ||
            body.contains("Grade A+", ignoreCase = true) ||
            body.contains("A+ Setup", ignoreCase = true) ||
            title.contains("Peluru Utama", ignoreCase = true) ||
            title.contains("ENTRY", ignoreCase = true) ||
            title.contains("Sentuh", ignoreCase = true) ||
            title.contains("Disentuh", ignoreCase = true) ||
            title.contains("TP1", ignoreCase = true) ||
            title.contains("TP2", ignoreCase = true) ||
            title.contains("Terkonfirmasi M5", ignoreCase = true) ||
            title.contains("Siaga di Lokasi", ignoreCase = true) ||
            title.contains("BEP", ignoreCase = true) ||
            title.contains("Lock", ignoreCase = true)
        val channelId = if (isAPlus) AmyFxApplication.GOLD_SIGNAL_CHANNEL_ID else AmyFxApplication.MARKET_CONTEXT_CHANNEL_ID

        val notification = NotificationCompat.Builder(applicationContext, channelId)
            .setSmallIcon(R.drawable.ic_stat_amy_fx)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setDefaults(NotificationCompat.DEFAULT_ALL)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .build()

        val manager = applicationContext.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        manager.notify(AmyFxNotificationGate.stableId(gateKey, requestCode), notification)
    }

    private fun createMarketContextChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val manager = applicationContext.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val channel = NotificationChannel(
            AmyFxApplication.MARKET_CONTEXT_CHANNEL_ID,
            "Amy FX Market Context",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "Perubahan struktur, area penting, dan setup driver Gold XAU/USD"
            enableVibration(true)
            enableLights(true)
            lightColor = Color.rgb(212, 175, 55)
            setShowBadge(true)
        }
        manager.createNotificationChannel(channel)

        try {
            val goldAudioAttributes = android.media.AudioAttributes.Builder()
                .setUsage(android.media.AudioAttributes.USAGE_NOTIFICATION_EVENT)
                .setContentType(android.media.AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build()
            val goldSoundUri = android.net.Uri.parse("android.resource://${applicationContext.packageName}/${R.raw.amy_gold_chime}")
            val goldChannel = NotificationChannel(
                AmyFxApplication.GOLD_SIGNAL_CHANNEL_ID,
                "Amy FX Sinyal Emas A+",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Notifikasi khusus sinyal Grade A+ dengan denting bel emas kristal"
                enableVibration(true)
                vibrationPattern = longArrayOf(0, 80, 50, 80, 50, 120)
                enableLights(true)
                lightColor = Color.rgb(255, 215, 0)
                setShowBadge(true)
                setSound(goldSoundUri, goldAudioAttributes)
            }
            manager.createNotificationChannel(goldChannel)
        } catch (_: Exception) {}
    }

    private fun canPostNotifications(): Boolean {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU ||
            ContextCompat.checkSelfPermission(applicationContext, Manifest.permission.POST_NOTIFICATIONS) ==
            PackageManager.PERMISSION_GRANTED
    }

    companion object {
        const val UNIQUE_WORK_NAME = "amy_fx_driver_setup_sync"
        const val NEXT_CANDLE_WORK_NAME = "amy_fx_driver_next_candle"
        private const val SETUPS_URL = "https://amy-fx.vercel.app/api/scalper-setups?limit=10"
        private const val PREFS = "amy_driver_worker_prefs"

        // Toggle notifikasi pembantu / struktural (dinonaktifkan sementara atas instruksi pengguna)
        private const val ENABLE_SWEEP_ALERTS = false // Nonaktifkan notifikasi SSL & BSL Swept sementara
        private const val ENABLE_POI_ALERTS = false   // Nonaktifkan notifikasi Area POI Tersentuh sementara
        private const val ENABLE_DOL_ALERTS = false   // Nonaktifkan notifikasi Target DOL Tercapai sementara

        /**
         * Menjadwalkan sinkronisasi persis 15 detik setelah setiap candle M15 selesai (:00, :15, :30, :45).
         * Mencegah keterlambatan 15-45 menit yang biasa disebabkan oleh interval PeriodicWork / Doze mode Android.
         */
        fun scheduleNextCandleSync(context: Context) {
            val nowMs = System.currentTimeMillis()
            val nowSec = nowMs / 1000
            // Boundary M15 terdekat (:00, :15, :30, :45) + 15 detik untuk memastikan feed Twelve Data sudah update
            val nextM15Sec = ((nowSec / 900) + 1) * 900 + 15
            val delayMs = Math.max(10_000L, (nextM15Sec * 1000) - nowMs)

            val request = OneTimeWorkRequestBuilder<DriverSetupSyncWorker>()
                .setInitialDelay(delayMs, TimeUnit.MILLISECONDS)
                .setConstraints(
                    Constraints.Builder()
                        .setRequiredNetworkType(NetworkType.CONNECTED)
                        .build()
                )
                .build()

            WorkManager.getInstance(context).enqueueUniqueWork(
                NEXT_CANDLE_WORK_NAME,
                ExistingWorkPolicy.REPLACE,
                request
            )
            android.util.Log.d("AmyFX-DriverWorker", "Scheduled next candle sync in ${delayMs / 1000}s (at epoch $nextM15Sec)")
        }
    }
}
