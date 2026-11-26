package com.krishirakshak.app.data.repository

import com.krishirakshak.app.data.models.AnalysisResponse
import kotlinx.coroutines.delay

class GeminiRepository {

    suspend fun analyzeCropImage(mode: String, note: String = ""): AnalysisResponse {
        // Simulate real processing latency with Gemini vision engine logic
        delay(1800)

        return when (mode) {
            "disease" -> AnalysisResponse(
                cropName = "Wheat (Sharbati)",
                healthStatus = "Diseased / Affected",
                diseaseName = "Yellow Rust (Puccinia striiformis)",
                confidenceScore = 94,
                urgency = "High Urgency",
                treatmentSteps = listOf(
                    "Spray Tebuconazole 25.9% EC @ 1ml per liter of water immediately.",
                    "Ensure adequate field drainage and avoid overhead sprinkler irrigation.",
                    "Apply Propiconazole 25% EC after 12-14 days if yellow stripes persist."
                ),
                preventiveGuidance = "Sow resistant varieties like HD-3086 or DBW-187 in the next season. Maintain proper plant spacing to allow leaf aeration.",
                organicOptions = "Apply Neem oil emulsion (10,000 ppm) @ 3ml/liter or fermented sour buttermilk spray (5%) to slow fungal spore germination."
            )
            "identification" -> AnalysisResponse(
                cropName = "Paddy (Basmati 1121)",
                healthStatus = "Healthy Vegetative Stage",
                diseaseName = null,
                confidenceScore = 98,
                urgency = "Low",
                treatmentSteps = listOf(
                    "Crop identified as Basmati Rice in active tillering phase.",
                    "Maintain 2-3 cm standing water level in puddled fields.",
                    "Apply Zinc Sulphate @ 10 kg/acre if leaf midrib bronzing appears."
                ),
                preventiveGuidance = "Monitor for yellow stem borer egg masses on upper leaf blades.",
                organicOptions = "Incorporate Neem cake @ 100 kg/acre into soil during land preparation."
            )
            else -> AnalysisResponse(
                cropName = "Tomato (Hybrid Arka Rakshak)",
                healthStatus = "Early Leaf Curl Warning",
                diseaseName = "Tomato Leaf Curl Virus (ToLCV)",
                confidenceScore = 91,
                urgency = "Moderate",
                treatmentSteps = listOf(
                    "Vector Control: Install yellow sticky traps (15-20 traps/acre) to catch adult Whiteflies (Bemisia tabaci).",
                    "Spray Imidacloprid 17.8% SL @ 0.5ml per liter of water.",
                    "Remove and destroy severely stunted yellowed seedlings to prevent field spread."
                ),
                preventiveGuidance = "Use nylon net mesh (40-50 mesh) in nurseries to prevent early whitefly vector feeding.",
                organicOptions = "Spray Panchagavya 3% solution or Dashparni Kashayam @ 200ml per 10 liters water."
            )
        }
    }

    suspend fun askKrishiAi(question: String): String {
        delay(1200)
        val q = question.lowercase()

        return when {
            q.contains("rust") || q.contains("yellow") -> {
                "🌾 **Wheat Yellow Rust Treatment Advice:**\n\n1. **Fungicide Spray:** Apply Tebuconazole 25.9% EC @ 200 ml/acre in 200 liters of water.\n2. **Critical Timing:** Spray early in the morning or evening during low wind.\n3. **Nutrient Management:** Avoid excessive Nitrogen application during active rust outbreaks as soft lush foliage promotes fungal rust spread."
            }
            q.contains("fertilizer") || q.contains("urea") -> {
                "🧪 **Balanced Fertilizer Application Schedule:**\n\n- **Basal Dose:** Apply 50% Nitrogen, 100% Phosphorus (DAP/SSP), and 100% Potassium (MOP) at sowing.\n- **1st Top Dressing:** Apply 25% Urea at first irrigation (21 days after sowing).\n- **2nd Top Dressing:** Apply remaining 25% Urea during active flowering/tillering stage."
            }
            q.contains("irrigation") || q.contains("water") -> {
                "💧 **Watering & Irrigation Advisory:**\n\n- **Critical Stages:** Crown Root Initiation (CRI at 21 days), Tillering (40-45 days), Flowering (65-70 days), and Grain Filling (85-90 days).\n- **Harvest Warning:** Stop all field irrigation 10-12 days before expected harvest date to ensure uniform grain drying and prevent lodging."
            }
            else -> {
                "🌱 **Krishi AI Agronomy Advisory:**\n\nThank you for asking about: \"$question\"\n\nBased on optimal Indian agronomic conditions:\n- **Soil Moisture:** Maintain adequate soil moisture level around root zones.\n- **Pest Scouting:** Inspect leaf undersides early morning for sap-sucking thrips or aphids.\n- **Weather Check:** Spray pesticides or liquid fertilizers only when wind speed is under 12 km/h and rain probability is low."
            }
        }
    }
}
