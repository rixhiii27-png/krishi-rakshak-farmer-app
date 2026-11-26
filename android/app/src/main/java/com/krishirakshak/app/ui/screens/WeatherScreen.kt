package com.krishirakshak.app.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.krishirakshak.app.data.models.WeatherForecast
import com.krishirakshak.app.ui.theme.Emerald500
import com.krishirakshak.app.ui.theme.Slate900

@Composable
fun WeatherScreen(
    weather: WeatherForecast
) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Column {
                Text("GPS Weather Advisory", fontWeight = FontWeight.Bold, fontSize = 20.sp)
                Text("📍 ${weather.locationLabel}", fontSize = 12.sp, color = Emerald500)
            }
        }

        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = Slate900),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(weather.temperature, fontSize = 48.sp, fontWeight = FontWeight.Black, color = Emerald500)
                    Text(weather.condition, fontSize = 18.sp, fontWeight = FontWeight.Bold, color = Color.White)

                    Row(
                        modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
                        horizontalArrangement = Arrangement.SpaceAround
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text("Rain Chance", fontSize = 11.sp, color = Color.Gray)
                            Text(weather.rainChance, fontWeight = FontWeight.Bold, color = Color.White)
                        }
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text("Humidity", fontSize = 11.sp, color = Color.Gray)
                            Text(weather.humidity, fontWeight = FontWeight.Bold, color = Color.White)
                        }
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text("Wind Speed", fontSize = 11.sp, color = Color.Gray)
                            Text(weather.windSpeed, fontWeight = FontWeight.Bold, color = Color.White)
                        }
                    }
                }
            }
        }

        item {
            Text("4-Day Forecast", fontWeight = FontWeight.Bold, fontSize = 16.sp)
        }

        items(weather.forecastDays) { day ->
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(14.dp).fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(day.day, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Text(day.condition, fontSize = 13.sp, color = Color.Gray)
                    Text(day.temp, fontWeight = FontWeight.Bold, color = Emerald500)
                }
            }
        }
    }
}
