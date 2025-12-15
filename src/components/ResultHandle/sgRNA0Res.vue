<template>
  <div class="flex items-center justify-center min-h-screen bg-gray-50">
    <div class="max-w-md w-full bg-white shadow-md rounded-lg p-6">
      
      <h2 class="text-xl font-semibold text-gray-800 mb-4">
        Not found any results. Please check again your request.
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
        <span class="text-sm font-semibold text-gray-700">Log:</span>
        <span class="text-sm text-green-600 font-semibold">{{ log || 'N/A' }}</span>
      </div>

      <!-- CHỈ HIỂN THỊ 4 TRƯỜNG ĐÃ LỌC -->
      <div class="mt-4">
        <div class="text-sm text-green-600 font-semibold space-y-1 mt-1">
          <div>Name: {{ filteredMetadata.name || 'N/A' }}</div>
          <div>Spec: {{ filteredMetadata.spec || 'N/A' }}</div>
          <div>PAM: {{ filteredMetadata.pam || 'N/A' }}</div>
          <div>sgRNA Length: {{ filteredMetadata.sgRNA_len || 'N/A' }}</div>
        </div>
      </div>

      <div class="space-y-2 mt-6 mb-4">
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
import { computed } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps<{
  status: string
  log: string
  idNamefile: string
  metadata: Record<string, any>
}>()

const router = useRouter()

// LỌC metadata chỉ lấy 4 trường
const filteredMetadata = computed(() => ({
  name: props.metadata?.name,
  spec: props.metadata?.spec,
  pam: props.metadata?.pam,
  sgRNA_len: props.metadata?.sgRNA_len
}))

const reloadPage = () => {
  window.location.reload()
}

const goBack = () => {
  router.push({ name: 'home' })
}
</script>
