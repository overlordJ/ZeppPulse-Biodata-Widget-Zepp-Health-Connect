import React, { useState } from 'react';
import { 
  Watch, 
  Wifi, 
  Smartphone, 
  Sliders, 
  Play, 
  Pause, 
  Copy, 
  Check, 
  Terminal, 
  FileCode, 
  ExternalLink, 
  RefreshCw,
  Zap,
  Shield,
  Activity,
  Heart,
  Wind,
  Footprints,
  Battery
} from 'lucide-react';
import { WidgetSettings, ZeppMetrics } from '../types/health';
import { getHeartRateZone, getStressLevel, getBreathingStability } from '../data/mockHealthData';

interface ZeppDeviceBridgeProps {
  metrics: ZeppMetrics;
  onUpdateMetrics: (updated: Partial<ZeppMetrics>) => void;
  settings: WidgetSettings;
  isLiveTickerActive: boolean;
  onToggleLiveTicker: () => void;
  onTriggerSync: () => void;
}

export const ZeppDeviceBridge: React.FC<ZeppDeviceBridgeProps> = ({
  metrics,
  onUpdateMetrics,
  settings,
  isLiveTickerActive,
  onToggleLiveTicker,
  onTriggerSync,
}) => {
  const [activeTab, setActiveTab] = useState<'simulation' | 'kotlin-code' | 'architecture'>('simulation');
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  const copyToClipboard = (text: string, filename: string) => {
    navigator.clipboard.writeText(text);
    setCopiedFile(filename);
    setTimeout(() => setCopiedFile(null), 2500);
  };

  // Preset scenarios
  const applyPreset = (preset: 'resting' | 'workout' | 'stress' | 'sleep') => {
    switch (preset) {
      case 'resting':
        onUpdateMetrics({
          heartRate: 64,
          heartRateZone: getHeartRateZone(64),
          breathingRate: 14,
          breathingStability: getBreathingStability(14),
          stress: 22,
          stressLevel: getStressLevel(22),
          steps: 4250,
          spo2: 99,
          watchBattery: 82,
        });
        break;
      case 'workout':
        onUpdateMetrics({
          heartRate: 158,
          heartRateZone: getHeartRateZone(158),
          breathingRate: 26,
          breathingStability: getBreathingStability(26),
          stress: 48,
          stressLevel: getStressLevel(48),
          steps: 11420,
          activeCalories: 640,
          spo2: 96,
          watchBattery: 76,
        });
        break;
      case 'stress':
        onUpdateMetrics({
          heartRate: 98,
          heartRateZone: getHeartRateZone(98),
          breathingRate: 20,
          breathingStability: getBreathingStability(20),
          stress: 86,
          stressLevel: getStressLevel(86),
          steps: 5120,
          spo2: 98,
          watchBattery: 79,
        });
        break;
      case 'sleep':
        onUpdateMetrics({
          heartRate: 51,
          heartRateZone: getHeartRateZone(51),
          breathingRate: 12,
          breathingStability: getBreathingStability(12),
          stress: 11,
          stressLevel: getStressLevel(11),
          steps: 240,
          spo2: 98,
          watchBattery: 88,
        });
        break;
    }
  };

  // Production Kotlin Code Snippets
  const glanceWidgetKotlinCode = `package com.zepp.healthwidget

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.SizeMode
import androidx.glance.appwidget.action.actionRunCallback
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.*
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle

/**
 * ZeppPulse Jetpack Compose Glance Widget for Amazfit GTR 4
 * Automatically reflows between 2x1, 2x2, 4x2, and 4x4 home screen grids.
 */
class ZeppHealthGlanceWidget : GlanceAppWidget() {

    override val sizeMode: SizeMode = SizeMode.Exact

    override suspend fun provideContent(context: Context, id: GlanceId) {
        val healthRepo = ZeppHealthRepository.getInstance(context)
        val biometrics = healthRepo.getLatestBiometrics()

        provideContent {
            GlanceThemeWrapper(theme = "${settings.theme}") {
                when {
                    // 2x1 Minimal Pill
                    it.width < 180.dp -> CompactPillWidget(biometrics)
                    // 2x2 Quadrant
                    it.height < 180.dp && it.width < 260.dp -> QuadrantWidget(biometrics)
                    // 4x2 Wide Dashboard
                    it.height < 200.dp -> WideDashboardWidget(biometrics)
                    // 4x4 Health Hub
                    else -> HealthHubWidget(biometrics)
                }
            }
        }
    }

    @Composable
    private fun WideDashboardWidget(data: ZeppBiometrics) {
        Column(
            modifier = GlanceModifier
                .fillMaxSize()
                .cornerRadius(28.dp)
                .background(Color(0xFF0F172A))
                .padding(14.dp)
        ) {
            // Header: Amazfit GTR 4 status & battery
            Row(
                modifier = GlanceModifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Amazfit GTR 4",
                    style = TextStyle(color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                )
                Spacer(GlanceModifier.defaultWeight())
                Text(
                    text = "\${data.batteryLevel}%",
                    style = TextStyle(color = Color(0xFF10B981), fontSize = 11.sp)
                )
            }

            Spacer(GlanceModifier.height(8.dp))

            // Primary Live Telemetry Row
            Row(
                modifier = GlanceModifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Heart Rate
                Column(modifier = GlanceModifier.defaultWeight()) {
                    Text(text = "HEART RATE", style = TextStyle(color = Color.Gray, fontSize = 10.sp))
                    Text(
                        text = "\${data.heartRate} BPM",
                        style = TextStyle(color = Color(0xFFEF4444), fontWeight = FontWeight.Bold, fontSize = 22.sp)
                    )
                }

                // Breathing Rate (Respiratory)
                Column(modifier = GlanceModifier.defaultWeight()) {
                    Text(text = "BREATHING", style = TextStyle(color = Color.Gray, fontSize = 10.sp))
                    Text(
                        text = "\${data.breathingRate} brpm",
                        style = TextStyle(color = Color(0xFF06B6D4), fontWeight = FontWeight.Bold, fontSize = 18.sp)
                    )
                }

                // Steps
                Column(modifier = GlanceModifier.defaultWeight()) {
                    Text(text = "STEPS", style = TextStyle(color = Color.Gray, fontSize = 10.sp))
                    Text(
                        text = "\${data.steps}",
                        style = TextStyle(color = Color(0xFF10B981), fontWeight = FontWeight.Bold, fontSize = 18.sp)
                    )
                }
            }
        }
    }
}

class ZeppGlanceWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = ZeppHealthGlanceWidget()
}`;

  const workManagerKotlinCode = `package com.zepp.healthwidget.sync

import android.content.Context
import androidx.glance.appwidget.updateAll
import androidx.work.*
import com.zepp.healthwidget.ZeppHealthGlanceWidget
import java.util.concurrent.TimeUnit

/**
 * Android WorkManager Periodic Worker for Zepp Health Sync.
 * Refresh interval configured to: ${settings.refreshInterval === -1 ? 'Adaptive Sync' : settings.refreshInterval === 0 ? 'Manual Only' : settings.refreshInterval + ' Seconds'}
 */
class ZeppSyncWorker(
    appContext: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(appContext, workerParams) {

    override suspend fun doWork(): Result {
        return try {
            val repo = ZeppHealthRepository.getInstance(applicationContext)
            
            // 1. Query Health Connect / Zepp OS Sidecar Bridge for BioTracker records
            val latestHeartRate = repo.fetchHeartRate()
            val latestBreathing = repo.fetchRespiratoryRate()
            val latestSteps = repo.fetchSteps()
            val latestStress = repo.fetchStress()

            // 2. Persist to local datastore
            repo.updateCachedBiometrics(
                hr = latestHeartRate,
                breathing = latestBreathing,
                steps = latestSteps,
                stress = latestStress
            )

            // 3. Update all active Glance AppWidgets
            ZeppHealthGlanceWidget().updateAll(applicationContext)

            Result.success()
        } catch (e: Exception) {
            Result.retry()
        }
    }

    companion object {
        private const val SYNC_WORK_TAG = "zepp_health_sync_work"

        fun scheduleSync(context: Context, intervalSeconds: Long) {
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.NOT_REQUIRED)
                .build()

            // Android WorkManager minimum periodic interval is 15 minutes for battery conservation
            val workInterval = if (intervalSeconds < 900) 15L else (intervalSeconds / 60)

            val periodicWork = PeriodicWorkRequestBuilder<ZeppSyncWorker>(
                workInterval, TimeUnit.MINUTES,
                5, TimeUnit.MINUTES // Flex interval
            )
            .setConstraints(constraints)
            .addTag(SYNC_WORK_TAG)
            .build()

            WorkManager.getInstance(context).enqueueUniquePeriodicWork(
                SYNC_WORK_TAG,
                ExistingPeriodicWorkPolicy.UPDATE,
                periodicWork
            )
        }
    }
}`;

  return (
    <div className="space-y-6">
      {/* Top Navigation Tabs */}
      <div className="p-4 rounded-3xl bg-slate-900/40 dark:bg-slate-900/80 border border-slate-800 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Watch className="w-5 h-5 text-cyan-400" />
          <h3 className="text-base font-bold text-white">Zepp OS Bridge & Integration Center</h3>
        </div>

        <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('simulation')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'simulation' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            Live Simulation & Testing
          </button>
          <button
            onClick={() => setActiveTab('architecture')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'architecture' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            Sync Pipeline
          </button>
          <button
            onClick={() => setActiveTab('kotlin-code')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'kotlin-code' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            Android Kotlin Code Export
          </button>
        </div>
      </div>

      {/* TAB 1: LIVE SIMULATION & TESTING */}
      {activeTab === 'simulation' && (
        <div className="space-y-6">
          {/* Quick Presets */}
          <div className="p-6 rounded-3xl bg-slate-900/40 dark:bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div>
                <h4 className="text-sm font-bold text-white">Biometric Presets</h4>
                <p className="text-xs text-slate-400">Instantly simulate different physiological states from the Amazfit GTR 4</p>
              </div>

              {/* Live Ticker Toggle */}
              <button
                onClick={onToggleLiveTicker}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                  isLiveTickerActive 
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20' 
                    : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {isLiveTickerActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isLiveTickerActive ? 'Live Pulse Active' : 'Start Live Heartbeat Stream'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                onClick={() => applyPreset('resting')}
                className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 text-left transition-all active:scale-95"
              >
                <div className="text-xs font-bold text-white">Resting & Calm</div>
                <div className="text-[11px] text-cyan-400 mt-1 font-mono">64 BPM · 14 brpm</div>
                <span className="text-[10px] text-slate-400">Desk / Relaxed</span>
              </button>

              <button
                onClick={() => applyPreset('workout')}
                className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 text-left transition-all active:scale-95"
              >
                <div className="text-xs font-bold text-rose-400">Cardio Running</div>
                <div className="text-[11px] text-rose-400 mt-1 font-mono">158 BPM · 26 brpm</div>
                <span className="text-[10px] text-slate-400">Aerobic Workout</span>
              </button>

              <button
                onClick={() => applyPreset('stress')}
                className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 text-left transition-all active:scale-95"
              >
                <div className="text-xs font-bold text-amber-400">High Stress Alert</div>
                <div className="text-[11px] text-amber-400 mt-1 font-mono">98 BPM · 86 Stress</div>
                <span className="text-[10px] text-slate-400">Elevated Cortisol</span>
              </button>

              <button
                onClick={() => applyPreset('sleep')}
                className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 text-left transition-all active:scale-95"
              >
                <div className="text-xs font-bold text-indigo-400">Deep Sleep Recovery</div>
                <div className="text-[11px] text-indigo-400 mt-1 font-mono">51 BPM · 12 brpm</div>
                <span className="text-[10px] text-slate-400">Nocturnal Bradycardia</span>
              </button>
            </div>
          </div>

          {/* Manual Sliders */}
          <div className="p-6 rounded-3xl bg-slate-900/40 dark:bg-slate-900/80 border border-slate-800">
            <h4 className="text-sm font-bold text-white mb-4">Fine-Grained Live Sensor Injection</h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Heart Rate Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-rose-500" />
                    Heart Rate (BPM)
                  </span>
                  <span className="font-mono font-bold text-rose-500 text-sm">{metrics.heartRate} BPM</span>
                </div>
                <input
                  type="range"
                  min="45"
                  max="195"
                  value={metrics.heartRate}
                  onChange={(e) => {
                    const hr = Number(e.target.value);
                    onUpdateMetrics({ 
                      heartRate: hr, 
                      heartRateZone: getHeartRateZone(hr),
                      maxHeartRateToday: Math.max(metrics.maxHeartRateToday, hr),
                      minHeartRateToday: Math.min(metrics.minHeartRateToday, hr),
                    });
                  }}
                  className="w-full accent-rose-500"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>45 (Resting)</span>
                  <span>120 (Fat Burn)</span>
                  <span>195 (Max Exertion)</span>
                </div>
              </div>

              {/* Breathing Rate Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <Wind className="w-3.5 h-3.5 text-cyan-400" />
                    Breathing Rate (brpm)
                  </span>
                  <span className="font-mono font-bold text-cyan-400 text-sm">{metrics.breathingRate} brpm</span>
                </div>
                <input
                  type="range"
                  min="8"
                  max="35"
                  value={metrics.breathingRate}
                  onChange={(e) => {
                    const brpm = Number(e.target.value);
                    onUpdateMetrics({ 
                      breathingRate: brpm,
                      breathingStability: getBreathingStability(brpm),
                    });
                  }}
                  className="w-full accent-cyan-400"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>8 (Deep Sleep)</span>
                  <span>15 (Normal)</span>
                  <span>35 (Sprint)</span>
                </div>
              </div>

              {/* Steps Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <Footprints className="w-3.5 h-3.5 text-emerald-400" />
                    Daily Steps
                  </span>
                  <span className="font-mono font-bold text-emerald-400 text-sm">{metrics.steps.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="25000"
                  step="250"
                  value={metrics.steps}
                  onChange={(e) => {
                    const s = Number(e.target.value);
                    onUpdateMetrics({ 
                      steps: s,
                      distanceKm: Number((s * 0.00074).toFixed(2)),
                      activeCalories: Math.round(s * 0.042),
                    });
                  }}
                  className="w-full accent-emerald-400"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>0</span>
                  <span>10,000 (Goal)</span>
                  <span>25,000+</span>
                </div>
              </div>

              {/* Stress Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-amber-400" />
                    Stress Index (0-100)
                  </span>
                  <span className="font-mono font-bold text-amber-400 text-sm">{metrics.stress} / 100</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="99"
                  value={metrics.stress}
                  onChange={(e) => {
                    const st = Number(e.target.value);
                    onUpdateMetrics({ 
                      stress: st,
                      stressLevel: getStressLevel(st),
                    });
                  }}
                  className="w-full accent-amber-400"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>Relaxed (1-39)</span>
                  <span>Normal (40-59)</span>
                  <span>High (80+)</span>
                </div>
              </div>

              {/* Watch Battery Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <Battery className="w-3.5 h-3.5 text-teal-400" />
                    Watch Battery
                  </span>
                  <span className="font-mono font-bold text-teal-400 text-sm">{Math.round(metrics.watchBattery)}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="100"
                  step="1"
                  value={Math.round(metrics.watchBattery)}
                  onChange={(e) => onUpdateMetrics({ watchBattery: Math.round(Number(e.target.value)) })}
                  className="w-full accent-teal-400"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>5% (Critical)</span>
                  <span>20% (Throttle)</span>
                  <span>100%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ARCHITECTURE & SYNC PIPELINE */}
      {activeTab === 'architecture' && (
        <div className="p-6 rounded-3xl bg-slate-900/40 dark:bg-slate-900/80 border border-slate-800 space-y-6">
          <div>
            <h4 className="text-base font-bold text-white">How the Amazfit GTR 4 & Zepp OS Data Reaches the Widget</h4>
            <p className="text-xs text-slate-400 mt-1">
              Complete end-to-end data flow from BioTracker 4.0 PPG optical hardware to Android Home Screen
            </p>
          </div>

          {/* Visual Step-by-Step Pipeline */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold text-xs">
                01
              </div>
              <h5 className="text-sm font-bold text-white">Amazfit GTR 4</h5>
              <p className="text-xs text-slate-400">
                BioTracker 4.0 dual-LED optical PPG sensor continuously records pulse waves, HRV stress, and respiratory cadence (brpm).
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold text-xs">
                02
              </div>
              <h5 className="text-sm font-bold text-white">Zepp OS & Bluetooth</h5>
              <p className="text-xs text-slate-400">
                Zepp OS 2.1 packages biometric packets over Bluetooth Low Energy (BLE) to the paired Android smartphone.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold text-xs">
                03
              </div>
              <h5 className="text-sm font-bold text-white">Zepp Android & Health Connect</h5>
              <p className="text-xs text-slate-400">
                Zepp Android App writes HeartRateRecord, RespiratoryRateRecord, and StepsRecord into Google Health Connect.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold text-xs">
                04
              </div>
              <h5 className="text-sm font-bold text-white">Jetpack Glance Widget</h5>
              <p className="text-xs text-slate-400">
                Our WorkManager background worker reads Health Connect on schedule ({settings.refreshInterval === -1 ? 'Adaptive' : `${settings.refreshInterval / 60}m`}) and updates the widget with zero wasted battery.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-cyan-950/20 border border-cyan-800/40 text-xs text-cyan-300 space-y-2">
            <span className="font-bold flex items-center gap-1.5 text-sm">
              <Zap className="w-4 h-4 text-cyan-400" />
              Zepp Open Cloud API Alternative:
            </span>
            <p>
              Developers can also connect directly to the <strong>Zepp Open Platform API</strong> (https://open.zepp.com) using OAuth2 Bearer tokens to fetch real-time cloud-synced biometrics if Bluetooth is routed through a secondary server.
            </p>
          </div>
        </div>
      )}

      {/* TAB 3: KOTLIN CODE EXPORT */}
      {activeTab === 'kotlin-code' && (
        <div className="space-y-6">
          {/* File 1: Glance Widget */}
          <div className="p-6 rounded-3xl bg-slate-900/40 dark:bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-cyan-400" />
                <span className="font-mono text-xs font-bold text-white">ZeppHealthGlanceWidget.kt</span>
              </div>
              <button
                onClick={() => copyToClipboard(glanceWidgetKotlinCode, 'ZeppHealthGlanceWidget.kt')}
                className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5"
              >
                {copiedFile === 'ZeppHealthGlanceWidget.kt' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedFile === 'ZeppHealthGlanceWidget.kt' ? 'Copied!' : 'Copy Kotlin'}</span>
              </button>
            </div>
            <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 font-mono text-[11px] text-slate-300 overflow-x-auto max-h-72">
              <code>{glanceWidgetKotlinCode}</code>
            </pre>
          </div>

          {/* File 2: WorkManager Sync */}
          <div className="p-6 rounded-3xl bg-slate-900/40 dark:bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-emerald-400" />
                <span className="font-mono text-xs font-bold text-white">ZeppSyncWorker.kt</span>
              </div>
              <button
                onClick={() => copyToClipboard(workManagerKotlinCode, 'ZeppSyncWorker.kt')}
                className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5"
              >
                {copiedFile === 'ZeppSyncWorker.kt' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedFile === 'ZeppSyncWorker.kt' ? 'Copied!' : 'Copy Kotlin'}</span>
              </button>
            </div>
            <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 font-mono text-[11px] text-slate-300 overflow-x-auto max-h-72">
              <code>{workManagerKotlinCode}</code>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
