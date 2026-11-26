package com.krishirakshak.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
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
import com.krishirakshak.app.data.models.AnalysisResponse
import com.krishirakshak.app.ui.theme.Emerald500
import com.krishirakshak.app.ui.theme.Slate900

@Composable
fun CropLensScanScreen(
    isAnalyzing: Boolean,
    analysisResult: AnalysisResponse?,
    onRunScan: (mode: String, note: String) -> Unit,
    onClearResult: () -> Unit
) {
    var selectedMode by remember { mutableStateOf("disease") }
    var userNote by remember { mutableStateOf("") }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Column {
                Text("CropLens AI Scan", fontWeight = FontWeight.Bold, fontSize = 20.sp)
                Text("AI disease detection & plant identification", fontSize = 12.sp, color = Emerald500)
            }
        }

        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = Slate900),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(140.dp)
                            .background(Color.Black.copy(alpha = 0.3f), shape = RoundedCornerShape(12.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Icon(Icons.Default.CameraAlt, contentDescription = null, tint = Emerald500, modifier = Modifier.size(40.dp))
                            Spacer(Modifier.height(8.dp))
                            Text("Select or Take Photo of Leaf", color = Color.White, fontSize = 12.sp)
                        }
                    }

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        FilterChip(
                            selected = selectedMode == "disease",
                            onClick = { selectedMode = "disease" },
                            label = { Text("Disease Focus") }
                        )
                        FilterChip(
                            selected = selectedMode == "identification",
                            onClick = { selectedMode = "identification" },
                            label = { Text("Species ID") }
                        )
                    }

                    OutlinedTextField(
                        value = userNote,
                        onValueChange = { userNote = it },
                        label = { Text("Add note (optional)") },
                        modifier = Modifier.fillMaxWidth()
                    )

                    Button(
                        onClick = { onRunScan(selectedMode, userNote) },
                        enabled = !isAnalyzing,
                        modifier = Modifier.fillMaxWidth(),
                        colors = ButtonDefaults.buttonColors(containerColor = Emerald500, contentColor = Slate900),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        if (isAnalyzing) {
                            CircularProgressIndicator(modifier = Modifier.size(20.dp), color = Slate900)
                            Spacer(Modifier.width(8.dp))
                            Text("Analyzing Leaf with Gemini...")
                        } else {
                            Icon(Icons.Default.QrCodeScanner, contentDescription = null)
                            Spacer(Modifier.width(8.dp))
                            Text("Analyze Leaf Health", fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }

        // Scan Analysis Result Display
        if (analysisResult != null) {
            item {
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(analysisResult.cropName, fontWeight = FontWeight.Bold, fontSize = 18.sp)
                            Badge(containerColor = Emerald500, contentColor = Slate900) {
                                Text("${analysisResult.confidenceScore}% Confidence", modifier = Modifier.padding(4.dp))
                            }
                        }

                        Text("Status: ${analysisResult.healthStatus}", fontWeight = FontWeight.Bold, color = Emerald500, fontSize = 14.sp)

                        if (analysisResult.diseaseName != null) {
                            Text("Detected Disease: ${analysisResult.diseaseName}", fontWeight = FontWeight.ExtraBold, color = MaterialTheme.colorScheme.error)
                        }

                        if (analysisResult.treatmentSteps.isNotEmpty()) {
                            Text("Treatment Steps:", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                            analysisResult.treatmentSteps.forEach { step ->
                                Text("• $step", fontSize = 12.sp)
                            }
                        }

                        if (analysisResult.preventiveGuidance.isNotBlank()) {
                            Text("Preventive Advice: ${analysisResult.preventiveGuidance}", fontSize = 12.sp, color = Color.Gray)
                        }

                        Button(
                            onClick = onClearResult,
                            modifier = Modifier.fillMaxWidth(),
                            colors = ButtonDefaults.buttonColors(containerColor = Color.DarkGray)
                        ) {
                            Text("Scan Another Leaf")
                        }
                    }
                }
            }
        }
    }
}
