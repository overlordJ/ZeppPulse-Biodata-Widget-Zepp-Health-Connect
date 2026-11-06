import React, { useState } from 'react';
import { 
  Heart, 
  Wind, 
  Footprints, 
  Activity, 
  Droplets, 
  Flame, 
  Clock, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight, 
  ShieldCheck, 
  Watch,
  Info
} from 'lucide-react';
import { DailyTrendPoint, MetricType, ZeppMetrics } from '../types/health';
import { METRIC_DEFINITIONS, generate24HourTelemetry } from '../data/mockHealthData';

interface HistoryGraphViewProps {
  metrics: ZeppMetrics;
}

export const HistoryGraphView: React.FC<HistoryGraphViewProps> = ({ metrics }) => {
  const [selectedMetric, setSelectedMetric] = useState<MetricType>('heartRate');
  const [hoveredPoint, setHoveredPoint] = useState<DailyTrendPoint | null>(null);
  const [timeRange, setTimeRange] = useState<'today' | 'yesterday' | 'weekly'>('today');

  const telemetry = generate24HourTelemetry();

  // Metrics available for graph visualization
  const graphableMetrics: { id: MetricType; label: string; icon: React.ReactNode; color: string }[] = [
    { id: 'heartRate', label: 'Heart Rate', icon: <Heart className="w-3.5 h-3.5" />, color: '#EF4444' },
    { id: 'breathingRate', label: 'Breathing Rate', icon: <Wind className="w-3.5 h-3.5" />, color: '#06B6D4' },
    { id: 'steps', label: 'Steps & Cadence', icon: <Footprints className="w-3.5 h-3.5" />, color: '#10B981' },
    { id: 'stress', label: 'Stress Level', icon: <Activity className="w-3.5 h-3.5" />, color: '#F59E0B' },
    { id: 'spo2', label: 'Blood Oxygen (SpO2)', icon: <Droplets className="w-3.5 h-3.5" />, color: '#3B82F6' },
  ];

  const currentMetricDef = METRIC_DEFINITIONS[selectedMetric];

  // Calculate min, max, avg for the selected metric
  const values = telemetry.map((pt) => {
    switch (selectedMetric) {
      case 'heartRate': return pt.heartRate;
      case 'breathingRate': return pt.breathingRate;
      case 'steps': return pt.steps;
      case 'stress': return pt.stress;
      case 'spo2': return pt.spo2;
      default: return 0;
    }
  });

  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const avgValue = Math.round(values.reduce((a, b) => a + b, 0) / values.length);

  // SVG Chart dimensions
  const svgWidth = 840;
  const svgHeight = 260;
  const paddingX = 40;
  const paddingY = 30;
  const chartWidth = svgWidth - paddingX * 2;
  const chartHeight = svgHeight - paddingY * 2;

  // Scale functions
  const getY = (val: number) => {
    const range = maxValue - minValue || 1;
    // Add 10% headroom
    const scaled = (val - minValue) / range;
    return svgHeight - paddingY - scaled * chartHeight;
  };

  const getX = (idx: number) => {
    return paddingX + (idx / (telemetry.length - 1)) * chartWidth;
  };

  // Generate SVG Path
  const linePoints = telemetry.map((pt, idx) => ({ x: getX(idx), y: getY(values[idx]), pt, val: values[idx] }));
  
  const pathD = linePoints.reduce((acc, curr, idx, arr) => {
    if (idx === 0) return `M ${curr.x} ${curr.y}`;
    // Bezier curve smoothing
    const prev = arr[idx - 1];
    const cpX = (prev.x + curr.x) / 2;
    return `${acc} C ${cpX} ${prev.y}, ${cpX} ${curr.y}, ${curr.x} ${curr.y}`;
  }, '');

  const areaD = `${pathD} L ${paddingX + chartWidth} ${svgHeight - paddingY} L ${paddingX} ${svgHeight - paddingY} Z`;

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="p-6 rounded-3xl bg-slate-900/40 dark:bg-slate-900/80 border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: `${currentMetricDef.color}20`, color: currentMetricDef.color }}
            >
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">Daily Activity & Biometric Trends</h3>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  Amazfit GTR 4
                </span>
              </div>
              <p className="text-xs text-slate-400">24-hour continuous BioTracker 4.0 optical telemetry</p>
            </div>
          </div>

          {/* Time Range Pills */}
          <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
            <button
              onClick={() => setTimeRange('today')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                timeRange === 'today' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Today (24h)
            </button>
            <button
              onClick={() => setTimeRange('yesterday')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                timeRange === 'yesterday' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Yesterday
            </button>
            <button
              onClick={() => setTimeRange('weekly')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                timeRange === 'weekly' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              7-Day Average
            </button>
          </div>
        </div>

        {/* Metric Selector Tabs */}
        <div className="flex flex-wrap items-center gap-2 pb-2">
          {graphableMetrics.map((gm) => (
            <button
              key={gm.id}
              onClick={() => {
                setSelectedMetric(gm.id);
                setHoveredPoint(null);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                selectedMetric === gm.id
                  ? 'bg-white text-slate-950 shadow-md scale-102'
                  : 'bg-slate-950/60 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
              }`}
            >
              <span style={{ color: selectedMetric === gm.id ? gm.color : undefined }}>
                {gm.icon}
              </span>
              <span>{gm.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Interactive Graph Card */}
      <div className="p-6 rounded-3xl bg-slate-900/40 dark:bg-slate-900/80 border border-slate-800 relative">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6 pb-6 border-b border-slate-800/80">
          <div className="space-y-1">
            <span className="text-[11px] text-slate-400 uppercase font-semibold">Current Value</span>
            <div className="text-2xl font-black font-mono text-white flex items-baseline gap-1">
              <span>{hoveredPoint ? (selectedMetric === 'heartRate' ? hoveredPoint.heartRate : selectedMetric === 'breathingRate' ? hoveredPoint.breathingRate : selectedMetric === 'steps' ? hoveredPoint.steps : hoveredPoint.stress) : values[values.length - 1]}</span>
              <span className="text-xs font-semibold text-slate-400 uppercase">{currentMetricDef.unit}</span>
            </div>
            <span className="text-[10px] text-emerald-400 font-medium">
              {hoveredPoint ? `Logged at ${hoveredPoint.time}` : 'Latest reading'}
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] text-slate-400 uppercase font-semibold">24h Minimum</span>
            <div className="text-2xl font-black font-mono text-white flex items-baseline gap-1">
              <span>{minValue}</span>
              <span className="text-xs font-semibold text-slate-400 uppercase">{currentMetricDef.unit}</span>
            </div>
            <span className="text-[10px] text-slate-400">Sleep / Recovery dip</span>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] text-slate-400 uppercase font-semibold">24h Peak</span>
            <div className="text-2xl font-black font-mono text-rose-400 flex items-baseline gap-1">
              <span>{maxValue}</span>
              <span className="text-xs font-semibold text-slate-400 uppercase">{currentMetricDef.unit}</span>
            </div>
            <span className="text-[10px] text-rose-400 font-medium">18:00 Cardio Peak</span>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] text-slate-400 uppercase font-semibold">Daily Average</span>
            <div className="text-2xl font-black font-mono text-cyan-400 flex items-baseline gap-1">
              <span>{avgValue}</span>
              <span className="text-xs font-semibold text-slate-400 uppercase">{currentMetricDef.unit}</span>
            </div>
            <span className="text-[10px] text-emerald-400 font-medium">Within healthy baseline</span>
          </div>
        </div>

        {/* The SVG Graph Canvas */}
        <div className="w-full overflow-x-auto no-scrollbar">
          <div className="min-w-[680px]">
            <svg
              className="w-full h-64 overflow-visible"
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              onMouseLeave={() => setHoveredPoint(null)}
            >
              <defs>
                <linearGradient id={`grad-${selectedMetric}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={currentMetricDef.color} stopOpacity="0.45" />
                  <stop offset="80%" stopColor={currentMetricDef.color} stopOpacity="0.03" />
                  <stop offset="100%" stopColor={currentMetricDef.color} stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
                const y = paddingY + pct * chartHeight;
                const refVal = Math.round(maxValue - pct * (maxValue - minValue));
                return (
                  <g key={i}>
                    <line
                      x1={paddingX}
                      y1={y}
                      x2={paddingX + chartWidth}
                      y2={y}
                      stroke="rgba(255, 255, 255, 0.08)"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={paddingX - 8}
                      y={y + 4}
                      fill="rgba(148, 163, 184, 0.6)"
                      fontSize="10"
                      fontFamily="monospace"
                      textAnchor="end"
                    >
                      {refVal}
                    </text>
                  </g>
                );
              })}

              {/* Steps Bar Chart Mode OR Smooth Curved Line Mode */}
              {selectedMetric === 'steps' ? (
                // Render hourly step volume bars
                telemetry.map((pt, idx) => {
                  const barX = getX(idx) - 8;
                  const barY = getY(pt.steps);
                  const barH = svgHeight - paddingY - barY;
                  const isHovered = hoveredPoint?.hour === pt.hour;

                  return (
                    <g 
                      key={idx}
                      className="cursor-pointer transition-all"
                      onMouseEnter={() => setHoveredPoint(pt)}
                    >
                      <rect
                        x={barX}
                        y={barY}
                        width="16"
                        height={Math.max(4, barH)}
                        rx="4"
                        fill={isHovered ? '#34D399' : '#10B981'}
                        opacity={isHovered ? 1 : 0.8}
                      />
                    </g>
                  );
                })
              ) : (
                // Smooth Area and Line Chart
                <>
                  <path d={areaD} fill={`url(#grad-${selectedMetric})`} />
                  <path
                    d={pathD}
                    fill="none"
                    stroke={currentMetricDef.color}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Data points with interactive hover */}
                  {linePoints.map((p, idx) => {
                    const isHovered = hoveredPoint?.hour === p.pt.hour;
                    return (
                      <g 
                        key={idx} 
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredPoint(p.pt)}
                      >
                        {/* Transparent touch hitbox */}
                        <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
                        {/* Dot */}
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={isHovered ? '6' : '3.5'}
                          fill={isHovered ? '#fff' : currentMetricDef.color}
                          stroke={isHovered ? currentMetricDef.color : '#0f172a'}
                          strokeWidth="2"
                          className="transition-all"
                        />
                      </g>
                    );
                  })}
                </>
              )}

              {/* Time axis labels */}
              {telemetry.map((pt, idx) => {
                if (idx % 3 !== 0 && idx !== telemetry.length - 1) return null;
                return (
                  <text
                    key={idx}
                    x={getX(idx)}
                    y={svgHeight - 10}
                    fill="rgba(148, 163, 184, 0.7)"
                    fontSize="10"
                    fontFamily="monospace"
                    textAnchor="middle"
                  >
                    {pt.time}
                  </text>
                );
              })}

              {/* Hover vertical crosshair & tooltip */}
              {hoveredPoint && (
                <g>
                  <line
                    x1={getX(hoveredPoint.hour)}
                    y1={paddingY}
                    x2={getX(hoveredPoint.hour)}
                    y2={svgHeight - paddingY}
                    stroke="rgba(255, 255, 255, 0.3)"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* Active Scrubber Tooltip Summary */}
        {hoveredPoint ? (
          <div className="mt-4 p-3 rounded-2xl bg-slate-950 border border-cyan-500/30 flex items-center justify-between text-xs animate-in fade-in">
            <div className="flex items-center gap-3">
              <span className="font-mono font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded">
                {hoveredPoint.time}
              </span>
              <span className="text-white font-medium capitalize">
                Activity: {hoveredPoint.activityType}
              </span>
            </div>
            <div className="flex items-center gap-4 text-slate-300 font-mono">
              <span>HR: <strong className="text-rose-400">{hoveredPoint.heartRate} BPM</strong></span>
              <span>Breathing: <strong className="text-cyan-400">{hoveredPoint.breathingRate} brpm</strong></span>
              <span>Steps: <strong className="text-emerald-400">{hoveredPoint.steps}</strong></span>
              <span>Stress: <strong className="text-amber-400">{hoveredPoint.stress}/100</strong></span>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
            <span>Hover or tap points on the graph to inspect hourly biometrics</span>
            <span className="text-cyan-400">Amazfit GTR 4 Continuous Sampling</span>
          </div>
        )}
      </div>

      {/* Activity Zone & BioTracker Diagnostic Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Heart Rate & Breathing Zones */}
        <div className="p-6 rounded-3xl bg-slate-900/40 dark:bg-slate-900/80 border border-slate-800 space-y-4">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-500" />
            <h4 className="text-sm font-bold text-white">Heart Rate Zones Breakdown</h4>
          </div>

          <div className="space-y-3">
            {[
              { label: 'Aerobic & VO2 Max (140+ BPM)', time: '48 mins', pct: 12, color: 'bg-rose-500' },
              { label: 'Fat Burn (115 - 139 BPM)', time: '1 hr 15 mins', pct: 24, color: 'bg-amber-500' },
              { label: 'Warm-up (95 - 114 BPM)', time: '2 hrs 10 mins', pct: 30, color: 'bg-emerald-500' },
              { label: 'Resting (<95 BPM)', time: '19 hrs 47 mins', pct: 78, color: 'bg-blue-500' },
            ].map((zone, i) => (
              <div key={i} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">{zone.label}</span>
                  <span className="font-mono text-slate-400">{zone.time}</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className={`h-full ${zone.color} rounded-full`} style={{ width: `${zone.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Breathing Stability & BioTracker Insights */}
        <div className="p-6 rounded-3xl bg-slate-900/40 dark:bg-slate-900/80 border border-slate-800 space-y-4">
          <div className="flex items-center gap-2">
            <Wind className="w-4 h-4 text-cyan-400" />
            <h4 className="text-sm font-bold text-white">Respiratory Health & Oxygen Insights</h4>
          </div>

          <div className="space-y-3">
            <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-white block">Sleep Breathing Quality: 96 / 100</span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Your Amazfit GTR 4 detected no breathing pauses or hypopnea events between 00:00 and 06:45. Stable nocturnal baseline of 12.8 brpm.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-start gap-3">
              <Activity className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-white block">Workout Hyperventilation Recovery</span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Respiratory rate peaked at 27 brpm during 18:00 running workout and returned to resting equilibrium (&lt;16 brpm) within 18 minutes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
