package com.krishirakshak.app.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.krishirakshak.app.ui.theme.Emerald500

@Composable
fun SettingsScreen(
    currentName: String,
    currentLanguage: String,
    onUpdateName: (String) -> Unit,
    onUpdateLanguage: (String) -> Unit
) {
    var nameInput by remember { mutableStateOf(currentName) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("App Settings", fontWeight = FontWeight.Bold, fontSize = 20.sp)

        Card(
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Text("Farmer Profile Settings", fontWeight = FontWeight.Bold, fontSize = 15.sp)

                OutlinedTextField(
                    value = nameInput,
                    onValueChange = { nameInput = it },
                    label = { Text("Farmer Name") },
                    modifier = Modifier.fillMaxWidth()
                )

                Button(
                    onClick = { onUpdateName(nameInput) },
                    colors = ButtonDefaults.buttonColors(containerColor = Emerald500),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Save Profile")
                }
            }
        }

        Card(
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text("App Information", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                Text("App Version: 1.0.0 (Native Android)", fontSize = 12.sp)
                Text("AI Engine: Google Gemini API", fontSize = 12.sp, color = Emerald500)
                Text("Data Store: Offline SharedPreferences", fontSize = 12.sp)
            }
        }
    }
}
