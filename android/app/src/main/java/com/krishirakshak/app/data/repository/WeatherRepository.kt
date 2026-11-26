package com.krishirakshak.app.data.repository

import com.krishirakshak.app.data.models.WeatherForecast

class WeatherRepository {
    fun getWeatherForecast(): WeatherForecast {
        return WeatherForecast()
    }
}
