package com.krishirakshak.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.krishirakshak.app.data.models.ActivityLog
import com.krishirakshak.app.data.models.FarmCropConfig
import com.krishirakshak.app.data.models.TaskItem
import com.krishirakshak.app.ui.theme.Emerald500
import com.krishirakshak.app.ui.theme.Slate900
import com.krishirakshak.app.ui.theme.Teal400

@Composable
fun TrackerScreen(
    farmConfig: FarmCropConfig,
    activities: List<ActivityLog>,
    tasks: List<TaskItem>,
    onUpdateConfig: (FarmCropConfig) -> Unit,
    onAddActivity: (title: String, category: String, notes: String) -> Unit,
    onDeleteActivity: (id: String) -> Unit,
    onAddTask: (title: String) -> Unit,
    onToggleTask: (id: String) -> Unit,
    onDeleteTask: (id: String) -> Unit
) {
    var showAddActivityDialog by remember { mutableStateOf(false) }
    var newTaskTitle by remember { mutableStateOf("") }
    var newActivityTitle by remember { mutableStateOf("") }
    var newActivityNotes by remember { mutableStateOf("") }
    var newActivityCategory by remember { mutableStateOf("irrigation") }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Workspace Header
        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = Slate900),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(
                        text = "${farmConfig.farmName} · ${farmConfig.fieldArea}",
                        fontSize = 11.sp,
                        color = Emerald500,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = "${farmConfig.cropName} Tracker",
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                    Text(
                        text = "Sown: ${farmConfig.plantingDate} · Expected: ${farmConfig.totalDays} Days",
                        fontSize = 12.sp,
                        color = Color.LightGray
                    )
                }
            }
        }

        // Stats Cards Grid
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Card(
                    modifier = Modifier.weight(1f),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text("Days Sown", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f))
                        Text("42", fontWeight = FontWeight.ExtraBold, fontSize = 22.sp, color = Emerald500)
                    }
                }

                Card(
                    modifier = Modifier.weight(1f),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text("Active Stage", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f))
                        Text("Vegetative", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    }
                }

                Card(
                    modifier = Modifier.weight(1f),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text("To Harvest", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f))
                        Text("78 Days", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp, color = Teal400)
                    }
                }
            }
        }

        // Visual Growth Timeline Bar
        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Growth Progress Timeline", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    LinearProgressIndicator(
                        progress = { 0.35f },
                        modifier = Modifier.fillMaxWidth(),
                        color = Emerald500,
                        trackColor = Color.LightGray
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("Sowing (0%)", fontSize = 10.sp, color = Color.Gray)
                        Text("Vegetative (35%)", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Emerald500)
                        Text("Flowering (65%)", fontSize = 10.sp, color = Color.Gray)
                        Text("Harvest (100%)", fontSize = 10.sp, color = Color.Gray)
                    }
                }
            }
        }

        // Activity Logs Section Header
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Field Activity History", fontWeight = FontWeight.Bold, fontSize = 16.sp)
                Button(
                    onClick = { showAddActivityDialog = true },
                    colors = ButtonDefaults.buttonColors(containerColor = Emerald500, contentColor = Slate900),
                    shape = RoundedCornerShape(10.dp)
                ) {
                    Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("Log Activity", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        }

        // Activity Log Items
        items(activities) { act ->
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(12.dp).fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(act.title, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                            Text("(${act.date})", fontSize = 10.sp, color = Color.Gray)
                        }
                        if (act.notes.isNotBlank()) {
                            Text(act.notes, fontSize = 11.sp, color = Color.Gray)
                        }
                    }
                    IconButton(onClick = { onDeleteActivity(act.id) }) {
                        Icon(Icons.Default.Delete, contentDescription = "Delete", tint = Color.Gray, modifier = Modifier.size(18.dp))
                    }
                }
            }
        }

        // Tasks & Reminders Header
        item {
            Text("Upcoming Reminders & Tasks", fontWeight = FontWeight.Bold, fontSize = 16.sp, modifier = Modifier.padding(top = 8.dp))
        }

        // Tasks Checklist Items
        items(tasks) { task ->
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(12.dp).fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.weight(1f)
                    ) {
                        Checkbox(
                            checked = task.completed,
                            onCheckedChange = { onToggleTask(task.id) },
                            colors = CheckboxDefaults.colors(checkedColor = Emerald500)
                        )
                        Text(
                            text = task.title,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Medium
                        )
                    }
                    IconButton(onClick = { onDeleteTask(task.id) }) {
                        Icon(Icons.Default.Delete, contentDescription = null, tint = Color.Gray, modifier = Modifier.size(18.dp))
                    }
                }
            }
        }
    }

    // Add Activity Dialog
    if (showAddActivityDialog) {
        AlertDialog(
            onDismissRequest = { showAddActivityDialog = false },
            title = { Text("Log Field Activity") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedTextField(
                        value = newActivityTitle,
                        onValueChange = { newActivityTitle = it },
                        label = { Text("Activity Title (e.g. Irrigation)") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = newActivityNotes,
                        onValueChange = { newActivityNotes = it },
                        label = { Text("Notes / Observations") },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        if (newActivityTitle.isNotBlank()) {
                            onAddActivity(newActivityTitle, newActivityCategory, newActivityNotes)
                            newActivityTitle = ""
                            newActivityNotes = ""
                            showAddActivityDialog = false
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Emerald500)
                ) {
                    Text("Save Log")
                }
            },
            dismissButton = {
                TextButton(onClick = { showAddActivityDialog = false }) {
                    Text("Cancel")
                }
            }
        )
    }
}
