import React, { useState, useEffect } from 'react';
import { 
  Wifi, 
  Signal, 
  Battery, 
  Search, 
  Mic, 
  Camera, 
  Phone, 
  MessageSquare, 
  Compass, 
  Sparkles,
  Maximize2,
  Smartphone,
  Layers,
  Image,
  Sliders,
  CheckCircle2,
  Watch
} from 'lucide-react';
import { AndroidWidget } from './AndroidWidget';
import { MetricType, WidgetLayout, WidgetSettings, ZeppMetrics } from '../types/health';

interface AndroidLauncherPreviewProps {
  metrics: ZeppMetrics;
  settings: WidgetSettings;
  onUpdateSettings: (newSettings: Partial<WidgetSettings>) => void;
  onRefresh: () => void;
  isSyncing: boolean;
  onOpenMetricDetail: (metric: MetricType) => void;
}

export const AndroidLauncherPreview: React.FC<AndroidLauncherPreviewProps> = ({
  metrics,
  settings,
  onUpdateSettings,
  onRefresh,
  isSyncing,
  onOpenMetricDetail,
}) => {
  const [showResizeHandles, setShowResizeHandles] = useState(false);
  const [wallpaper, setWallpaper] = useState<'obsidian' | 'amoled' | 'sunset' | 'emerald'>('obsidian');
  const [currentTime, setCurrentTime] = useState('09:41');
  const [currentDate, setCurrentDate] = useState('Thursday, Nov 5');
  const [showPhoneFrame, setShowPhoneFrame] = useState(true);

  // Keep phone time synced
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
      setCurrentDate(now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }));
    };
    update();
    const interval = setInterval(update, 10000);
    return () => clearInterval(interval);
  }, []);

  // Wallpaper backgrounds
  const getWallpaperClass = () => {
    switch (wallpaper) {
      case 'amoled':
        return 'bg-black';
      case 'sunset':
        return 'bg-gradient-to-b from-[#2a1b2d] via-[#4a243a] to-[#1e1520]';
      case 'emerald':
        return 'bg-gradient-to-b from-[#0d2118] via-[#143224] to-[#08150f]';
      case 'obsidian':
      default:
        return 'bg-gradient-to-b from-[#181a20] via-[#1e222d] to-[#12141a]';
    }
  };

  return (
    <div className="flex flex-col items-center w-full">
      {/* Top Preview Controls Toolbar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-900/40 dark:bg-slate-900/80 border border-slate-800 rounded-2xl mb-6 backdrop-blur-sm">
        {/* Layout quick switcher */}
        <div className="flex items-center gap-1.5 bg-slate-950/60 p-1 rounded-xl border border-slate-800">
          <span className="text-xs font-medium text-slate-400 px-2 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            Layout:
          </span>
          {(['2x1', '2x2', '4x2', '4x4'] as WidgetLayout[]).map((layout) => (
            <button
              key={layout}
              onClick={() => onUpdateSettings({ layout })}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                settings.layout === layout
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {layout}
            </button>
          ))}
        </div>

        {/* Wallpaper and Frame Toggles */}
        <div className="flex items-center gap-2">
          {/* Wallpaper picker */}
          <div className="flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800">
            <Image className="w-3.5 h-3.5 text-slate-400 ml-1.5" />
            <button
              onClick={() => setWallpaper('obsidian')}
              className={`w-6 h-6 rounded-md bg-[#1e222d] border ${wallpaper === 'obsidian' ? 'border-cyan-400 scale-105' : 'border-transparent'}`}
              title="Obsidian Dark"
            />
            <button
              onClick={() => setWallpaper('amoled')}
              className={`w-6 h-6 rounded-md bg-black border ${wallpaper === 'amoled' ? 'border-cyan-400 scale-105' : 'border-zinc-800'}`}
              title="AMOLED Pure Black"
            />
            <button
              onClick={() => setWallpaper('sunset')}
              className={`w-6 h-6 rounded-md bg-gradient-to-br from-rose-900 to-purple-900 border ${wallpaper === 'sunset' ? 'border-cyan-400 scale-105' : 'border-transparent'}`}
              title="Sunset Coral"
            />
            <button
              onClick={() => setWallpaper('emerald')}
              className={`w-6 h-6 rounded-md bg-gradient-to-br from-emerald-900 to-teal-950 border ${wallpaper === 'emerald' ? 'border-cyan-400 scale-105' : 'border-transparent'}`}
              title="Forest Emerald"
            />
          </div>

          {/* Toggle resize bounding box */}
          <button
            onClick={() => setShowResizeHandles(!showResizeHandles)}
            className={`px-3 py-1.5 text-xs font-medium rounded-xl border flex items-center gap-1.5 transition-all ${
              showResizeHandles 
                ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/40' 
                : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            {showResizeHandles ? 'Hide Handles' : 'Resize Mode'}
          </button>

          {/* Toggle Phone Bezel */}
          <button
            onClick={() => setShowPhoneFrame(!showPhoneFrame)}
            className={`p-2 rounded-xl border transition-all ${
              showPhoneFrame
                ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/40'
                : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-white'
            }`}
            title="Toggle phone frame"
          >
            <Smartphone className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Preview Container */}
      <div className="relative flex justify-center w-full">
        {showPhoneFrame ? (
          /* Realistic Android Smartphone Frame (Google Pixel style) */
          <div className="relative w-[390px] h-[780px] bg-slate-950 rounded-[48px] p-3 shadow-2xl shadow-cyan-950/20 border-4 border-slate-800 ring-1 ring-slate-700/50 flex flex-col justify-between overflow-hidden">
            {/* Front camera punch hole */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-black rounded-full z-30 border border-slate-800" />

            {/* Inner Screen */}
            <div className={`relative w-full h-full rounded-[40px] flex flex-col justify-between overflow-hidden transition-colors duration-300 ${getWallpaperClass()}`}>
              
              {/* Status Bar */}
              <div className="w-full pt-3 px-6 flex items-center justify-between text-white/90 text-xs font-semibold z-20">
                <span className="font-mono tracking-tight">{currentTime}</span>
                <div className="flex items-center gap-2">
                  <Signal className="w-3.5 h-3.5" />
                  <Wifi className="w-3.5 h-3.5" />
                  <div className="flex items-center gap-1 font-mono text-[11px]">
                    <Battery className="w-3.5 h-3.5 text-emerald-400" />
                    <span>88%</span>
                  </div>
                </div>
              </div>

              {/* Home Screen Content */}
              <div className="flex-1 flex flex-col justify-start px-4 pt-4 overflow-y-auto no-scrollbar z-10">
                {/* At a glance: Date & Weather */}
                <div className="flex items-center justify-between text-white/80 text-xs px-2 mb-4">
                  <div>
                    <span className="font-bold text-white text-sm">{currentDate}</span>
                    <span className="ml-2 text-white/60">22°C Clear</span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
                    <Watch className="w-3 h-3" />
                    <span>GTR 4</span>
                  </div>
                </div>

                {/* THE WIDGET CONTAINER WITH RESIZE FRAME */}
                <div className="relative my-2 flex justify-center items-center">
                  {showResizeHandles && (
                    <div className="absolute -inset-2.5 border-2 border-dashed border-cyan-400 rounded-[38px] pointer-events-none z-20">
                      {/* Resize bounding handles */}
                      <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-cyan-400 border-2 border-slate-900 pointer-events-auto cursor-ns-resize shadow" />
                      <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-cyan-400 border-2 border-slate-900 pointer-events-auto cursor-ns-resize shadow" />
                      <div className="absolute top-1/2 -left-1.5 -translate-y-1/2 w-4 h-4 rounded-full bg-cyan-400 border-2 border-slate-900 pointer-events-auto cursor-ew-resize shadow" />
                      <div className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-4 h-4 rounded-full bg-cyan-400 border-2 border-slate-900 pointer-events-auto cursor-ew-resize shadow" />
                      
                      {/* Layout indicator badge */}
                      <div className="absolute -bottom-7 left-1/2 -translate-x-1/2 bg-cyan-500 text-slate-950 font-bold text-[10px] px-2 py-0.5 rounded-full shadow pointer-events-auto">
                        Grid: {settings.layout}
                      </div>
                    </div>
                  )}

                  {/* Render Widget */}
                  <AndroidWidget 
                    metrics={metrics}
                    settings={settings}
                    onRefresh={onRefresh}
                    onSelectMetric={onOpenMetricDetail}
                    isSyncing={isSyncing}
                  />
                </div>

                {/* Secondary Home Screen App Grid (Simulated Android Apps) */}
                <div className="grid grid-cols-4 gap-4 mt-6 px-2">
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md">
                      <Watch className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] text-white/80 font-medium">Zepp</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] text-white/80 font-medium">Health</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-md">
                      <Compass className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] text-white/80 font-medium">Maps</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md">
                      <Sliders className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] text-white/80 font-medium">Settings</span>
                  </div>
                </div>
              </div>

              {/* Bottom Search Bar & Dock */}
              <div className="p-4 z-20 space-y-3">
                {/* Google Search Bar Pill */}
                <div className="w-full h-11 px-3.5 rounded-full bg-slate-900/70 border border-white/10 backdrop-blur-md flex items-center justify-between text-white/60">
                  <div className="flex items-center gap-2.5">
                    <span className="text-base font-bold text-white tracking-tighter">G</span>
                    <span className="text-xs">Search your phone...</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mic className="w-4 h-4 text-cyan-400" />
                    <Camera className="w-4 h-4 text-white/70" />
                  </div>
                </div>

                {/* Dock with 4 essential icons */}
                <div className="flex items-center justify-around px-2 pt-1">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-blue-500 flex items-center justify-center text-white shadow">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-amber-500 flex items-center justify-center text-white shadow">
                    <Compass className="w-5 h-5" />
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-white shadow">
                    <Camera className="w-5 h-5" />
                  </div>
                </div>

                {/* Android Navigation Gesture Line */}
                <div className="w-28 h-1 bg-white/40 rounded-full mx-auto" />
              </div>
            </div>
          </div>
        ) : (
          /* Frameless / Pure Canvas View */
          <div className="w-full max-w-xl p-8 rounded-3xl bg-slate-900/50 border border-slate-800 flex flex-col items-center justify-center min-h-[460px]">
            <div className="mb-4 text-center">
              <span className="text-xs font-semibold text-cyan-400 uppercase tracking-widest">
                Direct Widget Canvas View
              </span>
              <h3 className="text-lg font-bold text-white mt-1">
                Material 3 Glance Widget ({settings.layout})
              </h3>
            </div>
            <div className="w-full flex justify-center">
              <AndroidWidget 
                metrics={metrics}
                settings={settings}
                onRefresh={onRefresh}
                onSelectMetric={onOpenMetricDetail}
                isSyncing={isSyncing}
              />
            </div>
          </div>
        )}
      </div>

      {/* Resize quick tips */}
      <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
        <span>Tap any metric on the widget to inspect live BioTracker telemetry, or use the layout buttons above to resize.</span>
      </div>
    </div>
  );
};
