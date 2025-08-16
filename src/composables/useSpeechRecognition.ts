import { ref, onMounted, onUnmounted } from 'vue'

export interface SpeechRecognitionResult {
  transcript: string
  confidence: number
  isFinal: boolean
}

export function useSpeechRecognition() {
  const isSupported = ref(false)
  const isListening = ref(false)
  const transcript = ref('')
  const interimTranscript = ref('')
  const error = ref<string | null>(null)
  
  let recognition: SpeechRecognition | null = null
  let onResultCallback: ((transcript: string) => void) | null = null
  let onEndCallback: (() => void) | null = null
  let retryCount = 0
  const maxRetries = 2

  const checkSupport = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    isSupported.value = !!SpeechRecognition
    return isSupported.value
  }

  const initialize = () => {
    if (!checkSupport()) {
      error.value = 'Speech recognition is not supported in this browser'
      return false
    }

    // Check if running on HTTPS or localhost
    const isSecureContext = window.isSecureContext || location.protocol === 'https:' || location.hostname === 'localhost'
    if (!isSecureContext) {
      error.value = 'Speech recognition requires HTTPS or localhost. Please use a secure connection.'
      return false
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    recognition = new SpeechRecognition()
    
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      isListening.value = true
      error.value = null
    }

    recognition.onend = () => {
      isListening.value = false
      if (onEndCallback) {
        onEndCallback()
      }
    }

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      isListening.value = false
      
      switch (event.error) {
        case 'network':
          console.error('Speech Recognition Network Error:', event)
          if (retryCount < maxRetries) {
            retryCount++
            error.value = `Network error (retry ${retryCount}/${maxRetries}): Retrying...`
            // Retry after a longer delay for network issues
            setTimeout(() => {
              if (recognition && !isListening.value) {
                try {
                  // Reinitialize recognition to ensure clean state
                  initialize()
                  recognition.start()
                } catch (err) {
                  console.error('Retry failed:', err)
                  error.value = 'Speech recognition service unavailable. Please check your internet connection and try the retry button.'
                }
              }
            }, 2000)
          } else {
            error.value = 'Network error: Speech recognition service unavailable. This may be due to browser limitations or network issues. Try using the retry button or refresh the page.'
            retryCount = 0
          }
          break
        case 'not-allowed':
          error.value = 'Microphone access denied. Please allow microphone permissions and try again'
          break
        case 'no-speech':
          error.value = 'No speech detected. Please try speaking again'
          // Auto-restart for no-speech errors
          setTimeout(() => {
            if (recognition && !isListening.value) {
              try {
                recognition.start()
              } catch (err) {
                error.value = 'Failed to restart speech recognition'
              }
            }
          }, 500)
          break
        case 'audio-capture':
          error.value = 'Microphone not found or not working. Please check your microphone'
          break
        case 'service-not-allowed':
          error.value = 'Speech recognition service not allowed. Please try again'
          break
        default:
          error.value = `Speech recognition error: ${event.error}`
      }
    }

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = ''
      let interimText = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          finalTranscript += result[0].transcript
        } else {
          interimText += result[0].transcript
        }
      }

      if (finalTranscript) {
        transcript.value += finalTranscript
        if (onResultCallback) {
          onResultCallback(transcript.value)
        }
      }
      interimTranscript.value = interimText
    }

    return true
  }

  const start = () => {
    if (!recognition && !initialize()) {
      return false
    }
    
    if (recognition && !isListening.value) {
      try {
        retryCount = 0 // Reset retry count on manual start
        error.value = null // Clear previous errors
        recognition.start()
        return true
      } catch (err) {
        error.value = 'Failed to start speech recognition'
        return false
      }
    }
    return false
  }

  const stop = () => {
    if (recognition && isListening.value) {
      recognition.stop()
    }
  }

  const clearTranscript = () => {
    transcript.value = ''
    interimTranscript.value = ''
  }

  const onResult = (callback: (transcript: string) => void) => {
    onResultCallback = callback
  }

  const onEnd = (callback: () => void) => {
    onEndCallback = callback
  }

  const retry = () => {
    retryCount = 0
    error.value = null
    return start()
  }

  const clearError = () => {
    error.value = null
  }

  onMounted(() => {
    checkSupport()
  })

  onUnmounted(() => {
    if (recognition) {
      recognition.abort()
    }
  })

  return {
    isSupported,
    isListening,
    transcript,
    interimTranscript,
    error,
    initialize,
    start,
    stop,
    clearTranscript,
    onResult,
    onEnd,
    retry,
    clearError
  }
}