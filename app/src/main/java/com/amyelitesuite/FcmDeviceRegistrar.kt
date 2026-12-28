package com.amyelitesuite

import android.content.Context
import android.provider.Settings
import com.google.firebase.messaging.FirebaseMessaging
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.TimeUnit

object FcmDeviceRegistrar {
    // Legacy Breaking News registration (Supabase frozen — kept read-only so Breaking News never breaks)
    private const val LEGACY_NEWS_ENDPOINT =
        "https://wliecyxzlwhmtftnfnps.supabase.co/functions/v1/device-register"

    // Independent Vercel FCM backend for Trading Setups, Price Alarms, and Position Updates
    private const val VERCEL_BASE = "https://amy-fx.vercel.app/api/"
    private const val REGISTER_ENDPOINT = "${VERCEL_BASE}fcm-register"
    private const val SYNC_ENDPOINT = "${VERCEL_BASE}alert-sync"
    private const val TEST_ENDPOINT = "${VERCEL_BASE}fcm-test"

    private const val PREFS = "amy_fcm_registration"
    private const val KEY_TOKEN = "last_token"
    private const val KEY_APP_VERSION = "last_app_version"
    private const val KEY_REGISTERED_AT = "registered_at"
    private const val KEY_SERVER_TOKEN = "server_last_token"
    private const val KEY_SERVER_VERSION = "server_last_app_version"
    private const val KEY_SERVER_REGISTERED_AT = "server_registered_at"
    private const val KEY_SERVER_PUSH_READY = "server_push_ready"
    private const val KEY_PENDING_SYNC = "pending_alert_sync_json"
    private const val REFRESH_AFTER_MS = 24L * 60L * 60L * 1000L
    private val JSON_MEDIA = "application/json; charset=utf-8".toMediaType()

    private val client = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .writeTimeout(15, TimeUnit.SECONDS)
        .build()

    fun hasAlarmEvidence(context: Context): Boolean =
        isServerPushReady(context) && context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .getBoolean("alarm_evidence_v1", false)

    fun isServerPushReady(context: Context): Boolean {
        return context.applicationContext
            .getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .getBoolean(KEY_SERVER_PUSH_READY, false)
    }

    fun deviceId(context: Context): String? {
        val androidId = Settings.Secure.getString(
            context.applicationContext.contentResolver,
            Settings.Secure.ANDROID_ID
        ) ?: return null
        // Package menjadi bagian identitas agar Amy FX publik dan Preview
        // tidak saling menimpa token FCM pada perangkat yang sama.
        return "${BuildConfig.APPLICATION_ID}:$androidId"
    }

    fun registerCurrentToken(context: Context, force: Boolean = false) {
        val appContext = context.applicationContext
        FirebaseMessaging.getInstance().token
            .addOnSuccessListener { token ->
                if (!token.isNullOrBlank()) register(appContext, token, force)
            }
            .addOnFailureListener { error ->
                android.util.Log.w("AmyFX-FCM", "Unable to read FCM token", error)
            }
    }

    fun register(context: Context, token: String, force: Boolean = false) {
        if (token.isBlank()) return
        val appContext = context.applicationContext
        val prefs = appContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val currentVersion = BuildConfig.VERSION_NAME
        val now = System.currentTimeMillis()

        val previousToken = prefs.getString(KEY_TOKEN, null)
        val previousVersion = prefs.getString(KEY_APP_VERSION, null)
        val registeredAt = prefs.getLong(KEY_REGISTERED_AT, 0L)
        val legacyFresh = previousToken == token &&
            previousVersion == currentVersion &&
            now - registeredAt < REFRESH_AFTER_MS

        val serverToken = prefs.getString(KEY_SERVER_TOKEN, null)
        val serverVersion = prefs.getString(KEY_SERVER_VERSION, null)
        val serverRegisteredAt = prefs.getLong(KEY_SERVER_REGISTERED_AT, 0L)
        val serverFresh = serverToken == token &&
            serverVersion == currentVersion &&
            now - serverRegisteredAt < REFRESH_AFTER_MS &&
            prefs.getBoolean(KEY_SERVER_PUSH_READY, false)

        if (!force && legacyFresh && serverFresh) return

        Thread {
            val id = deviceId(appContext) ?: return@Thread
            val secret = ScalperDeviceIdentity.token(appContext)

            // 1. Legacy Breaking News token registration (untouched Supabase endpoint)
            if (force || !legacyFresh) {
                try {
                    val legacyPayload = JSONObject().apply {
                        put("deviceId", id)
                        put("fcmToken", token)
                        put("scalperToken", secret)
                        put("appVersion", currentVersion)
                        put("appPackage", BuildConfig.APPLICATION_ID)
                        put("enabled", true)
                    }
                    val req = Request.Builder()
                        .url(LEGACY_NEWS_ENDPOINT)
                        .header("User-Agent", "AmyFX-Android/$currentVersion")
                        .post(legacyPayload.toString().toRequestBody(JSON_MEDIA))
                        .build()
                    client.newCall(req).execute().use { response ->
                        if (response.isSuccessful) {
                            prefs.edit()
                                .putString(KEY_TOKEN, token)
                                .putString(KEY_APP_VERSION, currentVersion)
                                .putLong(KEY_REGISTERED_AT, System.currentTimeMillis())
                                .apply()
                        } else {
                            android.util.Log.w("AmyFX-FCM", "Legacy news token registration failed: HTTP ${response.code}")
                        }
                    }
                } catch (error: Exception) {
                    android.util.Log.w("AmyFX-FCM", "Legacy news token registration error", error)
                }
            }

            // 2. Independent Vercel FCM registration for Setups, Price Alarms, and Position Updates
            if (force || !serverFresh) {
                try {
                    val watchPrefs = appContext.getSharedPreferences("gold_watch", Context.MODE_PRIVATE)
                    val cost = watchPrefs.getString("cost", "0.35")?.toDoubleOrNull() ?: 0.35
                    val dailyGuard = watchPrefs.getString("daily_guard", "OK") ?: "OK"
                    val serverPayload = JSONObject().apply {
                        put("deviceId", id)
                        put("fcmToken", token)
                        put("appVersion", currentVersion)
                        put("appPackage", BuildConfig.APPLICATION_ID)
                        put("cost", cost)
                        put("dailyGuard", dailyGuard)
                        put("enabled", true)
                    }
                    val req = Request.Builder()
                        .url(REGISTER_ENDPOINT)
                        .header("User-Agent", "AmyFX-Android/$currentVersion")
                        .header("x-amy-device-token", secret)
                        .post(serverPayload.toString().toRequestBody(JSON_MEDIA))
                        .build()
                    client.newCall(req).execute().use { response ->
                        val body = response.body?.string().orEmpty()
                        val json = runCatching { JSONObject(body) }.getOrNull()
                        val ready = response.isSuccessful && json?.optBoolean("ok") == true && json.optBoolean("configured")
                        if (ready) {
                            prefs.edit()
                                .putString(KEY_SERVER_TOKEN, token)
                                .putString(KEY_SERVER_VERSION, currentVersion)
                                .putLong(KEY_SERVER_REGISTERED_AT, System.currentTimeMillis())
                                .putBoolean(KEY_SERVER_PUSH_READY, true)
                                .putBoolean("alarm_evidence_v1", json?.optInt("alarmEvidence") == 1)
                                .apply()
                            // Push current alerts & Mapping state right after registration succeeds
                            flushPendingSyncInternal(appContext, forceCurrentAlerts = true)
                            GoldWatchService.stopIfServerActive(appContext)
                        } else {
                            if (response.code in setOf(402, 404, 410, 503)) {
                                prefs.edit()
                                    .putBoolean(KEY_SERVER_PUSH_READY, false)
                                    .putBoolean("alarm_evidence_v1", false)
                                    .apply()
                                if (PriceAlertNativeEvaluator.hasActiveAlerts(appContext)) {
                                    PriceAlertSyncWorker.scheduleNext(appContext, delaySeconds = 15L)
                                }
                            }
                            android.util.Log.w("AmyFX-FCM", "Vercel FCM registration pending/failed: HTTP ${response.code}")
                        }
                    }
                } catch (error: Exception) {
                    android.util.Log.w("AmyFX-FCM", "Vercel FCM registration error", error)
                }
            }
        }.start()
    }

    fun syncAlerts(context: Context, alertsJson: String) {
        val patch = JSONObject().apply {
            val arr = runCatching { JSONArray(alertsJson) }.getOrElse { JSONArray() }
            put("alerts", arr)
            put("authoritative", true)
        }
        queueAndSync(context, patch)
    }

    fun syncMappingState(context: Context, stateJson: String) {
        val parsed = runCatching { JSONObject(stateJson) }.getOrNull() ?: return
        queueAndSync(context, parsed)
    }

    fun flushPendingSync(context: Context) {
        val appContext = context.applicationContext
        Thread { flushPendingSyncInternal(appContext, forceCurrentAlerts = false) }.start()
    }

    private fun queueAndSync(context: Context, patch: JSONObject) {
        val appContext = context.applicationContext
        val prefs = appContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val merged = runCatching {
            JSONObject(prefs.getString(KEY_PENDING_SYNC, "{}") ?: "{}")
        }.getOrElse { JSONObject() }
        val keys = patch.keys()
        while (keys.hasNext()) {
            val k = keys.next()
            merged.put(k, patch.get(k))
        }
        prefs.edit().putString(KEY_PENDING_SYNC, merged.toString()).apply()
        Thread { flushPendingSyncInternal(appContext, forceCurrentAlerts = false) }.start()
    }

    private fun flushPendingSyncInternal(appContext: Context, forceCurrentAlerts: Boolean) {
        val prefs = appContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        if (!prefs.getBoolean(KEY_SERVER_PUSH_READY, false)) return
        val pendingRaw = prefs.getString(KEY_PENDING_SYNC, null)
        val payload = when {
            !pendingRaw.isNullOrBlank() && pendingRaw != "{}" -> runCatching { JSONObject(pendingRaw) }.getOrNull()
            forceCurrentAlerts -> JSONObject()
            else -> null
        } ?: return

        val id = deviceId(appContext) ?: return
        val secret = ScalperDeviceIdentity.token(appContext)
        if (forceCurrentAlerts && !payload.has("alerts")) {
            val arr = runCatching { JSONArray(PriceAlertNativeEvaluator.getAlertsJson(appContext)) }.getOrElse { JSONArray() }
            payload.put("alerts", arr)
            payload.put("authoritative", true)
        }
        payload.put("deviceId", id)

        try {
            val req = Request.Builder()
                .url(SYNC_ENDPOINT)
                .header("User-Agent", "AmyFX-Android/${BuildConfig.VERSION_NAME}")
                .header("x-amy-device-token", secret)
                .post(payload.toString().toRequestBody(JSON_MEDIA))
                .build()
            client.newCall(req).execute().use { response ->
                val body = response.body?.string().orEmpty()
                if (response.isSuccessful) {
                    val json = runCatching { JSONObject(body) }.getOrNull()
                    if (json?.optBoolean("ok") == true) {
                        prefs.edit().remove(KEY_PENDING_SYNC).apply()
                        // Only validated delivery or a local crossing may claim an alarm.
                    }
                } else if (response.code == 404) {
                    // Server doesn't have this device yet -> re-register token cleanly
                    registerCurrentToken(appContext, force = true)
                } else if (response.code in setOf(402, 410, 503)) {
                    prefs.edit()
                        .putBoolean(KEY_SERVER_PUSH_READY, false)
                        .putBoolean("alarm_evidence_v1", false)
                        .apply()
                    if (PriceAlertNativeEvaluator.hasActiveAlerts(appContext)) {
                        PriceAlertSyncWorker.scheduleNext(appContext, delaySeconds = 15L)
                    }
                }
            }
        } catch (error: Exception) {
            android.util.Log.w("AmyFX-FCM", "Deferred alert sync (offline?)", error)
        }
    }

    fun requestTestPush(context: Context): String {
        val appContext = context.applicationContext
        val id = deviceId(appContext) ?: return """{"ok":false,"error":"no_device_id"}"""
        val secret = ScalperDeviceIdentity.token(appContext)
        return try {
            val payload = JSONObject().put("deviceId", id)
            val req = Request.Builder()
                .url(TEST_ENDPOINT)
                .header("User-Agent", "AmyFX-Android/${BuildConfig.VERSION_NAME}")
                .header("x-amy-device-token", secret)
                .post(payload.toString().toRequestBody(JSON_MEDIA))
                .build()
            client.newCall(req).execute().use { response ->
                response.body?.string()?.takeIf { it.isNotBlank() }
                    ?: """{"ok":false,"error":"http_${response.code}"}"""
            }
        } catch (error: Exception) {
            """{"ok":false,"error":"network_error"}"""
        }
    }
}
