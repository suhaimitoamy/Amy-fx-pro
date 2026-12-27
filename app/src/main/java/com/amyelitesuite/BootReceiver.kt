package com.amyelitesuite

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

/**
 * Keeps the retired local Mapping scanner disabled after boot or app update.
 * Restore the user-visible watch and background checks.
 */
class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        val action = intent?.action ?: return
        if (
            action != Intent.ACTION_BOOT_COMPLETED &&
            action != Intent.ACTION_LOCKED_BOOT_COMPLETED &&
            action != Intent.ACTION_MY_PACKAGE_REPLACED &&
            action != "android.intent.action.QUICKBOOT_POWERON"
        ) return

        context.getSharedPreferences("AmyFXPrefs", Context.MODE_PRIVATE)
            .edit()
            .remove(KEY_BSL_TARGET)
            .remove(KEY_SSL_TARGET)
            .remove(KEY_TARGET_UPDATED_AT)
            .remove(KEY_UPPER_ARMED)
            .remove(KEY_LOWER_ARMED)
            .putBoolean(KEY_SCANNER_ENABLED, false)
            .apply()

        Log.d("AmyFX", "Legacy local Mapping scanner remains disabled")

        if (action != Intent.ACTION_LOCKED_BOOT_COMPLETED) {
            runCatching { DisciplineReminder.schedule(context) }
            try {
                MarketReminder.schedule(context)
                ProUpdateWorker.schedule(context)
                ProUpdateWorker.checkSoon(context)
                FcmDeviceRegistrar.registerCurrentToken(context, force = action == Intent.ACTION_MY_PACKAGE_REPLACED)
                FcmDeviceRegistrar.flushPendingSync(context)
            } catch (e: Exception) {
                Log.w("AmyFX", "Failed to re-arm updater or FCM registration on boot", e)
            }
            if (!FcmDeviceRegistrar.isServerPushReady(context)) {
                GoldWatchService.ensure(context)
            }
        }

        // Re-arm daily learning reminder alarm and fallback sync when server FCM is not ready
        try {
            LearningReminderReceiver.schedule(context)
            LearningReminderWorker.schedule(context)
            if (!FcmDeviceRegistrar.isServerPushReady(context)) {
                DriverSetupSyncWorker.scheduleNextCandleSync(context)
            }
            if (!FcmDeviceRegistrar.hasAlarmEvidence(context) && PriceAlertNativeEvaluator.hasActiveAlerts(context)) {
                PriceAlertSyncWorker.scheduleNext(context, delaySeconds = 30L)
            }
        } catch (e: Exception) {
            Log.w("AmyFX", "Failed to re-arm learning reminder or candle sync on boot", e)
        }
    }

    companion object {
        private const val KEY_SCANNER_ENABLED = "scanner_enabled"
        private const val KEY_BSL_TARGET = "scanner_bsl_target"
        private const val KEY_SSL_TARGET = "scanner_ssl_target"
        private const val KEY_TARGET_UPDATED_AT = "scanner_target_updated_at"
        private const val KEY_UPPER_ARMED = "scanner_upper_armed"
        private const val KEY_LOWER_ARMED = "scanner_lower_armed"
    }
}
