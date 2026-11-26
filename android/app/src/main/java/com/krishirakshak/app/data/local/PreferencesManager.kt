package com.krishirakshak.app.data.local

import android.content.Context
import android.content.SharedPreferences
import com.google.gson.Gson
import com.google.gson.reflect.TypeToken
import com.krishirakshak.app.data.models.ActivityLog
import com.krishirakshak.app.data.models.FarmCropConfig
import com.krishirakshak.app.data.models.TaskItem

class PreferencesManager(context: Context) {
    private val prefs: SharedPreferences =
        context.getSharedPreferences("krishi_rakshak_prefs", Context.MODE_PRIVATE)
    private val gson = Gson()

    var userName: String
        get() = prefs.getString("user_name", "Kisan") ?: "Kisan"
        set(value) = prefs.edit().putString("user_name", value).apply()

    var language: String
        get() = prefs.getString("app_language", "en") ?: "en"
        set(value) = prefs.edit().putString("app_language", value).apply()

    var isOnboardingCompleted: Boolean
        get() = prefs.getBoolean("onboarding_completed", false)
        set(value) = prefs.edit().putBoolean("onboarding_completed", value).apply()

    fun getFarmConfig(): FarmCropConfig {
        val json = prefs.getString("farm_config", null) ?: return FarmCropConfig()
        return try {
            gson.fromJson(json, FarmCropConfig::class.java)
        } catch (e: Exception) {
            FarmCropConfig()
        }
    }

    fun saveFarmConfig(config: FarmCropConfig) {
        prefs.edit().putString("farm_config", gson.toJson(config)).apply()
    }

    fun getActivityLogs(): List<ActivityLog> {
        val json = prefs.getString("activity_logs", null) ?: return defaultActivities()
        return try {
            val type = object : TypeToken<List<ActivityLog>>() {}.type
            gson.fromJson(json, type) ?: defaultActivities()
        } catch (e: Exception) {
            defaultActivities()
        }
    }

    fun saveActivityLogs(logs: List<ActivityLog>) {
        prefs.edit().putString("activity_logs", gson.toJson(logs)).apply()
    }

    fun getTasks(): List<TaskItem> {
        val json = prefs.getString("task_items", null) ?: return defaultTasks()
        return try {
            val type = object : TypeToken<List<TaskItem>>() {}.type
            gson.fromJson(json, type) ?: defaultTasks()
        } catch (e: Exception) {
            defaultTasks()
        }
    }

    fun saveTasks(tasks: List<TaskItem>) {
        prefs.edit().putString("task_items", gson.toJson(tasks)).apply()
    }

    private fun defaultActivities(): List<ActivityLog> = listOf(
        ActivityLog(
            date = "2024-05-15",
            category = "sowing",
            title = "Seed Sowing & Basal Fertilizer",
            notes = "Sowed high-yield Wheat seeds along with Single Super Phosphate (SSP) basal dose."
        ),
        ActivityLog(
            date = "2024-06-05",
            category = "irrigation",
            title = "Crown Root Irrigation",
            notes = "Applied 1st critical irrigation 21 days after sowing. Soil moisture optimal."
        ),
        ActivityLog(
            date = "2024-06-18",
            category = "fertilizer",
            title = "Top Dressing Nitrogen (Urea)",
            notes = "Broadcasted 45kg/acre Urea prior to light rain."
        )
    )

    private fun defaultTasks(): List<TaskItem> = listOf(
        TaskItem(dueDate = "In 3 days", title = "Inspect field for Aphid / Leaf Rust signs", priority = "high"),
        TaskItem(dueDate = "In 7 days", title = "2nd Top-Dressing Potassium Feeding", priority = "medium"),
        TaskItem(dueDate = "In 14 days", title = "Mid-stage Tillering Irrigation", priority = "low")
    )
}
