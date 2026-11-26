package com.krishirakshak.app.ui.navigation

import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.krishirakshak.app.ui.components.AppBottomBar
import com.krishirakshak.app.ui.components.AppTopBar
import com.krishirakshak.app.ui.screens.*
import com.krishirakshak.app.viewmodel.ChatViewModel
import com.krishirakshak.app.viewmodel.MainViewModel
import com.krishirakshak.app.viewmodel.ScanViewModel
import com.krishirakshak.app.viewmodel.TrackerViewModel

@Composable
fun AppNavigation(
    mainViewModel: MainViewModel,
    trackerViewModel: TrackerViewModel,
    scanViewModel: ScanViewModel,
    chatViewModel: ChatViewModel
) {
    val navController = rememberNavController()
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route

    val userName by mainViewModel.userName.collectAsState()
    val weather by mainViewModel.weather.collectAsState()
    val marketListings by mainViewModel.marketListings.collectAsState()

    val farmConfig by trackerViewModel.farmConfig.collectAsState()
    val activities by trackerViewModel.activities.collectAsState()
    val tasks by trackerViewModel.tasks.collectAsState()

    val isAnalyzing by scanViewModel.isAnalyzing.collectAsState()
    val analysisResult by scanViewModel.analysisResult.collectAsState()

    val chatMessages by chatViewModel.messages.collectAsState()
    val isSendingChat by chatViewModel.isSending.collectAsState()

    val showBars = currentRoute != Screen.Splash.route && currentRoute != Screen.Onboarding.route

    Scaffold(
        topBar = {
            if (showBars) {
                AppTopBar(
                    userName = userName,
                    onOpenProfile = { navController.navigate(Screen.Settings.route) },
                    onOpenLanguage = { navController.navigate(Screen.Settings.route) }
                )
            }
        },
        bottomBar = {
            if (showBars) {
                AppBottomBar(
                    currentRoute = currentRoute,
                    onNavigate = { route ->
                        navController.navigate(route) {
                            popUpTo(Screen.Home.route) { saveState = true }
                            launchSingleTop = true
                            restoreState = true
                        }
                    }
                )
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = if (mainViewModel.prefs.isOnboardingCompleted) Screen.Home.route else Screen.Splash.route,
            modifier = Modifier.padding(innerPadding)
        ) {
            composable(Screen.Splash.route) {
                SplashScreen(
                    onSplashFinished = {
                        val nextScreen = if (mainViewModel.prefs.isOnboardingCompleted) Screen.Home.route else Screen.Onboarding.route
                        navController.navigate(nextScreen) {
                            popUpTo(Screen.Splash.route) { inclusive = true }
                        }
                    }
                )
            }

            composable(Screen.Onboarding.route) {
                OnboardingScreen(
                    onComplete = { name, lang ->
                        mainViewModel.completeOnboarding(name, lang)
                        navController.navigate(Screen.Home.route) {
                            popUpTo(Screen.Onboarding.route) { inclusive = true }
                        }
                    }
                )
            }

            composable(Screen.Home.route) {
                HomeScreen(
                    userName = userName,
                    farmConfig = farmConfig,
                    weather = weather,
                    mandiListings = marketListings,
                    onNavigateToTracker = { navController.navigate(Screen.Tracker.route) },
                    onNavigateToScan = { navController.navigate(Screen.Scan.route) },
                    onNavigateToChat = { navController.navigate(Screen.KrishiAi.route) },
                    onNavigateToMarket = { navController.navigate(Screen.Marketplace.route) },
                    onNavigateToWeather = { navController.navigate(Screen.Weather.route) }
                )
            }

            composable(Screen.Tracker.route) {
                TrackerScreen(
                    farmConfig = farmConfig,
                    activities = activities,
                    tasks = tasks,
                    onUpdateConfig = { trackerViewModel.updateConfig(it) },
                    onAddActivity = { title, cat, notes -> trackerViewModel.addActivity(title, cat, notes) },
                    onDeleteActivity = { trackerViewModel.deleteActivity(it) },
                    onAddTask = { trackerViewModel.addTask(it) },
                    onToggleTask = { trackerViewModel.toggleTask(it) },
                    onDeleteTask = { trackerViewModel.deleteTask(it) }
                )
            }

            composable(Screen.Scan.route) {
                CropLensScanScreen(
                    isAnalyzing = isAnalyzing,
                    analysisResult = analysisResult,
                    onRunScan = { mode, note -> scanViewModel.runAnalysis(mode, note) },
                    onClearResult = { scanViewModel.clearResult() }
                )
            }

            composable(Screen.KrishiAi.route) {
                KrishiAiScreen(
                    messages = chatMessages,
                    isSending = isSendingChat,
                    onSendMessage = { chatViewModel.sendMessage(it) }
                )
            }

            composable(Screen.Marketplace.route) {
                MarketplaceScreen(listings = marketListings)
            }

            composable(Screen.CropGuides.route) {
                CropGuidesScreen()
            }

            composable(Screen.Weather.route) {
                WeatherScreen(weather = weather)
            }

            composable(Screen.Settings.route) {
                SettingsScreen(
                    currentName = userName,
                    currentLanguage = mainViewModel.prefs.language,
                    onUpdateName = { mainViewModel.updateUserName(it) },
                    onUpdateLanguage = { mainViewModel.updateLanguage(it) }
                )
            }
        }
    }
}
