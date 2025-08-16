import { ref, onUnmounted, readonly } from 'vue'

export interface AudioVisualizationData {
  isRecording: boolean
  audioLevel: number
  frequencyData: Uint8Array
  waveformData: number[]
}

export function useAudioVisualization() {
  const isRecording = ref(false)
  const audioLevel = ref(0)
  const frequencyData = ref(new Uint8Array(128))
  const waveformData = ref<number[]>(new Array(50).fill(0))
  
  let mediaStream: MediaStream | null = null
  let audioContext: AudioContext | null = null
  let analyser: AnalyserNode | null = null
  let microphone: MediaStreamAudioSourceNode | null = null
  let animationFrame: number | null = null

  const initializeAudio = async (): Promise<boolean> => {
    try {
      // Request microphone access
      mediaStream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      })

      // Create audio context
      audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      
      // Create analyser node
      analyser = audioContext.createAnalyser()
      analyser.fftSize = 256
      analyser.smoothingTimeConstant = 0.8
      
      // Connect microphone to analyser
      microphone = audioContext.createMediaStreamSource(mediaStream)
      microphone.connect(analyser)
      
      return true
    } catch (error) {
      console.error('Failed to initialize audio:', error)
      return false
    }
  }

  const startVisualization = async (): Promise<boolean> => {
    if (!analyser) {
      const initialized = await initializeAudio()
      if (!initialized) return false
    }

    isRecording.value = true
    updateVisualization()
    return true
  }

  const stopVisualization = () => {
    isRecording.value = false
    
    if (animationFrame) {
      cancelAnimationFrame(animationFrame)
      animationFrame = null
    }
    
    // Reset visualization data
    audioLevel.value = 0
    frequencyData.value = new Uint8Array(128)
    waveformData.value = new Array(50).fill(0)
  }

  const updateVisualization = () => {
    if (!analyser || !isRecording.value) return

    const bufferLength = analyser.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)
    
    // Get frequency data
    analyser.getByteFrequencyData(dataArray)
    frequencyData.value = dataArray
    
    // Calculate audio level (0-100)
    const sum = dataArray.reduce((acc, value) => acc + value, 0)
    const average = sum / bufferLength
    audioLevel.value = Math.round((average / 255) * 100)
    
    // Generate waveform data for visualization
    const waveform: number[] = []
    const step = Math.floor(bufferLength / 50)
    
    for (let i = 0; i < 50; i++) {
      const index = i * step
      const value = dataArray[index] || 0
      waveform.push((value / 255) * 100)
    }
    
    waveformData.value = waveform
    
    // Continue animation
    animationFrame = requestAnimationFrame(updateVisualization)
  }

  const cleanup = () => {
    stopVisualization()
    
    if (microphone) {
      microphone.disconnect()
      microphone = null
    }
    
    if (audioContext) {
      audioContext.close()
      audioContext = null
    }
    
    if (mediaStream) {
      mediaStream.getTracks().forEach(track => track.stop())
      mediaStream = null
    }
    
    analyser = null
  }

  // Cleanup on component unmount
  onUnmounted(() => {
    cleanup()
  })

  return {
    isRecording: readonly(isRecording),
    audioLevel: readonly(audioLevel),
    frequencyData: readonly(frequencyData),
    waveformData: readonly(waveformData),
    startVisualization,
    stopVisualization,
    cleanup
  }
}