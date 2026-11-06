import { DailyTrendPoint, MetricDefinition, MetricType, ZeppMetrics, RefreshInterval } from '../types/health';

export const METRIC_DEFINITIONS: Record<MetricType, MetricDefinition> = {
  heartRate: {
    id: 'heartRate',
    label: 'Heart Rate',
    shortLabel: 'Heart',
    unit: 'BPM',
    description: 'Continuous optical PPG pulse sensor (BioTracker 4.0)',
    color: '#EF4444', // Red
    accentClass: 'text-rose-500',
    badgeBg: 'bg-rose-500/10 text-rose-500',
    normalMin: 55,
    normalMax: 100,
    warningHigh: 120,
  },
  breathingRate: {
    id: 'breathingRate',
    label: 'Breathing Rate',
    shortLabel: 'Breathing',
    unit: 'brpm',
    description: 'Respiratory rate derived from PPG pulse wave variability',
    color: '#06B6D4', // Cyan
    accentClass: 'text-cyan-500',
    badgeBg: 'bg-cyan-500/10 text-cyan-500',
    normalMin: 12,
    normalMax: 20,
    warningHigh: 24,
  },
  steps: {
    id: 'steps',
    label: 'Daily Steps',
    shortLabel: 'Steps',
    unit: 'steps',
    description: 'Tri-axis accelerometer & GPS cadence sensor',
    color: '#10B981', // Emerald
    accentClass: 'text-emerald-500',
    badgeBg: 'bg-emerald-500/10 text-emerald-500',
    normalMin: 0,
    normalMax: 10000,
  },
  stress: {
    id: 'stress',
    label: 'Stress Index',
    shortLabel: 'Stress',
    unit: '/100',
    description: 'Heart rate variability (HRV) stress algorithm',
    color: '#F59E0B', // Amber
    accentClass: 'text-amber-500',
    badgeBg: 'bg-amber-500/10 text-amber-500',
    normalMin: 1,
    normalMax: 50,
    warningHigh: 80,
  },
  spo2: {
    id: 'spo2',
    label: 'Blood Oxygen',
    shortLabel: 'SpO2',
    unit: '%',
    description: '24/7 red & infrared optical reflection sensor',
    color: '#3B82F6', // Blue
    accentClass: 'text-blue-500',
    badgeBg: 'bg-blue-500/10 text-blue-500',
    normalMin: 95,
    normalMax: 100,
    warningHigh: 90,
  },
  calories: {
    id: 'calories',
    label: 'Active Calories',
    shortLabel: 'Calories',
    unit: 'kcal',
    description: 'Metabolic equivalent of task (MET) calculation',
    color: '#F97316', // Orange
    accentClass: 'text-orange-500',
    badgeBg: 'bg-orange-500/10 text-orange-500',
    normalMin: 0,
    normalMax: 600,
  },
  pai: {
    id: 'pai',
    label: 'PAI Score',
    shortLabel: 'PAI',
    unit: 'pts',
    description: 'Personal Activity Intelligence 7-day rolling score',
    color: '#8B5CF6', // Purple
    accentClass: 'text-purple-500',
    badgeBg: 'bg-purple-500/10 text-purple-500',
    normalMin: 50,
    normalMax: 100,
  },
  sleep: {
    id: 'sleep',
    label: 'Sleep Quality',
    shortLabel: 'Sleep',
    unit: 'score',
    description: 'Sleep stages (Deep, REM, Light) & hypnogram',
    color: '#6366F1', // Indigo
    accentClass: 'text-indigo-500',
    badgeBg: 'bg-indigo-500/10 text-indigo-500',
    normalMin: 70,
    normalMax: 100,
  },
  battery: {
    id: 'battery',
    label: 'Watch Battery',
    shortLabel: 'Battery',
    unit: '%',
    description: 'Amazfit GTR 4 internal 475 mAh Li-Po battery',
    color: '#14B8A6', // Teal
    accentClass: 'text-teal-500',
    badgeBg: 'bg-teal-500/10 text-teal-500',
    normalMin: 15,
    normalMax: 100,
    warningHigh: 15,
  },
};

// Generate 24-hour realistic trend dataset
export const generate24HourTelemetry = (): DailyTrendPoint[] => {
  return [
    { time: '00:00', hour: 0, heartRate: 54, breathingRate: 13, steps: 0, stress: 14, spo2: 98, calories: 12, activityType: 'sleep' },
    { time: '01:00', hour: 1, heartRate: 52, breathingRate: 12, steps: 0, stress: 11, spo2: 98, calories: 10, activityType: 'sleep' },
    { time: '02:00', hour: 2, heartRate: 50, breathingRate: 12, steps: 0, stress: 9,  spo2: 99, calories: 10, activityType: 'sleep' },
    { time: '03:00', hour: 3, heartRate: 53, breathingRate: 13, steps: 0, stress: 12, spo2: 98, calories: 11, activityType: 'sleep' },
    { time: '04:00', hour: 4, heartRate: 51, breathingRate: 12, steps: 0, stress: 10, spo2: 98, calories: 10, activityType: 'sleep' },
    { time: '05:00', hour: 5, heartRate: 55, breathingRate: 13, steps: 0, stress: 15, spo2: 97, calories: 12, activityType: 'sleep' },
    { time: '06:00', hour: 6, heartRate: 58, breathingRate: 14, steps: 85, stress: 21, spo2: 98, calories: 18, activityType: 'light' },
    { time: '07:00', hour: 7, heartRate: 74, breathingRate: 16, steps: 1240, stress: 32, spo2: 98, calories: 65, activityType: 'moderate' },
    { time: '08:00', hour: 8, heartRate: 88, breathingRate: 17, steps: 1890, stress: 44, spo2: 97, calories: 92, activityType: 'moderate' },
    { time: '09:00', hour: 9, heartRate: 72, breathingRate: 15, steps: 420,  stress: 38, spo2: 99, calories: 34, activityType: 'rest' },
    { time: '10:00', hour: 10, heartRate: 76, breathingRate: 16, steps: 510, stress: 52, spo2: 98, calories: 38, activityType: 'rest' },
    { time: '11:00', hour: 11, heartRate: 71, breathingRate: 15, steps: 680, stress: 48, spo2: 98, calories: 42, activityType: 'rest' },
    { time: '12:00', hour: 12, heartRate: 82, breathingRate: 16, steps: 1350, stress: 36, spo2: 98, calories: 75, activityType: 'moderate' },
    { time: '13:00', hour: 13, heartRate: 75, breathingRate: 15, steps: 390,  stress: 40, spo2: 97, calories: 31, activityType: 'rest' },
    { time: '14:00', hour: 14, heartRate: 89, breathingRate: 18, steps: 450,  stress: 72, spo2: 98, calories: 48, activityType: 'rest' }, // Stress spike
    { time: '15:00', hour: 15, heartRate: 81, breathingRate: 17, steps: 610,  stress: 64, spo2: 98, calories: 42, activityType: 'rest' },
    { time: '16:00', hour: 16, heartRate: 74, breathingRate: 15, steps: 540,  stress: 45, spo2: 99, calories: 36, activityType: 'rest' },
    { time: '17:00', hour: 17, heartRate: 98, breathingRate: 19, steps: 1620, stress: 38, spo2: 98, calories: 98, activityType: 'moderate' },
    { time: '18:00', hour: 18, heartRate: 156, breathingRate: 27, steps: 4120, stress: 42, spo2: 96, calories: 320, activityType: 'workout' }, // Running workout
    { time: '19:00', hour: 19, heartRate: 104, breathingRate: 20, steps: 980,  stress: 30, spo2: 98, calories: 84, activityType: 'moderate' },
    { time: '20:00', hour: 20, heartRate: 68, breathingRate: 14, steps: 430,  stress: 22, spo2: 99, calories: 35, activityType: 'rest' },
    { time: '21:00', hour: 21, heartRate: 65, breathingRate: 14, steps: 280,  stress: 18, spo2: 98, calories: 28, activityType: 'rest' },
    { time: '22:00', hour: 22, heartRate: 61, breathingRate: 13, steps: 110,  stress: 16, spo2: 98, calories: 20, activityType: 'rest' },
    { time: '23:00', hour: 23, heartRate: 56, breathingRate: 13, steps: 35,   stress: 12, spo2: 98, calories: 14, activityType: 'sleep' },
  ];
};

export const INITIAL_METRICS: ZeppMetrics = {
  heartRate: 72,
  restingHeartRate: 54,
  maxHeartRateToday: 156,
  minHeartRateToday: 50,
  heartRateZone: 'Resting',
  
  breathingRate: 15,
  breathingStability: 'Normal',
  
  steps: 8420,
  stepGoal: 10000,
  distanceKm: 6.24,
  activeCalories: 486,
  calorieGoal: 600,
  
  stress: 38,
  stressLevel: 'Relaxed',
  
  spo2: 98,
  
  pai: 112,
  
  sleepScore: 88,
  sleepDurationMinutes: 465, // 7 hr 45 min
  deepSleepPercent: 24,
  
  watchBattery: 84,
  isWatchCharging: false,
  
  lastSyncTimestamp: Date.now() - 45000, // 45 seconds ago
  connectionStatus: 'connected',
  deviceName: 'Amazfit GTR 4',
  osVersion: 'Zepp OS 2.1 (Build 7.12)',
};

export function getHeartRateZone(hr: number): ZeppMetrics['heartRateZone'] {
  if (hr < 60) return 'Resting';
  if (hr < 100) return 'Resting';
  if (hr < 120) return 'Warm-up';
  if (hr < 140) return 'Fat Burn';
  if (hr < 160) return 'Aerobic';
  if (hr < 175) return 'Anaerobic';
  return 'VO2 Max';
}

export function getStressLevel(stress: number): ZeppMetrics['stressLevel'] {
  if (stress < 40) return 'Relaxed';
  if (stress < 60) return 'Normal';
  if (stress < 80) return 'Medium';
  return 'High';
}

export function getBreathingStability(brpm: number): ZeppMetrics['breathingStability'] {
  if (brpm < 12) return 'Relaxed';
  if (brpm <= 20) return 'Normal';
  return 'Elevated';
}

// Battery impact estimations based on refresh intervals
export interface BatteryImpactProfile {
  intervalName: string;
  phoneBatteryPerDay: string;
  watchBatteryDaysRemaining: string;
  rating: 'High Drain' | 'Moderate' | 'Recommended' | 'Optimal' | 'Ultra Efficient';
  description: string;
  ratingColor: string;
}

export function getBatteryImpactProfile(interval: RefreshInterval): BatteryImpactProfile {
  switch (interval) {
    case 15:
      return {
        intervalName: '15 Seconds (Continuous)',
        phoneBatteryPerDay: '~14% to 18%',
        watchBatteryDaysRemaining: '4 - 5 Days',
        rating: 'High Drain',
        description: 'Constantly wakes Bluetooth LE radio and Android CPU. Recommended only during active workouts.',
        ratingColor: 'text-rose-500 bg-rose-500/10',
      };
    case 60:
      return {
        intervalName: '1 Minute (Frequent)',
        phoneBatteryPerDay: '~6% to 8%',
        watchBatteryDaysRemaining: '7 - 8 Days',
        rating: 'Moderate',
        description: 'Frequent sync for fitness monitoring. Moderate impact on background battery.',
        ratingColor: 'text-amber-500 bg-amber-500/10',
      };
    case 300:
      return {
        intervalName: '5 Minutes (Balanced)',
        phoneBatteryPerDay: '~2.5% to 3.5%',
        watchBatteryDaysRemaining: '10 - 11 Days',
        rating: 'Recommended',
        description: 'Great balance of near-live biometrics with low battery consumption.',
        ratingColor: 'text-emerald-500 bg-emerald-500/10',
      };
    case 900:
      return {
        intervalName: '15 Minutes (Android WorkManager Default)',
        phoneBatteryPerDay: '~0.8% to 1.2%',
        watchBatteryDaysRemaining: '13 - 14 Days',
        rating: 'Optimal',
        description: 'Standard Android background WorkManager window. Aligns with Android battery optimization & Doze mode.',
        ratingColor: 'text-emerald-500 bg-emerald-500/10',
      };
    case 1800:
      return {
        intervalName: '30 Minutes (Battery Saver)',
        phoneBatteryPerDay: '~0.4% to 0.6%',
        watchBatteryDaysRemaining: '14+ Days',
        rating: 'Ultra Efficient',
        description: 'Very gentle on battery. Perfect for multi-day trips or low-battery days.',
        ratingColor: 'text-teal-500 bg-teal-500/10',
      };
    case 3600:
      return {
        intervalName: '60 Minutes (Max Life)',
        phoneBatteryPerDay: '< 0.3%',
        watchBatteryDaysRemaining: '14+ Days',
        rating: 'Ultra Efficient',
        description: 'Negligible battery footprint. Hourly biometric snapshot.',
        ratingColor: 'text-teal-500 bg-teal-500/10',
      };
    case -1:
      return {
        intervalName: 'Smart Adaptive Sync',
        phoneBatteryPerDay: '~1.8% to 2.4%',
        watchBatteryDaysRemaining: '11 - 12 Days',
        rating: 'Optimal',
        description: 'Automatically increases sync to 1 min when elevated HR (>100 BPM) or active steps detected, then drops to 30 min while resting or sleeping.',
        ratingColor: 'text-blue-500 bg-blue-500/10',
      };
    case 0:
    default:
      return {
        intervalName: 'Manual Refresh Only',
        phoneBatteryPerDay: '0.0% (Zero background)',
        watchBatteryDaysRemaining: 'Maximum (14+ Days)',
        rating: 'Ultra Efficient',
        description: 'No background tasks. Widget updates only when you tap the sync button on the widget.',
        ratingColor: 'text-indigo-500 bg-indigo-500/10',
      };
  }
}
