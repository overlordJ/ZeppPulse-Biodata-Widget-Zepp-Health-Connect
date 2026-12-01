package com.example.amazfitbiodatawidget.receiver

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log
import com.example.amazfitbiodatawidget.data.BioDataRepository
import com.example.amazfitbiodatawidget.widget.BioDataAppWidgetProvider

class ZeppDataReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent?) {
        if (intent == null) return
        val action = intent.action ?: return

        if (action == ACTION_ZEPP_DATA || action == BioDataAppWidgetProvider.ACTION_UPDATE_DATA) {
            val hr = if (intent.hasExtra(EXTRA_HEART_RATE)) intent.getIntExtra(EXTRA_HEART_RATE, 0) else null
            val br = if (intent.hasExtra(EXTRA_BREATHING_RATE)) intent.getIntExtra(EXTRA_BREATHING_RATE, 0) else null
            val steps = if (intent.hasExtra(EXTRA_STEPS)) intent.getIntExtra(EXTRA_STEPS, 0) else null
            val stress = if (intent.hasExtra(EXTRA_STRESS)) intent.getIntExtra(EXTRA_STRESS, -1).takeIf { it >= 0 } else null
            val battery = if (intent.hasExtra(EXTRA_BATTERY)) intent.getIntExtra(EXTRA_BATTERY, -1).takeIf { it >= 0 } else null
            val ts = intent.getLongExtra(EXTRA_TIMESTAMP, System.currentTimeMillis())

            Log.d("ZeppDataReceiver", "Received Zepp BioData -> HR: $hr, BR: $br, Steps: $steps, Stress: $stress, Bat: $battery")

            val repo = BioDataRepository.getInstance(context)
            repo.saveBioData(hr, br, steps, ts, stress, battery)
            BioDataAppWidgetProvider.updateAllWidgets(context)
        }
    }

    companion object {
        const val ACTION_ZEPP_DATA = "com.example.amazfitbiodatawidget.ACTION_ZEPP_DATA"
        const val EXTRA_HEART_RATE = "heart_rate"
        const val EXTRA_BREATHING_RATE = "breathing_rate"
        const val EXTRA_STEPS = "steps"
        const val EXTRA_STRESS = "stress"
        const val EXTRA_BATTERY = "battery"
        const val EXTRA_TIMESTAMP = "timestamp"
    }
}
