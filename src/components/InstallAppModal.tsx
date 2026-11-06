import React, { useState } from 'react';
import { 
  X, 
  Download, 
  Smartphone, 
  Check, 
  Copy, 
  ExternalLink, 
  Layers, 
  Watch, 
  QrCode, 
  ShieldCheck, 
  Sparkles,
  ArrowRight,
  Share2
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({ isOpen, onClose }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeInstallTab, setActiveInstallTab] = useState<'pwa' | 'widget' | 'zepp'>('pwa');

  if (!isOpen) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleDownloadKotlinFiles = () => {
    const codeContent = `// ZeppPulse Kotlin Glance Android Widget Package
// Amazfit GTR 4 & Zepp OS Integration
// Includes GlanceAppWidget & WorkManager periodic sync

// Refer to ZeppHealthGlanceWidget.kt and ZeppSyncWorker.kt inside the Zepp OS & Kotlin tab.`;
    const blob = new Blob([codeContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ZeppPulse-Android-Widget-Source.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div 
        className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto no-scrollbar space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center border border-cyan-500/20">
            <Download className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Install ZeppPulse to Your Phone</h3>
            <p className="text-xs text-slate-400">Run the live companion dashboard and widget on Android</p>
          </div>
        </div>

        {/* Installation Mode Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-950/80 rounded-2xl border border-slate-800">
          <button
            onClick={() => setActiveInstallTab('pwa')}
            className={`flex-1 py-2.5 px-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
              activeInstallTab === 'pwa'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>1. Install Web App (Fastest)</span>
          </button>
          <button
            onClick={() => setActiveInstallTab('widget')}
            className={`flex-1 py-2.5 px-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
              activeInstallTab === 'widget'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>2. Home Screen Widget (.apk)</span>
          </button>
          <button
            onClick={() => setActiveInstallTab('zepp')}
            className={`flex-1 py-2.5 px-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
              activeInstallTab === 'zepp'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Watch className="w-4 h-4" />
            <span>3. Zepp OS Setup</span>
          </button>
        </div>

        {/* TAB 1: PWA MOBILE WEB APP INSTALLATION */}
        {activeInstallTab === 'pwa' && (
          <div className="space-y-6">
            {/* Quick 1-Click Install Button if supported by browser */}
            {isInstallable && (
              <div className="p-4 rounded-2xl bg-cyan-950/30 border border-cyan-800/60 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white">Instant Installation Available</h4>
                  <p className="text-xs text-cyan-300">Click below to add directly to your home screen.</p>
                </div>
                <button
                  onClick={install}
                  className="px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-cyan-400/20"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Install App Now</span>
                </button>
              </div>
            )}

            {/* Open on Phone Card */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block">
                Step 1: Open this URL on your phone
              </span>
              
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={currentUrl}
                  className="flex-1 bg-slate-900 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs font-mono select-all focus:outline-none"
                />
                <button
                  onClick={handleCopyLink}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Send this link to your phone via WhatsApp, Telegram, or email and open it in <strong>Google Chrome</strong> or <strong>Samsung Internet</strong>.
              </p>
            </div>

            {/* Step 2: Browser Install Instructions */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
              <span className="text-xs font-bold text-white uppercase tracking-wider block">
                Step 2: Add to Home Screen in Chrome (Android)
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                  <div className="w-6 h-6 rounded-lg bg-cyan-500/20 text-cyan-400 font-bold text-xs flex items-center justify-center">1</div>
                  <div className="text-xs font-bold text-white">Tap Chrome Menu</div>
                  <p className="text-[11px] text-slate-400">Tap the three vertical dots (⋮) in the top-right corner.</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                  <div className="w-6 h-6 rounded-lg bg-cyan-500/20 text-cyan-400 font-bold text-xs flex items-center justify-center">2</div>
                  <div className="text-xs font-bold text-white">Select "Install App"</div>
                  <p className="text-[11px] text-slate-400">Tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                  <div className="w-6 h-6 rounded-lg bg-cyan-500/20 text-cyan-400 font-bold text-xs flex items-center justify-center">3</div>
                  <div className="text-xs font-bold text-white">Launch from Home</div>
                  <p className="text-[11px] text-slate-400">ZeppPulse opens full-screen without browser URL bars, just like a native app!</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: NATIVE ANDROID LAUNCHER WIDGET */}
        {activeInstallTab === 'widget' && (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                How Android Home Screen Widgets Work
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Android launcher widgets (the 2x1, 2x2, 4x2, and 4x4 widgets you see in the simulator) run natively on the Android OS using <strong>Jetpack Compose Glance</strong> and <strong>WorkManager</strong>. They require an Android `.apk` package installed on the phone.
              </p>
            </div>

            <div className="space-y-3">
              <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Steps to Deploy Native Widget to Your Phone:
              </h5>

              <div className="space-y-2">
                <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    <h6 className="text-xs font-bold text-white">Get the Kotlin Source Code</h6>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Navigate to the <strong>"Zepp OS & Kotlin"</strong> tab inside this app and copy or download the pre-configured <code className="text-cyan-400">ZeppHealthGlanceWidget.kt</code> and <code className="text-cyan-400">ZeppSyncWorker.kt</code> files.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    <h6 className="text-xs font-bold text-white">Open in Android Studio & Build APK</h6>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Create a standard Android project with Jetpack Glance dependencies, paste the code, and click <strong>Build &gt; Build Bundle(s) / APK(s) &gt; Build APK</strong>, or connect your phone via USB and click <strong>Run</strong>.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </div>
                  <div>
                    <h6 className="text-xs font-bold text-white">Place Widget on Home Screen</h6>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Long-press on your Android phone's home screen &gt; tap <strong>Widgets</strong> &gt; search for <strong>ZeppPulse</strong> &gt; drag your preferred layout (2x1, 2x2, 4x2, or 4x4) onto your screen!
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleDownloadKotlinFiles}
              className="w-full py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-cyan-400/20"
            >
              <Download className="w-4 h-4" />
              <span>Download Kotlin Widget Source Bundle</span>
            </button>
          </div>
        )}

        {/* TAB 3: ZEPP OS CONNECTION */}
        {activeInstallTab === 'zepp' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Watch className="w-4 h-4 text-cyan-400" />
                Connecting Amazfit GTR 4 to Zepp OS
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                To ensure your Android widget and phone app receive live biometric data (heart rate, breathing, steps, stress):
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-start gap-3">
                <span className="font-bold text-cyan-400 font-mono">1.</span>
                <span>Open the <strong>Zepp App</strong> on your Android phone and ensure your <strong>Amazfit GTR 4</strong> is paired and connected via Bluetooth.</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-start gap-3">
                <span className="font-bold text-cyan-400 font-mono">2.</span>
                <span>Go to <strong>Profile &gt; Add Accounts &gt; Health Connect</strong> (or Google Fit) and grant permissions for Heart Rate, Respiratory Rate, and Steps.</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-start gap-3">
                <span className="font-bold text-cyan-400 font-mono">3.</span>
                <span>On your Amazfit GTR 4 watch, go to <strong>Settings &gt; Health Monitoring</strong> and enable <strong>All-Day Heart Rate</strong>, <strong>All-Day Stress</strong>, and <strong>Sleep Breathing Monitoring</strong> for full continuous telemetry.</span>
              </div>
            </div>
          </div>
        )}

        {/* Action Button */}
        <div className="pt-2 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-colors"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
