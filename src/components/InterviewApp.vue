<template>
  <div class="min-h-screen bg-white relative overflow-hidden">
    <!-- Header -->
    <div class="relative z-10 max-w-6xl mx-auto p-6">
      <div class="text-center mb-12">
        <h1 class="text-5xl font-bold text-gray-800 mb-4">AI Interview Assistant</h1>
        <p class="text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed">
          Master your interview skills with AI-powered questions and real-time feedback
        </p>
      </div>

      <!-- Configuration Form -->
      <div v-if="!interviewStarted" class="max-w-4xl mx-auto cursor-pointer">
        <div class="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
          <div class="flex items-center mb-8">
            <div class="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center mr-4">
              <i class="fa-solid fa-user-gear text-purple-600"></i>
            </div>
            <h2 class="text-2xl font-semibold text-gray-800">Interview Setup</h2>
          </div>

          <form @submit.prevent="startInterview" class="space-y-8">
            <!-- First Row: Full Name and Job Title with better positioning -->

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <div class="space-y-3">
                <label class="block text-sm font-medium text-gray-800 mb-2">Full Name</label>
                <input
                  v-model="config.name"
                  type="text"
                  required
                  class="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-transparent text-gray-800 placeholder-gray-400 transition-all duration-200 text-base"
                  placeholder="Enter your full name"
                />
              </div>
              <div class="space-y-3">
                <label class="block text-sm font-medium text-gray-800 mb-2">Job Title</label>
                <input
                  v-model="config.jobTitle"
                  type="text"
                  required
                  class="w-full px-2 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-transparent text-gray-800 placeholder-gray-400 transition-all duration-200 text-base"
                  placeholder="e.g., Software Engineer"
                />
              </div>
            </div>
            <!-- Second Row: Difficulty Level and Question Types with proper spacing -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <div class="space-y-3">
                <label class="block text-sm font-medium text-gray-800 mb-2">Difficulty Level</label>
                <div class="relative">
                  <select
                    v-model="config.difficulty"
                    class="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-transparent text-gray-800 transition-all duration-200 appearance-none cursor-pointer text-base"
                  >
                    <option value="" disabled class="text-gray-400">Select difficulty level</option>
                    <option value="beginner" class="text-gray-800">🌱 Beginner</option>
                    <option value="intermediate" class="text-gray-800">⚡ Intermediate</option>
                    <option value="advanced" class="text-gray-800">🚀 Advanced</option>
                  </select>
                  <div
                    class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none"
                  >
                    <svg
                      class="w-5 h-5 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M19 9l-7 7-7-7"
                      ></path>
                    </svg>
                  </div>
                </div>
              </div>
              <div class="space-y-3">
                <label class="block text-sm font-medium text-gray-800 mb-2">Question Types</label>
                <div class="bg-gray-50 border border-gray-200 rounded-xl p-4">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label class="inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        value="technical"
                        v-model="config.questionTypes"
                        class="rounded border-gray-300 text-gray-800 focus:ring-gray-300 focus:ring-2"
                      />
                      <span class="ml-3 text-sm text-gray-800 font-medium">💻 Technical</span>
                    </label>
                    <label class="inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        value="behavioral"
                        v-model="config.questionTypes"
                        class="rounded border-gray-300 text-gray-800 focus:ring-gray-300 focus:ring-2"
                      />
                      <span class="ml-3 text-sm text-gray-800 font-medium">🧠 Behavioral</span>
                    </label>
                    <label class="inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        value="situational"
                        v-model="config.questionTypes"
                        class="rounded border-gray-300 text-gray-800 focus:ring-gray-300 focus:ring-2"
                      />
                      <span class="ml-3 text-sm text-gray-800 font-medium">🎯 Situational</span>
                    </label>
                    <label class="inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        value="problem-solving"
                        v-model="config.questionTypes"
                        class="rounded border-gray-300 text-gray-800 focus:ring-gray-300 focus:ring-2"
                      />
                      <span class="ml-3 text-sm text-gray-800 font-medium">🔧 Problem Solving</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div class="pt-4">
              <button
                type="submit"
                class="w-full bg-gray-800 text-white py-4 px-6 rounded-xl hover:bg-gray-700 transition-all duration-200 font-medium text-lg shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                :disabled="
                  !config.name ||
                  !config.jobTitle ||
                  !config.difficulty ||
                  config.questionTypes.length === 0 ||
                  isStartingInterview
                "
              >
                {{
                  isStartingInterview ? '⏳ Starting Interview...' : '🚀 Start Interview Journey'
                }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Interview Interface with proper visibility -->
      <div v-if="interviewStarted" class="space-y-6">
        <!-- Progress Bar (only show during actual interview) -->
        <div
          v-if="!isGreetingPhase"
          class="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
        >
          <div class="flex justify-between items-center mb-4">
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 bg-gray-800 rounded-xl flex items-center justify-center">
                <svg
                  class="w-5 h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  ></path>
                </svg>
              </div>
              <span class="text-lg font-bold text-gray-800">Interview Progress</span>
            </div>
            <div class="bg-gray-100 px-4 py-2 rounded-xl">
              <span class="text-gray-800 font-mono text-lg"
                >{{ currentQuestionIndex }} / {{ totalQuestions }}</span
              >
            </div>
          </div>
          <div class="relative">
            <div class="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                class="bg-gray-800 h-3 rounded-full transition-all duration-1000 ease-out"
                :style="{ width: `${(currentQuestionIndex / totalQuestions) * 100}%` }"
              ></div>
            </div>
          </div>
        </div>

        <!-- Current Question or Greeting -->
        <div class="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
          <div class="flex items-center mb-6">
            <div class="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center mr-4">
              <svg
                v-if="isGreetingPhase"
                class="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
                ></path>
              </svg>
              <svg
                v-else
                class="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                ></path>
              </svg>
            </div>
            <h3 class="text-2xl font-bold text-gray-800">
              {{ isGreetingPhase ? 'Welcome Message' : 'Current Question' }}
            </h3>
          </div>

          <div class="bg-gray-50 border border-gray-200 rounded-2xl p-6 mb-8">
            <p class="text-gray-800 text-xl leading-relaxed font-medium">{{ currentQuestion }}</p>
          </div>

          <!-- Voice Controls -->
          <div class="flex flex-wrap gap-4">
            <button
              @click="toggleRecording"
              :disabled="!speechRecognition.isSupported.value || isTogglingRecording"
              :class="[
                'px-6 py-3 rounded-xl font-medium text-base transition-all duration-200 shadow-sm hover:shadow-md',
                isRecording
                  ? 'bg-red-500 text-white hover:bg-red-600'
                  : speechRecognition.isSupported.value && !isTogglingRecording
                    ? 'bg-gray-800 text-white hover:bg-gray-700'
                    : 'bg-gray-400 text-gray-200 cursor-not-allowed',
              ]"
            >
              {{
                !speechRecognition.isSupported.value
                  ? '🚫 Speech Recognition Not Supported'
                  : isTogglingRecording
                    ? '⏳ Processing...'
                    : isRecording
                      ? '⏹️ Stop Recording'
                      : '🎤 Start Recording'
              }}
            </button>

            <button
              @click="speakQuestion"
              class="px-6 py-3 bg-gray-800 text-white rounded-xl hover:bg-gray-700 transition-all duration-200 font-medium text-base shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              :disabled="
                !textToSpeech.isSupported.value || textToSpeech.isSpeaking.value || isSpeaking
              "
            >
              <span class="flex items-center space-x-2">
                <svg
                  class="w-5 h-5"
                  :class="{ 'animate-pulse': textToSpeech.isSpeaking.value || isSpeaking }"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M9 12a1 1 0 01-1-1V9a1 1 0 011-1h1a1 1 0 011 1v2a1 1 0 01-1 1H9z"
                  ></path>
                </svg>
                <span>{{
                  textToSpeech.isSpeaking.value || isSpeaking ? 'Speaking...' : '🔊 Read Question'
                }}</span>
              </span>
            </button>

            <button
              @click="nextQuestion"
              class="px-6 py-3 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-all duration-200 font-medium text-base shadow-sm hover:shadow-md"
            >
              ⏭️ Next Question
            </button>
          </div>
        </div>

        <!-- Audio Waveform -->
        <div v-if="isRecording" class="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <div class="flex items-center mb-4">
            <div class="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center mr-3">
              <div class="w-3 h-3 bg-white rounded-full animate-pulse"></div>
            </div>
            <h4 class="text-lg font-semibold text-gray-800">Recording in Progress</h4>
          </div>
          <AudioWaveform :is-recording="isRecording" />
        </div>

        <!-- Speech Recognition Error Display -->
        <div
          v-if="speechRecognition.error.value"
          class="bg-red-50 border border-red-200 rounded-2xl p-6 shadow-sm"
        >
          <div class="flex items-center mb-4">
            <div class="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center mr-3">
              <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                ></path>
              </svg>
            </div>
            <h4 class="text-lg font-semibold text-red-800">Speech Recognition Error</h4>
          </div>
          <p class="text-red-700 mb-4">{{ speechRecognition.error.value }}</p>
          <div class="flex gap-3">
            <button
              @click="speechRecognition.retry()"
              class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              🔄 Retry
            </button>
            <button
              @click="speechRecognition.clearError()"
              class="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>

        <!-- Interview Summary -->
        <div
          v-if="interviewCompleted"
          class="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm"
        >
          <div class="text-center">
            <div
              class="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-6"
            >
              <svg
                class="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                ></path>
              </svg>
            </div>
            <h3 class="text-2xl font-bold text-gray-800 mb-4">Interview Completed!</h3>
            <p class="text-gray-500 mb-6">Great job completing your interview practice session.</p>
            <button
              @click="resetInterview"
              class="bg-gray-800 text-white px-8 py-3 rounded-xl hover:bg-gray-700 transition-all duration-200 font-medium"
            >
              🔄 Start New Interview
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watchEffect } from 'vue'
import { useSpeechRecognition } from '../composables/useSpeechRecognition'
import { useTextToSpeech } from '../composables/useTextToSpeech'

import AudioWaveform from './AudioWaveform.vue'
import { usePDFGenerator } from '../composables/usePDFGenerator'

const API_BASE = `${import.meta.env.VITE_APP_API_BASE_URL}/api`


// Composables
const speechRecognition = useSpeechRecognition()
const textToSpeech = useTextToSpeech()

// State
const interviewStarted = ref(false)
const showResults = ref(false)
const currentQuestionIndex = ref(0)
const totalQuestions = ref(5)
const currentQuestion = ref('')
const currentAnswer = ref('')
const isRecording = ref(false)
const isGreetingPhase = ref(false)
const startTime = ref<Date | null>(null)
const endTime = ref<Date | null>(null)
const audioWaveformRef = ref<InstanceType<typeof AudioWaveform> | null>(null)

// Loading states for double-click prevention
const isStartingInterview = ref(false)
const isSpeaking = ref(false)
const isTogglingRecording = ref(false)

// Configuration
const config = reactive({
  name: '',
  jobTitle: '',
  difficulty: 'intermediate',
  questionTypes: ['technical', 'behavioral'],
})

// Transcript
interface TranscriptEntry {
  question: string
  answer: string
  feedback?: string
  timestamp: Date
}

const transcript = ref<TranscriptEntry[]>([])
const sessionId = ref('')

// Computed
const averageScore = computed(() => {
  // Mock calculation - in real app, this would come from AI evaluation
  return Math.floor(Math.random() * 30) + 70
})

const interviewCompleted = computed(() => {
  return showResults.value
})

const interviewDuration = computed(() => {
  if (!startTime.value || !endTime.value) return '0m'
  const diff = endTime.value.getTime() - startTime.value.getTime()
  const minutes = Math.floor(diff / 60000)
  return `${minutes}m`
})

const { generatePDF, generateQuickTranscript, isGenerating: isPDFGenerating } = usePDFGenerator()

// Methods
const startInterview = async () => {
  if (isStartingInterview.value) return // Prevent double-click

  try {
    isStartingInterview.value = true
    startTime.value = new Date()
    const response = await fetch(`${API_BASE}/interview/start`, {
      method: 'POST',
      mode: 'cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        candidateName: config.name,
        jobTitle: config.jobTitle,
        difficulty: config.difficulty,
        questionTypes: config.questionTypes,
      }),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    sessionId.value = data.interviewId

    // Handle greeting phase
    if (data.isGreeting) {
      currentQuestion.value = data.greeting.greeting
      isGreetingPhase.value = true
      currentQuestionIndex.value = 0
    } else {
      currentQuestion.value = data.firstQuestion.question
      isGreetingPhase.value = false
      currentQuestionIndex.value = 1
    }

    interviewStarted.value = true
    startTime.value = new Date()

    // Speak the greeting or first question
    setTimeout(() => {
      speakQuestion()
    }, 1000)
  } catch (error) {
    console.error('Failed to start interview:', error)
    alert('Failed to start interview. Please check your connection.')
  } finally {
    isStartingInterview.value = false
  }
}

const submitAnswer = async () => {
  if (!currentAnswer.value.trim() || !sessionId.value) return

  try {
    const response = await fetch(`${API_BASE}/interview/answer`, {
      method: 'POST',
      mode: 'cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        interviewId: sessionId.value,
        answer: currentAnswer.value,
        questionId: currentQuestion.value,
      }),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()

    // Handle greeting response
    if (data.isGreetingResponse) {
      isGreetingPhase.value = false
      currentQuestion.value = data.nextQuestion.question
      currentAnswer.value = ''
      currentQuestionIndex.value = 1

      // Speak first actual interview question
      setTimeout(() => {
        speakQuestion()
      }, 1000)
      return
    }

    // Add to transcript (only for actual interview questions, not greeting)
    if (!isGreetingPhase.value) {
      transcript.value.push({
        question: currentQuestion.value,
        answer: currentAnswer.value,
        feedback: data.feedback,
        timestamp: new Date(),
      })
    }

    // Get next question or end interview
    if (data.nextQuestion && !data.isComplete) {
      currentQuestion.value = data.nextQuestion.question
      currentAnswer.value = ''
      currentQuestionIndex.value++

      // Speak next question
      setTimeout(() => {
        speakQuestion()
      }, 1000)
    } else {
      endInterview()
    }
  } catch (error) {
    console.error('Failed to submit answer:', error)
    alert('Failed to submit answer. Please try again.')
  }
}

const endInterview = async () => {
  if (!sessionId.value) return

  try {
    await fetch(`${API_BASE}/interview/${sessionId.value}/end`, {
      method: 'POST',
      mode: 'cors',
      headers: { 'Content-Type': 'application/json' },
    })

    endTime.value = new Date()
    interviewStarted.value = false
    showResults.value = true
  } catch (error) {
    console.error('Failed to end interview:', error)
    // Still show results even if end request fails
    endTime.value = new Date()
    interviewStarted.value = false
    showResults.value = true
  }
}

const toggleRecording = () => {
  if (isTogglingRecording.value) return // Prevent double-click

  isTogglingRecording.value = true

  if (isRecording.value) {
    speechRecognition.stop()
  } else {
    currentAnswer.value = ''
    const started = speechRecognition.start()
    if (!started) {
      alert(
        'Speech recognition failed to start. Please check your microphone permissions and try again.',
      )
    }
  }

  // Reset toggle state after a short delay
  setTimeout(() => {
    isTogglingRecording.value = false
  }, 500)
}

const speakQuestion = () => {
  if (isSpeaking.value) return // Prevent double-click

  isSpeaking.value = true
  textToSpeech.speak(currentQuestion.value)

  // Reset speaking state when done
  setTimeout(() => {
    isSpeaking.value = false
  }, 3000) // Adjust timeout based on typical question length
}

const nextQuestion = async () => {
  // Skip current question without providing an answer
  if (currentQuestionIndex.value < totalQuestions.value) {
    // Submit empty answer to get next question
    currentAnswer.value = 'Skipped'
    await submitAnswer()
  } else {
    endInterview()
  }
}

const resetInterview = () => {
  startNewInterview()
}

const downloadTranscript = async () => {
  if (transcript.value.length === 0) {
    alert('No transcript available to download')
    return
  }

  const questions = transcript.value.map((entry, index) => ({
    question: entry.question,
    answer: entry.answer,
    timestamp: entry.timestamp.toISOString(),
  }))

  const success = await generateQuickTranscript(questions)
  if (success) {
    alert('Transcript downloaded successfully!')
  } else {
    alert('Failed to generate PDF. Please try again.')
  }
}

const downloadFullReport = async () => {
  if (transcript.value.length === 0) {
    alert('No interview data available')
    return
  }

  const questions = transcript.value.map((entry) => ({
    question: entry.question,
    answer: entry.answer,
    timestamp: entry.timestamp.toISOString(),
  }))

  const interviewDurationInMinutes = computed(() => {
    if (!startTime.value || !endTime.value) return 0
    const diff = endTime.value.getTime() - startTime.value.getTime()
    return Math.floor(diff / 60000)
  })

  const interviewData = {
    candidateName: config.name || 'Interview Candidate',
    position: config.jobTitle || 'Position Applied',
    date: new Date().toLocaleDateString(),
    duration: `${Math.floor(interviewDurationInMinutes.value / 60)}:${(interviewDurationInMinutes.value % 60).toString().padStart(2, '0')}`,
    questions,
    overallScore: Math.floor(Math.random() * 40) + 60, // Mock score for demo
    feedback:
      'The candidate demonstrated good communication skills and provided thoughtful responses to the questions. Areas for improvement include providing more specific examples and elaborating on technical concepts.',
  }

  const success = await generatePDF(interviewData)
  if (success) {
    alert('Full interview report downloaded successfully!')
  } else {
    alert('Failed to generate PDF report. Please try again.')
  }
}

const startNewInterview = () => {
  // Reset all state
  interviewStarted.value = false
  showResults.value = false
  currentQuestionIndex.value = 0
  currentQuestion.value = ''
  currentAnswer.value = ''
  transcript.value = []
  sessionId.value = ''
  startTime.value = null
  endTime.value = null

  // Reset config
  config.name = ''
  config.jobTitle = ''
  config.difficulty = 'intermediate'
  config.questionTypes = ['technical', 'behavioral']
}

// Watch for speech recognition results
speechRecognition.onResult((transcript: string) => {
  currentAnswer.value = transcript
})

speechRecognition.onEnd(() => {
  isRecording.value = false
})

// Sync isRecording with speechRecognition.isListening
watchEffect(() => {
  isRecording.value = speechRecognition.isListening.value
})

onMounted(() => {
  // Initialize speech recognition and text-to-speech
  speechRecognition.initialize()
  textToSpeech.initialize()

  // Check for speech recognition support
  if (!speechRecognition.isSupported.value) {
    console.warn('Speech recognition is not supported in this browser')
  }
})
</script>

<style scoped>
@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.animate-pulse {
  animation: pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

.interview-app {
  margin: 20px 0;
}

.download-section {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin: 20px 0;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.download-section h3 {
  margin: 0 0 15px 0;
  color: #374151;
  font-size: 18px;
}

.download-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.download-btn {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
}

.transcript-btn {
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: white;
}

.transcript-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #2563eb, #1e40af);
  transform: translateY(-2px);
}

.report-btn {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
}

.report-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #059669, #047857);
  transform: translateY(-2px);
}

.download-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

@media (max-width: 640px) {
  .download-buttons {
    flex-direction: column;
  }

  .download-btn {
    width: 100%;
  }
}
</style>
