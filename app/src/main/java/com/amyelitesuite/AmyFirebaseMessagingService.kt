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
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage

class AmyFirebaseMessagingService : FirebaseMessagingService() {
    override fun onNewToken(token: String) {
        super.onNewToken(token)
        FcmDeviceRegistrar.register(this, token, force = true)
    }

    override fun onDeletedMessages() {
        super.onDeletedMessages()
        FcmDeviceRegistrar.registerCurrentToken(this, force = true)
    }

    override fun onMessageReceived(message: RemoteMessage) {
        super.onMessageReceived(message)
        val data = message.data
        when (data["notification_type"]?.lowercase()) {
            "market_context" -> return
            "scalper" -> return // The retired setup channel must never surface as a new idea.
            "mapping_m5" -> runCatching {
                GoldWatchService.setup(this, org.json.JSONObject(data["mapping"] ?: return))
            }
            "mapping_setup" -> Unit // Automatic setup output retired; manual alarms remain active.
            "price_alarm" -> handlePriceAlarmMessage(message)
            "position_update" -> handlePositionUpdateMessage(message)
            "pro_update" -> handleProUpdateMessage(message)
            "fcm_test" -> handleTestMessage(message)
            "calendar_reminder" -> handleCalendarReminder(message)
            else -> handleNewsMessage(message)
        }
    }

    // This dedicated route is never interpreted as Breaking News or a price alert.
    private fun handleCalendarReminder(message: RemoteMessage) {
        val data = message.data
        if (!CalendarPushClient.enabled(applicationContext)) return
        val expiry = data["expires_at"]?.toLongOrNull() ?: return
        val now = System.currentTimeMillis()
        if (expiry <= now || expiry > now + 5 * 60_000L) return
        val eventId = data["event_id"]?.takeIf { it.matches(Regex("[a-f0-9]{48}")) } ?: return
        val title = data["title"]?.takeIf { it == "Pengingat kalender USD" } ?: return
        val body = data["body"]?.takeIf { it.isNotBlank() && it.length <= 240 } ?: return
        showNotification(
            channelId = "amy_calendar_reminders_v1",
            channelName = "Pengingat kalender USD",
            channelDescription = "Pengingat kalender pilihan pengguna",
            title = title, body = body, gateKey = "fcm_calendar|$eventId", requestSeed = eventId,
            targetUrl = "https://appassets.androidplatform.net/assets/apps/market-intel/index.html#calendar",
            route = "Market Intel", lightColor = Color.rgb(245, 196, 81),
            category = NotificationCompat.CATEGORY_EVENT, useGoldChime = false
        )
    }

    private fun isExpired(data: Map<String, String>): Boolean {
        val expiresAt = data["expires_at"]?.toLongOrNull() ?: return false
        return expiresAt > 0L && System.currentTimeMillis() > expiresAt
    }

    private fun handleMappingSetupMessage(message: RemoteMessage) {
        val data = message.data
        if (isExpired(data) || !AmyFxNotificationGate.isGoldMarketOpen(System.currentTimeMillis())) return
        val eventId = data["event_id"] ?: data["setup_id"] ?: return
        val title = message.notification?.title ?: data["title"] ?: "Setup Trading XAU/USD"
        val body = message.notification?.body ?: data["body"] ?: return
        showNotification(
            channelId = AmyFxApplication.SETUP_TRADING_CHANNEL_ID,
            channelName = "Setup Trading XAU/USD",
            channelDescription = "Notifikasi setup BUY/SELL, konfirmasi M5 retracement, entry ready, dan invalidasi",
            title = title,
            body = body,
            gateKey = "fcm_setup|$eventId",
            requestSeed = eventId,
            targetUrl = "https://appassets.androidplatform.net/assets/apps/mapping/index.html#Dashboard",
            route = "Dashboard",
            lightColor = Color.rgb(16, 185, 129),
            category = NotificationCompat.CATEGORY_EVENT,
            useGoldChime = true
        )
    }

    private fun handlePriceAlarmMessage(message: RemoteMessage) {
        val data = message.data
        if (isExpired(data) || !AmyFxNotificationGate.isGoldMarketOpen(System.currentTimeMillis())) return
        val eventId = data["event_id"] ?: data["alarm_id"] ?: return
        val alarmId = data["alarm_id"].orEmpty()
        val createdAt = data["alarm_created_at"]?.toLongOrNull() ?: 0L
        val price = data["alarm_price"]?.toDoubleOrNull() ?: 0.0
        if (!PriceAlertNativeEvaluator.markTriggeredSilently(
                applicationContext, alarmId, createdAt, System.currentTimeMillis(), price,
                data["alarm_target"]?.toDoubleOrNull() ?: return, data["alarm_direction"] ?: return,
                data["alarm_sample_at"]?.toLongOrNull() ?: return)) return
        val title = message.notification?.title ?: data["title"] ?: "🔔 ALARM HARGA XAU/USD"
        val body = message.notification?.body ?: data["body"] ?: "Target harga telah tersentuh."
        showNotification(
            channelId = PriceAlertNativeEvaluator.CHANNEL_ID,
            channelName = "Amy FX Alarm Harga Kustom",
            channelDescription = "Notifikasi pop-up alarm target harga XAU/USD di Peta Harga dan Chart Gold",
            title = title,
            body = body,
            gateKey = "fcm_alarm|$eventId",
            requestSeed = eventId,
            targetUrl = "https://appassets.androidplatform.net/assets/apps/mapping/index.html#Dashboard",
            route = "Dashboard",
            lightColor = Color.rgb(245, 196, 81),
            category = NotificationCompat.CATEGORY_ALARM,
            useGoldChime = true
        )
    }

    private fun handlePositionUpdateMessage(message: RemoteMessage) {
        val data = message.data
        if (isExpired(data) || !AmyFxNotificationGate.isGoldMarketOpen(System.currentTimeMillis())) return
        val eventId = data["event_id"] ?: return
        val title = message.notification?.title ?: data["title"] ?: "Pembaruan Posisi XAU/USD"
        val body = message.notification?.body ?: data["body"] ?: return
        showNotification(
            channelId = AmyFxApplication.POSITION_MGMT_CHANNEL_ID,
            channelName = "Manajemen Posisi XAU/USD",
            channelDescription = "Pembaruan TP1, partial close, break even, trailing SL, TP2, dan SL",
            title = title,
            body = body,
            gateKey = "fcm_pos|$eventId",
            requestSeed = eventId,
            targetUrl = "https://appassets.androidplatform.net/assets/apps/mapping/index.html#Dashboard",
            route = "Dashboard",
            lightColor = Color.rgb(245, 196, 81),
            category = NotificationCompat.CATEGORY_EVENT,
            useGoldChime = true
        )
    }

    private fun handleProUpdateMessage(message: RemoteMessage) {
        val data = message.data
        val code = data["version_code"]?.toIntOrNull() ?: return
        val name = data["version_name"] ?: return
        ProUpdateWorker.announce(applicationContext, code, name)
    }

    private fun handleTestMessage(message: RemoteMessage) {
        val data = message.data
        val eventId = data["event_id"] ?: "test_${System.currentTimeMillis()}"
        val title = message.notification?.title ?: data["title"] ?: "🔔 Tes Push Firebase Amy FX Pro"
        val body = message.notification?.body ?: data["body"] ?: "Push Firebase aktif untuk perangkat ini."
        showNotification(
            channelId = PriceAlertNativeEvaluator.CHANNEL_ID,
            channelName = "Amy FX Alarm Harga Kustom",
            channelDescription = "Notifikasi pop-up alarm target harga XAU/USD di Peta Harga dan Chart Gold",
            title = title,
            body = body,
            gateKey = "tes alarm harga|$eventId",
            requestSeed = eventId,
            targetUrl = "https://appassets.androidplatform.net/assets/apps/mapping/index.html#Dashboard",
            route = "Dashboard",
            lightColor = Color.rgb(245, 196, 81),
            category = NotificationCompat.CATEGORY_ALARM,
            useGoldChime = true
        )
    }

    private fun handleNewsMessage(message: RemoteMessage) {
        val data = message.data
        val newsId = data["news_id"] ?: data["id"] ?: ""
        val title = message.notification?.title ?: data["title"] ?: "Breaking News XAU/USD"
        val body = message.notification?.body ?: data["body"] ?: data["text"] ?: "Berita baru telah tersedia."
        val suppliedTarget = data["target_url"].orEmpty()
        val targetUrl = when {
            suppliedTarget.startsWith("https://appassets.androidplatform.net/assets/apps/market-intel/") -> suppliedTarget
            newsId.isNotBlank() -> "https://appassets.androidplatform.net/assets/apps/market-intel/index.html#news=${Uri.encode(newsId)}"
            else -> "https://appassets.androidplatform.net/assets/apps/market-intel/index.html"
        }
        showNotification(
            channelId = AmyFxApplication.NEWS_CHANNEL_ID,
            channelName = "Amy FX Breaking News",
            channelDescription = "Breaking news XAU/USD yang tetap muncul saat Amy FX ditutup",
            title = title,
            body = body,
            gateKey = AmyFxNotificationGate.newsContentKey(body),
            requestSeed = if (newsId.isBlank()) body else newsId,
            targetUrl = targetUrl,
            route = "MarketIntel",
            lightColor = Color.YELLOW,
            category = NotificationCompat.CATEGORY_MESSAGE,
            useGoldChime = false
        )
    }

    private fun showNotification(
        channelId: String,
        channelName: String,
        channelDescription: String,
        title: String,
        body: String,
        gateKey: String,
        requestSeed: String,
        targetUrl: String,
        route: String,
        lightColor: Int,
        category: String,
        useGoldChime: Boolean
    ) {
        if (
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) return
        if (!AmyFxNotificationGate.shouldNotify(applicationContext, gateKey, System.currentTimeMillis())) return

        val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            manager.createNotificationChannel(NotificationChannel(channelId, channelName, NotificationManager.IMPORTANCE_HIGH).apply {
                description = channelDescription
                enableLights(true)
                this.lightColor = lightColor
                enableVibration(true)
                setShowBadge(true)
                if (useGoldChime) {
                    val usage = if (category == NotificationCompat.CATEGORY_ALARM) {
                        AudioAttributes.USAGE_ALARM
                    } else {
                        AudioAttributes.USAGE_NOTIFICATION_EVENT
                    }
                    setSound(
                        Uri.parse("android.resource://$packageName/${R.raw.amy_gold_chime}"),
                        AudioAttributes.Builder().setUsage(usage).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()
                    )
                }
            })
        }

        val intent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra("target_url", targetUrl)
            putExtra("amyfx_route", route)
            data = Uri.parse(targetUrl)
        }
        val requestCode = requestSeed.hashCode()
        val pendingIntent = PendingIntent.getActivity(
            this,
            requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val notification = NotificationCompat.Builder(this, channelId)
            .setSmallIcon(R.drawable.ic_stat_amy_fx)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(category)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setDefaults(NotificationCompat.DEFAULT_ALL)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .build()
        manager.notify(AmyFxNotificationGate.stableId(gateKey, requestCode), notification)
    }
}
