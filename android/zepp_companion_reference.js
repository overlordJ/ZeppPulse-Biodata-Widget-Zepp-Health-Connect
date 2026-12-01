/**
 * ============================================================================
 * ZEPP OS COMPANION REFERENCE CODE (Amazfit Watch & Zepp Phone App)
 * ============================================================================
 * 
 * This file demonstrates how to capture Heart Rate, Breathing, and Steps
 * on your Amazfit smartwatch (Zepp OS 2.x / 3.x / 3.5) and stream them
 * directly to the Android Home Screen Widget via the local HTTP Sync server.
 */

// ----------------------------------------------------------------------------
// 1. WATCH CODE (page/index.js on the Amazfit Watch)
// ----------------------------------------------------------------------------
/*
import { HeartRate, RespiratoryRate, Step } from '@zos/sensor'
import { BasePage } from '@zeppos/zml/base-page'

Page(
  BasePage({
    build() {
      // 1. Initialize Heart Rate Sensor
      const hrSensor = new HeartRate()
      hrSensor.onCurrentChange(() => {
        const currentHr = hrSensor.getCurrent()
        this.sendBioData({ heartRate: currentHr })
      })

      // 2. Initialize Respiratory Rate Sensor (Breathing)
      const respSensor = new RespiratoryRate()
      respSensor.onChange(() => {
        const currentResp = respSensor.getCurrent()
        this.sendBioData({ breathing: currentResp })
      })

      // 3. Initialize Step Sensor
      const stepSensor = new Step()
      stepSensor.onChange(() => {
        const currentSteps = stepSensor.getCurrent()
        this.sendBioData({ steps: currentSteps })
      })

      // Periodic combined sync every 30 seconds
      this.timer = setInterval(() => {
        this.sendBioData({
          heartRate: hrSensor.getCurrent(),
          breathing: respSensor.getCurrent(),
          steps: stepSensor.getCurrent(),
          timestamp: Date.now()
        })
      }, 30000)
    },

    sendBioData(payload) {
      // Send to phone companion app via ZML message
      this.request({
        method: 'SYNC_BIO_DATA',
        params: payload
      }).catch((err) => {
        console.log('[Watch] sync error:', err)
      })
    },

    onDestroy() {
      if (this.timer) clearInterval(this.timer)
    }
  })
)
*/

// ----------------------------------------------------------------------------
// 2. PHONE COMPANION CODE (app-side/index.js in Zepp App on Android)
// ----------------------------------------------------------------------------
/*
import { BaseSideService } from '@zeppos/zml/base-side'

const ANDROID_WIDGET_ENDPOINT = 'http://127.0.0.1:8765/api/bio'

AppSideService(
  BaseSideService({
    onInit() {
      console.log('[Companion] BioData Bridge Service Started')
    },

    onRequest(req, res) {
      if (req.method === 'SYNC_BIO_DATA') {
        const bioData = req.params

        // Forward live watch data to the Android Home Screen Widget Local Server
        fetch({
          url: ANDROID_WIDGET_ENDPOINT,
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            heartRate: bioData.heartRate || 0,
            breathing: bioData.breathing || 0,
            steps: bioData.steps || 0,
            timestamp: Date.now()
          })
        })
          .then((response) => {
            res(null, { status: 'success' })
          })
          .catch((err) => {
            console.error('[Companion] Error pushing to Android widget:', err)
            res(null, { status: 'error', error: String(err) })
          })
      }
    }
  })
)
*/

// ----------------------------------------------------------------------------
// 3. ALTERNATIVE: DIRECT ADB TEST COMMAND
// ----------------------------------------------------------------------------
/*
You can also simulate or push data directly from your computer or Tasker using ADB:

adb shell am broadcast -a com.example.amazfitbiodatawidget.ACTION_ZEPP_DATA \
  --ei heart_rate 78 \
  --ei breathing_rate 16 \
  --ei steps 6420

Or push via HTTP curl / Termux / Tasker:
curl -X POST http://127.0.0.1:8765/api/bio \
  -H "Content-Type: application/json" \
  -d '{"heartRate": 82, "breathing": 17, "steps": 7500}'
*/
