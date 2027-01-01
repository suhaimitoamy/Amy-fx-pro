package com.amyelitesuite

import android.content.Context
import androidx.work.Worker
import androidx.work.WorkerParameters

class AlarmConnectionWorker(context: Context, params: WorkerParameters) : Worker(context, params) {
    override fun doWork(): Result = if (FcmAlarmClient.retryConnection(applicationContext) || runAttemptCount >= 4) Result.success() else Result.retry()
}

class AlarmProofWorker(context: Context, params: WorkerParameters) : Worker(context, params) {
    override fun doWork(): Result {
        val nonce=inputData.getString("nonce") ?: return Result.success()
        val install=inputData.getString("install") ?: return Result.success()
        val fp=inputData.getString("fingerprint") ?: return Result.success()
        val expires=inputData.getLong("expires",0L)
        if (expires<=System.currentTimeMillis() || runAttemptCount>=4) return Result.success()
        return if (FcmAlarmClient.confirmProof(applicationContext,nonce,expires,install,fp)) Result.success() else Result.retry()
    }
}
