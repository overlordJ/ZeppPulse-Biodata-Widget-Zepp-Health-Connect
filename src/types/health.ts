export type MetricType = 
  | 'heartRate'
  | 'breathingRate'
  | 'steps'
  | 'stress'
  | 'spo2'
  | 'calories'
  | 'pai'
  | 'sleep'
  | 'battery';

export type WidgetLayout = '2x1' | '2x2' | '4x2' | '4x4';

export type WidgetTheme = 
  | 'dark'
  | 'light'
  | 'amoled'
  | 'material-coral'
  | 'material-emerald'
  | 'material-ocean'
  | 'material-lavender';

export type SurfaceStyle = 'solid' | 'frosted' | 'translucent' | 'minimal';

export type RefreshInterval = 15 | 60 | 300 | 900 | 1800 | 3600 | -1 | 0;

export interface MetricDefinition {
  id: MetricType;
  label: string;
  shortLabel: string;
  unit: string;
  description: string;
  color: string;
  accentClass: string;
  badgeBg: string;
  normalMin: number;
  normalMax: number;
  warningHigh?: number;
}

export interface ZeppMetrics {
  heartRate: number; // BPM
  restingHeartRate: number;
  maxHeartRateToday: number;
  minHeartRateToday: number;
  heartRateZone: 'Resting' | 'Warm-up' | 'Fat Burn' | 'Aerobic' | 'Anaerobic' | 'VO2 Max';
  
  breathingRate: number; // breaths per minute (brpm)
  breathingStability: 'Normal' | 'Elevated' | 'Relaxed';
  
  steps: number;
  stepGoal: number;
  distanceKm: number;
  activeCalories: number;
  calorieGoal: number;
  
  stress: number; // 0 - 100
  stressLevel: 'Relaxed' | 'Normal' | 'Medium' | 'High';
  
  spo2: number; // % (e.g. 98)
  
  pai: number; // Personal Activity Intelligence (Amazfit metric, target 100)
  
  sleepScore: number; // e.g. 86
  sleepDurationMinutes: number; // e.g. 465 (7h 45m)
  deepSleepPercent: number;
  
  watchBattery: number; // %
  isWatchCharging: boolean;
  
  lastSyncTimestamp: number;
  connectionStatus: 'connected' | 'syncing' | 'disconnected';
  deviceName: string; // 'Amazfit GTR 4'
  osVersion: string; // 'Zepp OS 2.1'
}

export interface DailyTrendPoint {
  time: string; // '00:00', '01:00', ...
  hour: number;
  heartRate: number;
  breathingRate: number;
  steps: number;
  stress: number;
  spo2: number;
  calories: number;
  activityType: 'sleep' | 'rest' | 'light' | 'moderate' | 'workout';
}

export interface WidgetSettings {
  layout: WidgetLayout;
  theme: WidgetTheme;
  surfaceStyle: SurfaceStyle;
  refreshInterval: RefreshInterval; // seconds, -1=adaptive, 0=manual
  
  // Custom slot assignments
  slot1: MetricType; // Primary / Hero
  slot2: MetricType;
  slot3: MetricType;
  slot4: MetricType;
  slot5: MetricType;
  slot6: MetricType;
  
  showBatteryBadge: boolean;
  showLastSyncTime: boolean;
  showLivePulseWave: boolean;
  showMiniGraph: boolean;
  
  units: 'metric' | 'imperial';
  compactText: boolean;
  powerSaverAutoThrottle: boolean; // drop to 60m if battery < 20%
}
