package com.krishirakshak.app.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.krishirakshak.app.data.repository.GeminiRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class ChatMessage(
    val sender: String, // "user" or "ai"
    val message: String,
    val timestamp: Long = System.currentTimeMillis()
)

class ChatViewModel : ViewModel() {
    private val geminiRepo = GeminiRepository()

    private val _messages = MutableStateFlow<List<ChatMessage>>(
        listOf(
            ChatMessage("ai", "Namaste! 🙏 I am Krishi AI, your personal agricultural assistant. Ask me anything about crops, diseases, fertilizers, or mandi prices.")
        )
    )
    val messages: StateFlow<List<ChatMessage>> = _messages.asStateFlow()

    private val _isSending = MutableStateFlow(false)
    val isSending: StateFlow<Boolean> = _isSending.asStateFlow()

    fun sendMessage(text: String) {
        if (text.isBlank()) return
        val userMsg = ChatMessage("user", text)
        _messages.value = _messages.value + userMsg

        viewModelScope.launch {
            _isSending.value = true
            val responseText = geminiRepo.askKrishiAi(text)
            val aiMsg = ChatMessage("ai", responseText)
            _messages.value = _messages.value + aiMsg
            _isSending.value = false
        }
    }
}
