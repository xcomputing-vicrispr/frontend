<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { getTaskHistory, getGenomeMetadata, getGWHistory } from '../api/api';
import { useRouter, useRoute } from 'vue-router';
import { toast } from 'vue3-toastify';

const router = useRouter();
const route = useRoute();

// Input and Search state
const displayID_input = ref('');
const isSearching = ref(false);
const hasSearched = ref(false);

// Data state
const genomeMetadata = ref<any>(null);
const taskHistory = ref<any[]>([]);
const gwHistory = ref<any[]>([]);

// Polling state
let pollingTimer: ReturnType<typeof setInterval> | null = null;

const TERMINAL_STATES = ['success', 'failed', 'cancelled', 'error', 'no_result'];

const isTerminalStatus = (status: string): boolean => {
  return TERMINAL_STATES.includes(status?.toLowerCase() || '');
};

const needsPolling = computed(() => {
  // Poll if genome status is not terminal
  if (genomeMetadata.value && !isTerminalStatus(genomeMetadata.value.status)) {
    return true;
  }
  // Poll if any task is still processing
  return taskHistory.value.some(t => !isTerminalStatus(t.status));
});

const startPolling = () => {
  stopPolling();
  if (!needsPolling.value) return;

  pollingTimer = setInterval(async () => {
    if (!displayID_input.value.trim()) return;

    try {
      const searchID = displayID_input.value.trim();

      // Refresh genome metadata
      try {
        const meta = await getGenomeMetadata(searchID);
        genomeMetadata.value = meta;
      } catch (e) {
        // Genome may have been deleted
      }

      // Refresh task history
      try {
        const history = await getTaskHistory(searchID);
        taskHistory.value = history;
      } catch (e) {
        // Silently fail on poll
      }

      // Refresh GW history
      try {
        const gwHist = await getGWHistory(searchID);
        gwHistory.value = gwHist;
      } catch (e) {
        // Silently fail on poll
      }

      // Stop polling if everything is terminal
      if (!needsPolling.value) {
        stopPolling();
      }
    } catch (e) {
      // Silently fail on poll
    }
  }, 10000);
};

const stopPolling = () => {
  if (pollingTimer) {
    clearInterval(pollingTimer);
    pollingTimer = null;
  }
};

const handleSearch = async (searchID?: string) => {
  const id = searchID || displayID_input.value.trim();
  if (!id) {
    toast.error('Please enter Genome Display ID');
    return;
  }

  displayID_input.value = id;
  isSearching.value = true;
  hasSearched.value = true;

  // Update URL to include the id_display (browser history)
  if (route.params.id_display !== id) {
    router.replace({ name: 'genome-tracking', params: { id_display: id } });
  }

  try {
    // 1. Fetch History
    const history = await getTaskHistory(id);
    taskHistory.value = history;

    // Fetch GW history
    await fetchGWHistory(id);

    // 2. Fetch Genome Metadata
    try {
      const meta = await getGenomeMetadata(id);
      genomeMetadata.value = meta;
    } catch (e) {
      console.warn('Could not fetch genome metadata:', e);
      genomeMetadata.value = null;
    }
    
    if (history.length === 0 && !genomeMetadata.value) {
      toast.info('No history found for this ID');
    }

    // Start polling if needed
    startPolling();
  } catch (error: any) {
    console.error('Error fetching tracker data:', error);
    toast.error('Error occurred while fetching tracker data');
  } finally {
    isSearching.value = false;
  }
};

// Fetch GW history in parallel
const fetchGWHistory = async (id: string) => {
  try {
    const gwHist = await getGWHistory(id);
    gwHistory.value = gwHist;
  } catch (e) {
    console.warn('Could not fetch GW history:', e);
    gwHistory.value = [];
  }
};

const getStatusClass = (status: string) => {
  const s = status?.toLowerCase() || '';
  if (s.includes('success')) return 'status-success';
  if (s.includes('fail') || s.includes('error')) return 'status-failed';
  if (s.includes('cancel')) return 'status-failed';
  return 'status-processing';
};

const getGenomeStatusClass = (status: string) => {
  const s = status?.toLowerCase() || '';
  if (s === 'success') return 'genome-status-success';
  if (s.includes('fail') || s.includes('error') || s.includes('cancel')) return 'genome-status-failed';
  return 'genome-status-processing';
};

const formatTime = (timestamp: string) => {
  if (!timestamp) return '-';
  const date = new Date(timestamp);
  return date.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

const handleReset = () => {
  stopPolling();
  hasSearched.value = false;
  displayID_input.value = '';
  taskHistory.value = [];
  gwHistory.value = [];
  genomeMetadata.value = null;
  router.replace({ name: 'genome-tracking' });
};

const viewResult = (queryId: string) => {
  router.push({ name: 'result', params: { id: queryId } });
};

const viewGWResult = (hashCode: string) => {
  router.push({ name: 'gw-result', params: { hashCode } });
};

// On mount: check URL param and auto-search
onMounted(() => {
  const paramId = route.params.id_display as string;
  if (paramId) {
    displayID_input.value = paramId;
    handleSearch(paramId);
  }
});

// Cleanup polling on unmount
onUnmounted(() => {
  stopPolling();
});

</script>

<template>
  <div class="tracker-container">
    <div class="tracker-header">
      <h1 class="tracker-title">Genome Tracker</h1>
      <p class="tracker-subtitle">Track genome processing status and task history</p>
    </div>

    <!-- Search Section -->
    <div v-if="!hasSearched || isSearching" class="search-card">
      <div class="input-group">
        <label class="input-label">Genome Display ID</label>
        <div class="input-wrapper">
          <input
            v-model="displayID_input"
            class="tracker-input"
            placeholder="Type ID (UUID) to track..."
            @keyup.enter="handleSearch()"
            :disabled="isSearching"
          />
          <button @click="handleSearch()" class="search-btn" :disabled="isSearching">
            {{ isSearching ? 'Finding...' : 'Query' }}
          </button>
        </div>
        <p class="input-hint">
          Type your genome's Display ID to see its processing status and task history.
        </p>
      </div>
    </div>

    <!-- Results Section -->
    <div v-if="hasSearched && !isSearching" class="results-container">
      
      <!-- Genome Status Card -->
      <div class="metadata-card">
        <div class="metadata-header">
          <div class="header-main">
             <div>
               <h2 class="display-id-title">{{ displayID_input }}</h2>
               <p v-if="genomeMetadata" class="genome-subtitle">
                 {{ genomeMetadata.gname }} | {{ (genomeMetadata.kbstorage / 1024 / 1024).toFixed(2) }} MB
               </p>
               <p v-else class="genome-subtitle">System Task Log</p>
             </div>
          </div>
          <div class="header-actions">
            <div v-if="genomeMetadata" :class="['genome-status-pill', getGenomeStatusClass(genomeMetadata.status)]">
              <span class="status-dot"></span>
              {{ genomeMetadata.status }}
            </div>
            <button @click="handleReset" class="reset-btn">Search Different ID</button>
          </div>
        </div>
        <!-- Polling indicator -->
        <div v-if="needsPolling" class="polling-indicator">
          <span class="polling-dot"></span>
          Auto-refreshing every 10 seconds...
        </div>
      </div>

      <!-- Task Timeline Table -->
      <div class="timeline-card">
        <div class="table-header">
          <h3>Task History</h3>
          <span class="task-count">{{ taskHistory.length }} tasks</span>
        </div>
        
        <div class="table-wrapper">
          <table class="timeline-table">
            <thead>
              <tr>
                <th>Task ID (UUID)</th>
                <th>Type</th>
                <th>Query</th>
                <th>Created Time</th>
                <th>Hits</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="task in taskHistory" :key="task.query_id">
                <td class="uuid-cell" :title="task.query_id">{{ task.query_id }}</td>
                <td>
                  <span class="type-badge">{{ task.type_task }}</span>
                </td>
                <td class="query-cell">{{ task.query_name }}</td>
                <td class="time-cell">{{ formatTime(task.created_at) }}</td>
                <td class="hits-cell">{{ task.result_count || 0 }}</td>
                <td>
                  <span :class="['status-badge', getStatusClass(task.status)]">
                    {{ task.status }}
                  </span>
                </td>
                <td class="action-cell">
                  <button @click="viewResult(task.query_id)" class="view-btn">
                    Details
                  </button>
                </td>
              </tr>
              <tr v-if="taskHistory.length === 0">
                <td colspan="7" class="empty-cell">No task history found for this ID.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Genome-Wide Task History -->
      <div class="timeline-card" v-if="gwHistory.length > 0">
        <div class="table-header">
          <h3>Genome-Wide History</h3>
          <span class="task-count gw-count">{{ gwHistory.length }} tasks</span>
        </div>
        
        <div class="table-wrapper">
          <table class="timeline-table">
            <thead>
              <tr>
                <th>Hash Code</th>
                <th>PAM</th>
                <th>sgRNA</th>
                <th>Created Time</th>
                <th>Hits</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="task in gwHistory" :key="task.hashing_code">
                <td class="uuid-cell" :title="task.hashing_code">{{ task.hashing_code?.slice(0, 12) }}...</td>
                <td><span class="type-badge gw-badge">{{ task.pam }}</span></td>
                <td>{{ task.sgrna_len }}bp</td>
                <td class="time-cell">{{ formatTime(task.created_at) }}</td>
                <td class="hits-cell">{{ task.result_count || 0 }}</td>
                <td>
                  <span :class="['status-badge', getStatusClass(task.state)]">{{ task.state }}</span>
                </td>
                <td class="action-cell">
                  <button @click="viewGWResult(task.hashing_code)" class="view-btn">Details</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tracker-container {
  background: #f8f9fa;
  min-height: 100vh;
  padding: 40px 20px;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}

.tracker-header {
  text-align: center;
  margin-bottom: 40px;
}

.tracker-title {
  font-size: 36px;
  font-weight: 800;
  color: #1a1c1e;
  margin-bottom: 12px;
  letter-spacing: -0.02em;
}

.tracker-subtitle {
  font-size: 16px;
  color: #6c757d;
  font-weight: 500;
}

/* Search Card */
.search-card {
  max-width: 600px;
  margin: 0 auto;
  background: white;
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
  border: 1px solid #e9ecef;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.input-label {
  font-size: 14px;
  font-weight: 700;
  color: #495057;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.input-wrapper {
  display: flex;
  gap: 12px;
}

.tracker-input {
  flex: 1;
  padding: 14px 20px;
  border: 2px solid #e9ecef;
  border-radius: 12px;
  font-size: 16px;
  transition: all 0.2s ease;
  background: #f8f9fa;
}

.tracker-input:focus {
  outline: none;
  border-color: #c96c1a;
  background: white;
  box-shadow: 0 0 0 4px rgba(188, 108, 37, 0.1);
}

.search-btn {
  padding: 14px 28px;
  background: #c96c1a;
  color: white;
  border: none;
  border-radius: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.search-btn:hover:not(:disabled) {
  background: #bd7d46;
  transform: translateY(-2px);
}

.search-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.input-hint {
  font-size: 13px;
  color: #6c757d;
  line-height: 1.5;
}

/* Results Section */
.results-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.metadata-card {
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
  border-left: 6px solid #BC6C25;
}

.metadata-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-main {
  display: flex;
  align-items: center;
  gap: 20px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.display-id-title {
  font-size: 24px;
  font-weight: 800;
  color: #1a1c1e;
  margin: 0;
}

.genome-subtitle {
  color: #6c757d;
  margin: 4px 0 0 0;
  font-weight: 500;
}

/* Genome status pill */
.genome-status-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
}

.genome-status-success {
  background: #d3f9d8;
  color: #2b8a3e;
}

.genome-status-failed {
  background: #fff5f5;
  color: #c92a2a;
}

.genome-status-processing {
  background: #fff9db;
  color: #e67700;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
}

.genome-status-processing .status-dot {
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

/* Polling indicator */
.polling-indicator {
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

.reset-btn {
  padding: 10px 20px;
  background: transparent;
  border: 2px solid #e9ecef;
  border-radius: 10px;
  font-weight: 600;
  color: #495057;
  cursor: pointer;
  transition: all 0.2s ease;
}

.reset-btn:hover {
  background: #f8f9fa;
  border-color: #dee2e6;
}

/* Timeline Card */
.timeline-card {
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.table-header h3 {
  font-size: 20px;
  font-weight: 700;
  color: #1a1c1e;
  margin: 0;
}

.task-count {
  background: #f0f4ff;
  color: #c96c1a;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 700;
}

.table-wrapper {
  overflow-x: auto;
}

.timeline-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0 8px;
}

.timeline-table th {
  padding: 12px 20px;
  text-align: left;
  font-size: 13px;
  font-weight: 700;
  color: #6c757d;
  text-transform: uppercase;
  border-bottom: 2px solid #f8f9fa;
}

.timeline-table tbody tr {
  background: #f8f9fa;
  transition: all 0.2s ease;
}

.timeline-table tbody tr:hover {
  background: #f1f3f5;
  transform: scale(1.002);
}

.timeline-table td {
  padding: 16px 20px;
  font-size: 14px;
  color: #495057;
}

.timeline-table td:first-child { border-radius: 12px 0 0 12px; }
.timeline-table td:last-child { border-radius: 0 12px 12px 0; }

.uuid-cell {
  font-family: 'JetBrains Mono', 'Courier New', monospace;
  font-size: 12px;
  color: #6c757d;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.type-badge {
  background: #e7f5ff;
  color: #c96c1a;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
}

.query-cell {
  font-weight: 600;
  color: #212529;
}

.status-badge {
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
}

.status-success { background: #d3f9d8; color: #2b8a3e; }
.status-failed { background: #fff5f5; color: #c92a2a; }
.status-processing { background: #fff9db; color: #e67700; }

.view-btn {
  padding: 8px 16px;
  background: white;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  color: #c96c1a;
  cursor: pointer;
  transition: all 0.2s ease;
}

.view-btn:hover {
  background: #c96c1a;
  color: white;
  border-color: #c9650e;
}

.empty-cell {
  text-align: center;
  padding: 60px !important;
  color: #adb5bd;
  font-style: italic;
}

@media (max-width: 992px) {
  .uuid-cell { max-width: 80px; }
}

@media (max-width: 768px) {
  .metadata-header { flex-direction: column; align-items: flex-start; gap: 20px; }
  .header-actions { flex-direction: column; align-items: flex-start; width: 100%; }
  .reset-btn { width: 100%; }
}
</style>
