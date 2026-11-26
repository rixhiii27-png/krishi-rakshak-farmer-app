package com.krishirakshak.app.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Book
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.krishirakshak.app.data.models.CropGuide
import com.krishirakshak.app.ui.theme.Emerald500

val sampleGuides = listOf(
    CropGuide(
        id = "g1",
        name = "Wheat (Sharbati)",
        hindiName = "गेहूँ",
        category = "Cereals",
        durationDays = 120,
        description = "High-grade Sharbati wheat requires well-drained loamy soil. Critical irrigation at Crown Root Initiation (21 days).",
        keyPests = listOf("Yellow Rust", "Aphids", "Termites"),
        fertilizerSchedule = "Basal: 50% N + 100% P + 100% K. Top dress Urea at 21 & 45 days."
    ),
    CropGuide(
        id = "g2",
        name = "Paddy (Basmati 1121)",
        hindiName = "धान",
        category = "Cereals",
        durationDays = 135,
        description = "Aromatic long-grain Basmati paddy. Requires puddled clay loam soil and standing water (2-3 cm).",
        keyPests = listOf("Yellow Stem Borer", "Bacterial Leaf Blight"),
        fertilizerSchedule = "Apply Zinc Sulphate @ 10kg/acre at puddling."
    ),
    CropGuide(
        id = "g3",
        name = "Tomato (Arka Rakshak)",
        hindiName = "टमाटर",
        category = "Vegetables",
        durationDays = 110,
        description = "Triple-disease resistant hybrid tomato. High yielding with drip irrigation and staking support.",
        keyPests = listOf("Tomato Leaf Curl Virus", "Fruit Borer"),
        fertilizerSchedule = "Fertigation with 19:19:19 weekly during flowering."
    )
)

@Composable
fun CropGuidesScreen() {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Column {
                Text("Crop Information & Field Guides", fontWeight = FontWeight.Bold, fontSize = 20.sp)
                Text("Verified agronomy knowledge offline ready", fontSize = 12.sp, color = Emerald500)
            }
        }

        items(sampleGuides) { guide ->
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("${guide.name} (${guide.hindiName})", fontWeight = FontWeight.Bold, fontSize = 16.sp)
                        Badge(containerColor = Emerald500) {
                            Text("${guide.durationDays} Days", modifier = Modifier.padding(4.dp))
                        }
                    }

                    Text(guide.description, fontSize = 12.sp)

                    Text("Key Pests: ${guide.keyPests.joinToString(", ")}", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Emerald500)
                    Text("Fertilizer: ${guide.fertilizerSchedule}", fontSize = 11.sp)
                }
            }
        }
    }
}
