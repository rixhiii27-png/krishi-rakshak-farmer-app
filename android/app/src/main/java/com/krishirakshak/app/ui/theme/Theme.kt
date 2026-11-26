package com.krishirakshak.app.ui.theme

import android.app.Activity
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalView

private val DarkColorScheme = darkColorScheme(
    primary = Emerald500,
    secondary = Teal400,
    tertiary = Amber500,
    background = BackgroundDark,
    surface = CardBackgroundDark,
    onPrimary = Slate950,
    onSecondary = Slate950,
    onBackground = BackgroundLight,
    onSurface = BackgroundLight
)

private val LightColorScheme = lightColorScheme(
    primary = Emerald600,
    secondary = Teal500,
    tertiary = Amber600,
    background = BackgroundLight,
    surface = CardBackgroundLight,
    onPrimary = CardBackgroundLight,
    onSecondary = CardBackgroundLight,
    onBackground = Slate900,
    onSurface = Slate900
)

@Composable
fun KRISHIRAKSHAKTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme
    val view = LocalView.current
    if (!view.isInEditMode) {
        SideEffect {
            val window = (view.context as Activity).window
            window.statusBarColor = Slate950.toArgb()
        }
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = Typography,
        content = content
    )
}
