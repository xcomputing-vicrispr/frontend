<template>
  <div class="no-results-container">
    <div class="no-results-card">
      
      <h2 class="results-title">
        Not found any results. Please check again your request.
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
          <span class="info-label">Log:</span>
          <span class="info-value log-value">{{ log || 'N/A' }}</span>
        </div>
      </div>

      <!-- Metadata Section -->
      <div class="metadata-section">
        <h3 class="metadata-title">Request Parameters</h3>
        <div class="metadata-list">
          <div class="metadata-item">
            <span class="metadata-label">Name:</span>
            <span class="metadata-value">{{ filteredMetadata.name || 'N/A' }}</span>
          </div>
          <div class="metadata-item">
            <span class="metadata-label">Spec:</span>
            <span class="metadata-value">{{ filteredMetadata.spec || 'N/A' }}</span>
          </div>
          <div class="metadata-item">
            <span class="metadata-label">PAM:</span>
            <span class="metadata-value">{{ filteredMetadata.pam || 'N/A' }}</span>
          </div>
          <div class="metadata-item">
            <span class="metadata-label">sgRNA Length:</span>
            <span class="metadata-value">{{ filteredMetadata.sgRNA_len || 'N/A' }}</span>
          </div>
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
import { computed } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps<{
  status: string
  log: string
  idNamefile: string
  metadata: Record<string, any>
}>()

const router = useRouter()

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
  router.push("/")
}
</script>

<style scoped>
.no-results-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 90vh;
  background-color: #f9fafb;
  padding: 1rem;
}

.no-results-card {
  max-width: 500px;
  width: 100%;
  background-color: #ffffff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  padding: 1.5rem;
}

.results-title {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1.5rem;
  line-height: 1.5;
}

.info-section {
  margin-bottom: 1.75rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.info-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 0.875rem;
  gap: 1rem;
}

.info-row:last-child {
  margin-bottom: 0;
}

.info-label {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  flex-shrink: 0;
}

.info-value {
  font-size: 13px;
  font-weight: 600;
  text-align: right;
  word-break: break-word;
}

.info-value.task-id {
  color: #2563eb;
  font-family: 'Courier New', monospace;
}

.info-value.status-value {
  color: #ea580c;
}

.info-value.log-value {
  color: #7c2d12;
  max-width: 220px;
  line-height: 1.4;
}

/* Metadata Section */
.metadata-section {
  margin-bottom: 1.75rem;
  padding: 1rem;
  background-color: #fafafa;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
}

.metadata-title {
  font-size: 13px;
  font-weight: 700;
  color: #374151;
  margin-bottom: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.metadata-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.metadata-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.75rem;
}

.metadata-label {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  flex-shrink: 0;
}

.metadata-value {
  font-size: 12px;
  color: #1f2937;
  text-align: right;
  word-break: break-word;
  max-width: 280px;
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
  .no-results-card {
    padding: 1.25rem;
  }

  .results-title {
    font-size: 16px;
    margin-bottom: 1.25rem;
  }

  .info-section {
    margin-bottom: 1.25rem;
    padding-bottom: 1.25rem;
  }

  .info-row {
    flex-direction: column;
    gap: 0.5rem;
    margin-bottom: 0.75rem;
  }

  .info-label,
  .info-value {
    font-size: 12px;
  }

  .info-value.log-value,
  .metadata-value {
    max-width: 100%;
    text-align: left;
  }

  .metadata-section {
    margin-bottom: 1.25rem;
    padding: 0.75rem;
  }

  .metadata-title {
    font-size: 12px;
    margin-bottom: 0.5rem;
  }

  .metadata-item {
    gap: 0.5rem;
  }

  .metadata-label,
  .metadata-value {
    font-size: 11px;
  }

  .btn {
    padding: 0.5rem;
    font-size: 13px;
  }
}
</style>