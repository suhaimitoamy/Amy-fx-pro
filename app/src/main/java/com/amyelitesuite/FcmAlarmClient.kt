package com.amyelitesuite

import android.app.Activity
import android.app.AlertDialog
import android.content.Context
import android.content.SharedPreferences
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
import java.security.MessageDigest
import java.security.SecureRandom
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

/** Private preview until the production APK has a verified app-attestation enrollment. */
object FcmAlarmClient {
    val enabled: Boolean get() = BuildConfig.DEBUG && BuildConfig.FCM_ALARM_PREVIEW
    private const val BASE = "https://amy-price-alerts-preview.suhaimitoamy.workers.dev"
    private val io = Executors.newSingleThreadExecutor()
    private val client = OkHttpClient.Builder().connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(20, TimeUnit.SECONDS).writeTimeout(10, TimeUnit.SECONDS)
        .retryOnConnectionFailure(false).followRedirects(false).followSslRedirects(false).build()
    private val JSON = "application/json; charset=utf-8".toMediaType()
    private val HEX = Regex("[a-f0-9]{64}")
    private val random = SecureRandom()
    private fun hex(bytes: ByteArray) = bytes.joinToString("") { "%02x".format(it.toInt() and 255) }
    private fun hash(raw: String) = hex(MessageDigest.getInstance("SHA-256").digest(raw.toByteArray(Charsets.UTF_8)))
    private fun rand(n: Int) = hex(ByteArray(n).also(random::nextBytes))
    private fun prefs(context: Context): SharedPreferences {
        val app = context.applicationContext
        val key = MasterKey.Builder(app).setKeyScheme(MasterKey.KeyScheme.AES256_GCM).build()
        return EncryptedSharedPreferences.create(app, "amy_price_alarm_server", key,
            EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
            EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM)
    }
    private fun identity(p: SharedPreferences) {
        if (p.getString("id", null)?.matches(Regex("[a-f0-9]{32}")) == true &&
            p.getString("secret", null)?.matches(HEX) == true) return
        check(p.edit().clear().putString("id", rand(16)).putString("secret", rand(32)).commit())
    }
    private fun call(p: SharedPreferences, path: String, body: JSONObject): JSONObject {
        val request = Request.Builder().url(BASE + "/api/alarm-" + path)
            .header("X-Alarm-Install", p.getString("id", "")!!)
            .header("Authorization", "Bearer " + p.getString("secret", ""))
            .post(body.toString().toRequestBody(JSON)).build()
        client.newCall(request).execute().use { r ->
            val result = runCatching { JSONObject(r.body?.string().orEmpty()) }.getOrElse { JSONObject() }
            if (!r.isSuccessful || !result.optBoolean("ok")) throw IllegalStateException("HTTP " + r.code)
            return result
        }
    }
    private fun run(ctx: Context, done: ((String) -> Unit)? = null, block: (SharedPreferences) -> String) {
        if (!enabled) return
        io.execute {
            val msg = try { block(prefs(ctx)) } catch (_: Exception) { "Alarm server belum siap; alarm lokal tetap aktif." }
            done?.invoke(msg)
        }
    }

    private fun enroll(p: SharedPreferences, token: String, invite: String?): String {
        identity(p)
        if (invite == null && !p.getBoolean("opted", false)) return ""
        val tokenHash = hash(token)
        val alreadyVerified = p.getBoolean("verified", false) && p.getString("token_hash", null) == tokenHash
        if (alreadyVerified) return "Perangkat terverifikasi."
        if (invite == null && p.getLong("pending_until", 0L) > System.currentTimeMillis()) return "Verifikasi perangkat sedang berlangsung."
        check(p.edit().putBoolean("opted", true).putString("pending_token_hash", tokenHash)
            .putLong("pending_until", System.currentTimeMillis() + 300000L).commit())
        val b = JSONObject().put("token", token)
        if (invite != null) b.put("invite", invite)
        val result = call(p, "enroll", b)
        if (result.optBoolean("verified")) {
            check(p.edit().putBoolean("verified", true).putString("token_hash", tokenHash)
                .remove("pending_token_hash").remove("pending_until").putLong("revision", maxOf(p.getLong("revision", 0L), result.optLong("revision", 0L))).commit())
        }
        return if (result.optBoolean("verified")) "Perangkat terverifikasi." else "Menunggu verifikasi Firebase otomatis."
    }

    fun rotate(ctx: Context, token: String) = run(ctx) { p ->
        if (p.getBoolean("opted", false)) {
            enroll(p, token, null)
            if (p.getBoolean("verified", false)) syncLatest(ctx, p)
        }
        ""
    }

    fun onProof(ctx: Context, data: Map<String, String>) {
        if (!enabled || data["notification_type"] != "alarm_enroll_proof") return
        val nonce = data["nonce"] ?: return
        val expires = data["expires_at"]?.toLongOrNull() ?: return
        if (!nonce.matches(HEX) || expires <= System.currentTimeMillis()) return
        FirebaseMessaging.getInstance().token.addOnSuccessListener { currentToken ->
            if (currentToken.isNullOrBlank()) return@addOnSuccessListener
            run(ctx) { p ->
            val tokenHash = p.getString("pending_token_hash", null)
            if (data["install_id"] != p.getString("id", null) || tokenHash == null ||
                data["token_fp"] != tokenHash || hash(currentToken) != tokenHash ||
                p.getLong("pending_until", 0L) <= System.currentTimeMillis()) return@run ""
            call(p, "confirm", JSONObject().put("nonce", nonce))
            check(p.edit().putBoolean("verified", true).putString("token_hash", tokenHash)
                .remove("pending_token_hash").remove("pending_until").commit())
            syncLatest(ctx, p)
            ""
            }
        }
    }

    fun accepts(ctx: Context, data: Map<String, String>): Boolean {
        if (!enabled || data["alarm_schema"] != "1" || !PriceAlertNativeEvaluator.canNotify(ctx)) return false
        return runCatching {
            val p = prefs(ctx)
            p.getBoolean("verified", false) && data["install_id"] == p.getString("id", null)
        }.getOrDefault(false)
    }

    private fun snapshot(raw: String): JSONArray {
        val source = JSONArray(raw)
        require(source.length() <= 64)
        val rows = (0 until source.length()).map { source.getJSONObject(it) }.sortedBy { it.getString("id") }
        return JSONArray().apply { for (a in rows) put(JSONObject().put("id", a.getString("id")).put("createdAt", a.getLong("createdAt"))
            .put("targetPrice", a.getDouble("targetPrice")).put("direction", a.getString("direction"))
            .put("status", a.getString("status"))) }
    }

    private fun syncLatest(ctx: Context, p: SharedPreferences) {
        if (!p.getBoolean("verified", false)) return
        // Never sync a stale queued ACTIVE snapshot over a newer local cancellation/trigger.
        val alarms = snapshot(PriceAlertNativeEvaluator.getAlertsJson(ctx.applicationContext))
        val notifyAllowed = PriceAlertNativeEvaluator.canNotify(ctx)
        val digest = hash(alarms.toString() + "|" + notifyAllowed)
        if (digest == p.getString("done_hash", null) && p.getString("pending_hash", null) == null) return
        val revision = if (digest == p.getString("pending_hash", null)) p.getLong("revision", 0L)
            else Math.addExact(p.getLong("revision", 0L), 1L)
        check(p.edit().putLong("revision", revision).putString("pending_hash", digest).commit())
        call(p, "sync", JSONObject().put("revision", revision).put("alarms", alarms).put("notifyAllowed", notifyAllowed))
        check(p.edit().putString("done_hash", digest).remove("pending_hash").commit())
    }
    fun sync(ctx: Context) = run(ctx) { p -> syncLatest(ctx, p); "" }
    fun flush(ctx: Context) = run(ctx) { p -> if (p.getBoolean("verified", false)) syncLatest(ctx, p); "" }

    fun showDialog(activity: Activity) {
        if (!enabled) return
        val done: (String) -> Unit = { text ->
            activity.runOnUiThread { if (!activity.isFinishing) AlertDialog.Builder(activity).setMessage(text).setPositiveButton("OK", null).show() }
        }
        AlertDialog.Builder(activity).setTitle("Alarm harga server privat")
            .setItems(arrayOf("Hubungkan sekali", "Cek status sambungan", "Putuskan sambungan")) { _, idx ->
                when (idx) {
                    0 -> {
                        if (!PriceAlertNativeEvaluator.canNotify(activity)) { done("Izinkan notifikasi dan kanal Alarm Harga dahulu."); return@setItems }
                        val input = EditText(activity).apply { hint = "Kode privat"; inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD }
                        AlertDialog.Builder(activity).setTitle("Hubungkan alarm server").setView(input)
                            .setPositiveButton("Hubungkan") { _, _ ->
                                val invite = input.text.toString().trim(); input.text.clear()
                                if (!invite.matches(HEX)) { done("Kode privat belum lengkap."); return@setPositiveButton }
                                FirebaseMessaging.getInstance().token.addOnSuccessListener { token ->
                                    if (token.isNullOrBlank()) done("Token Firebase belum tersedia.") else run(activity, done) { p -> enroll(p, token, invite) }
                                }.addOnFailureListener { done("Token Firebase belum tersedia.") }
                            }.setNegativeButton("Batal", null).show()
                    }
                    1 -> run(activity, done) { p ->
                        if (!p.getBoolean("opted", false)) return@run "Belum terhubung."
                        val r = call(p, "status", JSONObject())
                        if (!r.optBoolean("verified")) "Verifikasi Firebase belum selesai."
                        else if (r.optBoolean("deliveryEnabled")) "Alarm server siap; alarm lokal tetap berjalan."
                        else "Sambungan terverifikasi; pengiriman alarm server masih mati."
                    }
                    2 -> AlertDialog.Builder(activity).setMessage("Putuskan sambungan alarm server? Alarm lokal tetap aktif.")
                        .setPositiveButton("Ya") { _, _ -> run(activity, done) { p ->
                            if (p.getBoolean("opted", false)) call(p, "revoke", JSONObject())
                            check(p.edit().clear().commit()); "Sambungan diputus."
                        } }.setNegativeButton("Batal", null).show()
                }
            }.setNegativeButton("Tutup", null).show()
    }
}
