package com.krishirakshak.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.ui.Modifier
import com.krishirakshak.app.ui.navigation.AppNavigation
import com.krishirakshak.app.ui.theme.KRISHIRAKSHAKTheme
import com.krishirakshak.app.viewmodel.ChatViewModel
import com.krishirakshak.app.viewmodel.MainViewModel
import com.krishirakshak.app.viewmodel.ScanViewModel
import com.krishirakshak.app.viewmodel.TrackerViewModel

class MainActivity : ComponentActivity() {
    private val mainViewModel: MainViewModel by viewModels()
    private val trackerViewModel: TrackerViewModel by viewModels()
    private val scanViewModel: ScanViewModel by viewModels()
    private val chatViewModel: ChatViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate()
        setContent {
            KRISHIRAKSHAKTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    AppNavigation(
                        mainViewModel = mainViewModel,
                        trackerViewModel = trackerViewModel,
                        scanViewModel = scanViewModel,
                        chatViewModel = chatViewModel
                    )
                }
            }
        }
    }
}
