package com.krishirakshak.app.ui.navigation

sealed class Screen(val route: String, val title: String) {
    object Splash : Screen("splash", "Splash")
    object Onboarding : Screen("onboarding", "Onboarding")
    object Home : Screen("home", "Home")
    object Tracker : Screen("tracker", "Tracker")
    object Scan : Screen("scan", "AI Scan")
    object KrishiAi : Screen("krishi_ai", "Krishi AI")
    object Marketplace : Screen("marketplace", "Marketplace")
    object CropGuides : Screen("crop_guides", "Guides")
    object Weather : Screen("weather", "Weather")
    object Settings : Screen("settings", "Settings")
}
