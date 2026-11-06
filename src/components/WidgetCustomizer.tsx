import React from 'react';
import { 
  Battery, 
  BatteryCharging, 
  Clock, 
  Palette, 
  Layers, 
  Check, 
  ShieldAlert, 
  Zap, 
  Sparkles, 
  Sliders, 
  Flame, 
  Info,
  Smartphone,
  Eye
} from 'lucide-react';
import { 
  MetricType, 
  RefreshInterval, 
  SurfaceStyle, 
  WidgetLayout, 
  WidgetSettings, 
  WidgetTheme 
} from '../types/health';
import { METRIC_DEFINITIONS, getBatteryImpactProfile } from '../data/mockHealthData';

interface WidgetCustomizerProps {
  settings: WidgetSettings;
  onUpdate: (updated: Partial<WidgetSettings>) => void;
}

export const WidgetCustomizer: React.FC<WidgetCustomizerProps> = ({
  settings,
  onUpdate,
}) => {
  const currentBatteryProfile = getBatteryImpactProfile(settings.refreshInterval);

  const allMetrics: MetricType[] = [
    'heartRate',
    'breathingRate',
    'steps',
    'stress',
    'spo2',
    'calories',
    'pai',
    'sleep',
    'battery',
  ];

  const refreshOptions: { value: RefreshInterval; label: string; badge: string; isRecommended?: boolean }[] = [
    { value: -1, label: 'Smart Adaptive Sync', badge: 'Dynamic', isRecommended: true },
    { value: 900, label: '15 Minutes', badge: 'Android Standard', isRecommended: true },
    { value: 300, label: '5 Minutes', badge: 'Balanced' },
    { value: 60, label: '1 Minute', badge: 'Workout Mode' },
    { value: 15, label: '15 Seconds', badge: 'Realtime (High Drain)' },
    { value: 1800, label: '30 Minutes', badge: 'Battery Saver' },
    { value: 3600, label: '60 Minutes', badge: 'Max Battery' },
    { value: 0, label: 'Manual Refresh Only', badge: 'Zero Drain' },
  ];

  const themes: { id: WidgetTheme; label: string; bg: string; dot: string }[] = [
    { id: 'dark', label: 'Dark Mode', bg: 'bg-slate-900', dot: 'bg-cyan-400' },
    { id: 'amoled', label: 'AMOLED Pure Black', bg: 'bg-black', dot: 'bg-emerald-400' },
    { id: 'light', label: 'Light Mode', bg: 'bg-white', dot: 'bg-indigo-600' },
    { id: 'material-ocean', label: 'Material You Ocean', bg: 'bg-[#101924]', dot: 'bg-sky-400' },
    { id: 'material-emerald', label: 'Material You Emerald', bg: 'bg-[#101b15]', dot: 'bg-emerald-400' },
    { id: 'material-coral', label: 'Material You Coral', bg: 'bg-[#1e1514]', dot: 'bg-rose-400' },
    { id: 'material-lavender', label: 'Material You Lavender', bg: 'bg-[#191424]', dot: 'bg-purple-400' },
  ];

  const surfaceStyles: { id: SurfaceStyle; label: string; desc: string }[] = [
    { id: 'solid', label: 'Solid Surface', desc: 'High contrast standard Material 3' },
    { id: 'frosted', label: 'Frosted Glass', desc: 'Blurs wallpaper behind widget' },
    { id: 'translucent', label: 'Translucent', desc: '40% subtle transparency' },
    { id: 'minimal', label: 'Minimal Borderless', desc: 'Ultra-thin dashed border' },
  ];

  return (
    <div className="space-y-8">
      {/* SECTION 1: LAYOUT SELECTION */}
      <div className="p-6 rounded-3xl bg-slate-900/40 dark:bg-slate-900/80 border border-slate-800">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Widget Layout & Size</h3>
            <p className="text-xs text-slate-400">Choose standard Android home screen grid dimensions</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { id: '2x1', label: '2 × 1 Compact Pill', desc: '2 metrics dual glance', preview: 'h-10' },
            { id: '2x2', label: '2 × 2 Quadrant', desc: '4 metrics square card', preview: 'h-16' },
            { id: '4x2', label: '4 × 2 Wide Dashboard', desc: 'Hero + 3 metrics + graph', preview: 'h-16', badge: 'Popular' },
            { id: '4x4', label: '4 × 4 Health Hub', desc: 'Complete multi-metric center', preview: 'h-24', badge: 'Flagship' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => onUpdate({ layout: item.id as WidgetLayout })}
              className={`p-4 rounded-2xl border text-left transition-all relative ${
                settings.layout === item.id
                  ? 'border-cyan-400 bg-cyan-500/10 shadow-lg shadow-cyan-500/10'
                  : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
              }`}
            >
              {item.badge && (
                <span className="absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400">
                  {item.badge}
                </span>
              )}
              <div className="text-sm font-bold text-white mb-1">{item.label}</div>
              <div className="text-xs text-slate-400">{item.desc}</div>
              
              {/* Mini wireframe */}
              <div className="mt-3 p-1.5 rounded-lg bg-slate-900/90 border border-slate-800 flex items-center justify-center">
                <span className="text-[10px] font-mono text-cyan-400/80">{item.id} Grid</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 2: BATTERY EFFICIENCY & REFRESH INTERVAL */}
      <div className="p-6 rounded-3xl bg-slate-900/40 dark:bg-slate-900/80 border border-slate-800">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Battery className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Refresh Interval & Battery Saver</h3>
              <p className="text-xs text-slate-400">Optimize sync frequency between Amazfit GTR 4, Zepp OS, and Android</p>
            </div>
          </div>

          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${currentBatteryProfile.ratingColor}`}>
            {currentBatteryProfile.rating}
          </span>
        </div>

        {/* Battery Impact Diagnostic Card */}
        <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <span className="text-[11px] text-slate-400 uppercase font-semibold">Watch Battery Impact</span>
            <div className="text-base font-bold text-emerald-400 font-mono">
              {currentBatteryProfile.watchBatteryDaysRemaining}
            </div>
            <p className="text-[11px] text-slate-400">Amazfit GTR 4 475mAh battery runtime</p>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] text-slate-400 uppercase font-semibold">Phone Battery Usage</span>
            <div className="text-base font-bold text-cyan-400 font-mono">
              {currentBatteryProfile.phoneBatteryPerDay}
            </div>
            <p className="text-[11px] text-slate-400">Estimated 24h background BLE draw</p>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] text-slate-400 uppercase font-semibold">Android Doze Mode</span>
            <div className="text-base font-bold text-white flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>{settings.refreshInterval >= 900 || settings.refreshInterval <= 0 ? 'Compliant' : 'High Frequency'}</span>
            </div>
            <p className="text-[11px] text-slate-400">WorkManager periodic window</p>
          </div>
        </div>

        {/* Refresh Interval Selector Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {refreshOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onUpdate({ refreshInterval: opt.value })}
              className={`p-3 rounded-2xl border text-left transition-all ${
                settings.refreshInterval === opt.value
                  ? 'border-emerald-400 bg-emerald-500/10 text-white'
                  : 'border-slate-800 bg-slate-950/50 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold">{opt.label}</span>
                {settings.refreshInterval === opt.value && (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                )}
              </div>
              <span className="text-[10px] text-slate-400 block truncate font-medium">
                {opt.badge}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-4 p-3 rounded-xl bg-slate-950/40 border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <p>{currentBatteryProfile.description}</p>
        </div>

        {/* Auto-throttle toggle */}
        <div className="mt-4 flex items-center justify-between p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800">
          <div>
            <div className="text-sm font-semibold text-white">Low-Battery Auto-Throttle</div>
            <div className="text-xs text-slate-400">
              Automatically drops refresh interval to 60 minutes if watch battery drops below 20%
            </div>
          </div>
          <button
            onClick={() => onUpdate({ powerSaverAutoThrottle: !settings.powerSaverAutoThrottle })}
            className={`w-12 h-6 rounded-full transition-colors relative ${
              settings.powerSaverAutoThrottle ? 'bg-emerald-500' : 'bg-slate-800'
            }`}
          >
            <div 
              className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                settings.powerSaverAutoThrottle ? 'left-7' : 'left-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* SECTION 3: METRIC SLOT ASSIGNMENT */}
      <div className="p-6 rounded-3xl bg-slate-900/40 dark:bg-slate-900/80 border border-slate-800">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Customizable Metric Slots</h3>
            <p className="text-xs text-slate-400">Choose which Amazfit GTR 4 health data to display in each slot</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Slot 1: Hero */}
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
            <label className="text-xs font-bold text-cyan-400 uppercase tracking-wide block mb-2">
              Slot 1 (Hero Metric)
            </label>
            <select
              value={settings.slot1}
              onChange={(e) => onUpdate({ slot1: e.target.value as MetricType })}
              className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-cyan-400"
            >
              {allMetrics.map((m) => (
                <option key={m} value={m}>
                  {METRIC_DEFINITIONS[m].label} ({METRIC_DEFINITIONS[m].unit})
                </option>
              ))}
            </select>
            <span className="text-[11px] text-slate-400 mt-1 block">
              Prominently featured with live pulse wave on 4x2 and 4x4
            </span>
          </div>

          {/* Slot 2 */}
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wide block mb-2">
              Slot 2 (Primary Companion)
            </label>
            <select
              value={settings.slot2}
              onChange={(e) => onUpdate({ slot2: e.target.value as MetricType })}
              className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-cyan-400"
            >
              {allMetrics.map((m) => (
                <option key={m} value={m}>
                  {METRIC_DEFINITIONS[m].label} ({METRIC_DEFINITIONS[m].unit})
                </option>
              ))}
            </select>
            <span className="text-[11px] text-slate-400 mt-1 block">
              Second pill on 2x1 and quadrant on 2x2 / 4x2
            </span>
          </div>

          {/* Slot 3 */}
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wide block mb-2">
              Slot 3
            </label>
            <select
              value={settings.slot3}
              onChange={(e) => onUpdate({ slot3: e.target.value as MetricType })}
              className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-cyan-400"
            >
              {allMetrics.map((m) => (
                <option key={m} value={m}>
                  {METRIC_DEFINITIONS[m].label} ({METRIC_DEFINITIONS[m].unit})
                </option>
              ))}
            </select>
          </div>

          {/* Slot 4 */}
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wide block mb-2">
              Slot 4
            </label>
            <select
              value={settings.slot4}
              onChange={(e) => onUpdate({ slot4: e.target.value as MetricType })}
              className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-cyan-400"
            >
              {allMetrics.map((m) => (
                <option key={m} value={m}>
                  {METRIC_DEFINITIONS[m].label} ({METRIC_DEFINITIONS[m].unit})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* SECTION 4: THEMES & VISUAL STYLING */}
      <div className="p-6 rounded-3xl bg-slate-900/40 dark:bg-slate-900/80 border border-slate-800">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
            <Palette className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Themes & Display Modes</h3>
            <p className="text-xs text-slate-400">Dark Mode, Light Mode, AMOLED True Black, and Material You</p>
          </div>
        </div>

        {/* Theme Picker */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-6">
          {themes.map((t) => (
            <button
              key={t.id}
              onClick={() => onUpdate({ theme: t.id })}
              className={`p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                settings.theme === t.id
                  ? 'border-cyan-400 bg-cyan-500/10 text-white shadow-md'
                  : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className={`w-6 h-6 rounded-lg ${t.bg} border border-white/20 flex items-center justify-center shrink-0`}>
                <div className={`w-2 h-2 rounded-full ${t.dot}`} />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold block truncate">{t.label}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Surface Opacity & Background */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {surfaceStyles.map((s) => (
            <button
              key={s.id}
              onClick={() => onUpdate({ surfaceStyle: s.id })}
              className={`p-3 rounded-2xl border text-left transition-all ${
                settings.surfaceStyle === s.id
                  ? 'border-cyan-400 bg-cyan-500/10 text-white'
                  : 'border-slate-800 bg-slate-950/50 text-slate-300 hover:border-slate-700'
              }`}
            >
              <span className="text-xs font-bold block">{s.label}</span>
              <span className="text-[10px] text-slate-400 block mt-1">{s.desc}</span>
            </button>
          ))}
        </div>

        {/* Display Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
            <div>
              <div className="text-xs font-semibold text-white">Live Pulse Wave Animation</div>
              <div className="text-[10px] text-slate-400">ECG rhythm wave on heart rate slot</div>
            </div>
            <button
              onClick={() => onUpdate({ showLivePulseWave: !settings.showLivePulseWave })}
              className={`w-10 h-5 rounded-full transition-colors relative ${
                settings.showLivePulseWave ? 'bg-rose-500' : 'bg-slate-800'
              }`}
            >
              <div 
                className={`w-3.5 h-3.5 rounded-full bg-white transition-transform absolute top-0.5 ${
                  settings.showLivePulseWave ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
            <div>
              <div className="text-xs font-semibold text-white">Mini Rhythm Sparkline</div>
              <div className="text-[10px] text-slate-400">Recent trend line on 4x2 widget</div>
            </div>
            <button
              onClick={() => onUpdate({ showMiniGraph: !settings.showMiniGraph })}
              className={`w-10 h-5 rounded-full transition-colors relative ${
                settings.showMiniGraph ? 'bg-cyan-500' : 'bg-slate-800'
              }`}
            >
              <div 
                className={`w-3.5 h-3.5 rounded-full bg-white transition-transform absolute top-0.5 ${
                  settings.showMiniGraph ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
            <div>
              <div className="text-xs font-semibold text-white">Watch Battery Badge</div>
              <div className="text-[10px] text-slate-400">Amazfit GTR 4 % pill on widget</div>
            </div>
            <button
              onClick={() => onUpdate({ showBatteryBadge: !settings.showBatteryBadge })}
              className={`w-10 h-5 rounded-full transition-colors relative ${
                settings.showBatteryBadge ? 'bg-emerald-500' : 'bg-slate-800'
              }`}
            >
              <div 
                className={`w-3.5 h-3.5 rounded-full bg-white transition-transform absolute top-0.5 ${
                  settings.showBatteryBadge ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
            <div>
              <div className="text-xs font-semibold text-white">Units of Measurement</div>
              <div className="text-[10px] text-slate-400">Distance & calorie metric system</div>
            </div>
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => onUpdate({ units: 'metric' })}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg ${settings.units === 'metric' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'}`}
              >
                Metric (km)
              </button>
              <button
                onClick={() => onUpdate({ units: 'imperial' })}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg ${settings.units === 'imperial' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'}`}
              >
                Imperial (mi)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
