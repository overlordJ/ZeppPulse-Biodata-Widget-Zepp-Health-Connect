import React from 'react';
import { X, Heart, Wind, Footprints, Activity, Droplets, Flame, Zap, Moon, Battery, CheckCircle2, AlertTriangle, Watch } from 'lucide-react';
import { MetricType, ZeppMetrics } from '../types/health';
import { METRIC_DEFINITIONS } from '../data/mockHealthData';

interface MetricDetailModalProps {
  metric: MetricType | null;
  metrics: ZeppMetrics;
  onClose: () => void;
}

export const MetricDetailModal: React.FC<MetricDetailModalProps> = ({
  metric,
  metrics,
  onClose,
}) => {
  if (!metric) return null;

  const def = METRIC_DEFINITIONS[metric];

  const getMetricIcon = (type: MetricType) => {
    switch (type) {
      case 'heartRate': return <Heart className="w-5 h-5 text-rose-500" />;
      case 'breathingRate': return <Wind className="w-5 h-5 text-cyan-400" />;
      case 'steps': return <Footprints className="w-5 h-5 text-emerald-400" />;
      case 'stress': return <Activity className="w-5 h-5 text-amber-400" />;
      case 'spo2': return <Droplets className="w-5 h-5 text-blue-400" />;
      case 'calories': return <Flame className="w-5 h-5 text-orange-400" />;
      case 'pai': return <Zap className="w-5 h-5 text-purple-400" />;
      case 'sleep': return <Moon className="w-5 h-5 text-indigo-400" />;
      case 'battery': return <Battery className="w-5 h-5 text-teal-400" />;
    }
  };

  const getLiveValue = (type: MetricType) => {
    switch (type) {
      case 'heartRate': return `${metrics.heartRate} BPM`;
      case 'breathingRate': return `${metrics.breathingRate} brpm`;
      case 'steps': return `${metrics.steps.toLocaleString()} steps`;
      case 'stress': return `${metrics.stress} / 100 (${metrics.stressLevel})`;
      case 'spo2': return `${metrics.spo2}%`;
      case 'calories': return `${metrics.activeCalories} kcal`;
      case 'pai': return `${metrics.pai} PAI`;
      case 'sleep': return `${metrics.sleepScore} / 100`;
      case 'battery': return `${Math.round(metrics.watchBattery)}%`;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
      <div 
        className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3">
          <div 
            className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: `${def.color}20` }}
          >
            {getMetricIcon(metric)}
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">{def.label}</h3>
            <p className="text-xs text-slate-400">Amazfit GTR 4 & Zepp OS Biometric</p>
          </div>
        </div>

        {/* Live Value Hero Card */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">
              Current Widget Value
            </span>
            <div className="text-2xl font-black font-mono text-white mt-0.5">
              {getLiveValue(metric)}
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Live Stream</span>
          </div>
        </div>

        {/* Hardware & Sensor Info */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
            <Watch className="w-4 h-4 text-cyan-400" />
            <span>Hardware Sensor & Algorithm</span>
          </div>
          <p className="text-xs text-slate-400 bg-slate-950/60 p-3 rounded-xl border border-slate-800 leading-relaxed">
            {def.description}. Synchronized continuously from the Amazfit GTR 4 via Bluetooth Low Energy to the Zepp OS Android companion app.
          </p>
        </div>

        {/* Clinical Normal Ranges */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Standard Baseline</span>
            <div className="text-sm font-bold text-white font-mono mt-0.5">
              {def.normalMin} - {def.normalMax} {def.unit}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Alert Trigger</span>
            <div className="text-sm font-bold text-amber-400 font-mono mt-0.5">
              {def.warningHigh ? `> ${def.warningHigh} ${def.unit}` : 'Goal Driven'}
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-colors"
        >
          Return to Launcher
        </button>
      </div>
    </div>
  );
};
