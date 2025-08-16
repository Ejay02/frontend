import { ref, onMounted } from 'vue'

export interface SpeechOptions {
  rate?: number
  pitch?: number
  volume?: number
  voice?: SpeechSynthesisVoice
  lang?: string
}

export function useTextToSpeech() {
  const isSupported = ref(false)
  const isSpeaking = ref(false)
  const voices = ref<SpeechSynthesisVoice[]>([])
  const selectedVoice = ref<SpeechSynthesisVoice | null>(null)
  const error = ref<string | null>(null)

  let currentUtterance: SpeechSynthesisUtterance | null = null

  const checkSupport = () => {
    isSupported.value = 'speechSynthesis' in window
    return isSupported.value
  }

  const loadVoices = () => {
    if (!checkSupport()) return
    
    const availableVoices = speechSynthesis.getVoices()
    voices.value = availableVoices
    
    // Select a default English voice
    const englishVoice = availableVoices.find(voice => 
      voice.lang.startsWith('en') && voice.name.includes('Google')
    ) || availableVoices.find(voice => voice.lang.startsWith('en'))
    
    if (englishVoice) {
      selectedVoice.value = englishVoice
    }
  }

  const initialize = () => {
    checkSupport()
    loadVoices()
    
    // Load voices when they become available
    if (speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = loadVoices
    }
    
    return isSupported.value
  }

  const speak = (text: string, options: SpeechOptions = {}) => {
    if (!checkSupport()) {
      error.value = 'Text-to-speech is not supported in this browser'
      return false
    }

    if (isSpeaking.value) {
      stop()
    }

    currentUtterance = new SpeechSynthesisUtterance(text)
    
    // Apply options
    currentUtterance.rate = options.rate || 1
    currentUtterance.pitch = options.pitch || 1
    currentUtterance.volume = options.volume || 1
    currentUtterance.voice = options.voice || selectedVoice.value
    currentUtterance.lang = options.lang || 'en-US'

    currentUtterance.onstart = () => {
      isSpeaking.value = true
      error.value = null
    }

    currentUtterance.onend = () => {
      isSpeaking.value = false
      currentUtterance = null
    }

    currentUtterance.onerror = (event) => {
      error.value = `Speech synthesis error: ${event.error}`
      isSpeaking.value = false
      currentUtterance = null
    }

    try {
      speechSynthesis.speak(currentUtterance)
      return true
    } catch (err) {
      error.value = 'Failed to start speech synthesis'
      return false
    }
  }

  const stop = () => {
    if (isSpeaking.value) {
      speechSynthesis.cancel()
      isSpeaking.value = false
      currentUtterance = null
    }
  }

  const pause = () => {
    if (isSpeaking.value) {
      speechSynthesis.pause()
    }
  }

  const resume = () => {
    if (speechSynthesis.paused) {
      speechSynthesis.resume()
    }
  }

  const setVoice = (voice: SpeechSynthesisVoice) => {
    selectedVoice.value = voice
  }

  onMounted(() => {
    initialize()
  })

  return {
    isSupported,
    isSpeaking,
    voices,
    selectedVoice,
    error,
    initialize,
    speak,
    stop,
    pause,
    resume,
    setVoice
  }
}