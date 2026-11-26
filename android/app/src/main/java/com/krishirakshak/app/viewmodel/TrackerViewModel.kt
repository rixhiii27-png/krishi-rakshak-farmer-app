package com.krishirakshak.app.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import com.krishirakshak.app.data.local.PreferencesManager
import com.krishirakshak.app.data.models.ActivityLog
import com.krishirakshak.app.data.models.FarmCropConfig
import com.krishirakshak.app.data.models.TaskItem
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class TrackerViewModel(application: Application) : AndroidViewModel(application) {
    private val prefs = PreferencesManager(application)

    private val _farmConfig = MutableStateFlow(prefs.getFarmConfig())
    val farmConfig: StateFlow<FarmCropConfig> = _farmConfig.asStateFlow()

    private val _activities = MutableStateFlow(prefs.getActivityLogs())
    val activities: StateFlow<List<ActivityLog>> = _activities.asStateFlow()

    private val _tasks = MutableStateFlow(prefs.getTasks())
    val tasks: StateFlow<List<TaskItem>> = _tasks.asStateFlow()

    fun updateConfig(config: FarmCropConfig) {
        prefs.saveFarmConfig(config)
        _farmConfig.value = config
    }

    fun addActivity(title: String, category: String, notes: String) {
        val sdf = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
        val currentDate = sdf.format(Date())
        val newLog = ActivityLog(
            date = currentDate,
            category = category,
            title = title,
            notes = notes
        )
        val updated = listOf(newLog) + _activities.value
        prefs.saveActivityLogs(updated)
        _activities.value = updated
    }

    fun deleteActivity(id: String) {
        val updated = _activities.value.filter { it.id != id }
        prefs.saveActivityLogs(updated)
        _activities.value = updated
    }

    fun addTask(title: String) {
        if (title.isBlank()) return
        val newTask = TaskItem(dueDate = "Soon", title = title)
        val updated = _tasks.value + newTask
        prefs.saveTasks(updated)
        _tasks.value = updated
    }

    fun toggleTask(id: String) {
        val updated = _tasks.value.map {
            if (it.id == id) it.copy(completed = !it.completed) else it
        }
        prefs.saveTasks(updated)
        _tasks.value = updated
    }

    fun deleteTask(id: String) {
        val updated = _tasks.value.filter { it.id != id }
        prefs.saveTasks(updated)
        _tasks.value = updated
    }
}
