package com.example.amazfitbiodatawidget.data

import android.content.Context
import android.content.SharedPreferences
import java.text.NumberFormat
import java.util.Locale

data class BioData(
    val heartRate: Int = 72,
    val breathingRate: Int = 16,
    val steps: Int = 4500,
    val stress: Int = 35,
    val spo2: Int = 98,
    val batteryLevel: Int = 85,
    val stepsGoal: Int = 10000,
    val timestamp: Long = 0L
)

enum class WidgetDisplayMode(val label: String) {
    ALL("All"),
    HEART_RATE("Heart"),
    BREATHING("Breath"),
    STEPS("Steps"),
    STRESS("Stress");

    fun next(): WidgetDisplayMode {
        val values = values()
        return values[(ordinal + 1) % values.size]
    }
}

enum class WidgetTheme(
    val displayName: String,
    val bgHex: String,
    val borderHex: String,
    val isLight: Boolean = false
) {
    OBSIDIAN("Obsidian", "#0B1120", "#1E293B"),
    AMOLED("AMOLED", "#000000", "#27272A"),
    OCEAN("Ocean", "#0C192C", "#1E3A5F"),
    EMERALD("Emerald", "#091E18", "#134E4A"),
    CORAL("Coral", "#231216", "#5C222B"),
    LIGHT("Light", "#F8FAFC", "#CBD5E1", isLight = true)
}

enum class SyncInterval(val label: String, val minutes: Int) {
    LIVE("Live", 0),
    MIN_5("5m", 5),
    MIN_10("10m", 10),
    MIN_15("15m", 15),
    MIN_30("30m", 30);

    companion object {
        fun fromMinutes(minutes: Int): SyncInterval {
            return values().firstOrNull { it.minutes == minutes } ?: MIN_15
        }
    }
}

class BioDataRepository(context: Context) {

    private val prefs: SharedPreferences =
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun saveBioData(
        heartRate: Int? = null,
        breathingRate: Int? = null,
        steps: Int? = null,
        timestamp: Long? = null,
        stress: Int? = null,
        batteryLevel: Int? = null,
        spo2: Int? = null
    ) {
        val editor = prefs.edit()
        if (heartRate != null && heartRate > 0) editor.putInt(KEY_HEART_RATE, heartRate)
        if (breathingRate != null && breathingRate > 0) editor.putInt(KEY_BREATHING_RATE, breathingRate)
        if (steps != null && steps >= 0) editor.putInt(KEY_STEPS, steps)
        if (stress != null && stress in 0..100) editor.putInt(KEY_STRESS, stress)
        if (batteryLevel != null && batteryLevel in 0..100) editor.putInt(KEY_BATTERY, batteryLevel)
        if (spo2 != null && spo2 in 70..100) editor.putInt(KEY_SPO2, spo2)
        editor.putLong(KEY_TIMESTAMP, timestamp ?: System.currentTimeMillis())
        editor.apply()
    }

    fun getBioData(): BioData {
        return BioData(
            heartRate = prefs.getInt(KEY_HEART_RATE, 72),
            breathingRate = prefs.getInt(KEY_BREATHING_RATE, 16),
            steps = prefs.getInt(KEY_STEPS, 4500),
            stress = prefs.getInt(KEY_STRESS, 35),
            spo2 = prefs.getInt(KEY_SPO2, 98),
            batteryLevel = prefs.getInt(KEY_BATTERY, 85),
            stepsGoal = prefs.getInt(KEY_STEPS_GOAL, 10000),
            timestamp = prefs.getLong(KEY_TIMESTAMP, 0L)
        )
    }

    fun getStepsGoal(): Int = prefs.getInt(KEY_STEPS_GOAL, 10000)

    fun setStepsGoal(goal: Int) {
        prefs.edit().putInt(KEY_STEPS_GOAL, goal.coerceIn(1000, 50000)).apply()
    }

    fun getSyncInterval(): SyncInterval {
        return SyncInterval.fromMinutes(prefs.getInt(KEY_SYNC_INTERVAL_MIN, 15))
    }

    fun setSyncInterval(interval: SyncInterval) {
        prefs.edit().putInt(KEY_SYNC_INTERVAL_MIN, interval.minutes).apply()
    }

    fun getWidgetTheme(): WidgetTheme {
        val name = prefs.getString(KEY_WIDGET_THEME, WidgetTheme.OBSIDIAN.name)
        return try {
            WidgetTheme.valueOf(name ?: WidgetTheme.OBSIDIAN.name)
        } catch (_: Exception) {
            WidgetTheme.OBSIDIAN
        }
    }

    fun setWidgetTheme(theme: WidgetTheme) {
        prefs.edit().putString(KEY_WIDGET_THEME, theme.name).apply()
    }

    fun getWidgetOpacity(): Int = prefs.getInt(KEY_WIDGET_OPACITY, 95).coerceIn(20, 100)

    fun setWidgetOpacity(opacity: Int) {
        prefs.edit().putInt(KEY_WIDGET_OPACITY, opacity.coerceIn(20, 100)).apply()
    }

    fun getWidgetMode(widgetId: Int): WidgetDisplayMode {
        val name = prefs.getString("${KEY_WIDGET_MODE_PREFIX}$widgetId", null)
            ?: prefs.getString(KEY_GLOBAL_MODE, WidgetDisplayMode.ALL.name)
        return try {
            WidgetDisplayMode.valueOf(name ?: WidgetDisplayMode.ALL.name)
        } catch (_: Exception) {
            WidgetDisplayMode.ALL
        }
    }

    fun setWidgetMode(widgetId: Int, mode: WidgetDisplayMode) {
        val editor = prefs.edit()
        if (widgetId == 0) {
            editor.putString(KEY_GLOBAL_MODE, mode.name)
        } else {
            editor.putString("${KEY_WIDGET_MODE_PREFIX}$widgetId", mode.name)
        }
        editor.apply()
    }

    fun cycleWidgetMode(widgetId: Int): WidgetDisplayMode {
        val current = getWidgetMode(widgetId)
        val next = current.next()
        setWidgetMode(widgetId, next)
        return next
    }

    fun formatSteps(steps: Int): String {
        return NumberFormat.getNumberInstance(Locale.getDefault()).format(steps)
    }

    fun getTimeAgo(timestamp: Long): String {
        if (timestamp <= 0L) return "• Initial sync pending"
        val diffSeconds = (System.currentTimeMillis() - timestamp) / 1000
        return when {
            diffSeconds < 60 -> "• Just now"
            diffSeconds < 3600 -> "• ${diffSeconds / 60}m ago"
            diffSeconds < 86400 -> "• ${diffSeconds / 3600}h ago"
            else -> "• >1d ago"
        }
    }

    fun getHeartRateZone(bpm: Int): String {
        return when {
            bpm <= 0 -> "Awaiting reading"
            bpm < 60 -> "Bradycardia / Below 60 bpm"
            bpm in 60..100 -> "Resting Normal (60–100 bpm)"
            bpm in 101..130 -> "Fat Burn / Moderate (Zone 1)"
            bpm in 131..160 -> "Aerobic / Cardio (Zone 2)"
            else -> "Peak / Anaerobic (>160 bpm)"
        }
    }

    fun getBreathingStatus(rpm: Int): String {
        return when {
            rpm <= 0 -> "Awaiting reading"
            rpm in 12..20 -> "Normal Resting Rate (12–20 rpm)"
            rpm < 12 -> "Deep / Relaxed Breathing (<12 rpm)"
            else -> "Elevated Respiratory Rate (>20 rpm)"
        }
    }

    fun getStressStatus(stress: Int): String {
        return when {
            stress <= 0 -> "Awaiting reading"
            stress in 1..29 -> "Relaxed (1–29)"
            stress in 30..59 -> "Normal (30–59)"
            stress in 60..79 -> "Moderate (60–79)"
            else -> "High Stress (80–100)"
        }
    }

    companion object {
        private const val PREFS_NAME = "amazfit_bio_prefs"
        private const val KEY_HEART_RATE = "heart_rate"
        private const val KEY_BREATHING_RATE = "breathing_rate"
        private const val KEY_STEPS = "steps"
        private const val KEY_STRESS = "stress"
        private const val KEY_SPO2 = "spo2"
        private const val KEY_BATTERY = "battery_level"
        private const val KEY_STEPS_GOAL = "steps_goal"
        private const val KEY_SYNC_INTERVAL_MIN = "sync_interval_min"
        private const val KEY_WIDGET_THEME = "widget_theme"
        private const val KEY_WIDGET_OPACITY = "widget_opacity"
        private const val KEY_TIMESTAMP = "timestamp"
        private const val KEY_GLOBAL_MODE = "global_widget_mode"
        private const val KEY_WIDGET_MODE_PREFIX = "widget_mode_"

        @Volatile
        private var instance: BioDataRepository? = null

        fun getInstance(context: Context): BioDataRepository {
            return instance ?: synchronized(this) {
                instance ?: BioDataRepository(context).also { instance = it }
            }
        }
    }
}
