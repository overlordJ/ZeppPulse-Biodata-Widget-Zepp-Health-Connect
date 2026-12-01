package com.example.amazfitbiodatawidget.health

import android.content.Context
import android.util.Log
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.HeartRateRecord
import androidx.health.connect.client.records.RespiratoryRateRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.request.AggregateRequest
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import com.example.amazfitbiodatawidget.data.BioDataRepository
import com.example.amazfitbiodatawidget.widget.BioDataAppWidgetProvider
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.temporal.ChronoUnit

object HealthConnectManager {

    private const val TAG = "HealthConnectManager"

    val PERMISSIONS = setOf(
        HealthPermission.getReadPermission(HeartRateRecord::class),
        HealthPermission.getReadPermission(RespiratoryRateRecord::class),
        HealthPermission.getReadPermission(StepsRecord::class)
    )

    fun isAvailable(context: Context): Boolean {
        return HealthConnectClient.getSdkStatus(context) == HealthConnectClient.SDK_AVAILABLE
    }

    suspend fun hasPermissions(context: Context): Boolean {
        if (!isAvailable(context)) return false
        return try {
            val client = HealthConnectClient.getOrCreate(context)
            val granted = client.permissionController.getGrantedPermissions()
            granted.containsAll(PERMISSIONS)
        } catch (e: Exception) {
            Log.e(TAG, "Error checking permissions: ${e.message}")
            false
        }
    }

    /**
     * Queries Health Connect for the latest Heart Rate, Respiratory Rate, and today's Steps,
     * saves them to BioDataRepository, and refreshes all home screen widgets.
     */
    suspend fun syncLatestBiometrics(context: Context): Boolean {
        if (!isAvailable(context)) return false
        if (!hasPermissions(context)) return false

        return try {
            val client = HealthConnectClient.getOrCreate(context)
            val now = Instant.now()
            val twentyFourHoursAgo = now.minus(24, ChronoUnit.HOURS)
            val startOfDay = LocalDate.now().atStartOfDay(ZoneId.systemDefault()).toInstant()

            // 1. Latest Heart Rate
            var latestHr: Int? = null
            try {
                val hrResponse = client.readRecords(
                    ReadRecordsRequest(
                        recordType = HeartRateRecord::class,
                        timeRangeFilter = TimeRangeFilter.between(twentyFourHoursAgo, now)
                    )
                )
                val lastRecord = hrResponse.records.maxByOrNull { it.endTime }
                val lastSample = lastRecord?.samples?.maxByOrNull { it.time }
                if (lastSample != null && lastSample.beatsPerMinute > 0) {
                    latestHr = lastSample.beatsPerMinute.toInt()
                }
            } catch (e: Exception) {
                Log.w(TAG, "Heart rate read failed: ${e.message}")
            }

            // 2. Latest Respiratory Rate (Breathing)
            var latestBr: Int? = null
            try {
                val brResponse = client.readRecords(
                    ReadRecordsRequest(
                        recordType = RespiratoryRateRecord::class,
                        timeRangeFilter = TimeRangeFilter.between(twentyFourHoursAgo, now)
                    )
                )
                val lastBr = brResponse.records.maxByOrNull { it.time }
                if (lastBr != null && lastBr.rate > 0) {
                    latestBr = lastBr.rate.toInt()
                }
            } catch (e: Exception) {
                Log.w(TAG, "Respiratory rate read failed: ${e.message}")
            }

            // 3. Today's Total Steps
            var todaySteps: Int? = null
            try {
                val stepsAggregate = client.aggregate(
                    AggregateRequest(
                        metrics = setOf(StepsRecord.COUNT_TOTAL),
                        timeRangeFilter = TimeRangeFilter.between(startOfDay, now)
                    )
                )
                val count = stepsAggregate[StepsRecord.COUNT_TOTAL]
                if (count != null && count >= 0) {
                    todaySteps = count.toInt()
                }
            } catch (e: Exception) {
                Log.w(TAG, "Steps aggregate failed: ${e.message}")
            }

            if (latestHr != null || latestBr != null || todaySteps != null) {
                val repo = BioDataRepository.getInstance(context)
                repo.saveBioData(
                    heartRate = latestHr,
                    breathingRate = latestBr,
                    steps = todaySteps,
                    timestamp = System.currentTimeMillis()
                )
                BioDataAppWidgetProvider.updateAllWidgets(context)
                true
            } else {
                // Still refresh timestamp / UI
                BioDataAppWidgetProvider.updateAllWidgets(context)
                false
            }
        } catch (e: Exception) {
            Log.e(TAG, "Health Connect sync error: ${e.message}", e)
            false
        }
    }
}
