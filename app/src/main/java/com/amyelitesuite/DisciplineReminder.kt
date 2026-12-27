package com.amyelitesuite

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import org.json.JSONObject
import java.time.Instant
import java.time.LocalTime
import java.time.ZoneId

/** Local reminder for the Journal checklist, independent from Academy/market alarms. */
class DisciplineReminder : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        try {
            if (intent?.action == ACTION) receive(context, intent.getLongExtra("at", 0L))
        } finally {
            schedule(context)
        }
    }

    companion object {
        private const val PREFS = "AmyDisciplineReminder"
        private const val ACTION = "com.amyelitesuite.action.TRIGGER_DISCIPLINE_REMINDER"
        private const val CHANNEL = "amy.discipline.reminder.v1"
        private const val REQUEST = 99491
        private const val NOTIFICATION = 88491
        private const val TARGET = "https://appassets.androidplatform.net/assets/apps/journal/index.html?view=habits"
        private val WITA = ZoneId.of("Asia/Makassar")
        private fun prefs(c: Context) = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        private fun manager(c: Context) = c.getSystemService(NotificationManager::class.java)
        private fun time(raw: String?) = runCatching {
            LocalTime.parse(raw ?: "20:00")
        }.getOrDefault(LocalTime.of(20, 0))
        private fun today() = Instant.now().atZone(WITA)
        private fun alarm(c: Context, at: Long) = PendingIntent.getBroadcast(
            c, REQUEST, Intent(c, DisciplineReminder::class.java).setAction(ACTION).putExtra("at", at),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        private fun cancelNotice(c: Context) = manager(c).cancel(NOTIFICATION)
        private fun allowed(c: Context): Boolean = manager(c).areNotificationsEnabled() &&
            manager(c).getNotificationChannel(CHANNEL)?.importance != NotificationManager.IMPORTANCE_NONE

        fun settings(c: Context): JSONObject = JSONObject()
            .put("enabled", prefs(c).getBoolean("enabled", false))
            .put("time", prefs(c).getString("time", "20:00"))
            .put("allowed", allowed(c))
            .put("exact", Build.VERSION.SDK_INT < 31 || runCatching {
                c.getSystemService(AlarmManager::class.java).canScheduleExactAlarms()
            }.getOrDefault(false))

        @Synchronized fun configure(c: Context, enabled: Boolean, rawTime: String?): JSONObject {
            val cleaned = rawTime?.takeIf { it.matches(Regex("(?:[01][0-9]|2[0-3]):[0-5][0-9]")) } ?: "20:00"
            if (!prefs(c).edit().putBoolean("enabled", enabled).putString("time", cleaned).commit())
                return settings(c).put("error", true)
            if (!enabled) cancelNotice(c)
            schedule(c)
            return settings(c)
        }

        // Only a count snapshot is persisted: no descriptions or journal entries.
        @Synchronized fun sync(c: Context, json: String): Boolean = runCatching {
            val payload = JSONObject(json)
            val total = payload.getInt("total").coerceIn(0, 1000)
            val counts = JSONObject()
            val source = payload.getJSONObject("counts")
            val date = today().toLocalDate().toString()
            for (key in source.keys()) {
                if (key.matches(Regex("[0-9]{4}-[0-9]{2}-[0-9]{2}")) && key >= date) {
                    counts.put(key, source.optInt(key, 0).coerceIn(0, total))
                }
            }
            val saved = prefs(c).edit().putInt("total", total).putString("counts", counts.toString()).commit()
            if (total == 0 || counts.optInt(date, 0) >= total) cancelNotice(c)
            if (saved) schedule(c)
            saved
        }.getOrDefault(false)

        @Synchronized fun schedule(c: Context) {
            val p = prefs(c)
            val am = c.getSystemService(AlarmManager::class.java)
            if (!p.getBoolean("enabled", false)) {
                am.cancel(alarm(c, 0L))
                p.edit().remove("planned").apply()
                cancelNotice(c)
                return
            }
            val now = today()
            val slot = time(p.getString("time", "20:00"))
            var next = now.toLocalDate().atTime(slot).atZone(WITA)
            // Keep a pending same-day alarm through a foreground resume, including delayed Doze delivery.
            val existing = p.getLong("planned", 0L)
            if (!next.isAfter(now) && existing != next.toInstant().toEpochMilli()) next = next.plusDays(1)
            if (p.getString("lastDate", "") == next.toLocalDate().toString() ||
                p.getString("handledDate", "") == next.toLocalDate().toString()) next = next.plusDays(1)
            val at = next.toInstant().toEpochMilli()
            p.edit().putLong("planned", at).commit()
            val pi = alarm(c, at)
            try {
                if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms())
                    am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi)
                else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi)
            } catch (_: SecurityException) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi)
            }
        }

        @Synchronized private fun receive(c: Context, at: Long) {
            val p = prefs(c)
            if (!p.getBoolean("enabled", false) || at <= 0 || at != p.getLong("planned", 0L)) return
            val now = today()
            val planned = Instant.ofEpochMilli(at).atZone(WITA)
            val day = now.toLocalDate().toString()
            if (planned.toLocalDate() != now.toLocalDate() || planned.toLocalTime() != time(p.getString("time", "20:00")) ||
                planned.isAfter(now) || p.getString("lastDate", "") == day) {
                p.edit().remove("planned").commit()
                return
            }
            if (!p.edit().putString("handledDate", day).remove("planned").commit()) return
            val total = p.getInt("total", 0)
            val done = runCatching { JSONObject(p.getString("counts", "{}") ?: "{}").optInt(day, 0) }.getOrDefault(0)
            if (total <= 0 || done >= total || !allowed(c)) return
            val manager = manager(c)
            manager.createNotificationChannel(NotificationChannel(CHANNEL, "Pengingat Disiplin", NotificationManager.IMPORTANCE_HIGH))
            val open = Intent(c, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
                data = Uri.parse("amyfx-internal://discipline/" + day)
                putExtra("target_url", "$TARGET&reminder=$at")
            }
            val click = PendingIntent.getActivity(c, REQUEST, open, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            val message = "$done dari $total rutinitas sudah selesai. Yuk, lengkapi jurnal hari ini."
            val notification = NotificationCompat.Builder(c, CHANNEL)
                .setSmallIcon(R.drawable.ic_stat_amy_fx)
                .setContentTitle("Disiplin hari ini belum lengkap")
                .setContentText(message)
                .setStyle(NotificationCompat.BigTextStyle().bigText(message))
                .setCategory(NotificationCompat.CATEGORY_REMINDER)
                .setVisibility(NotificationCompat.VISIBILITY_PRIVATE)
                .setAutoCancel(true)
                .setOnlyAlertOnce(true)
                .setContentIntent(click)
                .build()
            if (p.edit().putString("lastDate", day).commit()) manager.notify(NOTIFICATION, notification)
        }
    }
}
