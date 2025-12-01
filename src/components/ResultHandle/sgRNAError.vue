<template>
  <div class="flex items-center justify-center min-h-screen bg-gray-50">
    <div class="max-w-md w-full bg-white shadow-md rounded-lg p-6">
      
      <h2 class="text-xl font-semibold text-gray-800 mb-4">
        Processing Failed
      </h2>
      
      <div class="flex items-center justify-between">
        <span class="text-sm font-semibold text-gray-700">Task ID:</span>
        <span class="text-sm text-green-600 font-semibold">{{ idNamefile || 'N/A' }}</span>
      </div>

      <div class="flex items-center justify-between">
        <span class="text-sm font-semibold text-gray-700">Status:</span>
        <span class="text-sm text-green-600 font-semibold">{{ status || 'N/A' }}</span>
      </div>


      <div class="flex items-center justify-between">
        <span class="text-sm font-semibold text-gray-700">Error details:</span>
        <span class="text-sm text-green-600 font-semibold">{{ log || 'N/A' }}</span>
      </div>

      <div class="space-y-2 mb-4">
        <button
          @click="reloadPage"
          class="w-full bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 transition"
        >
          Reload
        </button>

        <button
          @click="goBack"
          class="w-full bg-gray-200 text-gray-700 py-2 px-4 rounded hover:bg-gray-300 transition"
        >
          Go Back
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const props = defineProps<{
  status: string
  log: string
  idNamefile: string
}>()

const router = useRouter()

const reloadPage = () => {
  // Reload trang hiện tại để thử lại
  window.location.reload()
}

const goBack = () => {
  router.push({ name: 'home' }) // Hoặc tên route phù hợp
}
</script>