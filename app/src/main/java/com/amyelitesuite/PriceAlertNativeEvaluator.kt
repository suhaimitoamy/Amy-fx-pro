package com.amyelitesuite

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.media.AudioAttributes
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import org.json.JSONArray
import org.json.JSONObject
import java.util.Locale

/**
 * Native background & cross-screen evaluator for user-created Custom Price Alarms
 * (`amyfx_custom_price_alerts`), ensuring pop-up notifications still fire when Amy FX Pro
 * is minimized, closed, or on another module.
 */
object PriceAlertNativeEvaluator {
    private const val PREFS = "amy_custom_price_alerts_native"
    private const val KEY_ALERTS_JSON = "alerts_json"
    const val CHANNEL_ID = "amy_price_alarm_v1"

    private val lock = Any()

    fun canNotify(context: Context): Boolean {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return false
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (Build.VERSION.SDK_INT >= 24 && !manager.areNotificationsEnabled()) return false
        return Build.VERSION.SDK_INT < 26 || manager.getNotificationChannel(CHANNEL_ID)?.importance != NotificationManager.IMPORTANCE_NONE
    }

    fun markTriggeredFromServer(context: Context, data: Map<String, String>): Boolean {
        val now = System.currentTimeMillis()
        val expiry = data["expires_at"]?.toLongOrNull() ?: return false
        val created = data["alarm_created_at"]?.toLongOrNull() ?: return false
        val sample = data["alarm_sample_at"]?.toLongOrNull() ?: return false
        val from = data["alarm_window_from"]?.toLongOrNull() ?: return false
        val price = data["alarm_price"]?.toDoubleOrNull() ?: return false
        val target = data["alarm_target"]?.toDoubleOrNull() ?: return false
        val high = data["alarm_high"]?.toDoubleOrNull() ?: return false
        val low = data["alarm_low"]?.toDoubleOrNull() ?: return false
        val direction = data["alarm_direction"] ?: return false
        if (GoldWatchService.paused(context) || !PriceAlarmEvidence.remoteWindowAllowed(canNotify(context),
                AmyFxNotificationGate.isGoldMarketOpen(now) && AmyFxNotificationGate.isGoldMarketOpen(from) && AmyFxNotificationGate.isGoldMarketOpen(sample - 1),
                now, expiry, created, from, sample, price, target, high, low, direction)) return false
        return markTriggeredSilently(context, data["alarm_id"] ?: return false, created, now, price, target, direction, sample, notify = true)
    }

    fun syncAlerts(context: Context, alertsJson: String?) {
        val appContext = context.applicationContext
        val safeJson = try {
            val raw = alertsJson?.trim().orEmpty()
            if (raw.isEmpty()) "[]" else JSONArray(raw).toString()
        } catch (_: Exception) {
            "[]"
        }
        synchronized(lock) {
            val prefs = appContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            val incoming = JSONArray(safeJson)
            val old = JSONArray(getAlertsJson(appContext))
            val byId = (0 until old.length()).mapNotNull { old.optJSONObject(it) }.associateBy { it.optString("id") }
            for (i in 0 until incoming.length()) {
                val item = incoming.optJSONObject(i) ?: continue
                val prev = byId[item.optString("id")] ?: continue
                if (prev.optLong("createdAt") != item.optLong("createdAt")) continue
                if (prev.optDouble("targetPrice", -1.0) != item.optDouble("targetPrice", -2.0)) continue
                if (prev.optString("direction") != item.optString("direction")) continue
                if (prev.optString("status") == "TRIGGERED") incoming.put(i, prev)
                else if (prev.has("sampleAt") && prev.optLong("sampleAt") >= item.optLong("sampleAt")) {
                    item.put("sampleAt", prev.optLong("sampleAt"))
                    item.put("lastCheckedPrice", prev.optDouble("lastCheckedPrice", 0.0))
                    item.put("baselinePending", prev.optBoolean("baselinePending"))
                }
            }
            prefs.edit()
                .putString(KEY_ALERTS_JSON, incoming.toString())
                .commit()
            FcmDeviceRegistrar.syncAlerts(appContext, incoming.toString())
        }
        PriceAlertSyncWorker.reconcile(appContext, delaySeconds = 45L)
    }

    fun markTriggeredSilently(context: Context, alertId: String, createdAt: Long, triggeredAt: Long, price: Double, target: Double, direction: String, sampleMs: Long, notify: Boolean = false): Boolean {
        if (FcmAlarmClient.enabled && !canNotify(context)) return false
        if (alertId.isBlank() || createdAt <= 0L || sampleMs <= createdAt ||
            triggeredAt - sampleMs !in -5000L..900000L || !price.isFinite() || price <= 0) return false
        val appContext = context.applicationContext
        var triggered: JSONObject? = null
        val updated = synchronized(lock) {
            if (FcmAlarmClient.enabled && !canNotify(appContext)) return false
            val prefs = appContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            val arr = runCatching { JSONArray(prefs.getString(KEY_ALERTS_JSON, "[]") ?: "[]") }.getOrElse { JSONArray() }
            var changed = false
            for (i in 0 until arr.length()) {
                val item = arr.optJSONObject(i) ?: continue
                if (item.optString("id") != alertId) continue
                if (createdAt > 0L && item.optLong("createdAt") != createdAt) continue
                if (item.optString("status") != "ACTIVE" || item.optDouble("targetPrice") != target ||
                    item.optString("direction") != direction) continue
                item.put("status", "TRIGGERED")
                item.put("triggeredAt", if (triggeredAt > 0L) triggeredAt else System.currentTimeMillis())
                if (price.isFinite() && price > 0.0) item.put("lastCheckedPrice", price)
                triggered = JSONObject(item.toString())
                changed = true
            }
            changed && prefs.edit().putString(KEY_ALERTS_JSON, arr.toString()).commit()
        }
        if (updated) {
            if (notify) triggered?.let { showAlarmNotification(appContext, it, price) }
            if (FcmAlarmClient.enabled) FcmDeviceRegistrar.syncAlerts(appContext, getAlertsJson(appContext))
        }
        if (updated) PriceAlertSyncWorker.reconcile(appContext)
        return updated
    }

    fun getAlertsJson(context: Context): String {
        val appContext = context.applicationContext
        synchronized(lock) {
            return appContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .getString(KEY_ALERTS_JSON, "[]")
                ?.takeIf { it.isNotBlank() }
                ?: "[]"
        }
    }

    fun hasActiveAlerts(context: Context): Boolean {
        val arr = try {
            JSONArray(getAlertsJson(context))
        } catch (_: Exception) {
            return false
        }
        for (i in 0 until arr.length()) {
            val obj = arr.optJSONObject(i) ?: continue
            if (obj.optString("status", "") == "ACTIVE" && obj.optDouble("targetPrice", 0.0) > 0.0) {
                return true
            }
        }
        return false
    }

    fun evaluate(
        context: Context,
        currentPrice: Double,
        windowHigh: Double = 0.0,
        windowLow: Double = 0.0,
        windowFromMs: Long = 0L,
        nowMs: Long = System.currentTimeMillis(),
        directId: String? = null,
        directCreated: Long = 0L,
        sampleMs: Long = nowMs
    ): Boolean {
        if (GoldWatchService.paused(context) || (FcmAlarmClient.enabled && !canNotify(context)) || !currentPrice.isFinite() || currentPrice <= 0.0) return false
        if (!AmyFxNotificationGate.isGoldMarketOpen(nowMs)) return false

        val appContext = context.applicationContext
        val triggeredToNotify = mutableListOf<JSONObject>()
        var changed = false

        synchronized(lock) {
            if (FcmAlarmClient.enabled && !canNotify(appContext)) return false
            val prefs = appContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            val raw = prefs.getString(KEY_ALERTS_JSON, "[]").orEmpty()
            val arr = try {
                if (raw.isBlank()) JSONArray() else JSONArray(raw)
            } catch (_: Exception) {
                JSONArray()
            }
            if (arr.length() == 0) return false

            for (i in 0 until arr.length()) {
                val alert = arr.optJSONObject(i) ?: continue
                if (alert.optString("status", "") != "ACTIVE") continue
                val target = alert.optDouble("targetPrice", 0.0)
                if (!target.isFinite() || target <= 0.0) continue

                val direction = alert.optString("direction", "CROSS_ABOVE")
                val createdAt = alert.optLong("createdAt", 0L)
                if (directId != null && (alert.optString("id") != directId || createdAt != directCreated)) continue
                val previousAt = maxOf(createdAt, alert.optLong("sampleAt"))
                if (createdAt <= 0L || sampleMs <= previousAt || sampleMs > nowMs + 5000L ||
                    nowMs - sampleMs > (if (windowFromMs > 0L) 900000L else 90000L)) continue
                if (windowFromMs > 0L && !PriceAlarmEvidence.validWindow(windowFromMs, sampleMs, nowMs,
                        previousAt, currentPrice, windowHigh, windowLow)) continue
                val baselinePending = alert.optBoolean("baselinePending")
                alert.put("baselinePending", false)
                alert.put("sampleAt", maxOf(sampleMs,alert.optLong("sampleAt")))
                changed = true
                val lastChecked = alert.optDouble("lastCheckedPrice", 0.0)
                val createdPrice = alert.optDouble("createdPrice", 0.0)
                val prev = when {
                    lastChecked.isFinite() && lastChecked > 0.0 -> lastChecked
                    createdPrice.isFinite() && createdPrice > 0.0 -> createdPrice
                    else -> null
                }

                val checkHigh = if (windowFromMs > 0L) windowHigh else currentPrice
                val checkLow = if (windowFromMs > 0L) windowLow else currentPrice
                val isTriggered = PriceAlarmEvidence.crosses(prev, target, direction, baselinePending,
                    previousAt, sampleMs, windowFromMs, checkHigh, checkLow)

                if (lastChecked != currentPrice) {
                    alert.put("lastCheckedPrice", currentPrice)
                    changed = true
                }

                if (isTriggered) {
                    alert.put("status", "TRIGGERED")
                    alert.put("triggeredAt", nowMs)
                    changed = true
                    triggeredToNotify.add(JSONObject(alert.toString()))
                }
            }

            if (changed && !prefs.edit().putString(KEY_ALERTS_JSON, arr.toString()).commit()) return false
        }

        for (alert in triggeredToNotify) {
            showAlarmNotification(appContext, alert, currentPrice)
        }
        if (FcmAlarmClient.enabled && triggeredToNotify.isNotEmpty()) FcmDeviceRegistrar.syncAlerts(appContext, getAlertsJson(appContext))
        if (triggeredToNotify.isNotEmpty()) PriceAlertSyncWorker.reconcile(appContext)
        return triggeredToNotify.isNotEmpty()
    }

    private fun showAlarmNotification(context: Context, alert: JSONObject, currentPrice: Double) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) !=
            PackageManager.PERMISSION_GRANTED
        ) {
            return
        }

        val alertId = alert.optString("id", "alarm_${System.currentTimeMillis()}")
        val target = alert.optDouble("targetPrice", currentPrice)
        val note = alert.optString("note", "").trim()
        val priceStr = String.format(Locale.US, "%.2f", currentPrice)
        val targetStr = String.format(Locale.US, "%.2f", target)

        val isIctSweep = note.contains("SSL", ignoreCase = true) ||
            note.contains("BSL", ignoreCase = true) ||
            note.contains("Sweep", ignoreCase = true)
        val isPoi = note.contains("POI", ignoreCase = true) || note.contains("Zone", ignoreCase = true)

        val title = when {
            isIctSweep -> "${note.substringBefore("(").trim()}: XAU/USD $$priceStr"
            isPoi -> "${note.substringBefore("(").trim()}: XAU/USD $$priceStr"
            note.isNotBlank() && note != "Alarm Target Harga" -> "$note: XAU/USD $$priceStr"
            else -> "🔔 Alarm XAU/USD · $targetStr"
        }
        val body = when {
            isIctSweep -> "Level Likuiditas $targetStr telah tersapu (Sweep)! Pantau reaksi konfirmasi di chart."
            isPoi -> "Harga menyentuh area POI $$targetStr. Cek konfirmasi entry."
            else -> "Target $targetStr tersentuh. Harga terpantau $priceStr. Ketuk untuk membuka Mapping."
        }

        createAlarmChannel(context)
        val targetUrl = "https://appassets.androidplatform.net/assets/apps/mapping/index.html#Dashboard"
        val intent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra("target_url", targetUrl)
            putExtra("amyfx_route", "Dashboard")
        }
        val reqCode = alertId.hashCode()
        val pendingIntent = PendingIntent.getActivity(
            context,
            reqCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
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

        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val notifId = (if (FcmAlarmClient.enabled) "price:" + alertId + ":" + alert.optLong("createdAt") else "price:" + alertId).hashCode()
        manager.notify(notifId, notification)
    }

    fun createAlarmChannel(context: Context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val goldAudioAttributes = AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build()
        val goldSoundUri = Uri.parse("android.resource://${context.packageName}/${R.raw.amy_gold_chime}")
        val channel = NotificationChannel(
            CHANNEL_ID,
            "Amy FX Alarm Harga Kustom",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "Notifikasi pop-up alarm target harga XAU/USD di Peta Harga dan Chart Gold"
            enableVibration(true)
            vibrationPattern = longArrayOf(0, 220, 120, 260)
            enableLights(true)
            lightColor = Color.rgb(245, 196, 81)
            setShowBadge(true)
            setSound(goldSoundUri, goldAudioAttributes)
        }
        manager.createNotificationChannel(channel)
    }
}
