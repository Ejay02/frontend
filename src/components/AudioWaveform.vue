<template>
  <div class="audio-waveform">
    <!-- Audio Level Indicator -->
    <div class="audio-level-container">
      <div class="audio-level-label">Mic Level</div>
      <div class="audio-level-bar">
        <div 
          class="audio-level-fill"
          :style="{ width: `${audioLevel}%` }"
          :class="{
            'level-low': audioLevel < 30,
            'level-medium': audioLevel >= 30 && audioLevel < 70,
            'level-high': audioLevel >= 70
          }"
          v-motion
          :initial="{ width: '0%' }"
          :animate="{ width: `${audioLevel}%` }"
          :transition="{ duration: 0.1, ease: 'easeOut' }"
        ></div>
      </div>
      <div class="audio-level-value">{{ audioLevel }}%</div>
    </div>

    <!-- Enhanced Waveform Visualization -->
    <div class="waveform-container">
      <div class="waveform-bars">
        <div 
          v-for="(bar, index) in waveformData" 
          :key="index"
          class="waveform-bar"
          :class="{ 'active': isRecording }"
          v-motion
          :initial="{ height: '2%', scaleY: 0.8, opacity: 0.5 }"
          :animate="{ 
            height: `${Math.max(bar, 2)}%`,
            scaleY: isRecording ? [0.8, 1.2, 1] : 0.8,
            opacity: isRecording ? 1 : 0.5
          }"
          :transition="{ 
            duration: 0.15,
            delay: index * 0.01,
            ease: 'easeOut',
            repeat: isRecording ? Infinity : 0,
            repeatType: 'reverse',
            repeatDelay: 0.1
          }"
        ></div>
      </div>
      
      <!-- Pulse Ring Animation -->
      <div v-if="isRecording" class="pulse-ring-container">
        <div 
          v-for="ring in 3" 
          :key="ring"
          class="pulse-ring"
          v-motion
          :initial="{ scale: 0, opacity: 0.8 }"
          :animate="{ scale: [0, 2], opacity: [0.8, 0] }"
          :transition="{ 
            duration: 2,
            delay: ring * 0.6,
            repeat: Infinity,
            ease: 'easeOut'
          }"
        ></div>
      </div>
    </div>

    <!-- Recording Status with Animation -->
    <div class="recording-status" :class="{ 'recording': isRecording }">
      <div 
        class="status-indicator"
        v-motion
        :initial="{ scale: 1 }"
        :animate="{ scale: isRecording ? [1, 1.3, 1] : 1 }"
        :transition="{ duration: 1, repeat: isRecording ? Infinity : 0 }"
      ></div>
      <span 
        v-motion
        :initial="{ opacity: 0.7 }"
        :animate="{ opacity: isRecording ? [0.7, 1, 0.7] : 0.7 }"
        :transition="{ duration: 1.5, repeat: isRecording ? Infinity : 0 }"
      >
        {{ isRecording ? 'Recording...' : 'Ready' }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAudioVisualization } from '../composables/useAudioVisualization';



const {
  isRecording,
  audioLevel,
  waveformData,
  startVisualization,
  stopVisualization
} = useAudioVisualization()

// Expose methods to parent component
defineExpose({
  startVisualization,
  stopVisualization
})
</script>

<style scoped>
.audio-waveform {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  padding: 20px;
  color: white;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;
}

.audio-level-container {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.audio-level-label {
  font-size: 14px;
  font-weight: 500;
  min-width: 70px;
}

.audio-level-bar {
  flex: 1;
  height: 8px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  overflow: hidden;
  position: relative;
}

.audio-level-fill {
  height: 100%;
  border-radius: 4px;
  background: linear-gradient(90deg, #4ade80, #22c55e);
}

.level-medium {
  background: linear-gradient(90deg, #fbbf24, #f59e0b) !important;
}

.level-high {
  background: linear-gradient(90deg, #ef4444, #dc2626) !important;
}

.audio-level-value {
  font-size: 12px;
  font-weight: 600;
  min-width: 40px;
  text-align: right;
}

.waveform-container {
  margin-bottom: 20px;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}

.waveform-bars {
  display: flex;
  align-items: end;
  justify-content: center;
  height: 80px;
  gap: 2px;
  z-index: 2;
}

.waveform-bar {
  width: 4px;
  background: linear-gradient(to top, #60a5fa, #3b82f6);
  border-radius: 2px;
  box-shadow: 0 0 8px rgba(96, 165, 250, 0.3);
}

.waveform-bar.active {
  box-shadow: 0 0 12px rgba(96, 165, 250, 0.6);
}

.pulse-ring-container {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 1;
}

.pulse-ring {
  position: absolute;
  width: 20px;
  height: 20px;
  border: 2px solid rgba(96, 165, 250, 0.4);
  border-radius: 50%;
  top: -10px;
  left: -10px;
}

.recording-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #6b7280;
  transition: background-color 0.3s ease;
}

.recording .status-indicator {
  background: #ef4444;
  box-shadow: 0 0 8px rgba(239, 68, 68, 0.6);
}

/* Responsive design */
@media (max-width: 640px) {
  .audio-waveform {
    padding: 16px;
  }
  
  .waveform-bars {
    height: 60px;
  }
  
  .waveform-bar {
    width: 3px;
  }
}
</style>