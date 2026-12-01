package com.example.amazfitbiodatawidget.service

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.IBinder
import android.util.Log
import androidx.core.app.NotificationCompat
import com.example.amazfitbiodatawidget.MainActivity
import com.example.amazfitbiodatawidget.R
import com.example.amazfitbiodatawidget.data.BioDataRepository
import com.example.amazfitbiodatawidget.data.SyncInterval
import com.example.amazfitbiodatawidget.health.HealthConnectManager
import com.example.amazfitbiodatawidget.widget.BioDataAppWidgetProvider
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStream
import java.net.InetAddress
import java.net.ServerSocket
import java.net.Socket
import kotlin.concurrent.thread

class ZeppDataSyncService : Service() {

    private var serverSocket: ServerSocket? = null
    @Volatile
    private var isRunning = false

    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private var pollingJob: Job? = null

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
        val interval = BioDataRepository.getInstance(applicationContext).getSyncInterval()
        startForeground(NOTIFICATION_ID, buildNotification("Sync: ${interval.label} • Bridge port $PORT"))
        startHttpServer()
        restartPollingLoop()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_STOP_SERVICE -> {
                stopSelf()
                return START_NOT_STICKY
            }
            ACTION_UPDATE_SCHEDULE -> {
                val interval = BioDataRepository.getInstance(applicationContext).getSyncInterval()
                val nm = getSystemService(NotificationManager::class.java)
                nm?.notify(NOTIFICATION_ID, buildNotification("Sync: ${interval.label} • Bridge port $PORT"))
                restartPollingLoop()
            }
        }
        return START_STICKY
    }

    override fun onDestroy() {
        isRunning = false
        pollingJob?.cancel()
        serviceScope.cancel()
        try {
            serverSocket?.close()
        } catch (_: Exception) {}
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun restartPollingLoop() {
        pollingJob?.cancel()
        val interval = BioDataRepository.getInstance(applicationContext).getSyncInterval()
        val delayMs = when (interval) {
            SyncInterval.LIVE -> 60_000L
            SyncInterval.MIN_5 -> 5 * 60_000L
            SyncInterval.MIN_10 -> 10 * 60_000L
            else -> return // 15m and 30m are handled by battery-friendly WorkManager
        }

        pollingJob = serviceScope.launch {
            while (isActive) {
                try {
                    HealthConnectManager.syncLatestBiometrics(applicationContext)
                } catch (e: Exception) {
                    Log.w(TAG, "Polling sync failed: ${e.message}")
                }
                delay(delayMs)
            }
        }
    }

    private fun startHttpServer() {
        isRunning = true
        thread(isDaemon = true, name = "ZeppHttpServerThread") {
            try {
                serverSocket = ServerSocket(PORT, 50, InetAddress.getByName("127.0.0.1"))
                Log.d(TAG, "Local HTTP server listening on http://127.0.0.1:$PORT/api/bio")

                while (isRunning) {
                    val client = serverSocket?.accept() ?: break
                    thread(isDaemon = true) {
                        handleClient(client)
                    }
                }
            } catch (e: Exception) {
                if (isRunning) {
                    Log.e(TAG, "Server error: ${e.message}", e)
                }
            }
        }
    }

    private fun handleClient(socket: Socket) {
        try {
            socket.use { s ->
                val reader = BufferedReader(InputStreamReader(s.getInputStream()))
                val firstLine = reader.readLine() ?: return
                val parts = firstLine.split(" ")
                val method = if (parts.isNotEmpty()) parts[0] else "GET"
                val path = if (parts.size > 1) parts[1] else "/"

                var contentLength = 0
                var line: String? = reader.readLine()
                while (!line.isNullOrEmpty()) {
                    if (line.lowercase().startsWith("content-length:")) {
                        contentLength = line.substring(15).trim().toIntOrNull() ?: 0
                    }
                    line = reader.readLine()
                }

                val body = if (contentLength > 0) {
                    val buffer = CharArray(contentLength)
                    var readTotal = 0
                    while (readTotal < contentLength) {
                        val count = reader.read(buffer, readTotal, contentLength - readTotal)
                        if (count == -1) break
                        readTotal += count
                    }
                    String(buffer, 0, readTotal)
                } else ""

                val repo = BioDataRepository.getInstance(applicationContext)

                var responseJson: String
                var responseCode: String

                if (path.startsWith("/api/bio")) {
                    if (method.equals("POST", ignoreCase = true) && body.isNotEmpty()) {
                        try {
                            val json = JSONObject(body)
                            val hr = when {
                                json.has("heartRate") -> json.getInt("heartRate")
                                json.has("heart_rate") -> json.getInt("heart_rate")
                                json.has("hr") -> json.getInt("hr")
                                else -> null
                            }
                            val br = when {
                                json.has("breathing") -> json.getInt("breathing")
                                json.has("breathingRate") -> json.getInt("breathingRate")
                                json.has("breathing_rate") -> json.getInt("breathing_rate")
                                json.has("br") -> json.getInt("br")
                                else -> null
                            }
                            val steps = when {
                                json.has("steps") -> json.getInt("steps")
                                json.has("step") -> json.getInt("step")
                                else -> null
                            }
                            val stress = when {
                                json.has("stress") -> json.getInt("stress")
                                else -> null
                            }
                            val spo2 = when {
                                json.has("spo2") -> json.getInt("spo2")
                                else -> null
                            }
                            val battery = when {
                                json.has("batteryLevel") -> json.getInt("batteryLevel")
                                json.has("battery") -> json.getInt("battery")
                                else -> null
                            }
                            val timestamp = json.optLong("timestamp", System.currentTimeMillis())

                            repo.saveBioData(hr, br, steps, timestamp, stress, battery, spo2)
                            BioDataAppWidgetProvider.updateAllWidgets(applicationContext)

                            responseCode = "200 OK"
                            responseJson = """{"status":"ok","message":"Data received and widget updated"}"""
                        } catch (e: Exception) {
                            responseCode = "400 Bad Request"
                            responseJson = """{"status":"error","message":"${e.message}"}"""
                        }
                    } else {
                        val current = repo.getBioData()
                        responseCode = "200 OK"
                        responseJson = JSONObject().apply {
                            put("heartRate", current.heartRate)
                            put("breathingRate", current.breathingRate)
                            put("steps", current.steps)
                            put("stress", current.stress)
                            put("spo2", current.spo2)
                            put("timestamp", current.timestamp)
                        }.toString()
                    }
                } else {
                    responseCode = "404 Not Found"
                    responseJson = """{"status":"error","message":"Endpoint not found"}"""
                }

                val response = "HTTP/1.1 $responseCode\r\n" +
                        "Content-Type: application/json; charset=utf-8\r\n" +
                        "Access-Control-Allow-Origin: *\r\n" +
                        "Content-Length: ${responseJson.toByteArray().size}\r\n" +
                        "Connection: close\r\n\r\n" +
                        responseJson

                val out: OutputStream = s.getOutputStream()
                out.write(response.toByteArray(Charsets.UTF_8))
                out.flush()
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error handling client request: ${e.message}")
        }
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Amazfit BioData Sync",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Receives live biometric metrics from Amazfit / Zepp OS"
            }
            val manager = getSystemService(NotificationManager::class.java)
            manager?.createNotificationChannel(channel)
        }
    }

    private fun buildNotification(text: String): Notification {
        val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        } else {
            PendingIntent.FLAG_UPDATE_CURRENT
        }

        val openAppIntent = Intent(this, MainActivity::class.java)
        val pendingIntent = PendingIntent.getActivity(this, 0, openAppIntent, flags)

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("Amazfit Watch Sync")
            .setContentText(text)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentIntent(pendingIntent)
            .setOngoing(true)
            .build()
    }

    companion object {
        private const val TAG = "ZeppDataSyncService"
        const val PORT = 8765
        const val CHANNEL_ID = "amazfit_sync_channel"
        const val NOTIFICATION_ID = 2001
        const val ACTION_STOP_SERVICE = "com.example.amazfitbiodatawidget.STOP_SERVICE"
        const val ACTION_UPDATE_SCHEDULE = "com.example.amazfitbiodatawidget.UPDATE_SCHEDULE"

        fun startService(context: Context) {
            val intent = Intent(context, ZeppDataSyncService::class.java)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(intent)
            } else {
                context.startService(intent)
            }
        }

        fun updateSchedule(context: Context) {
            val intent = Intent(context, ZeppDataSyncService::class.java).apply {
                action = ACTION_UPDATE_SCHEDULE
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(intent)
            } else {
                context.startService(intent)
            }
        }

        fun stopService(context: Context) {
            val intent = Intent(context, ZeppDataSyncService::class.java).apply {
                action = ACTION_STOP_SERVICE
            }
            context.startService(intent)
        }
    }
}
