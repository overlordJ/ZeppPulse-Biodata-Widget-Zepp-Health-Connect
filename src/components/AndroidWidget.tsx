import React, { useState } from 'react';
import { 
  Heart, 
  Wind, 
  Footprints, 
  Activity, 
  Droplets, 
  Flame, 
  Zap, 
  Moon, 
  Battery, 
  BatteryCharging, 
  RotateCw, 
  Watch,
  Clock,
  Sparkles
} from 'lucide-react';
import { MetricType, WidgetSettings, ZeppMetrics } from '../types/health';
import { METRIC_DEFINITIONS } from '../data/mockHealthData';

interface AndroidWidgetProps {
  metrics: ZeppMetrics;
  settings: WidgetSettings;
  onRefresh?: () => void;
  onSelectMetric?: (metric: MetricType) => void;
  isSyncing?: boolean;
  interactive?: boolean;
}

export const AndroidWidget: React.FC<AndroidWidgetProps> = ({
  metrics,
  settings,
  onRefresh,
  onSelectMetric,
  isSyncing = false,
  interactive = true,
}) => {
  const [justTapped, setJustTapped] = useState<string | null>(null);

  const handleMetricClick = (metricId: MetricType) => {
    if (!interactive) return;
    setJustTapped(metricId);
    setTimeout(() => setJustTapped(null), 300);
    onSelectMetric?.(metricId);
  };

  // Helper to format metric values
  const getMetricDisplay = (type: MetricType) => {
    const def = METRIC_DEFINITIONS[type];
    let val: string | number = '--';
    let subtext = '';

    switch (type) {
      case 'heartRate':
        val = metrics.heartRate;
        subtext = `${metrics.heartRateZone} (${metrics.minHeartRateToday}-${metrics.maxHeartRateToday})`;
        break;
      case 'breathingRate':
        val = metrics.breathingRate;
        subtext = `${metrics.breathingStability} pace`;
        break;
      case 'steps':
        val = metrics.steps.toLocaleString();
        subtext = `${Math.round((metrics.steps / metrics.stepGoal) * 100)}% of ${settings.units === 'imperial' ? '10k' : '10k'}`;
        break;
      case 'stress':
        val = metrics.stress;
        subtext = metrics.stressLevel;
        break;
      case 'spo2':
        val = `${metrics.spo2}%`;
        subtext = metrics.spo2 >= 95 ? 'Normal range' : 'Low oxygen';
        break;
      case 'calories':
        val = metrics.activeCalories;
        subtext = `${settings.units === 'imperial' ? 'Active' : 'Active'} kcal`;
        break;
      case 'pai':
        val = metrics.pai;
        subtext = metrics.pai >= 100 ? 'Goal reached' : 'Weekly target 100';
        break;
      case 'sleep':
        val = `${metrics.sleepScore}`;
        subtext = `${Math.floor(metrics.sleepDurationMinutes / 60)}h ${metrics.sleepDurationMinutes % 60}m`;
        break;
      case 'battery':
        val = `${Math.round(metrics.watchBattery)}%`;
        subtext = metrics.isWatchCharging ? 'Charging' : 'GTR 4 Watch';
        break;
    }

    return { def, val, subtext };
  };

  const getMetricIcon = (type: MetricType, className = "w-4 h-4") => {
    switch (type) {
      case 'heartRate': return <Heart className={className} />;
      case 'breathingRate': return <Wind className={className} />;
      case 'steps': return <Footprints className={className} />;
      case 'stress': return <Activity className={className} />;
      case 'spo2': return <Droplets className={className} />;
      case 'calories': return <Flame className={className} />;
      case 'pai': return <Zap className={className} />;
      case 'sleep': return <Moon className={className} />;
      case 'battery': return metrics.isWatchCharging ? <BatteryCharging className={className} /> : <Battery className={className} />;
    }
  };

  // Theme styling engine
  const getThemeClasses = () => {
    switch (settings.theme) {
      case 'light':
        return {
          wrapper: 'bg-white/95 text-slate-800 border-slate-200/90 shadow-lg shadow-slate-900/5',
          subSurface: 'bg-slate-100/90 border-slate-200/80 text-slate-700',
          mutedText: 'text-slate-500',
          accent: 'text-indigo-600',
          progressBg: 'bg-slate-200',
          pulseRing: 'rgba(239, 68, 68, 0.2)',
        };
      case 'amoled':
        return {
          wrapper: 'bg-black text-white border-zinc-900 shadow-2xl shadow-black',
          subSurface: 'bg-zinc-950 border-zinc-900 text-zinc-300',
          mutedText: 'text-zinc-500',
          accent: 'text-cyan-400',
          progressBg: 'bg-zinc-900',
          pulseRing: 'rgba(239, 68, 68, 0.4)',
        };
      case 'material-coral':
        return {
          wrapper: 'bg-[#1e1514] text-[#fce8e6] border-[#3e2723]/60 shadow-xl shadow-rose-950/20',
          subSurface: 'bg-[#2d1f1e] border-[#4a2e2a]/80 text-[#f6cac6]',
          mutedText: 'text-[#d69f9a]',
          accent: 'text-rose-400',
          progressBg: 'bg-[#3b2321]',
          pulseRing: 'rgba(244, 63, 94, 0.25)',
        };
      case 'material-emerald':
        return {
          wrapper: 'bg-[#101b15] text-[#e6f4ea] border-[#1b3a28]/60 shadow-xl shadow-emerald-950/20',
          subSurface: 'bg-[#16271e] border-[#234b35]/80 text-[#c2e7cf]',
          mutedText: 'text-[#87bc99]',
          accent: 'text-emerald-400',
          progressBg: 'bg-[#1e3828]',
          pulseRing: 'rgba(16, 185, 129, 0.25)',
        };
      case 'material-ocean':
        return {
          wrapper: 'bg-[#101924] text-[#e8f0fe] border-[#1e324a]/60 shadow-xl shadow-blue-950/20',
          subSurface: 'bg-[#172333] border-[#284260]/80 text-[#c5daf8]',
          mutedText: 'text-[#8ab4f8]',
          accent: 'text-sky-400',
          progressBg: 'bg-[#1f3652]',
          pulseRing: 'rgba(14, 165, 233, 0.25)',
        };
      case 'material-lavender':
        return {
          wrapper: 'bg-[#191424] text-[#f3e8fd] border-[#35254d]/60 shadow-xl shadow-purple-950/20',
          subSurface: 'bg-[#221c33] border-[#453163]/80 text-[#decbf6]',
          mutedText: 'text-[#b99ad9]',
          accent: 'text-purple-400',
          progressBg: 'bg-[#33234b]',
          pulseRing: 'rgba(168, 85, 247, 0.25)',
        };
      case 'dark':
      default:
        return {
          wrapper: 'bg-slate-900/95 text-slate-100 border-slate-800/80 shadow-2xl shadow-slate-950/50',
          subSurface: 'bg-slate-800/80 border-slate-700/60 text-slate-200',
          mutedText: 'text-slate-400',
          accent: 'text-cyan-400',
          progressBg: 'bg-slate-800',
          pulseRing: 'rgba(239, 68, 68, 0.25)',
        };
    }
  };

  const themeStyle = getThemeClasses();

  // Surface transparency
  const getSurfaceOpacity = () => {
    switch (settings.surfaceStyle) {
      case 'frosted': return 'backdrop-blur-xl bg-opacity-80';
      case 'translucent': return 'backdrop-blur-md bg-opacity-40';
      case 'minimal': return 'bg-transparent border-dashed';
      case 'solid':
      default: return 'bg-opacity-100';
    }
  };

  // Format time since sync
  const formatTimeSinceSync = () => {
    const seconds = Math.floor((Date.now() - metrics.lastSyncTimestamp) / 1000);
    if (seconds < 10) return 'Just now';
    if (seconds < 60) return `${seconds}s ago`;
    const mins = Math.floor(seconds / 60);
    return `${mins}m ago`;
  };

  // -------------------------------------------------------------
  // LAYOUT 1: 2x1 Minimal Pill / Dual Glance Widget
  // -------------------------------------------------------------
  if (settings.layout === '2x1') {
    const s1 = getMetricDisplay(settings.slot1);
    const s2 = getMetricDisplay(settings.slot2);

    return (
      <div 
        className={`w-full max-w-[340px] rounded-[28px] p-3.5 border transition-all duration-200 select-none ${themeStyle.wrapper} ${getSurfaceOpacity()}`}
        style={{ borderRadius: '28px' }}
      >
        <div className="flex items-center justify-between gap-3">
          {/* Slot 1: Primary Glance */}
          <button
            onClick={() => handleMetricClick(settings.slot1)}
            className={`flex-1 flex items-center gap-2.5 p-2 rounded-2xl text-left transition-transform active:scale-95 ${themeStyle.subSurface}`}
          >
            <div 
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${s1.def.color}20`, color: s1.def.color }}
            >
              {getMetricIcon(settings.slot1, "w-4 h-4")}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-bold tracking-tight tabular-nums font-mono leading-none">
                  {s1.val}
                </span>
                <span className="text-[10px] uppercase font-semibold text-slate-400">
                  {s1.def.unit}
                </span>
              </div>
              <p className="text-[11px] truncate opacity-75 font-medium">
                {s1.def.shortLabel}
              </p>
            </div>
          </button>

          {/* Slot 2: Secondary Glance */}
          <button
            onClick={() => handleMetricClick(settings.slot2)}
            className={`flex-1 flex items-center gap-2.5 p-2 rounded-2xl text-left transition-transform active:scale-95 ${themeStyle.subSurface}`}
          >
            <div 
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${s2.def.color}20`, color: s2.def.color }}
            >
              {getMetricIcon(settings.slot2, "w-4 h-4")}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-bold tracking-tight tabular-nums font-mono leading-none">
                  {s2.val}
                </span>
                <span className="text-[10px] uppercase font-semibold text-slate-400">
                  {s2.def.unit}
                </span>
              </div>
              <p className="text-[11px] truncate opacity-75 font-medium">
                {s2.def.shortLabel}
              </p>
            </div>
          </button>

          {/* Micro sync / battery indicator */}
          <button 
            onClick={onRefresh}
            title={`Amazfit GTR 4 (${Math.round(metrics.watchBattery)}%) - Sync now`}
            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all ${themeStyle.subSurface} hover:scale-105 active:scale-90`}
          >
            <RotateCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-cyan-400' : 'text-slate-400'}`} />
          </button>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // LAYOUT 2: 2x2 Standard Square Quadrant Widget
  // -------------------------------------------------------------
  if (settings.layout === '2x2') {
    const slots = [settings.slot1, settings.slot2, settings.slot3, settings.slot4];

    return (
      <div 
        className={`w-full max-w-[240px] aspect-square rounded-[32px] p-4 border flex flex-col justify-between transition-all duration-200 select-none ${themeStyle.wrapper} ${getSurfaceOpacity()}`}
        style={{ borderRadius: '32px' }}
      >
        {/* Top Header Row */}
        <div className="flex items-center justify-between pb-2 border-b border-white/5">
          <div className="flex items-center gap-1.5">
            <Watch className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-[11px] font-semibold tracking-tight truncate max-w-[100px]">
              Amazfit GTR 4
            </span>
          </div>
          <div className="flex items-center gap-1">
            {settings.showBatteryBadge && (
              <span className="text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded-full bg-white/5 text-slate-400 flex items-center gap-1">
                <Battery className="w-2.5 h-2.5 text-emerald-400" />
                {Math.round(metrics.watchBattery)}%
              </span>
            )}
            <button 
              onClick={onRefresh}
              className="p-1 rounded-full hover:bg-white/10 active:scale-90 transition-transform"
              title="Refresh widget"
            >
              <RotateCw className={`w-3 h-3 ${isSyncing ? 'animate-spin text-cyan-400' : 'text-slate-400'}`} />
            </button>
          </div>
        </div>

        {/* 2x2 Quadrant Grid */}
        <div className="grid grid-cols-2 gap-2 my-auto">
          {slots.map((slotKey, idx) => {
            const data = getMetricDisplay(slotKey);
            return (
              <button
                key={`${slotKey}-${idx}`}
                onClick={() => handleMetricClick(slotKey)}
                className={`p-2.5 rounded-2xl text-left border flex flex-col justify-between transition-all active:scale-95 ${themeStyle.subSurface}`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span 
                    className="w-5 h-5 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${data.def.color}20`, color: data.def.color }}
                  >
                    {getMetricIcon(slotKey, "w-3 h-3")}
                  </span>
                  <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400">
                    {data.def.unit}
                  </span>
                </div>
                <div>
                  <div className="text-base font-bold tabular-nums font-mono leading-tight">
                    {data.val}
                  </div>
                  <div className="text-[10px] truncate text-slate-400 mt-0.5 font-medium">
                    {data.def.shortLabel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer info */}
        {settings.showLastSyncTime && (
          <div className="flex items-center justify-between text-[9px] text-slate-400 pt-1">
            <span className="flex items-center gap-1">
              <Clock className="w-2.5 h-2.5" />
              {formatTimeSinceSync()}
            </span>
            <span className="text-emerald-400/90 font-medium">Zepp OS Live</span>
          </div>
        )}
      </div>
    );
  }

  // -------------------------------------------------------------
  // LAYOUT 3: 4x2 Wide Dashboard Banner (Most Popular Android Widget)
  // -------------------------------------------------------------
  if (settings.layout === '4x2') {
    const hero = getMetricDisplay(settings.slot1);
    const subSlots = [settings.slot2, settings.slot3, settings.slot4];

    // Mini sparkline for heart rate / activity
    const sparkPoints = [62, 64, 68, 75, 82, 78, 74, 88, 120, 145, 110, 85, 76, 72];
    const maxVal = Math.max(...sparkPoints);
    const minVal = Math.min(...sparkPoints);
    const sparkSvgPath = sparkPoints.map((pt, i) => {
      const x = (i / (sparkPoints.length - 1)) * 90;
      const y = 28 - ((pt - minVal) / (maxVal - minVal || 1)) * 22;
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');

    return (
      <div 
        className={`w-full max-w-[480px] rounded-[32px] p-4 border transition-all duration-200 select-none ${themeStyle.wrapper} ${getSurfaceOpacity()}`}
        style={{ borderRadius: '32px' }}
      >
        {/* Top bar with Watch identity and live indicator */}
        <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
              <Watch className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold tracking-tight">Amazfit GTR 4</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <p className="text-[10px] text-slate-400">Zepp OS BioTracker 4.0</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {settings.showBatteryBadge && (
              <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-white/5 border border-white/5 text-[11px] font-mono tabular-nums">
                <Battery className={`w-3.5 h-3.5 ${metrics.watchBattery < 20 ? 'text-rose-400' : 'text-emerald-400'}`} />
                <span>{Math.round(metrics.watchBattery)}%</span>
              </div>
            )}
            <button
              onClick={onRefresh}
              className={`p-1.5 rounded-full hover:bg-white/10 active:scale-90 transition-transform ${isSyncing ? 'bg-cyan-500/20' : ''}`}
              title="Sync now"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-cyan-400' : 'text-slate-400'}`} />
            </button>
          </div>
        </div>

        {/* Content split: Hero Slot on Left, 3 Mini Slots on Right */}
        <div className="grid grid-cols-12 gap-3 items-stretch">
          {/* Left Hero Card (Slots 1) */}
          <button
            onClick={() => handleMetricClick(settings.slot1)}
            className={`col-span-5 p-3 rounded-2xl border text-left flex flex-col justify-between transition-all active:scale-95 ${themeStyle.subSurface}`}
          >
            <div className="flex items-center justify-between">
              <div 
                className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${hero.def.color}20`, color: hero.def.color }}
              >
                {getMetricIcon(settings.slot1, "w-4 h-4")}
              </div>
              {settings.showLivePulseWave && settings.slot1 === 'heartRate' && (
                <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-rose-500/10 text-rose-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                  Live
                </span>
              )}
            </div>

            <div className="my-1.5">
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black font-mono tabular-nums tracking-tight">
                  {hero.val}
                </span>
                <span className="text-xs uppercase font-bold text-slate-400">
                  {hero.def.unit}
                </span>
              </div>
              <div className="text-[11px] font-medium text-slate-300 truncate">
                {hero.def.label}
              </div>
            </div>

            {/* Sparkline or subtext */}
            <div className="pt-1 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-400">
              <span className="truncate">{hero.subtext}</span>
            </div>
          </button>

          {/* Right 3 Sub-Metric Quadrants */}
          <div className="col-span-7 flex flex-col justify-between gap-2">
            <div className="grid grid-cols-3 gap-2 h-full">
              {subSlots.map((slotKey, idx) => {
                const sub = getMetricDisplay(slotKey);
                return (
                  <button
                    key={`${slotKey}-${idx}`}
                    onClick={() => handleMetricClick(slotKey)}
                    className={`p-2.5 rounded-2xl border text-left flex flex-col justify-between transition-all active:scale-95 ${themeStyle.subSurface}`}
                  >
                    <div className="flex items-center justify-between">
                      <span 
                        className="w-6 h-6 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${sub.def.color}20`, color: sub.def.color }}
                      >
                        {getMetricIcon(slotKey, "w-3 h-3")}
                      </span>
                    </div>

                    <div className="mt-1">
                      <div className="text-sm font-bold font-mono tabular-nums leading-tight">
                        {sub.val}
                      </div>
                      <div className="text-[10px] font-medium text-slate-400 truncate">
                        {sub.def.shortLabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Mini Sparkline Bar along bottom of right section */}
            {settings.showMiniGraph && (
              <div className="px-3 py-1.5 rounded-xl bg-white/5 flex items-center justify-between gap-2">
                <span className="text-[10px] font-medium text-slate-400">Recent rhythm:</span>
                <svg className="w-24 h-5 overflow-visible" viewBox="0 0 90 28">
                  <path 
                    d={sparkSvgPath} 
                    fill="none" 
                    stroke="#EF4444" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                  />
                </svg>
                <span className="text-[10px] font-mono text-slate-400 tabular-nums">156 max</span>
              </div>
            )}
          </div>
        </div>

        {/* Sync & battery footer */}
        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2.5 mt-2.5 border-t border-white/5">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3 h-3" />
            <span>Updated {formatTimeSinceSync()}</span>
          </div>
          <div className="flex items-center gap-2">
            <span>Interval: {settings.refreshInterval === -1 ? 'Adaptive' : settings.refreshInterval === 0 ? 'Manual' : `${settings.refreshInterval / 60}m`}</span>
            <span>·</span>
            <span className="text-cyan-400 font-medium">Health Connect Sync</span>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // LAYOUT 4: 4x4 Full Health Hub Flagship Widget
  // -------------------------------------------------------------
  const slots4x4 = [
    settings.slot1, 
    settings.slot2, 
    settings.slot3, 
    settings.slot4, 
    settings.slot5, 
    settings.slot6
  ];

  return (
    <div 
      className={`w-full max-w-[480px] rounded-[36px] p-5 border transition-all duration-200 select-none ${themeStyle.wrapper} ${getSurfaceOpacity()}`}
      style={{ borderRadius: '36px' }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold">
            <Watch className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <h4 className="text-sm font-bold tracking-tight whitespace-nowrap">Zepp Health Hub</h4>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 font-mono whitespace-nowrap shrink-0 inline-flex items-center">GTR 4</span>
            </div>
            <p className="text-[11px] text-slate-400">Zepp OS Realtime Biometrics</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {settings.showBatteryBadge && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/5 text-xs font-mono tabular-nums">
              <Battery className={`w-3.5 h-3.5 ${metrics.watchBattery < 20 ? 'text-rose-400' : 'text-emerald-400'}`} />
              <span>{Math.round(metrics.watchBattery)}%</span>
            </div>
          )}
          <button
            onClick={onRefresh}
            className={`p-2 rounded-full hover:bg-white/10 active:scale-90 transition-transform ${isSyncing ? 'bg-cyan-500/20' : ''}`}
            title="Manual sync now"
          >
            <RotateCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-cyan-400' : 'text-slate-400'}`} />
          </button>
        </div>
      </div>

      {/* Hero Dual Monitor: Live Heart Rate Rhythm + Breathing Rate */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        {/* Live Heart Rate Card */}
        <button
          onClick={() => handleMetricClick('heartRate')}
          className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all active:scale-95 ${themeStyle.subSurface}`}
        >
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
              <Heart className="w-3.5 h-3.5 fill-rose-500/30" />
            </span>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold leading-none">Heart Rate</span>
              <span className="text-[10px] font-semibold text-rose-400 mt-1">
                {metrics.heartRateZone}
              </span>
            </div>
          </div>

          <div className="my-2">
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black font-mono tabular-nums text-rose-500">
                {metrics.heartRate}
              </span>
              <span className="text-xs uppercase font-bold text-slate-400">BPM</span>
            </div>
            {/* Live animated ECG waveform simulation */}
            <div className="h-6 w-full flex items-center mt-1">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 160 24">
                <path
                  d="M 0 12 L 30 12 L 40 8 L 45 16 L 55 2 L 65 22 L 72 12 L 100 12 L 110 8 L 115 16 L 125 2 L 135 22 L 142 12 L 160 12"
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="stroke-rose-500 opacity-90"
                />
              </svg>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-white/5">
            <span>Resting: {metrics.restingHeartRate}</span>
            <span>Range: {metrics.minHeartRateToday}-{metrics.maxHeartRateToday}</span>
          </div>
        </button>

        {/* Breathing Rate Card */}
        <button
          onClick={() => handleMetricClick('breathingRate')}
          className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all active:scale-95 ${themeStyle.subSurface}`}
        >
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0">
              <Wind className="w-3.5 h-3.5" />
            </span>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold leading-none">Breathing</span>
              <span className="text-[10px] font-semibold text-cyan-400 mt-1">
                {metrics.breathingStability}
              </span>
            </div>
          </div>

          <div className="my-2">
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black font-mono tabular-nums text-cyan-400">
                {metrics.breathingRate}
              </span>
              <span className="text-xs uppercase font-bold text-slate-400">brpm</span>
            </div>
            {/* Respiratory breath wave */}
            <div className="h-6 w-full flex items-center mt-1">
              <svg className="w-full h-full" viewBox="0 0 160 24">
                <path
                  d="M 0 12 Q 20 2, 40 12 T 80 12 T 120 12 T 160 12"
                  fill="none"
                  stroke="#06B6D4"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="stroke-cyan-400 opacity-80"
                />
              </svg>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-white/5">
            <span>Normal: 12-20 brpm</span>
            <span>BioTracker PPG</span>
          </div>
        </button>
      </div>

      {/* 4 Multi-Metric Secondary Quadrants */}
      <div className="grid grid-cols-4 gap-2 mb-3">
        {slots4x4.slice(2, 6).map((slotKey, idx) => {
          const m = getMetricDisplay(slotKey);
          return (
            <button
              key={`${slotKey}-${idx}`}
              onClick={() => handleMetricClick(slotKey)}
              className={`p-2.5 rounded-2xl border text-left flex flex-col justify-between transition-all active:scale-95 ${themeStyle.subSurface}`}
            >
              <div className="flex items-center justify-between mb-1">
                <span 
                  className="w-6 h-6 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${m.def.color}20`, color: m.def.color }}
                >
                  {getMetricIcon(slotKey, "w-3 h-3")}
                </span>
              </div>
              <div>
                <div className="text-sm font-bold font-mono tabular-nums leading-tight">
                  {m.val}
                </div>
                <div className="text-[10px] text-slate-400 truncate mt-0.5">
                  {m.def.shortLabel}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Steps & Activity Progress Ring / Bar */}
      <div className={`p-3 rounded-2xl border ${themeStyle.subSurface} flex items-center justify-between gap-3`}>
        <div className="flex items-center gap-2.5 min-w-0">
          <Footprints className="w-4 h-4 text-emerald-400 shrink-0" />
          <div className="min-w-0">
            <div className="flex items-baseline gap-1">
              <span className="text-sm font-bold font-mono tabular-nums">{metrics.steps.toLocaleString()}</span>
              <span className="text-[10px] text-slate-400">/ {metrics.stepGoal.toLocaleString()} steps</span>
            </div>
            <div className="w-44 bg-white/10 rounded-full h-1.5 mt-1 overflow-hidden">
              <div 
                className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (metrics.steps / metrics.stepGoal) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <p className="text-xs font-medium text-slate-400 font-mono">
            {metrics.distanceKm} {settings.units === 'imperial' ? 'mi' : 'km'}
          </p>
        </div>
      </div>

      {/* Bottom Sync Info & Quick Action Affordances */}
      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-3 mt-3 border-t border-white/5">
        <div className="flex items-center gap-1.5">
          <Clock className="w-3 h-3" />
          <span>Synced {formatTimeSinceSync()}</span>
          <span>·</span>
          <span>{settings.refreshInterval === -1 ? 'Adaptive' : `${settings.refreshInterval / 60}m`}</span>
        </div>
        <div className="flex items-center gap-2 font-medium">
          <span className="text-emerald-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            Zepp Health Connect
          </span>
        </div>
      </div>
    </div>
  );
};
