package com.example.amazfitbiodatawidget

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.os.PowerManager
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.health.connect.client.PermissionController
import com.example.amazfitbiodatawidget.data.BioDataRepository
import com.example.amazfitbiodatawidget.data.SyncInterval
import com.example.amazfitbiodatawidget.data.WidgetDisplayMode
import com.example.amazfitbiodatawidget.data.WidgetTheme
import com.example.amazfitbiodatawidget.health.HealthConnectManager
import com.example.amazfitbiodatawidget.service.ZeppDataSyncService
import com.example.amazfitbiodatawidget.ui.theme.AmazfitBioDataWidgetTheme
import com.example.amazfitbiodatawidget.widget.BioDataAppWidgetProvider
import com.example.amazfitbiodatawidget.worker.ZeppSyncWorker
import kotlinx.coroutines.launch
import kotlin.math.roundToInt
import kotlin.random.Random

class MainActivity : ComponentActivity() {

    private lateinit var repo: BioDataRepository

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        repo = BioDataRepository.getInstance(applicationContext)

        try {
            ZeppDataSyncService.startService(applicationContext)
        } catch (_: Exception) {}
        ZeppSyncWorker.applySyncSchedule(applicationContext)

        setContent {
            AmazfitBioDataWidgetTheme {
                MainAppShell(
                    repo = repo,
                    onSimulate = { hr, br, steps, stress ->
                        repo.saveBioData(
                            heartRate = hr,
                            breathingRate = br,
                            steps = steps,
                            stress = stress
                        )
                        BioDataAppWidgetProvider.updateAllWidgets(applicationContext)
                    },
                    onRestartSync = {
                        ZeppSyncWorker.applySyncSchedule(applicationContext)
                        BioDataAppWidgetProvider.updateAllWidgets(applicationContext)
                    }
                )
            }
        }
    }
}

@Composable
fun MainAppShell(
    repo: BioDataRepository,
    onSimulate: (Int, Int, Int, Int) -> Unit,
    onRestartSync: () -> Unit
) {
    var activeTab by remember { mutableIntStateOf(0) } // 0 = Dashboard, 1 = Settings

    Scaffold(
        modifier = Modifier.fillMaxSize(),
        containerColor = Color(0xFF0F172A),
        bottomBar = {
            NavigationBar(
                containerColor = Color(0xFF0B1120),
                contentColor = Color.White
            ) {
                NavigationBarItem(
                    selected = activeTab == 0,
                    onClick = { activeTab = 0 },
                    icon = { Text("♥", fontSize = 18.sp) },
                    label = { Text("Dashboard") },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = Color(0xFF38BDF8),
                        selectedTextColor = Color(0xFF38BDF8),
                        unselectedIconColor = Color(0xFF64748B),
                        unselectedTextColor = Color(0xFF64748B),
                        indicatorColor = Color(0xFF1E293B)
                    )
                )
                NavigationBarItem(
                    selected = activeTab == 1,
                    onClick = { activeTab = 1 },
                    icon = { Text("⚙", fontSize = 18.sp) },
                    label = { Text("Settings") },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = Color(0xFF38BDF8),
                        selectedTextColor = Color(0xFF38BDF8),
                        unselectedIconColor = Color(0xFF64748B),
                        unselectedTextColor = Color(0xFF64748B),
                        indicatorColor = Color(0xFF1E293B)
                    )
                )
            }
        }
    ) { innerPadding ->
        if (activeTab == 0) {
            DashboardScreen(
                modifier = Modifier.padding(innerPadding),
                repo = repo,
                onSimulate = onSimulate,
                onRestartSync = onRestartSync
            )
        } else {
            SettingsScreen(
                modifier = Modifier.padding(innerPadding),
                repo = repo,
                onSettingsChanged = onRestartSync
            )
        }
    }
}

@Composable
fun SettingsScreen(
    modifier: Modifier = Modifier,
    repo: BioDataRepository,
    onSettingsChanged: () -> Unit
) {
    val context = LocalContext.current

    var selectedInterval by remember { mutableStateOf(repo.getSyncInterval()) }
    var stepsGoal by remember { mutableFloatStateOf(repo.getStepsGoal().toFloat()) }
    var selectedTheme by remember { mutableStateOf(repo.getWidgetTheme()) }
    var widgetOpacity by remember { mutableFloatStateOf(repo.getWidgetOpacity().toFloat()) }

    val powerManager = remember { context.getSystemService(Context.POWER_SERVICE) as PowerManager }
    var isIgnoringBatteryOpt by remember {
        mutableStateOf(powerManager.isIgnoringBatteryOptimizations(context.packageName))
    }

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Column {
                Text(
                    text = "Widget & Sync Settings",
                    fontSize = 24.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.White
                )
                Text(
                    text = "Customize refresh cadence, goals, widget theme, and background reliability.",
                    fontSize = 12.sp,
                    color = Color(0xFF94A3B8)
                )
            }
        }

        // 1. Update Frequency
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = Color(0xFF1E293B)),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Update Frequency",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = if (selectedInterval.minutes < 15) {
                            "Uses active Foreground Sync Service (${if (selectedInterval == SyncInterval.LIVE) "every 60s" else "every ${selectedInterval.minutes}m"})."
                        } else {
                            "Uses battery-friendly Android WorkManager (every ${selectedInterval.minutes}m)."
                        },
                        fontSize = 12.sp,
                        color = Color(0xFF38BDF8)
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        SyncInterval.values().forEach { interval ->
                            val isSelected = selectedInterval == interval
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(if (isSelected) Color(0xFF38BDF8) else Color(0xFF334155))
                                    .clickable {
                                        selectedInterval = interval
                                        repo.setSyncInterval(interval)
                                        onSettingsChanged()
                                    }
                                    .padding(vertical = 10.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = interval.label,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = if (isSelected) Color.Black else Color.White
                                )
                            }
                        }
                    }
                }
            }
        }

        // 2. Daily Steps Goal
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = Color(0xFF1E293B)),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Daily Steps Goal",
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                        Text(
                            text = "${repo.formatSteps(stepsGoal.roundToInt())} steps",
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF10B981)
                        )
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    Slider(
                        value = stepsGoal,
                        onValueChange = {
                            val snapped = ((it / 500f).roundToInt() * 500).toFloat()
                            stepsGoal = snapped
                        },
                        onValueChangeFinished = {
                            repo.setStepsGoal(stepsGoal.roundToInt())
                            onSettingsChanged()
                        },
                        valueRange = 2000f..20000f,
                        colors = SliderDefaults.colors(
                            thumbColor = Color(0xFF10B981),
                            activeTrackColor = Color(0xFF10B981)
                        )
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        listOf(6000, 8000, 10000, 12000, 15000).forEach { preset ->
                            val isSelected = stepsGoal.roundToInt() == preset
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(if (isSelected) Color(0xFF10B981) else Color(0xFF334155))
                                    .clickable {
                                        stepsGoal = preset.toFloat()
                                        repo.setStepsGoal(preset)
                                        onSettingsChanged()
                                    }
                                    .padding(vertical = 8.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = "${preset / 1000}k",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = if (isSelected) Color.Black else Color.White
                                )
                            }
                        }
                    }
                }
            }
        }

        // 3. Widget Theme Picker & Transparency Slider
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = Color(0xFF1E293B)),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Widget Theme & Transparency",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                    Spacer(modifier = Modifier.height(10.dp))

                    // Theme Swatches
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        WidgetTheme.values().forEach { theme ->
                            val isSelected = selectedTheme == theme
                            val swatchColor = Color(android.graphics.Color.parseColor(theme.bgHex))
                            Column(
                                modifier = Modifier
                                    .weight(1f)
                                    .clickable {
                                        selectedTheme = theme
                                        repo.setWidgetTheme(theme)
                                        onSettingsChanged()
                                    },
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(36.dp)
                                        .clip(CircleShape)
                                        .background(swatchColor)
                                        .border(
                                            width = if (isSelected) 2.5.dp else 1.dp,
                                            color = if (isSelected) Color(0xFF38BDF8) else Color(0xFF475569),
                                            shape = CircleShape
                                        )
                                )
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(
                                    text = theme.displayName,
                                    fontSize = 9.sp,
                                    color = if (isSelected) Color(0xFF38BDF8) else Color(0xFF94A3B8),
                                    maxLines = 1
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = "Background Opacity",
                            fontSize = 13.sp,
                            color = Color(0xFFCBD5E1)
                        )
                        Text(
                            text = "${widgetOpacity.roundToInt()}%",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF38BDF8)
                        )
                    }
                    Slider(
                        value = widgetOpacity,
                        onValueChange = { widgetOpacity = it },
                        onValueChangeFinished = {
                            repo.setWidgetOpacity(widgetOpacity.roundToInt())
                            onSettingsChanged()
                        },
                        valueRange = 20f..100f,
                        colors = SliderDefaults.colors(
                            thumbColor = Color(0xFF38BDF8),
                            activeTrackColor = Color(0xFF38BDF8)
                        )
                    )

                    // Live Theme + Transparency Preview Strip
                    val previewBg = Color(android.graphics.Color.parseColor(selectedTheme.bgHex))
                        .copy(alpha = widgetOpacity / 100f)
                    val previewBorder = Color(android.graphics.Color.parseColor(selectedTheme.borderHex))
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(14.dp))
                            .background(Color(0xFF334155)) // Wallpaper simulation backdrop
                            .padding(8.dp)
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .background(previewBg)
                                .border(1.dp, previewBorder, RoundedCornerShape(12.dp))
                                .padding(12.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "${selectedTheme.displayName} • ${widgetOpacity.roundToInt()}%",
                                color = if (selectedTheme.isLight) Color(0xFF0F172A) else Color.White,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = "72 BPM",
                                color = Color(0xFFEF4444),
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }
            }
        }

        // 4. Battery Optimization Shortcut
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = Color(0xFF1E293B)),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Battery & Background Reliability",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = if (isIgnoringBatteryOpt) {
                            "Unrestricted • Android will not pause Live / 5m / 10m widget updates."
                        } else {
                            "Optimized • Disable battery optimization so your phone doesn't kill background syncing."
                        },
                        fontSize = 12.sp,
                        color = if (isIgnoringBatteryOpt) Color(0xFF10B981) else Color(0xFFF59E0B)
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = {
                                try {
                                    val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
                                        data = Uri.parse("package:${context.packageName}")
                                    }
                                    context.startActivity(intent)
                                } catch (_: Exception) {
                                    context.startActivity(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))
                                }
                            },
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (isIgnoringBatteryOpt) Color(0xFF334155) else Color(0xFFF59E0B)
                            )
                        ) {
                            Text(
                                text = if (isIgnoringBatteryOpt) "Open Battery Settings" else "Disable Battery Optimization",
                                color = if (isIgnoringBatteryOpt) Color.White else Color.Black,
                                fontWeight = FontWeight.Bold
                            )
                        }

                        OutlinedButton(
                            onClick = {
                                isIgnoringBatteryOpt = powerManager.isIgnoringBatteryOptimizations(context.packageName)
                            },
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White)
                        ) {
                            Text("Recheck")
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun DashboardScreen(
    modifier: Modifier = Modifier,
    repo: BioDataRepository,
    onSimulate: (Int, Int, Int, Int) -> Unit,
    onRestartSync: () -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    var bioData by remember { mutableStateOf(repo.getBioData()) }
    var selectedMode by remember { mutableStateOf(repo.getWidgetMode(0)) }

    var simHr by remember { mutableFloatStateOf(bioData.heartRate.toFloat()) }
    var simBr by remember { mutableFloatStateOf(bioData.breathingRate.toFloat()) }
    var simSteps by remember { mutableFloatStateOf(bioData.steps.toFloat()) }
    var simStress by remember { mutableFloatStateOf(bioData.stress.toFloat()) }

    val hcAvailable = remember { HealthConnectManager.isAvailable(context) }
    var hcPermissionsGranted by remember { mutableStateOf(false) }
    var hcStatusMessage by remember { mutableStateOf("Checking Health Connect...") }

    fun refreshState() {
        bioData = repo.getBioData()
    }

    LaunchedEffect(Unit) {
        if (!hcAvailable) {
            hcStatusMessage = "Health Connect not installed on this device"
        } else {
            hcPermissionsGranted = HealthConnectManager.hasPermissions(context)
            hcStatusMessage = if (hcPermissionsGranted) {
                "Connected • Sync interval: ${repo.getSyncInterval().label}"
            } else {
                "Permissions required to read Zepp → Health Connect data"
            }
        }
    }

    val permissionLauncher = rememberLauncherForActivityResult(
        contract = PermissionController.createRequestPermissionResultContract()
    ) { granted ->
        hcPermissionsGranted = granted.containsAll(HealthConnectManager.PERMISSIONS)
        if (hcPermissionsGranted) {
            hcStatusMessage = "Connected • Syncing..."
            scope.launch {
                val updated = HealthConnectManager.syncLatestBiometrics(context)
                refreshState()
                hcStatusMessage = if (updated) {
                    "Synced latest records from Health Connect"
                } else {
                    "Connected • No new records in last 24h"
                }
            }
        } else {
            hcStatusMessage = "Permissions denied • Using local Zepp bridge / simulator"
        }
    }

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // App Title & Header
        item {
            Column {
                Text(
                    text = "Amazfit Live BioData",
                    fontSize = 24.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.White
                )
                Spacer(modifier = Modifier.height(4.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .size(8.dp)
                            .clip(CircleShape)
                            .background(Color(0xFF10B981))
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "Bridge: http://127.0.0.1:8765/api/bio • Sync: ${repo.getSyncInterval().label}",
                        fontSize = 12.sp,
                        color = Color(0xFF94A3B8)
                    )
                }
            }
        }

        // Health Connect Integration Card
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = Color(0xFF1E293B)),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Health Connect Sync (Zepp App)",
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = hcStatusMessage,
                        fontSize = 12.sp,
                        color = if (hcPermissionsGranted) Color(0xFF10B981) else Color(0xFF94A3B8)
                    )
                    if (hcAvailable) {
                        Spacer(modifier = Modifier.height(10.dp))
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            if (!hcPermissionsGranted) {
                                Button(
                                    onClick = {
                                        permissionLauncher.launch(HealthConnectManager.PERMISSIONS)
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF38BDF8))
                                ) {
                                    Text("Grant Permissions", color = Color.Black, fontWeight = FontWeight.Bold)
                                }
                            } else {
                                Button(
                                    onClick = {
                                        scope.launch {
                                            hcStatusMessage = "Syncing Health Connect..."
                                            val updated = HealthConnectManager.syncLatestBiometrics(context)
                                            refreshState()
                                            hcStatusMessage = if (updated) {
                                                "Synced latest records from Health Connect"
                                            } else {
                                                "Connected • No new records in last 24h"
                                            }
                                        }
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981))
                                ) {
                                    Text("Sync Now", color = Color.Black, fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                }
            }
        }

        // Live Metric Cards
        item {
            Text(
                text = "CURRENT SENSOR READINGS",
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold,
                color = Color(0xFF64748B)
            )
        }

        item {
            MetricCard(
                title = "Heart Rate",
                value = "${bioData.heartRate}",
                unit = "bpm",
                subtitle = repo.getHeartRateZone(bioData.heartRate),
                accentColor = Color(0xFFEF4444)
            )
        }

        item {
            MetricCard(
                title = "Respiratory Rate",
                value = "${bioData.breathingRate}",
                unit = "rpm",
                subtitle = repo.getBreathingStatus(bioData.breathingRate),
                accentColor = Color(0xFF06B6D4)
            )
        }

        item {
            val km = String.format("%.2f", (bioData.steps * 0.76) / 1000.0)
            val kcal = (bioData.steps * 0.04).toInt()
            MetricCard(
                title = "Daily Steps",
                value = repo.formatSteps(bioData.steps),
                unit = "steps",
                subtitle = "Goal: ${repo.formatSteps(bioData.stepsGoal)} • ~$km km • $kcal kcal",
                accentColor = Color(0xFF10B981)
            )
        }

        item {
            MetricCard(
                title = "Stress Level",
                value = "${bioData.stress}",
                unit = "/ 100",
                subtitle = repo.getStressStatus(bioData.stress),
                accentColor = Color(0xFFF59E0B)
            )
        }

        // Widget Modes
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = Color(0xFF1E293B)),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Widget Display Mode",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                    Text(
                        text = "Choose the default view (or tap the swap icon on the widget to cycle).",
                        fontSize = 12.sp,
                        color = Color(0xFF94A3B8)
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        WidgetDisplayMode.values().forEach { mode ->
                            val isSelected = selectedMode == mode
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(if (isSelected) Color(0xFF38BDF8) else Color(0xFF334155))
                                    .clickable {
                                        selectedMode = mode
                                        repo.setWidgetMode(0, mode)
                                        onRestartSync()
                                    }
                                    .padding(vertical = 10.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = mode.label,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = if (isSelected) Color.Black else Color.White
                                )
                            }
                        }
                    }
                }
            }
        }

        // Test Data Simulator
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = Color(0xFF1E293B)),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Simulate Watch Data",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                    Spacer(modifier = Modifier.height(8.dp))

                    Text("Heart Rate: ${simHr.toInt()} bpm", color = Color(0xFFEF4444), fontSize = 13.sp)
                    Slider(
                        value = simHr,
                        onValueChange = { simHr = it },
                        valueRange = 50f..180f,
                        colors = SliderDefaults.colors(
                            thumbColor = Color(0xFFEF4444),
                            activeTrackColor = Color(0xFFEF4444)
                        )
                    )

                    Text("Breathing: ${simBr.toInt()} rpm", color = Color(0xFF06B6D4), fontSize = 13.sp)
                    Slider(
                        value = simBr,
                        onValueChange = { simBr = it },
                        valueRange = 8f..30f,
                        colors = SliderDefaults.colors(
                            thumbColor = Color(0xFF06B6D4),
                            activeTrackColor = Color(0xFF06B6D4)
                        )
                    )

                    Text("Steps: ${simSteps.toInt()}", color = Color(0xFF10B981), fontSize = 13.sp)
                    Slider(
                        value = simSteps,
                        onValueChange = { simSteps = it },
                        valueRange = 0f..15000f,
                        colors = SliderDefaults.colors(
                            thumbColor = Color(0xFF10B981),
                            activeTrackColor = Color(0xFF10B981)
                        )
                    )

                    Text("Stress: ${simStress.toInt()} / 100", color = Color(0xFFF59E0B), fontSize = 13.sp)
                    Slider(
                        value = simStress,
                        onValueChange = { simStress = it },
                        valueRange = 1f..100f,
                        colors = SliderDefaults.colors(
                            thumbColor = Color(0xFFF59E0B),
                            activeTrackColor = Color(0xFFF59E0B)
                        )
                    )

                    Spacer(modifier = Modifier.height(8.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Button(
                            onClick = {
                                onSimulate(
                                    simHr.toInt(),
                                    simBr.toInt(),
                                    simSteps.toInt(),
                                    simStress.toInt()
                                )
                                refreshState()
                            },
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF38BDF8))
                        ) {
                            Text("Push to Widget", color = Color.Black, fontWeight = FontWeight.Bold)
                        }

                        OutlinedButton(
                            onClick = {
                                val randHr = Random.nextInt(60, 140)
                                val randBr = Random.nextInt(12, 22)
                                val randSteps = Random.nextInt(2000, 11000)
                                val randStress = Random.nextInt(15, 75)
                                simHr = randHr.toFloat()
                                simBr = randBr.toFloat()
                                simSteps = randSteps.toFloat()
                                simStress = randStress.toFloat()
                                onSimulate(randHr, randBr, randSteps, randStress)
                                refreshState()
                            },
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White)
                        ) {
                            Text("Random")
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun MetricCard(
    title: String,
    value: String,
    unit: String,
    subtitle: String,
    accentColor: Color
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = Color(0xFF1E293B)),
        shape = RoundedCornerShape(16.dp)
    ) {
        Row(
            modifier = Modifier
                .padding(16.dp)
                .fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(4.dp, 48.dp)
                    .clip(RoundedCornerShape(2.dp))
                    .background(accentColor)
            )
            Spacer(modifier = Modifier.width(14.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = title,
                    fontSize = 12.sp,
                    color = Color(0xFF94A3B8)
                )
                Row(verticalAlignment = Alignment.Bottom) {
                    Text(
                        text = value,
                        fontSize = 28.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = unit,
                        fontSize = 14.sp,
                        color = accentColor,
                        modifier = Modifier.padding(bottom = 3.dp)
                    )
                }
                Text(
                    text = subtitle,
                    fontSize = 11.sp,
                    color = Color(0xFFCBD5E1)
                )
            }
        }
    }
}
