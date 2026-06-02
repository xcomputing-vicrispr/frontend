<template>
  <div class="gw-result-container">
    <!-- Header -->
    <div class="result-header">
      <h1 class="result-title">Genome-Wide Analysis</h1>
      <p class="result-subtitle">Task: {{ hashCode }}</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading && !taskData" class="status-card loading-card">
      <div class="spinner"></div>
      <p>Loading task information...</p>
    </div>

    <!-- Not Found -->
    <div v-else-if="notFound" class="status-card error-card">
      <h2>Task Not Found</h2>
      <p>No genome-wide task found with this ID.</p>
      <router-link to="/genome-wide" class="back-link">← Submit New Task</router-link>
    </div>

    <!-- Task Info -->
    <div v-else-if="taskData" class="results-wrapper">
      <!-- Status Card -->
      <div :class="['status-card', statusCardClass]">
        <div class="status-header">
          <div class="status-info">
            <div :class="['status-badge-large', statusBadgeClass]">
              <span class="status-dot-large"></span>
              {{ taskData.state?.toUpperCase() }}
            </div>
            <p class="status-detail" v-if="taskData.current_phase && taskData.state === 'processing'">
              Phase: {{ formatPhase(taskData.current_phase) }}
            </p>
          </div>
          <div class="task-meta">
            <span class="meta-item">PAM: <strong>{{ taskData.pam }}</strong></span>
            <span class="meta-item">sgRNA: <strong>{{ taskData.sgrna_len }}bp</strong></span>
            <span class="meta-item">Mismatches: <strong>≥{{ taskData.hamming_distance }}</strong></span>
          </div>
        </div>

        <!-- Polling Indicator -->
        <div v-if="isPolling" class="polling-bar">
          <span class="polling-dot"></span>
          Auto-refreshing every 5 seconds...
        </div>
      </div>

      <!-- Progress Stepper (when processing) -->
      <div v-if="taskData.state === 'processing' || taskData.state === 'pending'" class="progress-card">
        <h3 class="section-title">Pipeline Progress</h3>
        <div class="stepper">
          <div v-for="(phase, idx) in phases" :key="phase.key" 
               :class="['step', getStepClass(phase.key)]">
            <div class="step-indicator">
              <div class="step-circle">
                <span v-if="isPhaseComplete(phase.key)">✓</span>
                <span v-else-if="isPhaseActive(phase.key)" class="step-spinner"></span>
                <span v-else>{{ idx + 1 }}</span>
              </div>
              <div v-if="idx < phases.length - 1" class="step-line"></div>
            </div>
            <div class="step-label">{{ phase.label }}</div>
          </div>
        </div>
      </div>

      <!-- Success: Download Section -->
      <div v-if="taskData.state === 'success'" class="success-card">
        <div class="success-banner">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
          <div>
            <h2>Task Completed Successfully!</h2>
            <p>{{ taskData.result_count }} sgRNA results found</p>
          </div>
        </div>

        <div class="download-section">
          <h3 class="section-title">Download Results</h3>
          <div class="file-list">
            <a :href="downloadUrl" class="file-card" target="_blank" rel="noopener">
              <div class="file-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                </svg>
              </div>
              <div class="file-info">
                <span class="file-name">gw_result_{{ hashCode?.slice(0, 12) }}.csv</span>
                <span class="file-desc">Genome-wide sgRNA analysis results (CSV)</span>
              </div>
              <div class="download-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
              </div>
            </a>
          </div>
        </div>
      </div>

      <!-- Failed State -->
      <div v-if="taskData.state === 'failed'" class="error-detail-card">
        <div class="error-banner">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="15" y1="9" x2="9" y2="15"></line>
            <line x1="9" y1="9" x2="15" y2="15"></line>
          </svg>
          <div>
            <h2>Task Failed</h2>
            <p v-if="taskData.log">{{ taskData.log }}</p>
            <p v-else>An unexpected error occurred during processing.</p>
          </div>
        </div>
        <router-link to="/genome-wide" class="retry-btn">← Try Again</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { getGWStatus, API_URL } from '../api/api'

const route = useRoute()
const hashCode = computed(() => route.params.hashCode as string)

const taskData = ref<any>(null)
const loading = ref(true)
const notFound = ref(false)

let pollTimer: ReturnType<typeof setInterval> | null = null

const TERMINAL_STATES = ['success', 'failed']

const phases = [
  { key: 'queued', label: 'Queued' },
  { key: 'building_faiss_index', label: 'Building Index' },
  { key: 'querying_faiss', label: 'Querying FAISS' },
  { key: 'filtering_candidates', label: 'Filtering' },
  { key: 'matching_genes', label: 'Matching Genes' },
  { key: 'sending_email', label: 'Sending Email' },
  { key: 'completed', label: 'Done' },
]

const phaseOrder = phases.map(p => p.key)

const currentPhaseIdx = computed(() => {
  if (!taskData.value?.current_phase) return -1
  return phaseOrder.indexOf(taskData.value.current_phase)
})

const isPhaseComplete = (key: string) => {
  const idx = phaseOrder.indexOf(key)
  if (taskData.value?.state === 'success') return true
  return idx < currentPhaseIdx.value
}

const isPhaseActive = (key: string) => {
  return phaseOrder.indexOf(key) === currentPhaseIdx.value && taskData.value?.state !== 'success'
}

const getStepClass = (key: string) => {
  if (isPhaseComplete(key)) return 'step-complete'
  if (isPhaseActive(key)) return 'step-active'
  return 'step-pending'
}

const isPolling = computed(() => {
  return taskData.value && !TERMINAL_STATES.includes(taskData.value.state)
})

const statusCardClass = computed(() => {
  if (!taskData.value) return ''
  if (taskData.value.state === 'success') return 'card-success'
  if (taskData.value.state === 'failed') return 'card-failed'
  return 'card-processing'
})

const statusBadgeClass = computed(() => {
  if (!taskData.value) return ''
  if (taskData.value.state === 'success') return 'badge-success'
  if (taskData.value.state === 'failed') return 'badge-failed'
  return 'badge-processing'
})

const downloadUrl = computed(() => {
  return `${API_URL}/gw/download/${hashCode.value}`
})

const formatPhase = (phase: string) => {
  const found = phases.find(p => p.key === phase)
  return found ? found.label : phase.replace(/_/g, ' ')
}

const formatTime = (ts: string) => {
  if (!ts) return '-'
  return new Date(ts).toLocaleString('vi-VN', {
    hour: '2-digit', minute: '2-digit',
    day: '2-digit', month: '2-digit', year: 'numeric'
  })
}

const fetchStatus = async () => {
  try {
    const data = await getGWStatus(hashCode.value)
    taskData.value = data
    notFound.value = false

    // Stop polling if terminal
    if (TERMINAL_STATES.includes(data.state)) {
      stopPolling()
    }
  } catch (e: any) {
    if (e?.response?.status === 404) {
      notFound.value = true
      stopPolling()
    }
  } finally {
    loading.value = false
  }
}

const startPolling = () => {
  stopPolling()
  pollTimer = setInterval(fetchStatus, 5000)
}

const stopPolling = () => {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

onMounted(async () => {
  await fetchStatus()
  if (isPolling.value) {
    startPolling()
  }
})

onUnmounted(() => {
  stopPolling()
})
</script>

<style scoped>
.gw-result-container {
  min-height: 100vh;
  background: #FEFAE0;
  padding: 40px 20px;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}

.result-header {
  text-align: center;
  margin-bottom: 40px;
}

.result-title {
  font-size: 36px;
  font-weight: 800;
  color: #283618;
  margin-bottom: 8px;
}

.result-subtitle {
  font-size: 14px;
  color: #606C38;
  font-family: 'JetBrains Mono', monospace;
  opacity: 0.7;
}

.results-wrapper {
  max-width: 800px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Status Card */
.status-card {
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(40, 54, 24, 0.08);
  border-left: 6px solid #e0e5e0;
}

.card-success { border-left-color: #2b8a3e; }
.card-failed { border-left-color: #c92a2a; }
.card-processing { border-left-color: #e67700; }

.loading-card {
  max-width: 500px;
  margin: 0 auto;
  text-align: center;
  color: #606C38;
}

.error-card {
  max-width: 500px;
  margin: 0 auto;
  text-align: center;
  border-left-color: #c92a2a;
}

.status-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.status-badge-large {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0.05em;
}

.badge-success { background: #d3f9d8; color: #2b8a3e; }
.badge-failed { background: #fff5f5; color: #c92a2a; }
.badge-processing { background: #fff9db; color: #e67700; }

.status-dot-large {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: currentColor;
}

.badge-processing .status-dot-large {
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

.status-detail {
  margin-top: 8px;
  font-size: 14px;
  color: #606C38;
  font-weight: 600;
}

.task-meta {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.meta-item {
  font-size: 13px;
  color: #6c757d;
  background: #f8f9fa;
  padding: 6px 12px;
  border-radius: 8px;
}

.meta-item strong {
  color: #283618;
}

.polling-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f1f3f5;
  font-size: 13px;
  color: #6c757d;
}

.polling-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #e67700;
  animation: pulse 1.5s ease-in-out infinite;
}

/* Progress Stepper */
.progress-card {
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(40, 54, 24, 0.08);
}

.section-title {
  font-size: 18px;
  font-weight: 700;
  color: #283618;
  margin: 0 0 24px;
}

.stepper {
  display: flex;
  align-items: flex-start;
  gap: 0;
  overflow-x: auto;
  padding-bottom: 8px;
}

.step {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  min-width: 80px;
}

.step-indicator {
  display: flex;
  align-items: center;
  width: 100%;
}

.step-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  flex-shrink: 0;
  transition: all 0.3s ease;
}

.step-line {
  flex: 1;
  height: 3px;
  background: #e0e5e0;
  transition: background 0.3s ease;
}

.step-complete .step-circle {
  background: #2b8a3e;
  color: white;
}
.step-complete .step-line {
  background: #2b8a3e;
}

.step-active .step-circle {
  background: #e67700;
  color: white;
  box-shadow: 0 0 0 4px rgba(230, 119, 0, 0.2);
}

.step-pending .step-circle {
  background: #f1f3f5;
  color: #adb5bd;
}

.step-label {
  margin-top: 10px;
  font-size: 11px;
  font-weight: 600;
  color: #6c757d;
  text-align: center;
  white-space: nowrap;
}

.step-active .step-label { color: #e67700; }
.step-complete .step-label { color: #2b8a3e; }

.step-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Success Card */
.success-card {
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(40, 54, 24, 0.08);
}

.success-banner {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px 24px;
  background: linear-gradient(135deg, #d3f9d8 0%, #b2f2bb 100%);
  border-radius: 16px;
  margin-bottom: 30px;
  color: #2b8a3e;
}

.success-banner h2 {
  margin: 0 0 4px;
  font-size: 22px;
  font-weight: 800;
}

.success-banner p {
  margin: 0;
  font-size: 14px;
  opacity: 0.8;
}

.download-section {
  margin-bottom: 20px;
}

.file-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.file-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 24px;
  background: #f8f9fa;
  border: 2px solid #e9ecef;
  border-radius: 14px;
  text-decoration: none;
  color: inherit;
  transition: all 0.2s ease;
  cursor: pointer;
}

.file-card:hover {
  border-color: #BC6C25;
  background: #fff;
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(188, 108, 37, 0.12);
}

.file-icon {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #BC6C25 0%, #DDA15E 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.file-info {
  flex: 1;
}

.file-name {
  display: block;
  font-size: 15px;
  font-weight: 700;
  color: #283618;
  margin-bottom: 4px;
}

.file-desc {
  font-size: 13px;
  color: #6c757d;
}

.download-icon {
  color: #BC6C25;
  opacity: 0.6;
  transition: opacity 0.2s;
}

.file-card:hover .download-icon {
  opacity: 1;
}

.time-info {
  font-size: 13px;
  color: #6c757d;
  padding-top: 16px;
  border-top: 1px solid #f1f3f5;
}

/* Error Card */
.error-detail-card {
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(40, 54, 24, 0.08);
  max-width: 800px;
  margin: 0 auto;
}

.error-banner {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px 24px;
  background: #fff5f5;
  border-radius: 16px;
  margin-bottom: 20px;
  color: #c92a2a;
}

.error-banner h2 {
  margin: 0 0 4px;
  font-size: 22px;
  font-weight: 800;
}

.error-banner p {
  margin: 0;
  font-size: 14px;
  word-break: break-word;
}

.status-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.back-link, .retry-btn {
  display: inline-block;
  padding: 12px 24px;
  background: #BC6C25;
  color: white;
  text-decoration: none;
  border-radius: 12px;
  font-weight: 700;
  transition: all 0.2s ease;
}

.back-link:hover, .retry-btn:hover {
  background: #DDA15E;
  transform: translateY(-1px);
}

/* Spinner */
.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e0e5e0;
  border-top: 4px solid #BC6C25;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 16px;
}

.optional-tag {
  font-weight: 400;
  color: #6c757d;
  font-size: 12px;
}

@media (max-width: 640px) {
  .status-header { flex-direction: column; align-items: flex-start; }
  .task-meta { flex-direction: column; }
  .result-title { font-size: 28px; }
  .stepper { gap: 4px; }
  .step { min-width: 60px; }
}
</style>
