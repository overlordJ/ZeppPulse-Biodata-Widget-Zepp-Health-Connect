package com.example.amazfitbiodatawidget.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.View
import android.widget.RemoteViews
import androidx.core.content.ContextCompat
import com.example.amazfitbiodatawidget.MainActivity
import com.example.amazfitbiodatawidget.R
import com.example.amazfitbiodatawidget.data.BioData
import com.example.amazfitbiodatawidget.data.BioDataRepository
import com.example.amazfitbiodatawidget.data.WidgetDisplayMode
import com.example.amazfitbiodatawidget.data.WidgetTheme
import com.example.amazfitbiodatawidget.worker.ZeppSyncWorker
import kotlin.math.sin

class BioDataAppWidgetProvider : AppWidgetProvider() {

    private enum class WidgetGridSize {
        PILL_2X1,
        QUADRANT_2X2,
        WIDE_4X2,
        HUB_4X4
    }

    override fun onEnabled(context: Context) {
        super.onEnabled(context)
        ZeppSyncWorker.schedulePeriodicSync(context)
        updateAllWidgets(context)
    }

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
    }

    override fun onAppWidgetOptionsChanged(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int,
        newOptions: Bundle?
    ) {
        super.onAppWidgetOptionsChanged(context, appWidgetManager, appWidgetId, newOptions)
        updateAppWidget(context, appWidgetManager, appWidgetId)
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        val repo = BioDataRepository.getInstance(context)
        val appWidgetManager = AppWidgetManager.getInstance(context)

        when (intent.action) {
            ACTION_CYCLE_MODE -> {
                val widgetId = intent.getIntExtra(
                    AppWidgetManager.EXTRA_APPWIDGET_ID,
                    AppWidgetManager.INVALID_APPWIDGET_ID
                )
                if (widgetId != AppWidgetManager.INVALID_APPWIDGET_ID) {
                    repo.cycleWidgetMode(widgetId)
                    updateAppWidget(context, appWidgetManager, widgetId)
                } else {
                    val allIds = appWidgetManager.getAppWidgetIds(
                        ComponentName(context, BioDataAppWidgetProvider::class.java)
                    )
                    for (id in allIds) {
                        repo.cycleWidgetMode(id)
                        updateAppWidget(context, appWidgetManager, id)
                    }
                }
            }

            ACTION_REFRESH -> {
                ZeppSyncWorker.triggerImmediateSync(context)
                updateAllWidgets(context)
            }

            ACTION_UPDATE_DATA -> {
                val hr = if (intent.hasExtra(EXTRA_HEART_RATE)) intent.getIntExtra(EXTRA_HEART_RATE, 0) else null
                val br = if (intent.hasExtra(EXTRA_BREATHING_RATE)) intent.getIntExtra(EXTRA_BREATHING_RATE, 0) else null
                val steps = if (intent.hasExtra(EXTRA_STEPS)) intent.getIntExtra(EXTRA_STEPS, 0) else null
                val ts = intent.getLongExtra(EXTRA_TIMESTAMP, System.currentTimeMillis())

                repo.saveBioData(hr, br, steps, ts)
                updateAllWidgets(context)
            }
        }
    }

    companion object {
        private const val TAG = "BioDataWidgetProvider"

        const val ACTION_CYCLE_MODE = "com.example.amazfitbiodatawidget.ACTION_CYCLE_MODE"
        const val ACTION_REFRESH = "com.example.amazfitbiodatawidget.ACTION_REFRESH"
        const val ACTION_UPDATE_DATA = "com.example.amazfitbiodatawidget.ACTION_UPDATE_DATA"

        const val EXTRA_HEART_RATE = "heart_rate"
        const val EXTRA_BREATHING_RATE = "breathing_rate"
        const val EXTRA_STEPS = "steps"
        const val EXTRA_TIMESTAMP = "timestamp"

        private fun determineGridSize(appWidgetManager: AppWidgetManager, appWidgetId: Int): WidgetGridSize {
            val options = appWidgetManager.getAppWidgetOptions(appWidgetId)
            val minWidth = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 280)
            val minHeight = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 110)

            return when {
                minHeight < 105 -> WidgetGridSize.PILL_2X1
                minWidth < 240 -> WidgetGridSize.QUADRANT_2X2
                minHeight >= 210 -> WidgetGridSize.HUB_4X4
                else -> WidgetGridSize.WIDE_4X2
            }
        }

        fun updateAppWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int
        ) {
            try {
                val repo = BioDataRepository.getInstance(context)
                val data = repo.getBioData()
                val mode = repo.getWidgetMode(appWidgetId)
                val gridSize = determineGridSize(appWidgetManager, appWidgetId)

                val views = when (gridSize) {
                    WidgetGridSize.PILL_2X1 -> build2x1Views(context, repo, data)
                    WidgetGridSize.QUADRANT_2X2 -> build2x2Views(context, repo, data)
                    WidgetGridSize.HUB_4X4 -> build4x4Views(context, repo, data)
                    WidgetGridSize.WIDE_4X2 -> build4x2Views(context, repo, data, mode, appWidgetId)
                }

                // Apply selected Theme + Transparency Bitmap background
                val theme = repo.getWidgetTheme()
                val opacity = repo.getWidgetOpacity()
                val bgBitmap = createThemedBackgroundBitmap(theme, opacity, gridSize)
                views.setImageViewBitmap(R.id.iv_widget_bg, bgBitmap)

                // PendingIntent Flags
                val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                } else {
                    PendingIntent.FLAG_UPDATE_CURRENT
                }

                // Click root -> Launch MainActivity
                val appIntent = Intent(context, MainActivity::class.java)
                val appPendingIntent = PendingIntent.getActivity(context, 0, appIntent, flags)
                views.setOnClickPendingIntent(R.id.widget_root, appPendingIntent)

                // Click Refresh -> Broadcast ACTION_REFRESH (present in all 4 layouts)
                val refreshIntent = Intent(context, BioDataAppWidgetProvider::class.java).apply {
                    action = ACTION_REFRESH
                    putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
                }
                val refreshPendingIntent = PendingIntent.getBroadcast(
                    context,
                    appWidgetId * 10 + 2,
                    refreshIntent,
                    flags
                )
                views.setOnClickPendingIntent(R.id.btn_refresh, refreshPendingIntent)

                appWidgetManager.updateAppWidget(appWidgetId, views)
            } catch (e: Exception) {
                Log.e(TAG, "Failed to update widget $appWidgetId: ${e.message}", e)
            }
        }

        private fun build2x1Views(context: Context, repo: BioDataRepository, data: BioData): RemoteViews {
            val views = RemoteViews(context.packageName, R.layout.widget_bio_2x1)
            setVectorBitmap(context, views, R.id.iv_2x1_hr_icon, R.drawable.ic_heart, 40)
            setVectorBitmap(context, views, R.id.iv_2x1_br_icon, R.drawable.ic_lungs, 40)
            setVectorBitmap(context, views, R.id.btn_refresh, R.drawable.ic_refresh, 40)

            views.setTextViewText(R.id.tv_2x1_hr_value, "${data.heartRate}")
            views.setTextViewText(R.id.tv_2x1_br_value, "${data.breathingRate}")
            return views
        }

        private fun build2x2Views(context: Context, repo: BioDataRepository, data: BioData): RemoteViews {
            val views = RemoteViews(context.packageName, R.layout.widget_bio_2x2)
            setVectorBitmap(context, views, R.id.iv_watch_icon, R.drawable.ic_watch, 36)
            setVectorBitmap(context, views, R.id.btn_refresh, R.drawable.ic_refresh, 36)
            setVectorBitmap(context, views, R.id.iv_2x2_hr_icon, R.drawable.ic_heart, 36)
            setVectorBitmap(context, views, R.id.iv_2x2_br_icon, R.drawable.ic_lungs, 36)
            setVectorBitmap(context, views, R.id.iv_2x2_steps_icon, R.drawable.ic_steps, 36)
            setVectorBitmap(context, views, R.id.iv_2x2_stress_icon, R.drawable.ic_stress, 36)

            views.setTextViewText(R.id.tv_2x2_hr_value, "${data.heartRate}")
            views.setTextViewText(R.id.tv_2x2_br_value, "${data.breathingRate}")
            views.setTextViewText(R.id.tv_2x2_steps_value, repo.formatSteps(data.steps))
            views.setTextViewText(R.id.tv_2x2_stress_value, "${data.stress}")

            val timeLabel = repo.getTimeAgo(data.timestamp).removePrefix("• ").trim()
            views.setTextViewText(R.id.tv_last_updated, timeLabel)
            return views
        }

        private fun build4x4Views(context: Context, repo: BioDataRepository, data: BioData): RemoteViews {
            val views = RemoteViews(context.packageName, R.layout.widget_bio_4x4)
            setVectorBitmap(context, views, R.id.iv_watch_icon, R.drawable.ic_watch, 48)
            setVectorBitmap(context, views, R.id.btn_refresh, R.drawable.ic_refresh, 40)

            setVectorBitmap(context, views, R.id.iv_4x4_hr_icon, R.drawable.ic_heart, 44)
            setVectorBitmap(context, views, R.id.iv_4x4_br_icon, R.drawable.ic_lungs, 44)
            setVectorBitmap(context, views, R.id.iv_4x4_steps_icon, R.drawable.ic_steps, 36)
            setVectorBitmap(context, views, R.id.iv_4x4_stress_icon, R.drawable.ic_stress, 36)
            setVectorBitmap(context, views, R.id.iv_4x4_spo2_icon, R.drawable.ic_spo2, 36)
            setVectorBitmap(context, views, R.id.iv_4x4_kcal_icon, R.drawable.ic_heart, 36)
            setVectorBitmap(context, views, R.id.iv_4x4_goal_icon, R.drawable.ic_steps, 40)

            views.setImageViewBitmap(R.id.iv_4x4_hr_wave, createRhythmSparklineBitmap(data.heartRate, "#EF4444"))
            views.setImageViewBitmap(R.id.iv_4x4_br_wave, createBreathingWaveBitmap(data.breathingRate))

            views.setTextViewText(R.id.tv_4x4_hr_value, "${data.heartRate}")
            views.setTextViewText(R.id.tv_4x4_hr_zone, if (data.heartRate <= 100) "Resting" else "Active")
            val maxHr = maxOf(156, data.heartRate)
            views.setTextViewText(R.id.tv_4x4_hr_range, "Resting: 54 • Range: 50-$maxHr")

            views.setTextViewText(R.id.tv_4x4_br_value, "${data.breathingRate}")
            views.setTextViewText(R.id.tv_4x4_br_status, if (data.breathingRate in 12..20) "Normal" else "Elevated")

            views.setTextViewText(R.id.tv_4x4_steps_value, repo.formatSteps(data.steps))
            views.setTextViewText(R.id.tv_4x4_stress_value, "${data.stress}")
            views.setTextViewText(R.id.tv_4x4_spo2_value, "${data.spo2}%")
            val kcal = (data.steps * 0.04).toInt()
            views.setTextViewText(R.id.tv_4x4_kcal_value, "$kcal")

            val km = String.format("%.2f", (data.steps * 0.76) / 1000.0)
            views.setTextViewText(
                R.id.tv_4x4_steps_progress_label,
                "${repo.formatSteps(data.steps)} / ${repo.formatSteps(data.stepsGoal)} steps"
            )
            views.setTextViewText(R.id.tv_4x4_steps_km, "$km km")
            views.setProgressBar(R.id.pb_4x4_steps_goal, data.stepsGoal, data.steps, false)

            val timeLabel = repo.getTimeAgo(data.timestamp).removePrefix("• ").trim()
            val syncLabel = repo.getSyncInterval().label
            views.setTextViewText(R.id.tv_last_updated, "Synced $timeLabel · $syncLabel")
            return views
        }

        private fun build4x2Views(
            context: Context,
            repo: BioDataRepository,
            data: BioData,
            mode: WidgetDisplayMode,
            appWidgetId: Int
        ): RemoteViews {
            val views = RemoteViews(context.packageName, R.layout.widget_bio_data)

            val timeLabel = repo.getTimeAgo(data.timestamp).removePrefix("• ").trim()
            val syncLabel = repo.getSyncInterval().label
            views.setTextViewText(R.id.tv_last_updated, "Updated $timeLabel")
            views.setTextViewText(R.id.tv_footer_mode, "Mode: ${mode.label} · $syncLabel")

            setVectorBitmap(context, views, R.id.iv_watch_icon, R.drawable.ic_watch, 48)
            setVectorBitmap(context, views, R.id.btn_cycle_mode, R.drawable.ic_swap, 40)
            setVectorBitmap(context, views, R.id.btn_refresh, R.drawable.ic_refresh, 40)

            setVectorBitmap(context, views, R.id.iv_all_hr_icon, R.drawable.ic_heart, 40)
            setVectorBitmap(context, views, R.id.iv_all_br_icon, R.drawable.ic_lungs, 36)
            setVectorBitmap(context, views, R.id.iv_all_steps_icon, R.drawable.ic_steps, 36)
            setVectorBitmap(context, views, R.id.iv_all_stress_icon, R.drawable.ic_stress, 36)

            setVectorBitmap(context, views, R.id.iv_focus_hr_icon, R.drawable.ic_heart, 64)
            setVectorBitmap(context, views, R.id.iv_focus_br_icon, R.drawable.ic_lungs, 64)
            setVectorBitmap(context, views, R.id.iv_focus_steps_icon, R.drawable.ic_steps, 64)
            setVectorBitmap(context, views, R.id.iv_focus_stress_icon, R.drawable.ic_stress, 64)

            views.setImageViewBitmap(R.id.iv_rhythm_sparkline, createRhythmSparklineBitmap(data.heartRate, "#EF4444"))

            val hrText = "${data.heartRate}"
            val brText = "${data.breathingRate}"
            val stepsText = repo.formatSteps(data.steps)
            val stressText = "${data.stress}"

            views.setTextViewText(R.id.tv_all_hr_value, hrText)
            views.setTextViewText(R.id.tv_all_br_value, brText)
            views.setTextViewText(R.id.tv_all_steps_value, stepsText)
            views.setTextViewText(R.id.tv_all_stress_value, stressText)
            val maxHr = maxOf(156, data.heartRate)
            views.setTextViewText(R.id.tv_all_hr_range, "Resting (50-$maxHr)")
            views.setTextViewText(R.id.tv_rhythm_max, "$maxHr max")

            views.setTextViewText(R.id.tv_focus_hr_value, hrText)
            views.setTextViewText(R.id.tv_focus_hr_zone, repo.getHeartRateZone(data.heartRate))

            views.setTextViewText(R.id.tv_focus_br_value, brText)
            views.setTextViewText(R.id.tv_focus_br_status, repo.getBreathingStatus(data.breathingRate))

            views.setTextViewText(R.id.tv_focus_steps_value, stepsText)
            views.setProgressBar(R.id.pb_steps_goal, data.stepsGoal, data.steps, false)
            val km = String.format("%.2f", (data.steps * 0.76) / 1000.0)
            val kcal = (data.steps * 0.04).toInt()
            views.setTextViewText(
                R.id.tv_focus_steps_subtext,
                "Goal: ${repo.formatSteps(data.stepsGoal)} • ~$km km • $kcal kcal"
            )

            views.setTextViewText(R.id.tv_focus_stress_value, stressText)
            views.setTextViewText(R.id.tv_focus_stress_status, repo.getStressStatus(data.stress))

            views.setViewVisibility(R.id.layout_mode_all, if (mode == WidgetDisplayMode.ALL) View.VISIBLE else View.GONE)
            views.setViewVisibility(R.id.layout_mode_heart, if (mode == WidgetDisplayMode.HEART_RATE) View.VISIBLE else View.GONE)
            views.setViewVisibility(R.id.layout_mode_breathing, if (mode == WidgetDisplayMode.BREATHING) View.VISIBLE else View.GONE)
            views.setViewVisibility(R.id.layout_mode_steps, if (mode == WidgetDisplayMode.STEPS) View.VISIBLE else View.GONE)
            views.setViewVisibility(R.id.layout_mode_stress, if (mode == WidgetDisplayMode.STRESS) View.VISIBLE else View.GONE)

            val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            } else {
                PendingIntent.FLAG_UPDATE_CURRENT
            }

            val cycleIntent = Intent(context, BioDataAppWidgetProvider::class.java).apply {
                action = ACTION_CYCLE_MODE
                putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
            }
            val cyclePendingIntent = PendingIntent.getBroadcast(
                context,
                appWidgetId * 10 + 1,
                cycleIntent,
                flags
            )
            views.setOnClickPendingIntent(R.id.btn_cycle_mode, cyclePendingIntent)

            return views
        }

        private fun createThemedBackgroundBitmap(
            theme: WidgetTheme,
            opacityPercent: Int,
            gridSize: WidgetGridSize
        ): Bitmap {
            val w = 480
            val h = when (gridSize) {
                WidgetGridSize.PILL_2X1 -> 140
                WidgetGridSize.WIDE_4X2 -> 250
                WidgetGridSize.QUADRANT_2X2, WidgetGridSize.HUB_4X4 -> 480
            }
            val bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bitmap)

            val alpha = ((opacityPercent.coerceIn(20, 100) / 100f) * 255).toInt()
            val baseColor = Color.parseColor(theme.bgHex)
            val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.argb(alpha, Color.red(baseColor), Color.green(baseColor), Color.blue(baseColor))
                style = Paint.Style.FILL
            }

            val borderColor = Color.parseColor(theme.borderHex)
            val strokePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.argb((alpha.coerceAtLeast(120)), Color.red(borderColor), Color.green(borderColor), Color.blue(borderColor))
                style = Paint.Style.STROKE
                strokeWidth = 3f
            }

            val rect = RectF(1.5f, 1.5f, w - 1.5f, h - 1.5f)
            val corner = 36f
            canvas.drawRoundRect(rect, corner, corner, fillPaint)
            canvas.drawRoundRect(rect, corner, corner, strokePaint)
            return bitmap
        }

        private fun setVectorBitmap(
            context: Context,
            views: RemoteViews,
            viewId: Int,
            drawableRes: Int,
            sizePx: Int
        ) {
            val drawable = ContextCompat.getDrawable(context, drawableRes) ?: return
            val bitmap = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bitmap)
            drawable.setBounds(0, 0, canvas.width, canvas.height)
            drawable.draw(canvas)
            views.setImageViewBitmap(viewId, bitmap)
        }

        private fun createRhythmSparklineBitmap(currentHr: Int, hexColor: String): Bitmap {
            val w = 220
            val h = 44
            val bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bitmap)

            val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.parseColor(hexColor)
                style = Paint.Style.STROKE
                strokeWidth = 4f
                strokeCap = Paint.Cap.ROUND
                strokeJoin = Paint.Join.ROUND
            }

            val peakOffset = ((currentHr.coerceIn(50, 160) - 50) / 110f) * 14f
            val points = listOf(
                0f to 30f,
                25f to 28f,
                50f to 31f,
                75f to 24f,
                100f to 27f,
                120f to 20f - peakOffset * 0.4f,
                142f to 16f - peakOffset,
                160f to 32f,
                185f to 26f,
                215f to 29f
            )

            val path = Path().apply {
                moveTo(points[0].first, points[0].second)
                for (i in 1 until points.size) {
                    lineTo(points[i].first, points[i].second)
                }
            }
            canvas.drawPath(path, paint)
            return bitmap
        }

        private fun createBreathingWaveBitmap(breathingRate: Int): Bitmap {
            val w = 220
            val h = 44
            val bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bitmap)

            val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.parseColor("#06B6D4")
                style = Paint.Style.STROKE
                strokeWidth = 4f
                strokeCap = Paint.Cap.ROUND
                strokeJoin = Paint.Join.ROUND
            }

            val cycles = (breathingRate.coerceIn(10, 28) / 5.5f)
            val path = Path()
            for (x in 0..w step 4) {
                val angle = (x.toFloat() / w) * cycles * 2f * Math.PI.toFloat()
                val y = (h / 2f) + sin(angle) * 12f
                if (x == 0) path.moveTo(x.toFloat(), y) else path.lineTo(x.toFloat(), y)
            }
            canvas.drawPath(path, paint)
            return bitmap
        }

        fun updateAllWidgets(context: Context) {
            val appWidgetManager = AppWidgetManager.getInstance(context)
            val ids = appWidgetManager.getAppWidgetIds(
                ComponentName(context, BioDataAppWidgetProvider::class.java)
            )
            for (id in ids) {
                updateAppWidget(context, appWidgetManager, id)
            }
        }
    }
}
