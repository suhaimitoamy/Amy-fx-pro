package com.amyelitesuite

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.graphics.Color
import android.media.AudioAttributes
import android.net.Uri
import android.os.Build
import androidx.work.Constraints
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import java.util.concurrent.TimeUnit

class AmyFxApplication : android.app.Application() {
    override fun onCreate() {
        super.onCreate()

        createNotificationChannels()
        ProUpdateWorker.schedule(this)
        ProUpdateWorker.checkSoon(this)

        // FCM adalah jalur utama untuk breaking news, setup trading, alarm harga, dan status posisi.
        // Registrasi otomatis ke Breaking News (Supabase lama, read-only) dan backend FCM Vercel mandiri.
        FcmDeviceRegistrar.registerCurrentToken(this)
        FcmDeviceRegistrar.flushPendingSync(this)

        // WorkManager tetap khusus fallback news yang sudah ada.
        scheduleNewsFallback()

        // Background worker fallback untuk setup driver & alarm harga (otomatis diam bila server FCM sudah aktif).
        scheduleDriverSetupWorker()

        // Background alarm & worker terjadwal untuk pengingat materi belajar & skill trading
        LearningReminderReceiver.schedule(this)
        LearningReminderWorker.schedule(this)

        // Channel Alarm Harga Kustom + fallback worker jika server FCM belum aktif
        PriceAlertNativeEvaluator.createAlarmChannel(this)
        if (!FcmDeviceRegistrar.isServerPushReady(this) && PriceAlertNativeEvaluator.hasActiveAlerts(this)) {
            PriceAlertSyncWorker.scheduleNext(this, delaySeconds = 30L)
        }
    }

    private fun createNotificationChannels() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val manager = getSystemService(NotificationManager::class.java)

        val newsChannel = NotificationChannel(
            NEWS_CHANNEL_ID,
            "Amy FX Breaking News",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "Breaking news XAU/USD yang tetap muncul saat Amy FX ditutup"
            enableVibration(true)
            enableLights(true)
            setShowBadge(true)
        }
        manager.createNotificationChannel(newsChannel)

        val goldAudioAttributes = AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_NOTIFICATION_EVENT)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build()
        val goldSoundUri = Uri.parse("android.resource://$packageName/${R.raw.amy_gold_chime}")

        val setupChannel = NotificationChannel(
            SETUP_TRADING_CHANNEL_ID,
            "Setup Trading XAU/USD",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "Notifikasi setup BUY/SELL, konfirmasi M5 retracement, entry ready, dan invalidasi"
            enableVibration(true)
            vibrationPattern = longArrayOf(0, 80, 50, 80, 50, 120)
            enableLights(true)
            lightColor = Color.rgb(16, 185, 129)
            setShowBadge(true)
            setSound(goldSoundUri, goldAudioAttributes)
        }
        manager.createNotificationChannel(setupChannel)

        val positionChannel = NotificationChannel(
            POSITION_MGMT_CHANNEL_ID,
            "Manajemen Posisi XAU/USD",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "Pembaruan TP1, partial close, break even, trailing SL, TP2, dan SL"
            enableVibration(true)
            vibrationPattern = longArrayOf(0, 120, 60, 120)
            enableLights(true)
            lightColor = Color.rgb(245, 196, 81)
            setShowBadge(true)
            setSound(goldSoundUri, goldAudioAttributes)
        }
        manager.createNotificationChannel(positionChannel)

        val updateChannel = NotificationChannel(
            UPDATES_CHANNEL_ID,
            "Update Amy FX Pro",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "Pemberitahuan rilis versi terbaru Amy FX Pro"
            enableVibration(true)
            enableLights(true)
            lightColor = Color.rgb(105, 183, 255)
            setShowBadge(true)
        }
        manager.createNotificationChannel(updateChannel)

        val scalperChannel = NotificationChannel(
            MARKET_CONTEXT_CHANNEL_ID,
            "Amy FX Market Context",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "Perubahan struktur dan area penting Gold XAU/USD"
            enableVibration(true)
            enableLights(true)
            lightColor = Color.rgb(212, 175, 55)
            setShowBadge(true)
        }
        manager.createNotificationChannel(scalperChannel)

        val learningChannel = NotificationChannel(
            LEARNING_REMINDER_CHANNEL_ID,
            "Amy FX Pengingat Belajar",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "Pengingat harian materi ICT dan peningkatan skill trading"
            enableVibration(true)
            enableLights(true)
            lightColor = Color.rgb(56, 189, 248)
            setShowBadge(true)
        }
        manager.createNotificationChannel(learningChannel)

        val goldChannel = NotificationChannel(
            GOLD_SIGNAL_CHANNEL_ID,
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
    }

    private fun scheduleNewsFallback() {
        val workManager = WorkManager.getInstance(this)
        val prefs = getSharedPreferences("amyfx_news_settings", Context.MODE_PRIVATE)
        if (!prefs.getBoolean("news_notifications_enabled", true)) {
            workManager.cancelUniqueWork(NewsSyncWorker.UNIQUE_WORK_NAME)
            return
        }

        val constraints = Constraints.Builder()
            .setRequiredNetworkType(NetworkType.CONNECTED)
            .build()

        val request = PeriodicWorkRequestBuilder<NewsSyncWorker>(15, TimeUnit.MINUTES)
            .setInitialDelay(1, TimeUnit.MINUTES)
            .setConstraints(constraints)
            .build()

        workManager.enqueueUniquePeriodicWork(
            NewsSyncWorker.UNIQUE_WORK_NAME,
            ExistingPeriodicWorkPolicy.UPDATE,
            request
        )
    }

    private fun scheduleDriverSetupWorker() {
        val workManager = WorkManager.getInstance(this)
        if (FcmDeviceRegistrar.isServerPushReady(this)) {
            workManager.cancelUniqueWork(DriverSetupSyncWorker.UNIQUE_WORK_NAME)
            return
        }
        val constraints = Constraints.Builder()
            .setRequiredNetworkType(NetworkType.CONNECTED)
            .build()

        val request = PeriodicWorkRequestBuilder<DriverSetupSyncWorker>(15, TimeUnit.MINUTES)
            .setInitialDelay(1, TimeUnit.MINUTES)
            .setConstraints(constraints)
            .build()

        workManager.enqueueUniquePeriodicWork(
            DriverSetupSyncWorker.UNIQUE_WORK_NAME,
            ExistingPeriodicWorkPolicy.UPDATE,
            request
        )

        // Rantai sinkronisasi persis di pergantian candle M15 (zero-delay)
        try {
            DriverSetupSyncWorker.scheduleNextCandleSync(this)
        } catch (_: Exception) {}
    }

    companion object {
        const val NEWS_CHANNEL_ID = "amy_news_v2"
        const val SETUP_TRADING_CHANNEL_ID = "amy_setup_trading_v1"
        const val POSITION_MGMT_CHANNEL_ID = "amy_position_mgmt_v1"
        const val UPDATES_CHANNEL_ID = "amy_pro_updates"
        const val SCALPER_CHANNEL_ID = "amy_scalper_v1"
        const val MARKET_CONTEXT_CHANNEL_ID = "amy_market_context_v1"
        const val GOLD_SIGNAL_CHANNEL_ID = "amy_gold_signal_channel"
        const val LEARNING_REMINDER_CHANNEL_ID = "amy_learning_reminder_v1"
        const val PREVIEW_APPLICATION_ID = "com.amyelitesuite.learningpreview"
    }
}
