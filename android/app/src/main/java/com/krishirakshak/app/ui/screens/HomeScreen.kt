package com.krishirakshak.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.krishirakshak.app.data.models.FarmCropConfig
import com.krishirakshak.app.data.models.MandiListing
import com.krishirakshak.app.data.models.WeatherForecast
import com.krishirakshak.app.ui.theme.Emerald500
import com.krishirakshak.app.ui.theme.Slate900
import com.krishirakshak.app.ui.theme.Teal400

@Composable
fun HomeScreen(
    userName: String,
    farmConfig: FarmCropConfig,
    weather: WeatherForecast,
    mandiListings: List<MandiListing>,
    onNavigateToTracker: () -> Unit,
    onNavigateToScan: () -> Unit,
    onNavigateToChat: () -> Unit,
    onNavigateToMarket: () -> Unit,
    onNavigateToWeather: () -> Unit
) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Greeting Header
        item {
            Column {
                Text(
                    text = "Good morning, $userName! 🙏",
                    fontWeight = FontWeight.Bold,
                    fontSize = 20.sp,
                    color = MaterialTheme.colorScheme.onBackground
                )
                Text(
                    text = "📍 ${weather.locationLabel} · ${weather.temperature}",
                    fontSize = 12.sp,
                    color = Emerald500
                )
            }
        }

        // Clean Quick Farm Status Summary Card
        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = Slate900),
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
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.Sprout,
                                contentDescription = null,
                                tint = Emerald500
                            )
                            Column {
                                Text(
                                    text = farmConfig.farmName,
                                    fontSize = 11.sp,
                                    color = Emerald500,
                                    fontWeight = FontWeight.Bold
                                )
                                Text(
                                    text = "${farmConfig.cropName} Status",
                                    fontSize = 15.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color.White
                                )
                            }
                        }
                        Text(
                            text = "35% Complete",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = Teal400
                        )
                    }

                    LinearProgressIndicator(
                        progress = { 0.35f },
                        modifier = Modifier.fillMaxWidth(),
                        color = Emerald500,
                        trackColor = Color.DarkGray,
                    )

                    Button(
                        onClick = onNavigateToTracker,
                        modifier = Modifier.fillMaxWidth(),
                        colors = ButtonDefaults.buttonColors(containerColor = Emerald500, contentColor = Slate900),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text("Open Crop Tracker", fontWeight = FontWeight.Bold)
                        Spacer(modifier = Modifier.width(6.dp))
                        Icon(imageVector = Icons.Default.ArrowForward, contentDescription = null, modifier = Modifier.size(16.dp))
                    }
                }
            }
        }

        // Hero Panel Action Gateway
        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Text(
                        text = "Look closely. Grow with confidence.",
                        fontWeight = FontWeight.Bold,
                        fontSize = 17.sp
                    )
                    Text(
                        text = "Your AI field companion for checking crop health, local weather and fair market prices.",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f)
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Button(
                            onClick = onNavigateToChat,
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(containerColor = Emerald500),
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Icon(Icons.Default.AutoAwesome, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(4.dp))
                            Text("Ask AI", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }

                        OutlinedButton(
                            onClick = onNavigateToScan,
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Icon(Icons.Default.QrCodeScanner, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(4.dp))
                            Text("Scan Leaf", fontSize = 12.sp)
                        }
                    }
                }
            }
        }

        // Weather Today Summary Card
        item {
            Card(
                onClick = onNavigateToWeather,
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text("Weather Forecast", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                        Text("${weather.condition} · Rain ${weather.rainChance}", fontSize = 12.sp, color = Emerald500)
                    }
                    Text(weather.temperature, fontWeight = FontWeight.ExtraBold, fontSize = 22.sp, color = Emerald500)
                }
            }
        }

        // Marketplace Preview
        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Local Mandi Rates", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                    TextButton(onClick = onNavigateToMarket) {
                        Text("See All", color = Emerald500)
                    }
                }

                mandiListings.take(2).forEach { item ->
                    Card(
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth().padding(vertical = 2.dp)
                    ) {
                        Row(
                            modifier = Modifier.padding(12.dp).fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(item.commodity, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                            Text(item.pricePerQuintal, fontWeight = FontWeight.Bold, color = Emerald500, fontSize = 13.sp)
                        }
                    }
                }
            }
        }
    }
}
