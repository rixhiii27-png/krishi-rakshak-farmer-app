package com.krishirakshak.app.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.krishirakshak.app.data.local.PreferencesManager
import com.krishirakshak.app.data.models.MandiListing
import com.krishirakshak.app.data.models.WeatherForecast
import com.krishirakshak.app.data.repository.MarketRepository
import com.krishirakshak.app.data.repository.WeatherRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class MainViewModel(application: Application) : AndroidViewModel(application) {
    val prefs = PreferencesManager(application)
    private val weatherRepo = WeatherRepository()
    private val marketRepo = MarketRepository()

    private val _weather = MutableStateFlow(weatherRepo.getWeatherForecast())
    val weather: StateFlow<WeatherForecast> = _weather.asStateFlow()

    private val _marketListings = MutableStateFlow(marketRepo.getMandiListings())
    val marketListings: StateFlow<List<MandiListing>> = _marketListings.asStateFlow()

    private val _userName = MutableStateFlow(prefs.userName)
    val userName: StateFlow<String> = _userName.asStateFlow()

    private val _language = MutableStateFlow(prefs.language)
    val language: StateFlow<String> = _language.asStateFlow()

    fun updateUserName(name: String) {
        prefs.userName = name
        _userName.value = name
    }

    fun updateLanguage(lang: String) {
        prefs.language = lang
        _language.value = lang
    }

    fun completeOnboarding(name: String, lang: String) {
        updateUserName(name)
        updateLanguage(lang)
        prefs.isOnboardingCompleted = true
    }
}
