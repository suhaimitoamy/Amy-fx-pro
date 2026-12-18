package com.amyelitesuite

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import androidx.work.*
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONObject
import java.util.concurrent.TimeUnit

class ProUpdateWorker(context: Context, params: WorkerParameters) : Worker(context, params) {
    override fun doWork(): Result {
        val client = OkHttpClient.Builder().callTimeout(15, TimeUnit.SECONDS).build()
        for (url in listOf(BuildConfig.UPDATE_MANIFEST_URL,
            "https://api.github.com/repos/suhaimitoamy/Amy-fx-pro/contents/update.json?ref=main")) {
            try {
                val request = Request.Builder().url(url)
                    .header("Cache-Control", "no-cache")
                    .header("Accept", "application/vnd.github.raw+json").build()
                client.newCall(request).execute().use { response ->
                    if (!response.isSuccessful) return@use
                    val data = JSONObject(response.body?.string() ?: return@use)
                    val code = data.optInt("latest_version_code", 0)
                    if (code <= 0) return@use
                    if (data.optBoolean("enabled", false) && code > BuildConfig.VERSION_CODE &&
                        data.optString("sha256").matches(Regex("[a-fA-F0-9]{64}")) &&
                        data.optString("apk_url").startsWith("https://github.com/suhaimitoamy/Amy-fx-pro/releases/download/")) {
                        announce(applicationContext, code, data.optString("latest_version_name"))
                    }
                    return Result.success()
                }
            } catch (_: java.io.IOException) {
                continue
            } catch (_: org.json.JSONException) {
                continue
            }
        }
        return if (runAttemptCount < 2) Result.retry() else Result.success()
    }

    companion object {
        private const val CHANNEL = "amy_pro_updates"
        fun schedule(c: Context) {
            val constraints = Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build()
            val work = PeriodicWorkRequestBuilder<ProUpdateWorker>(30, TimeUnit.MINUTES)
                .setConstraints(constraints).build()
            WorkManager.getInstance(c).enqueueUniquePeriodicWork(CHANNEL, ExistingPeriodicWorkPolicy.KEEP, work)
        }

        @Synchronized fun announce(c: Context, code: Int, name: String): Boolean {
            if (code <= BuildConfig.VERSION_CODE || name.isBlank() || name.length > 64) return false
            if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(c,
                    Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return false
            val manager = c.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val prefs = c.getSharedPreferences(CHANNEL, Context.MODE_PRIVATE)
            if (prefs.getInt("notified", 0) >= code) return true
            manager.createNotificationChannel(NotificationChannel(CHANNEL,"Update Amy FX Pro",NotificationManager.IMPORTANCE_HIGH))
            if (!manager.areNotificationsEnabled() || manager.getNotificationChannel(CHANNEL)?.importance == NotificationManager.IMPORTANCE_NONE) return false
            val launch = Intent(c,MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
                putExtra("target_url", "assets/index.html?checkUpdate=" + System.currentTimeMillis())
            }
            val tap = PendingIntent.getActivity(c, 50401, launch, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            manager.notify(50401, NotificationCompat.Builder(c,CHANNEL)
                .setSmallIcon(R.drawable.ic_stat_amy_fx).setContentTitle("Update Amy FX Pro tersedia")
                .setContentText(name + " (" + code + ") · Ketuk untuk meninjau pembaruan")
                .setContentIntent(tap).setAutoCancel(true).build())
            prefs.edit().putInt("notified",code).apply()
            return true
        }
    }
}
