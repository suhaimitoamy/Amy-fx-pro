package com.amyelitesuite

import android.Manifest
import android.app.Activity
import android.app.AlertDialog
import android.content.Context
import android.content.SharedPreferences
import android.content.pm.PackageManager
import android.os.Build
import android.text.InputType
import android.widget.EditText
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import com.google.firebase.messaging.FirebaseMessaging
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.security.SecureRandom
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

/** Private pilot only. No enrollment or secret is present in official builds or WebView. */
object FcmPilotClient {
    val enabled: Boolean get() = BuildConfig.DEBUG && BuildConfig.FCM_PILOT_ENABLED
    private const val BASE = "https://amy-price-alerts-preview.suhaimitoamy.workers.dev"
    private val media = "application/json; charset=utf-8".toMediaType()
    private val io = Executors.newSingleThreadExecutor()
    private val client = OkHttpClient.Builder().connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS).writeTimeout(10, TimeUnit.SECONDS)
        .retryOnConnectionFailure(false).followRedirects(false).followSslRedirects(false).build()
    private val random = SecureRandom()
    private val invitePattern = Regex("[0-9a-f]{64}")
    private fun randomHex(length: Int): String = ByteArray(length).also(random::nextBytes)
        .joinToString("") { "%02x".format(it.toInt() and 255) }

    private fun prefs(ctx: Context): SharedPreferences {
        val context = ctx.applicationContext
        val key = MasterKey.Builder(context).setKeyScheme(MasterKey.KeyScheme.AES256_GCM).build()
        return EncryptedSharedPreferences.create(context, "amy_fcm_pilot_v1", key,
            EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
            EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM)
    }

    private fun ensureIdentity(p: SharedPreferences) {
        if (p.getString("install", null)?.matches(Regex("[0-9a-f]{32}")) == true &&
            p.getString("secret", null)?.matches(invitePattern) == true) return
        check(p.edit().clear().putString("install", randomHex(16)).putString("secret", randomHex(32)).commit())
    }

    private fun call(p: SharedPreferences, path: String, body: JSONObject): JSONObject {
        val req = Request.Builder().url(BASE + "/api/" + path)
            .header("X-Pilot-Install", p.getString("install", "")!!)
            .header("Authorization", "Bearer " + p.getString("secret", ""))
            .post(body.toString().toRequestBody(media)).build()
        client.newCall(req).execute().use { res ->
            val result = runCatching { JSONObject(res.body?.string().orEmpty()) }.getOrElse { JSONObject() }
            if (!res.isSuccessful || !result.optBoolean("ok")) {
                throw IllegalStateException("HTTP " + res.code)
            }
            return result
        }
    }

    private fun run(ctx: Context, done: ((String) -> Unit)? = null, block: (SharedPreferences) -> String) {
        if (!enabled) return
        val app = ctx.applicationContext
        io.execute {
            val message = try { block(prefs(app)) } catch (_: Exception) {
                "Pilot gagal tersambung. Tidak ada pengiriman ulang otomatis."
            }
            done?.invoke(message)
        }
    }

    private fun register(p: SharedPreferences, token: String, invite: String? = null) {
        ensureIdentity(p)
        val body = JSONObject().put("token", token)
        if (invite != null) body.put("invite", invite)
        val result = call(p, "fcm-register", body)
        val revision = maxOf(p.getLong("revision", 0L), result.optLong("revision", 0L))
        check(p.edit().putBoolean("paired", true).putLong("revision", revision).commit())
    }

    private fun latestToken(ctx: Context, success: (String) -> Unit, fail: () -> Unit) {
        FirebaseMessaging.getInstance().token.addOnSuccessListener { token ->
            if (token.isNullOrBlank()) fail() else success(token)
        }.addOnFailureListener { fail() }
    }

    fun enroll(ctx: Context, invite: String, done: (String) -> Unit) {
        if (!enabled) return
        if (!invite.matches(invitePattern)) { done("Kode pilot belum lengkap."); return }
        latestToken(ctx, { token ->
            run(ctx, done) { p ->
                register(p, token, invite)
                val synced = runCatching { saveSnapshot(p, PriceAlertNativeEvaluator.getAlertsJson(ctx.applicationContext)) }.isSuccess
                if (synced) "Perangkat terhubung ke preview; alarm server belum aktif."
                else "Perangkat terhubung; sinkronisasi alarm masih tertunda."
            }
        }, { done("Token Firebase belum tersedia.") })
    }

    fun rotate(ctx: Context, token: String) {
        run(ctx) { p ->
            if (p.getBoolean("paired", false)) {
                register(p, token)
                saveSnapshot(p, PriceAlertNativeEvaluator.getAlertsJson(ctx.applicationContext))
            }
            ""
        }
    }

    private fun normalize(raw: String): JSONArray {
        val source = JSONArray(raw)
        require(source.length() <= 64)
        val result = JSONArray()
        for (i in 0 until source.length()) {
            val row = source.getJSONObject(i)
            result.put(JSONObject().put("id", row.getString("id")).put("createdAt", row.getLong("createdAt"))
                .put("targetPrice", row.getDouble("targetPrice")).put("direction", row.getString("direction"))
                .put("status", row.getString("status")))
        }
        return result
    }

    private fun saveSnapshot(p: SharedPreferences, raw: String) {
        if (!p.getBoolean("paired", false)) return
        val alarms = normalize(raw)
        val revision = Math.addExact(p.getLong("revision", 0L), 1L)
        val payload = JSONObject().put("revision", revision).put("alarms", alarms)
        check(p.edit().putLong("revision", revision).putString("pending", payload.toString()).commit())
        call(p, "alert-sync", payload)
        p.edit().remove("pending").apply()
    }

    fun sync(ctx: Context, raw: String) {
        run(ctx) { p -> saveSnapshot(p, raw); "" }
    }

    fun flush(ctx: Context) {
        run(ctx) { p ->
            if (p.getBoolean("paired", false)) {
                val pending = p.getString("pending", null)
                if (pending != null) saveSnapshot(p, PriceAlertNativeEvaluator.getAlertsJson(ctx.applicationContext))
            }
            ""
        }
    }

    fun requestTest(ctx: Context, done: (String) -> Unit) {
        if (!enabled) return
        if (Build.VERSION.SDK_INT >= 33 && ctx.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            done("Izinkan notifikasi dahulu."); return
        }
        latestToken(ctx, { token -> run(ctx, done) { p ->
            if (!p.getBoolean("paired", false)) return@run "Hubungkan perangkat dahulu."
            register(p, token)
            val result = call(p, "fcm-test", JSONObject())
            val event = result.getString("eventId")
            "Tes " + event.takeLast(8) + " diminta. Tekan Home sekarang; tunggu notifikasi."
        } }, { done("Token Firebase belum tersedia.") })
    }

    fun status(ctx: Context, done: (String) -> Unit) = run(ctx, done) { p ->
        if (!p.getBoolean("paired", false)) return@run "Belum terhubung."
        val result = call(p, "fcm-status", JSONObject())
        "Pilot: " + result.optString("testState") + " • " + result.optString("eventId").takeLast(8) +
            ". Alarm server belum aktif."
    }

    fun revoke(ctx: Context, done: (String) -> Unit) = run(ctx, done) { p ->
        if (p.getBoolean("paired", false)) call(p, "fcm-revoke", JSONObject())
        check(p.edit().clear().commit())
        "Pilot diputus dan data perangkat dihapus."
    }

    fun showDialog(activity: Activity) {
        if (!enabled) return
        val done: (String) -> Unit = { text ->
            activity.runOnUiThread { if (!activity.isFinishing) AlertDialog.Builder(activity).setMessage(text).setPositiveButton("OK", null).show() }
        }
        AlertDialog.Builder(activity).setTitle("Tes FCM privat")
            .setItems(arrayOf("Hubungkan perangkat", "Kirim satu tes (tutup aplikasi)", "Cek status tes", "Putuskan pilot")) { _, index ->
                when (index) {
                    0 -> {
                        val input = EditText(activity).apply {
                            hint = "Kode undangan pilot"
                            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
                        }
                        AlertDialog.Builder(activity).setTitle("Hubungkan perangkat").setView(input)
                            .setPositiveButton("Hubungkan") { _, _ ->
                                val code = input.text.toString().trim(); input.text.clear()
                                enroll(activity, code, done)
                            }.setNegativeButton("Batal", null).show()
                    }
                    1 -> requestTest(activity, done)
                    2 -> status(activity, done)
                    3 -> AlertDialog.Builder(activity).setMessage("Hapus sambungan pilot perangkat ini?")
                        .setPositiveButton("Ya") { _, _ -> revoke(activity, done) }.setNegativeButton("Batal", null).show()
                }
            }.setNegativeButton("Tutup", null).show()
    }
}
