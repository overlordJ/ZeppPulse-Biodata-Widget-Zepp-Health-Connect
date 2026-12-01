# ZeppPulse — Amazfit BioData Android Widget

An Android Home Screen Widget & companion dashboard designed for **Amazfit / Zepp OS** smartwatches (e.g., Amazfit GTR 4). It displays live **Heart Rate**, **Breathing (Respiratory Rate)**, **Steps**, **Stress**, and **SpO2** metrics captured via **Android Health Connect** or a local **Zepp OS Companion Bridge**.

---

## Screenshots

| Home Screen Widget (`4x4` Health Hub) | Home Screen Widget (Compact) |
| :---: | :---: |
| <img src="assets/screenshots/widget-4x4-home.jpg" width="260" alt="4x4 Health Hub Widget" /> | <img src="assets/screenshots/widget-compact-home.jpg" width="260" alt="Compact Home Widget" /> |

| App Dashboard (Health Connect) | Display Mode & Simulator | Widget & Sync Settings |
| :---: | :---: | :---: |
| <img src="assets/screenshots/app-dashboard.jpg" width="220" alt="App Dashboard" /> | <img src="assets/screenshots/app-simulator.jpg" width="220" alt="Mode Selector and Simulator" /> | <img src="assets/screenshots/app-settings.jpg" width="220" alt="Widget and Sync Settings" /> |

---

## Download & Verification (APK Release)

Download the pre-built APK from the [**GitHub Releases**](https://github.com/overlordJ/Biodata-Widget---Zepp-App/releases) page:

- **File:** `AmazfitBioDataWidget.apk`
- **Version:** `1.0.0`
- **Min Android Version:** Android 8.0 (API 26)
- **SHA-256 Checksum:**
  ```text
  F57BC23BFB955AC9CC6AC1CADEFA5DB0242A1DABFE5DCFBD696F6B8A4B29A1A9
  ```

To verify the APK hash on Windows (PowerShell):
```powershell
Get-FileHash AmazfitBioDataWidget.apk -Algorithm SHA256
```

To verify on macOS / Linux:
```bash
sha256sum AmazfitBioDataWidget.apk
```

---

## Features

### 1. 4 Responsive Home Screen Widget Layouts
Resizing the widget on your Android home screen automatically switches between layouts:
- **`2x1` Compact Pill:** Side-by-side Heart Rate (`BPM`) and Breathing (`BRPM`) cards + quick refresh button.
- **`2x2` Quadrant:** 2×2 grid displaying Heart Rate, Breathing, Steps, and Stress.
- **`4x2` Wide Dashboard (Default):** Heart Rate hero card (`● Live` badge), 3-column mini-cards (Breath, Steps, Stress), dynamic red rhythm sparkline, and mode-swap button.
- **`4x4` Health Hub:** Dual waveform hero cards (Heart Rate ECG & Breathing sine wave), secondary metric cards (Steps, Stress, SpO2, Calories), and a daily steps goal progress bar.

### 2. Switchable Display Modes (`4x2` Widget)
Tap the **Swap** icon directly on the widget to cycle between:
- **All** (Full dashboard)
- **Heart** (Heart Rate focus + zone classification)
- **Breath** (Respiratory Rate focus)
- **Steps** (Goal progress bar, distance in km, estimated kcal)
- **Stress** (Stress score & status)

### 3. Dual Data Sources
- **Android Health Connect (Recommended):** Syncs Heart Rate, Respiratory Rate, and Today's Total Steps directly from the official Zepp Android app via Health Connect.
- **Local Zepp OS Bridge & Broadcasts:**
  - Foreground HTTP Server listening on `http://127.0.0.1:8765/api/bio` (`POST` JSON).
  - Android Broadcast Receiver listening for `com.example.amazfitbiodatawidget.ACTION_ZEPP_DATA`.
  - See [`android/zepp_companion_reference.js`](android/zepp_companion_reference.js) for the Zepp OS watch & side-service snippet.

### 4. In-App Dashboard & Settings
- **Update Frequency:** Choose `Live` (60s), `5m`, `10m` (via active Foreground Sync Service) or `15m`, `30m` (via battery-friendly `WorkManager`).
- **Daily Steps Goal:** Adjustable from `2,000` to `20,000` steps with quick presets (`6k`, `8k`, `10k`, `12k`, `15k`).
- **Widget Theme & Transparency:** 6 themes (**Obsidian**, **AMOLED**, **Ocean**, **Emerald**, **Coral**, **Light**) with a `20%–100%` background opacity slider.
- **Battery Optimization Shortcut:** One-tap prompt to disable Android battery optimization for reliable background updates.
- **Built-in Simulator:** Test widget updates in real time with sliders before connecting your watch.

---

## Repository Structure

```text
├── android/                  # Native Android Studio (Kotlin + Jetpack Compose) project
│   ├── app/src/main/
│   │   ├── java/.../widget/  # BioDataAppWidgetProvider (2x1, 2x2, 4x2, 4x4 RemoteViews)
│   │   ├── java/.../health/  # HealthConnectManager
│   │   ├── java/.../service/ # ZeppDataSyncService (HTTP bridge + live polling)
│   │   ├── java/.../worker/  # ZeppSyncWorker (WorkManager periodic sync)
│   │   └── res/layout/       # Widget XML layouts & adaptive launcher icon
│   └── zepp_companion_reference.js
└── src/                      # ZeppPulse Web Simulator (React + Vite + Tailwind)
```

---

## Building the Android APK from Source

```bash
cd android
./gradlew assembleDebug
```
The compiled APK will be generated at `android/app/build/outputs/apk/debug/app-debug.apk`.
