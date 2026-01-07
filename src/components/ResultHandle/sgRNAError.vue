<template>
  <div class="error-container">
    <div class="error-card">
      
      <h2 class="error-title">
        Processing Failed
      </h2>
      
      <div class="info-section">
        <div class="info-row">
          <span class="info-label">Task ID:</span>
          <span class="info-value task-id">{{ idNamefile || 'N/A' }}</span>
        </div>

        <div class="info-row">
          <span class="info-label">Status:</span>
          <span class="info-value status-value">{{ status || 'N/A' }}</span>
        </div>

        <div class="info-row">
          <span class="info-label">Error details:</span>
          <span class="info-value error-details">{{ log || 'N/A' }}</span>
        </div>
      </div>

      <div class="button-group">
        <button
          @click="reloadPage"
          class="btn btn-reload"
        >
          Reload
        </button>

        <button
          @click="goBack"
          class="btn btn-back"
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
  window.location.reload()
}

const goBack = () => {
  router.push("/")
}
</script>

<style scoped>
.error-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background-color: #f9fafb;
  padding: 1rem;
}

.error-card {
  max-width: 500px;
  width: 100%;
  background-color: #ffffff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  padding: 1.5rem;
}

.error-title {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1.5rem;
  text-align: center;
}

.info-section {
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.info-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 1rem;
  gap: 1rem;
}

.info-row:last-child {
  margin-bottom: 0;
}

.info-label {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  flex-shrink: 0;
}

.info-value {
  font-size: 14px;
  font-weight: 600;
  text-align: right;
  word-break: break-word;
}

.info-value.task-id {
  color: #2563eb;
  font-family: 'Courier New', monospace;
}

.info-value.status-value {
  color: #dc2626;
}

.info-value.error-details {
  color: #ea580c;
  max-width: 250px;
  line-height: 1.4;
}

.button-group {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.btn {
  padding: 0.625rem 1rem;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-reload {
  background-color: #dda15e;
  color: #000000;
}

.btn-reload:hover {
  background-color: #cc8844;
  box-shadow: 0 2px 8px rgba(221, 161, 94, 0.3);
}

.btn-reload:active {
  background-color: #bb7733;
}

.btn-back {
  background-color: #e5e7eb;
  color: #374151;
  border: 1px solid #d1d5db;
}

.btn-back:hover {
  background-color: #d1d5db;
  border-color: #9ca3af;
}

.btn-back:active {
  background-color: #bfdbfe;
}

@media (max-width: 480px) {
  .error-card {
    padding: 1.25rem;
  }

  .error-title {
    font-size: 18px;
    margin-bottom: 1.25rem;
  }

  .info-section {
    margin-bottom: 1.5rem;
    padding-bottom: 1.25rem;
  }

  .info-row {
    flex-direction: column;
    gap: 0.5rem;
  }

  .info-label {
    font-size: 13px;
  }

  .info-value {
    font-size: 13px;
    text-align: left;
  }

  .btn {
    padding: 0.5rem;
    font-size: 13px;
  }
}
</style>