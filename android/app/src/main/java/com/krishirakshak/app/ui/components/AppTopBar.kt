package com.krishirakshak.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Agriculture
import androidx.compose.material.icons.filled.Language
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.krishirakshak.app.ui.theme.Emerald500
import com.krishirakshak.app.ui.theme.Slate950

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AppTopBar(
    userName: String,
    onOpenProfile: () -> Unit,
    onOpenLanguage: () -> Unit
) {
    TopAppBar(
        colors = TopAppBarDefaults.topAppBarColors(
            containerColor = Slate950,
            titleContentColor = Color.White
        ),
        title = {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(36.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(Emerald500),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Default.Agriculture,
                        contentDescription = "KRISHI RAKSHAK Logo",
                        tint = Slate950,
                        modifier = Modifier.size(22.dp)
                    )
                }
                Column {
                    Text(
                        text = "KRISHI RAKSHAK",
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 15.sp,
                        color = Color.White
                    )
                    Text(
                        text = "CropLens AI Companion",
                        fontWeight = FontWeight.Medium,
                        fontSize = 10.sp,
                        color = Emerald500
                    )
                }
            }
        },
        actions = {
            IconButton(onClick = onOpenLanguage) {
                Icon(
                    imageVector = Icons.Default.Language,
                    contentDescription = "Language",
                    tint = Color.White
                )
            }
            Surface(
                onClick = onOpenProfile,
                shape = CircleShape,
                color = Emerald500,
                modifier = Modifier
                    .padding(end = 8.dp)
                    .size(34.dp)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Text(
                        text = userName.take(1).uppercase(),
                        fontWeight = FontWeight.Black,
                        fontSize = 14.sp,
                        color = Slate950
                    )
                }
            }
        }
    )
}
