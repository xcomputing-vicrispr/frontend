<template>
  <div class="flex items-center justify-center min-h-screen bg-gray-50">
    <div class="max-w-lg w-full bg-white shadow-lg rounded-lg p-8">
      <!-- Loading Spinner -->
      <div class="flex items-center justify-center mb-6">
        <div class="relative">
          <div class="w-20 h-20 border-4 border-blue-200 rounded-full"></div>
          <div class="w-20 h-20 border-4 border-blue-500 rounded-full animate-spin border-t-transparent absolute top-0 left-0"></div>
        </div>
      </div>

      <!-- Title -->
      <h2 class="text-2xl font-bold text-center text-gray-800 mb-2">
        Processing sgRNA Data
      </h2>
      <p class="text-center text-gray-600 mb-6">
        Please wait while we analyze your sequences...
      </p>

      <!-- Progress Info -->
      <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-semibold text-gray-700">Task ID:</span>
          <span class="text-sm text-blue-600 font-mono">{{ idnamefile || 'N/A' }}</span>
        </div>
        
        <div class="flex items-center justify-between">
          <span class="text-sm font-semibold text-gray-700">Status:</span>
          <span class="text-sm text-green-600 font-semibold">{{ status || 'N/A' }}</span>
        </div>


        <div class="flex items-center justify-between">
          <span class="text-sm font-semibold text-gray-700">Processing Log:</span>
          <span class="text-sm text-green-600 font-semibold">{{ log || 'N/A' }}</span>
        </div>
      </div>

      <!-- Auto Refresh Info -->
      <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div class="flex items-start">
          <div>
            <p class="text-sm text-gray-700">
              This page will automatically refresh every <strong>15 seconds</strong> to check for updates.
            </p>
            <p class="text-xs text-gray-600 mt-1">
              Next refresh in: <strong class="text-yellow-700">{{ countdown }}s</strong>
            </p>
          </div>
        </div>
      </div>

      <!-- Manual Refresh Button -->
      <button
        @click="refreshNow"
        class="w-full mt-4 bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 transition flex items-center justify-center"
      >
        Refresh Now
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps<{
  idnamefile: string
  status: string
  log: string
}>()

const countdown = ref(15)
let intervalId: number | null = null
let countdownId: number | null = null

const refreshNow = () => {
  window.location.reload()
}

const startCountdown = () => {
  countdown.value = 15
  countdownId = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      countdown.value = 15
    }
  }, 1000)
}

onMounted(() => {
  // Auto refresh every 15 seconds
  intervalId = setInterval(() => {
    refreshNow()
  }, 15000)
  
  // Start countdown
  startCountdown()
})

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId)
  if (countdownId) clearInterval(countdownId)
})
</script>

<style scoped>
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
</style>