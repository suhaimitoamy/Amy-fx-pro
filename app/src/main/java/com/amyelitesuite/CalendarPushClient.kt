package com.amyelitesuite

import android.content.Context
import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.content.ContextCompat
import com.google.firebase.messaging.FirebaseMessaging
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.security.MessageDigest
import java.security.SecureRandom
import java.util.UUID
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicLong

/**
 * Independent owner-opt-in calendar reminders. This local scaffold remains disabled until
 * a reviewed Worker endpoint is supplied at build time. Never called by token-refresh,
 * boot, legacy FCM registration, price alarms, journal or Academy.
 */
object CalendarPushClient {
    private const val ENDPOINT = "" // Deliberate: no remote project has been provisioned.
    private const val PREFS = "amy_calendar_push_v1"
    private val client = OkHttpClient.Builder().connectTimeout(8, TimeUnit.SECONDS)
        .readTimeout(8, TimeUnit.SECONDS).followRedirects(false).followSslRedirects(false).build()
    private val media = "application/json".toMediaType()
    private val lock = Any()
    private val consentEpoch = AtomicLong(0L)

    private fun bytesHex(bytes: ByteArray): String = bytes.joinToString("") { "%02x".format(it.toInt() and 255) }
    private fun hash(text: String) = bytesHex(MessageDigest.getInstance("SHA-256").digest(text.toByteArray(Charsets.UTF_8)))
    private fun prefs(c: Context) = c.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
    fun available() = ENDPOINT.startsWith("https://") && ENDPOINT.isNotBlank()
    fun enabled(c: Context): Boolean = available() && prefs(c).getBoolean("consent", false) &&
        prefs(c).getLong("consent_until", 0L) > System.currentTimeMillis()

    /** Called only from a confirmed user's deliberate settings action. Returns fingerprint, NEVER the FCM token. */
    fun prepare(c: Context, explicit: Boolean, result: (JSONObject) -> Unit) {
        if (!explicit || !available() || (Build.VERSION.SDK_INT >= 33 &&
                ContextCompat.checkSelfPermission(c, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)) {
            result(JSONObject().put("ok", false)); return
        }
        val p = prefs(c)
        synchronized(lock) {
            if (!p.contains("id")) p.edit().putString("id", UUID.randomUUID().toString())
                .putString("owner", bytesHex(ByteArray(32).also { SecureRandom().nextBytes(it) })).commit()
        }
        FirebaseMessaging.getInstance().token.addOnSuccessListener { target ->
            result(JSONObject().put("ok", true).put("installation", p.getString("id", ""))
                .put("platform", "android").put("targetHash", hash(target)))
        }.addOnFailureListener { result(JSONObject().put("ok", false)) }
    }

    private fun request(c: Context, route: String, payload: JSONObject): JSONObject {
        if (!available()) return JSONObject().put("ok", false)
        val p = prefs(c)
        val owner = p.getString("owner", "").orEmpty()
        val installation = p.getString("id", "").orEmpty()
        if (!owner.matches(Regex("[a-f0-9]{64}")) || installation.isBlank()) return JSONObject().put("ok", false)
        payload.put("installation", installation)
        return runCatching {
            val req = Request.Builder().url(ENDPOINT.trimEnd('/') + "/v1/" + route)
                .header("Authorization", "Bearer $owner")
                .post(payload.toString().toRequestBody(media)).build()
            client.newCall(req).execute().use { r ->
                if (!r.isSuccessful) JSONObject().put("ok", false)
                else JSONObject(r.body?.string().orEmpty())
            }
        }.getOrElse { JSONObject().put("ok", false) }
    }

    fun enroll(c: Context, explicit: Boolean, invite: String, result: (JSONObject) -> Unit) {
        if (!explicit || !available() || !invite.matches(Regex("[a-f0-9]{64}"))) {
            result(JSONObject().put("ok", false)); return
        }
        val ticket = consentEpoch.incrementAndGet()
        prepare(c, true) { ready ->
            if (!ready.optBoolean("ok")) { result(ready); return@prepare }
            FirebaseMessaging.getInstance().token.addOnSuccessListener { target ->
                Thread {
                    synchronized(lock) {
                        if (ticket != consentEpoch.get()) { result(JSONObject().put("ok", false)); return@synchronized }
                        // Keep local consent false until registration response is verified.
                        val r = request(c, "enroll", JSONObject().put("platform", "android")
                            .put("target", target).put("invite", invite).put("consent", true))
                        if (r.optBoolean("ok") && ticket == consentEpoch.get()) {
                            prefs(c).edit().putBoolean("consent", true)
                                .putLong("consent_until", r.optLong("expiresAt")).apply()
                            result(r)
                        } else {
                            if (r.optBoolean("ok")) request(c, "revoke", JSONObject())
                            result(JSONObject().put("ok", false))
                        }
                    }
                }.start()
            }.addOnFailureListener { result(JSONObject().put("ok", false)) }
        }
    }

    /** Other public routes accept only the scoped owner credential. No data from private app stores. */
    fun events(c: Context, result: (JSONObject) -> Unit) = Thread {
        result(if (enabled(c)) request(c, "events", JSONObject()) else JSONObject().put("ok", false))
    }.start()
    fun schedule(c: Context, explicit: Boolean, eventId: String, revision: Int, lead: Int, result: (JSONObject) -> Unit) = Thread {
        result(if (explicit && enabled(c) && (lead == 5 || lead == 15)) request(c, "schedule", JSONObject()
            .put("eventId", eventId).put("revision", revision).put("lead", lead)) else JSONObject().put("ok", false))
    }.start()
    fun revoke(c: Context, result: (JSONObject) -> Unit) {
        consentEpoch.incrementAndGet()
        // Delivery gate switches off immediately even if network revocation is pending.
        prefs(c).edit().putBoolean("consent", false).putLong("consent_until", 0L).commit()
        Thread { synchronized(lock) {
            prefs(c).edit().putBoolean("consent", false).putLong("consent_until", 0L).commit()
            result(request(c, "revoke", JSONObject()))
        } }.start()
    }
}
