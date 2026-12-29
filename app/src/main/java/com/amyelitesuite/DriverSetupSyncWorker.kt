package com.amyelitesuite

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkManager
import androidx.work.WorkerParameters

/** Compatibility worker: automatic Mapping setup notifications were retired. */
class DriverSetupSyncWorker(appContext: Context, workerParams: WorkerParameters) : CoroutineWorker(appContext, workerParams) {
    override suspend fun doWork(): Result = Result.success()

    companion object {
        const val UNIQUE_WORK_NAME = "amy_fx_driver_setup_sync"
        const val NEXT_CANDLE_WORK_NAME = "amy_fx_driver_next_candle"
        fun cancel(context: Context) {
            val manager = WorkManager.getInstance(context)
            manager.cancelUniqueWork(UNIQUE_WORK_NAME)
            manager.cancelUniqueWork(NEXT_CANDLE_WORK_NAME)
        }
        fun scheduleNextCandleSync(context: Context, chain: Boolean = false) = cancel(context)
    }
}
