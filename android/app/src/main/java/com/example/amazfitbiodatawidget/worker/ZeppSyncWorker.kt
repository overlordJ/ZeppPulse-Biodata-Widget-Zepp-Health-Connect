package com.example.amazfitbiodatawidget.worker

import android.content.Context
import android.util.Log
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.ExistingWorkPolicy
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import com.example.amazfitbiodatawidget.data.BioDataRepository
import com.example.amazfitbiodatawidget.health.HealthConnectManager
import com.example.amazfitbiodatawidget.service.ZeppDataSyncService
import com.example.amazfitbiodatawidget.widget.BioDataAppWidgetProvider
import java.util.concurrent.TimeUnit

class ZeppSyncWorker(
    appContext: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(appContext, workerParams) {

    override suspend fun doWork(): Result {
        return try {
            val synced = HealthConnectManager.syncLatestBiometrics(applicationContext)
            Log.d(TAG, "Background sync completed (Health Connect updated=$synced)")
            BioDataAppWidgetProvider.updateAllWidgets(applicationContext)
            Result.success()
        } catch (e: Exception) {
            Log.e(TAG, "Background sync failed: ${e.message}", e)
            Result.retry()
        }
    }

    companion object {
        private const val TAG = "ZeppSyncWorker"
        private const val PERIODIC_WORK_NAME = "zepp_health_periodic_sync"
        private const val IMMEDIATE_WORK_NAME = "zepp_health_immediate_sync"

        fun applySyncSchedule(context: Context) {
            val interval = BioDataRepository.getInstance(context).getSyncInterval()
            if (interval.minutes >= 15) {
                schedulePeriodicSync(context, interval.minutes.toLong())
            } else {
                // Keep 15m WorkManager fallback and let foreground service handle Live/5m/10m polling
                schedulePeriodicSync(context, 15L)
            }
            try {
                ZeppDataSyncService.updateSchedule(context)
            } catch (_: Exception) {}
        }

        fun schedulePeriodicSync(context: Context, intervalMinutes: Long = 15L) {
            val safeInterval = intervalMinutes.coerceAtLeast(15L)
            val constraints = Constraints.Builder().build()

            val request = PeriodicWorkRequestBuilder<ZeppSyncWorker>(
                safeInterval, TimeUnit.MINUTES,
                5, TimeUnit.MINUTES
            )
                .setConstraints(constraints)
                .build()

            WorkManager.getInstance(context).enqueueUniquePeriodicWork(
                PERIODIC_WORK_NAME,
                ExistingPeriodicWorkPolicy.UPDATE,
                request
            )
        }

        fun triggerImmediateSync(context: Context) {
            val request = OneTimeWorkRequestBuilder<ZeppSyncWorker>().build()
            WorkManager.getInstance(context).enqueueUniqueWork(
                IMMEDIATE_WORK_NAME,
                ExistingWorkPolicy.REPLACE,
                request
            )
        }
    }
}
