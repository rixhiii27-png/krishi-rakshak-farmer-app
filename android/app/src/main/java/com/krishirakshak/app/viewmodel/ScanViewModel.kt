package com.krishirakshak.app.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.krishirakshak.app.data.models.AnalysisResponse
import com.krishirakshak.app.data.repository.GeminiRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class ScanViewModel : ViewModel() {
    private val geminiRepo = GeminiRepository()

    private val _isAnalyzing = MutableStateFlow(false)
    val isAnalyzing: StateFlow<Boolean> = _isAnalyzing.asStateFlow()

    private val _analysisResult = MutableStateFlow<AnalysisResponse?>(null)
    val analysisResult: StateFlow<AnalysisResponse?> = _analysisResult.asStateFlow()

    fun runAnalysis(mode: String, note: String = "") {
        viewModelScope.launch {
            _isAnalyzing.value = true
            val response = geminiRepo.analyzeCropImage(mode, note)
            _analysisResult.value = response
            _isAnalyzing.value = false
        }
    }

    fun clearResult() {
        _analysisResult.value = null
    }
}
