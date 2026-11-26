package com.krishirakshak.app.data.models

data class FarmCropConfig(
    val farmName: String = "Main Farm (East Plot)",
    val cropName: String = "Wheat (Sharbati)",
    val plantingDate: String = "2024-05-15",
    val totalDays: Int = 120,
    val fieldArea: String = "3.5 Acres"
)

data class ActivityLog(
    val id: String = System.currentTimeMillis().toString(),
    val date: String,
    val category: String, // irrigation, fertilizer, pest, weeding, sowing
    val title: String,
    val notes: String = ""
)

data class TaskItem(
    val id: String = System.currentTimeMillis().toString(),
    val dueDate: String,
    val title: String,
    val completed: Boolean = false,
    val priority: String = "medium" // high, medium, low
)

data class AnalysisResponse(
    val cropName: String,
    val healthStatus: String, // Healthy, Diseased, Pest Infested
    val diseaseName: String? = null,
    val confidenceScore: Int = 92,
    val urgency: String = "Moderate",
    val treatmentSteps: List<String> = emptyList(),
    val preventiveGuidance: String = "",
    val organicOptions: String = ""
)

data class WeatherForecast(
    val temperature: String = "29°C",
    val condition: String = "Partly Cloudy",
    val rainChance: String = "18%",
    val humidity: String = "64%",
    val windSpeed: String = "11 km/h",
    val locationLabel: String = "Mandya, Karnataka",
    val forecastDays: List<DayForecast> = listOf(
        DayForecast("Today", "29°C", "Sunny", "10%"),
        DayForecast("Tomorrow", "31°C", "Partly Cloudy", "20%"),
        DayForecast("Wed", "27°C", "Light Rain", "65%"),
        DayForecast("Thu", "28°C", "Cloudy", "30%")
    )
)

data class DayForecast(
    val day: String,
    val temp: String,
    val condition: String,
    val rain: String
)

data class MandiListing(
    val id: String,
    val commodity: String,
    val pricePerQuintal: String,
    val marketLocation: String,
    val distanceKm: String,
    val sellerName: String = "Kisan Producer",
    val phone: String = "+91 98765 43210"
)

data class CropGuide(
    val id: String,
    val name: String,
    val hindiName: String,
    val category: String,
    val durationDays: Int,
    val description: String,
    val keyPests: List<String>,
    val fertilizerSchedule: String
)
