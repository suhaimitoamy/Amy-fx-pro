package com.amyelitesuite

import android.app.Service
import android.content.Context
import android.content.Intent
import org.json.JSONObject

/** Retired Vercel foreground monitor. Manual alarms use the local tick/closed-M1 worker. */
class GoldWatchService : Service() {
    override fun onBind(intent: Intent?) = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == "pause") prefs(this).edit().putBoolean("paused",true).apply()
        PriceAlertSyncWorker.reconcile(this)
        stopSelf()
        return START_NOT_STICKY
    }

    companion object {
        private fun prefs(c:Context)=c.getSharedPreferences("gold_watch",Context.MODE_PRIVATE)
        fun paused(c:Context)=prefs(c).getBoolean("paused",false)
        fun open()=SessionClock.isGoldMarketOpen() && AmyFxNotificationGate.isGoldMarketOpen(System.currentTimeMillis())
        // Kept as a compatibility entry point for existing JNI/JS schedules.
        fun refresh() = Unit
        fun stopIfServerActive(c: Context) = ensure(c)

        fun ensure(c:Context,resume:Boolean=false) {
            if (resume && paused(c)) prefs(c).edit().putBoolean("paused",false).apply()
            runCatching { c.stopService(Intent(c, GoldWatchService::class.java)) }
            DriverSetupSyncWorker.cancel(c)
            PriceAlertSyncWorker.reconcile(c)
        }

        fun poll(c:Context) {
            prefs(c).edit().remove("pending").apply()
        }

        @Synchronized fun setup(c:Context,m:JSONObject) {
            // Automatic setups remain retired, including messages from old versions.
            prefs(c).edit().remove("pending").apply()
        }
    }
}
