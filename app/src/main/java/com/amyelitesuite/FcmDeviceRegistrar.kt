package com.amyelitesuite

import android.content.Context
import android.provider.Settings
import com.google.firebase.messaging.FirebaseMessaging
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.util.concurrent.TimeUnit

object FcmDeviceRegistrar {
    // Legacy Breaking News registration (Supabase frozen — kept read-only so Breaking News never breaks)
    private const val LEGACY_NEWS_ENDPOINT =
        "https://wliecyxzlwhmtftnfnps.supabase.co/functions/v1/device-register"

    // Price alarms stay local until the new Cloudflare FCM sender is configured and tested.
    private const val PREFS = "amy_fcm_registration"
    private const val KEY_TOKEN = "last_token"
    private const val KEY_APP_VERSION = "last_app_version"
    private const val KEY_REGISTERED_AT = "registered_at"
    private const val KEY_SERVER_PUSH_READY = "server_push_ready"
    private const val KEY_PENDING_SYNC = "pending_alert_sync_json"
    private const val REFRESH_AFTER_MS = 24L * 60L * 60L * 1000L
    private val JSON_MEDIA = "application/json; charset=utf-8".toMediaType()

    private val client = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .writeTimeout(15, TimeUnit.SECONDS)
        .build()

    fun hasAlarmEvidence(context: Context): Boolean = false
    fun isServerPushReady(context: Context): Boolean = false

    private fun clearLegacyAlarmState(context: Context) {
        val prefs = context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        if (prefs.contains(KEY_SERVER_PUSH_READY) || prefs.contains("alarm_evidence_v1") || prefs.contains(KEY_PENDING_SYNC)) {
            prefs.edit().remove(KEY_SERVER_PUSH_READY).remove("alarm_evidence_v1").remove(KEY_PENDING_SYNC).apply()
        }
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
        if (FcmAlarmClient.enabled) { FcmAlarmClient.rotate(context, token); return }
        if (FcmPilotClient.enabled) { FcmPilotClient.rotate(context, token); return }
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

        clearLegacyAlarmState(appContext)
        if (!force && legacyFresh) return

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

        }.start()
    }

    // Compatibility bridge; never queue price alarm or Mapping payloads to the retired service.
    fun syncAlerts(context: Context, alertsJson: String) {
        if (FcmAlarmClient.enabled) FcmAlarmClient.sync(context)
        else if (FcmPilotClient.enabled) FcmPilotClient.sync(context, alertsJson)
        else clearLegacyAlarmState(context)
    }
    fun syncMappingState(context: Context, stateJson: String) = clearLegacyAlarmState(context)
    fun flushPendingSync(context: Context) {
        if (FcmAlarmClient.enabled) FcmAlarmClient.flush(context)
        else if (FcmPilotClient.enabled) FcmPilotClient.flush(context)
        else clearLegacyAlarmState(context)
    }
    fun requestTestPush(context: Context): String = """{"ok":false,"error":"alarm_backend_not_configured"}"""
}
