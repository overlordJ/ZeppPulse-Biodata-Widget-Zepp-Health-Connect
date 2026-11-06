import React, { useState, useEffect } from 'react';
import { 
  Watch, 
  Battery, 
  RotateCw, 
  Layers, 
  Sliders, 
  LineChart, 
  Code2, 
  Moon, 
  Sun, 
  Sparkles,
  Heart,
  Wind,
  Footprints,
  Activity,
  CheckCircle2,
  Share2,
  Smartphone,
  Download
} from 'lucide-react';
import { AndroidLauncherPreview } from './components/AndroidLauncherPreview';
import { WidgetCustomizer } from './components/WidgetCustomizer';
import { HistoryGraphView } from './components/HistoryGraphView';
import { ZeppDeviceBridge } from './components/ZeppDeviceBridge';
import { MetricDetailModal } from './components/MetricDetailModal';
import { InstallAppModal } from './components/InstallAppModal';
import { MetricType, WidgetSettings, ZeppMetrics } from './types/health';
import { INITIAL_METRICS, getHeartRateZone, getBreathingStability, getStressLevel } from './data/mockHealthData';

export default function App() {
  const [metrics, setMetrics] = useState<ZeppMetrics>(INITIAL_METRICS);
  const [isSyncing, setIsSyncing] = useState(false);
  const [activeTab, setActiveTab] = useState<'launcher' | 'customizer' | 'history' | 'bridge'>('launcher');
  const [selectedMetricDetail, setSelectedMetricDetail] = useState<MetricType | null>(null);
  const [isLiveTickerActive, setIsLiveTickerActive] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);

  // Widget settings state
  const [settings, setSettings] = useState<WidgetSettings>({
    layout: '4x2',
    theme: 'dark',
    surfaceStyle: 'solid',
    refreshInterval: 900, // 15 mins (Android WorkManager recommended)
    slot1: 'heartRate',
    slot2: 'breathingRate',
    slot3: 'steps',
    slot4: 'stress',
    slot5: 'spo2',
    slot6: 'battery',
    showBatteryBadge: true,
    showLastSyncTime: true,
    showLivePulseWave: true,
    showMiniGraph: true,
    units: 'metric',
    compactText: false,
    powerSaverAutoThrottle: true,
  });

  // Apply dark mode class to html element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Handle simulated sync action
  const handleTriggerSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setMetrics((prev) => ({
        ...prev,
        lastSyncTimestamp: Date.now(),
        watchBattery: Math.round(prev.watchBattery),
      }));
      setIsSyncing(false);
    }, 700);
  };

  // Live physiological jitter simulation (creates realistic BioTracker micro-variances)
  useEffect(() => {
    if (!isLiveTickerActive) return;

    const interval = setInterval(() => {
      setMetrics((prev) => {
        // Natural micro-fluctuation: ±1-2 bpm
        const hrDelta = Math.floor(Math.random() * 3) - 1;
        const newHR = Math.max(48, Math.min(185, prev.heartRate + hrDelta));
        
        // Occasional step increment if moving
        const stepInc = prev.heartRate > 90 ? Math.floor(Math.random() * 8) + 2 : 0;
        const newSteps = prev.steps + stepInc;

        return {
          ...prev,
          heartRate: newHR,
          heartRateZone: getHeartRateZone(newHR),
          maxHeartRateToday: Math.max(prev.maxHeartRateToday, newHR),
          minHeartRateToday: Math.min(prev.minHeartRateToday, newHR),
          steps: newSteps,
          distanceKm: Number((newSteps * 0.00074).toFixed(2)),
          activeCalories: Math.round(newSteps * 0.042),
        };
      });
    }, 2500);

    return () => clearInterval(interval);
  }, [isLiveTickerActive]);

  const handleUpdateSettings = (updated: Partial<WidgetSettings>) => {
    setSettings((prev) => ({ ...prev, ...updated }));
  };

  const handleUpdateMetrics = (updated: Partial<ZeppMetrics>) => {
    setMetrics((prev) => ({ ...prev, ...updated }));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Universal Top Bar Contract: 3 Zones (Brand | Links | 1 Primary CTA) */}
      <header className="flex items-center justify-between gap-8 px-6 lg:px-12 py-4 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md sticky top-0 z-40">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-slate-950 shadow-md shadow-cyan-500/20">
            <Watch className="w-5 h-5" />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-white">
            ZeppPulse
          </span>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
          <button
            onClick={() => setActiveTab('launcher')}
            className={`transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'launcher' ? 'text-cyan-400 font-bold' : 'hover:text-white'
            }`}
          >
            Home Screen Simulator
          </button>
          <button
            onClick={() => setActiveTab('customizer')}
            className={`transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'customizer' ? 'text-cyan-400 font-bold' : 'hover:text-white'
            }`}
          >
            Widget Customizer
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'history' ? 'text-cyan-400 font-bold' : 'hover:text-white'
            }`}
          >
            24h Trends
          </button>
          <button
            onClick={() => setActiveTab('bridge')}
            className={`transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'bridge' ? 'text-cyan-400 font-bold' : 'hover:text-white'
            }`}
          >
            Zepp OS & Kotlin
          </button>
        </nav>

        {/* Zone 3: Primary Action & Quick Sync */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 rounded-xl border border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white transition-colors"
            title="Toggle Dark / Light Theme"
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setIsInstallModalOpen(true)}
            className="px-3.5 py-2 text-xs font-bold text-cyan-400 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm active:scale-95"
            title="How to install on your phone"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Install on Phone</span>
          </button>

          <button
            onClick={handleTriggerSync}
            disabled={isSyncing}
            className="px-4 py-2 text-xs font-bold text-slate-950 bg-cyan-400 rounded-xl hover:bg-cyan-300 transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-md shadow-cyan-400/20 active:scale-95 disabled:opacity-50"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Watch'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Device Status & Live Telemetry Strip */}
        <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span className="font-bold text-white">Amazfit GTR 4</span>
              <span>·</span>
              <span className="text-slate-400">Zepp OS 2.1 (BioTracker 4.0)</span>
              <span>·</span>
              <span className="font-mono text-emerald-400">Bluetooth LE Connected</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="flex items-center gap-1.5 text-slate-300">
              <Heart className="w-3.5 h-3.5 text-rose-500" />
              <span>{metrics.heartRate} BPM</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <Wind className="w-3.5 h-3.5 text-cyan-400" />
              <span>{metrics.breathingRate} brpm</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <Footprints className="w-3.5 h-3.5 text-emerald-400" />
              <span>{metrics.steps.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <Battery className="w-3.5 h-3.5 text-teal-400" />
              <span>{Math.round(metrics.watchBattery)}%</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation for Small Screens */}
        <div className="flex md:hidden items-center justify-around p-1.5 bg-slate-900/60 rounded-2xl border border-slate-800">
          <button
            onClick={() => setActiveTab('launcher')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'launcher' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
            }`}
          >
            Launcher
          </button>
          <button
            onClick={() => setActiveTab('customizer')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'customizer' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
            }`}
          >
            Widget
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'history' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
            }`}
          >
            History
          </button>
          <button
            onClick={() => setActiveTab('bridge')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'bridge' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
            }`}
          >
            Bridge
          </button>
        </div>

        {/* TAB VIEWS */}
        {activeTab === 'launcher' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <AndroidLauncherPreview
              metrics={metrics}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onRefresh={handleTriggerSync}
              isSyncing={isSyncing}
              onOpenMetricDetail={(metric) => setSelectedMetricDetail(metric)}
            />
          </div>
        )}

        {activeTab === 'customizer' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <WidgetCustomizer
              settings={settings}
              onUpdate={handleUpdateSettings}
            />
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <HistoryGraphView metrics={metrics} />
          </div>
        )}

        {activeTab === 'bridge' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <ZeppDeviceBridge
              metrics={metrics}
              onUpdateMetrics={handleUpdateMetrics}
              settings={settings}
              isLiveTickerActive={isLiveTickerActive}
              onToggleLiveTicker={() => setIsLiveTickerActive(!isLiveTickerActive)}
              onTriggerSync={handleTriggerSync}
            />
          </div>
        )}
      </main>

      {/* Metric Detail Modal */}
      <MetricDetailModal
        metric={selectedMetricDetail}
        metrics={metrics}
        onClose={() => setSelectedMetricDetail(null)}
      />

      {/* Install to Phone Guide Modal */}
      <InstallAppModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
      />

      {/* Minimalist Human Footer */}
      <footer className="border-t border-slate-800/80 py-6 px-6 text-center text-xs text-slate-500">
        <p>ZeppPulse · Amazfit GTR 4 Android Home Screen Glance Widget &amp; Zepp OS Companion</p>
      </footer>
    </div>
  );
}
