<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { getGenomeStatus } from '../api/api';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../utils/globalVar';
import { toast } from 'vue3-toastify';

const router = useRouter();
const auth = useAuthStore();

const genomeName = ref('');
const userId = ref<number>(0);
const userIdInput = ref<number | string>('');
const pollingIntervalId = ref<NodeJS.Timeout | null>(null);
const isPolling = ref(false);
const hasSubmitted = ref(false);

// Status data
const genomeName_input = ref('');
const currentStatus = ref<string>('');
const currentLog = ref<string>('');
const gwState = ref<string>('');
const getInitialStartTime = () => new Date();
const startTime = ref(getInitialStartTime());
const elapsedSeconds = ref(0);

// UI states
const isLoading = ref(false);
const errorMessage = ref('');
const isGenomeReady = computed(() => currentStatus.value === 'success' || currentStatus.value === 'successful');

interface GenomeStatusResponse {
  status: string;
  log: string;
  gw_state: string;
  gname: string;
  owner_id: number;
  task_queue_id?: string;
}

const getStatusColor = (status: string): string => {
  switch (status) {
    case 'successful':
    case 'success':
      return '#2ecc71';
    case 'processing':
    case 'pending':
      return '#f39c12';
    case 'bowtie_indexing':
    case 'calculating-index_processing':
      return '#3498db';
    case 'failed':
    case 'no_result':
      return '#e74c3c';
    case 'not_found':
      return '#95a5a6';
    default:
      return '#34495e';
  }
};

// Get human-readable status
const getStatusLabel = (status: string): string => {
  const statusMap: Record<string, string> = {
    'successful': 'Ready',
    'success': 'Ready',
    'pending': 'Pending',
    'processing': 'Processing',
    'bowtie_indexing': 'Bowtie indexing',
    'calculating-index_processing': 'Bowtie indexing',
    'failed': 'Failed',
    'no_result': 'No Result',
    'not_found': 'Genome Not Found',
    'unknown': 'Unknown Status'
  };
  return statusMap[status] || `❓ ${status}`;
};

const handleStartTracking = async () => {
  if (!genomeName_input.value.trim()) {
    toast.error('Vui lòng nhập tên genome');
    return;
  }

  // Get user ID from input or from auth store  
  let uid = null;
  if (userIdInput.value) {
    uid = parseInt(String(userIdInput.value), 10);
  } else if (userId.value) {
    uid = userId.value;
  } else {
    uid = 0; // Default user ID
  }

  if (isNaN(uid)) {
    toast.error('User ID not valid.');
    return;
  }

  userId.value = uid;
  genomeName.value = genomeName_input.value.trim();
  hasSubmitted.value = true;
  startTime.value = new Date();
  elapsedSeconds.value = 0;
  currentStatus.value = '';
  currentLog.value = '';
  gwState.value = '';
  errorMessage.value = '';

  // Fetch status immediately
  await fetchGenomeStatus();

  // Then start polling
  startPolling();
};

const fetchGenomeStatus = async () => {
  if (!genomeName.value) return;

  try {
    isLoading.value = true;
    const response: GenomeStatusResponse = await getGenomeStatus(genomeName.value, userId.value);
    
    currentStatus.value = response.status;
    currentLog.value = response.log;
    gwState.value = response.gw_state;
    errorMessage.value = '';

    if (response.status === 'not_found') {
      errorMessage.value = 'Genome not found. Please check the genome name and try again.';
    }
  } catch (error: any) {
    console.error('Error fetching genome status:', error);
    errorMessage.value = `Error: ${error.message}`;
    currentStatus.value = 'error';
  } finally {
    isLoading.value = false;
  }
};

const startPolling = () => {
  if (isPolling.value) return;
  
  isPolling.value = true;
  
  pollingIntervalId.value = setInterval(() => {
    const now = new Date();
    elapsedSeconds.value = Math.floor((now.getTime() - startTime.value.getTime()) / 1000);
    
    // Stop polling if status is successful or failed
    if (isGenomeReady.value || currentStatus.value === 'failed' || currentStatus.value === 'no_result') {
      stopPolling();
      return;
    }

    fetchGenomeStatus();
  }, 5000); // Poll every 5 seconds
};

const stopPolling = () => {
  if (pollingIntervalId.value) {
    clearInterval(pollingIntervalId.value);
    pollingIntervalId.value = null;
  }
  isPolling.value = false;
};

const handleRetry = () => {
  currentStatus.value = '';
  currentLog.value = '';
  gwState.value = '';
  errorMessage.value = '';
  hasSubmitted.value = false;
  genomeName.value = '';
  genomeName_input.value = '';
  stopPolling();
};

const handleBackToGeneEntry = () => {
  router.push({ name: 'lookup' });
};

const handleCopyLink = () => {
  const link = window.location.href;
  navigator.clipboard.writeText(link);
  toast.success('Link has been copied!');
};

const formatTime = (seconds: number): string => {
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes}m ${secs}s`;
};

onMounted(() => {
  userId.value = auth.userId || 0;
});

onUnmounted(() => {
  stopPolling();
});
</script>

<template>
  <div class="tracker-container">
    <div class="tracker-header">
      <h1 class="tracker-title">Genome Tracking</h1>
      <p class="tracker-subtitle">Enter genome name to view processing status</p>
    </div>

    <div class="tracker-card">
      <!-- Input Section -->
      <div v-if="!hasSubmitted" class="input-section">
        <div class="input-group">
          <label class="input-label">Genome Name</label>
          <div class="input-wrapper">
            <input
              v-model="genomeName_input"
              class="tracker-input"
              placeholder="Enter genome name"
              @keyup.enter="handleStartTracking"
            />
            <button @click="handleStartTracking" class="search-btn">
              Theo dõi
            </button>
          </div>
          <p class="input-hint">
            Paste your Job ID here to track the status of your genome processing.
          </p>
        </div>
      </div>

      <!-- Status Display Section -->
      <div v-else class="status-section">
        <!-- Genome Info -->
        <div class="genome-info">
          <div class="info-item">
            <span class="info-label">Genome ID:</span>
            <span class="info-value">{{ genomeName }}</span>
          </div>
        </div>

        <!-- Status Badge -->
        <div class="status-badge-container">
          <div
            class="status-badge"
            :style="{ backgroundColor: getStatusColor(currentStatus) }"
          >
            {{ getStatusLabel(currentStatus) }}
          </div>

          <!-- Loading indicator while processing -->
          <div v-if="isPolling && !isGenomeReady" class="loading-dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>

        <!-- Log Message -->
        <div v-if="currentLog" class="log-section">
          <div class="log-header">Log:</div>
          <div class="log-content">
            {{ currentLog }}
          </div>
        </div>

        <!-- Error Message -->
        <div v-if="errorMessage" class="error-section">
          <div class="error-header">Error:</div>
          <div class="error-content">
            {{ errorMessage }}
          </div>
        </div>

        <!-- GW State Info -->
        <div v-if="gwState" class="gw-state-info">
          <span class="gw-label">Current State:</span>
          <span class="gw-value">{{ gwState }}</span>
        </div>

        <!-- Success Message -->
        <div v-if="isGenomeReady" class="success-message">
          <div class="success-icon">✓</div>
          <div class="success-text">
            <h3>Genome ready</h3>
          </div>
        </div>


      <!-- Action Buttons -->
      <div class="action-buttons">
        <button
          v-if="hasSubmitted && (currentStatus === 'failed' || errorMessage)"
          @click="handleRetry"
          class="btn btn-retry"
        >
          Reload
        </button>

        <button
          v-if="hasSubmitted && isGenomeReady"
          @click="handleBackToGeneEntry"
          class="btn btn-success"
        >
          Back to design 
        </button>

        <button
          @click="handleRetry"
          class="btn btn-back"
        >
          {{ hasSubmitted ? 'Try with another' : 'Return' }}
        </button>
      </div>
    </div>
    </div>
  </div>
</template>

<style scoped>
.tracker-container {
  background: linear-gradient(135deg, #f5f5f5 0%, #ffffff 100%);
  min-height: 100vh;
  padding: 40px;
  font-family: 'DM Sans', Arial, sans-serif;
}

.tracker-header {
  text-align: center;
  margin-bottom: 40px;
}

.tracker-title {
  font-size: 32px;
  font-weight: 700;
  color: #283618;
  margin: 0 0 8px 0;
  letter-spacing: -0.5px;
}

.tracker-subtitle {
  font-size: 16px;
  color: #606c38;
  margin: 0;
  font-weight: 500;
}

.tracker-card {
  max-width: 600px;
  margin: 0 auto;
  background: white;
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 8px 32px rgba(40, 54, 24, 0.1);
  border: 2px solid #606c38;
}

/* Input Section */
.input-section {
  margin-bottom: 24px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.input-label {
  font-size: 14px;
  font-weight: 700;
  color: #283618;
  letter-spacing: 0.5px;
}

.input-wrapper {
  display: flex;
  gap: 12px;
}

.tracker-input {
  flex: 1;
  padding: 12px 16px;
  border: 2px solid #606c38;
  border-radius: 8px;
  font-size: 15px;
  color: #283618;
  background: white;
  transition: all 0.3s ease;
}

.tracker-input:focus {
  outline: none;
  border-color: #606c38;
  background-color: #f9f9f9;
  box-shadow: 0 0 0 4px rgba(96, 108, 56, 0.1);
}

.tracker-input::placeholder {
  color: #999;
}

.search-btn {
  padding: 12px 24px;
  background: #BC6C25;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.search-btn:hover {
  background: #DDA15E;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(188, 108, 37, 0.3);
}

.input-hint {
  font-size: 12px;
  color: #666;
  margin: 0;
}

/* Status Section */
.status-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.genome-info {
  background: #f9f9f9;
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  font-size: 14px;
}

.info-label {
  font-weight: 600;
  color: #606c38;
}

.info-value {
  color: #283618;
  font-family: 'Courier New', monospace;
  word-break: break-all;
}

/* Status Badge */
.status-badge-container {
  position: relative;
}

.status-badge {
  display: inline-block;
  padding: 12px 24px;
  border-radius: 8px;
  color: white;
  font-weight: 700;
  font-size: 16px;
  text-align: center;
  width: 100%;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* Loading dots animation */
.loading-dots {
  display: flex;
  justify-content: center;
  gap: 6px;
  margin-top: 12px;
}

.loading-dots span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #606c38;
  animation: bounce 1.4s infinite ease-in-out both;
}

.loading-dots span:nth-child(1) {
  animation-delay: -0.32s;
}

.loading-dots span:nth-child(2) {
  animation-delay: -0.16s;
}

@keyframes bounce {
  0%, 80%, 100% { transform: scale(0.8); opacity: 0.6; }
  40% { transform: scale(1); opacity: 1; }
}

/* Sections */
.log-section,
.error-section {
  background: #f9f9f9;
  border-radius: 8px;
  padding: 16px;
  border-left: 4px solid;
}

.log-section {
  border-left-color: #3498db;
}

.error-section {
  border-left-color: #e74c3c;
}

.log-header,
.error-header {
  font-weight: 700;
  margin-bottom: 8px;
  font-size: 14px;
}

.log-content,
.error-content {
  color: #333;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-wrap: break-word;
  max-height: 150px;
  overflow-y: auto;
}

.gw-state-info {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 12px;
  background: #f0f8ff;
  border-radius: 8px;
  font-size: 14px;
}

.gw-label {
  font-weight: 600;
  color: #283618;
}

.gw-value {
  color: #606c38;
  font-family: 'Courier New', monospace;
}

/* Success Message */
.success-message {
  display: flex;
  gap: 16px;
  align-items: center;
  background: #d4edda;
  border: 1px solid #c3e6cb;
  border-radius: 8px;
  padding: 16px;
}

.success-icon {
  font-size: 32px;
  color: #28a745;
}

.success-text h3 {
  margin: 0 0 4px 0;
  color: #155724;
  font-size: 16px;
}

.success-text p {
  margin: 0;
  color: #155724;
  font-size: 13px;
}

/* Polling Status */
.polling-status {
  padding: 12px;
  background: #fff3cd;
  border: 1px solid #ffc107;
  border-radius: 8px;
  color: #856404;
  font-size: 13px;
  text-align: center;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.btn {
  flex: 1;
  min-width: 140px;
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.btn-retry {
  background: #FF9800;
  color: white;
}

.btn-retry:hover {
  background: #F57C00;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 152, 0, 0.3);
}

.btn-success {
  background: #F57C00;
  color: white;
}

.btn-success:hover {
  background: #45a049;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
}

.btn-copy {
  background: #2196F3;
  color: white;
}

.btn-copy:hover {
  background: #0b7dda;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.3);
}

.btn-back {
  background: #cccccc;
  color: #333;
}

.btn-back:hover {
  background: #999;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

@media (max-width: 600px) {
  .tracker-container {
    padding: 20px;
  }

  .tracker-card {
    padding: 24px;
  }

  .tracker-title {
    font-size: 24px;
  }

  .input-wrapper {
    flex-direction: column;
  }

  .search-btn {
    width: 100%;
  }

  .action-buttons {
    flex-direction: column;
  }

  .btn {
    width: 100%;
  }
}
</style>
