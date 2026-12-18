package com.amyelitesuite

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.Constraints
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.util.concurrent.TimeUnit

class DriverSetupSyncWorker(
    appContext: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(appContext, workerParams) {

    override suspend fun doWork(): Result = withContext(Dispatchers.IO) {
        FcmDeviceRegistrar.flushPendingSync(applicationContext)
        if (FcmDeviceRegistrar.isServerPushReady(applicationContext)) return@withContext Result.success()
        if (GoldWatchService.paused(applicationContext)) return@withContext Result.success()
        try {
            if (GoldWatchService.open()) GoldWatchService.poll(applicationContext)
        } catch (e: java.io.IOException) {
            android.util.Log.w("AmyFX-Watch", "Koneksi Mapping terputus")
        } catch (e: org.json.JSONException) {
            android.util.Log.w("AmyFX-Watch", "Data Mapping tidak lengkap")
        } finally {
            scheduleNextCandleSync(applicationContext, chain = tags.contains(NEXT_CANDLE_WORK_NAME))
        }
        Result.success()
    }

    companion object {
        const val UNIQUE_WORK_NAME = "amy_fx_driver_setup_sync"
        const val NEXT_CANDLE_WORK_NAME = "amy_fx_driver_next_candle"
        fun scheduleNextCandleSync(context: Context, chain: Boolean = false) {
            if (FcmDeviceRegistrar.isServerPushReady(context)) return
            val next = 300000L - System.currentTimeMillis() % 300000L + 15000L
            val request = OneTimeWorkRequestBuilder<DriverSetupSyncWorker>()
                .addTag(NEXT_CANDLE_WORK_NAME)
                .setInitialDelay(next, TimeUnit.MILLISECONDS)
                .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
                .build()
            WorkManager.getInstance(context).enqueueUniqueWork(
                NEXT_CANDLE_WORK_NAME,
                if (chain) ExistingWorkPolicy.APPEND_OR_REPLACE else ExistingWorkPolicy.KEEP,
                request
            )
        }
    }
}
