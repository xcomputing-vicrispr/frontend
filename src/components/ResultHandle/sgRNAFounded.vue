<template>
  <div>
    <!-- Process Info -->
    <div class="process-info-box">
      <div class="info-item">
        <span class="info-label">Task ID: </span>
        <span class="info-value mono">{{ idNamefile || 'N/A' }}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Status: </span>
        <span class="info-value">{{ status || 'N/A' }}</span>
      </div>
    </div>

    <!-- Status Notice -->
    <div v-if="status === 'calculating-index_processing'" class="status-notice amber">
      <div class="notice-content">
        <p class="notice-title">
          sgRNA candidates found! Calculating scores...
        </p>
        <p class="notice-text">
          Some metrics are ready for viewing (*) and some metrics are not (**). Click "View" to check individual candidates. All scores will be complete when status changes to "success".
        </p>
        <p class="notice-text">
          <span class="notice-bold">(*)</span> Primer Design, Lindel Prediction, Restriction Sites, CFD Score, Secondary Structure
        </p>
        <p class="notice-text">
          <span class="notice-bold">(**)</span> Efficiency Score, Off-target Analysis
        </p>
      </div>
    </div>

    <div v-else-if="status === 'success'" class="status-notice green">
      <div class="notice-content">
        <p class="notice-title">
          Complete sgRNA scores are ready.
        </p>
      </div>
    </div>

    <LiveVisualAll 
    v-if="tableData"
    :rows="tableData" 
    :exo_intro="exoIntroData" 
    :vis_strand="visStrand"
    :fullTemplate="fullTemplate"
    :mn="mn"
    />


        <!-- Control Buttons -->
    <div class="control-buttons-panel">
      <div class="download-group">
        <label for="download" class="group-label">Download:</label>
        <select
          id="download"
          v-model="downloadOption"
          class="select-input"
        >
          <option value="" disabled selected>Choose type</option>
          <option value="csv">CSV</option>
        </select>
      </div>

      <button 
        @click="showModal = true" 
        class="btn-send-mail"
      >
        Send to Mail
      </button>
      <!-- Modal -->
<div v-if="showModal" class="modal-overlay">
  <div class="modal-content">
    <h2 class="modal-title">Send Results to Email</h2>
    
    <div class="email-list">
      <div v-for="(email, index) in emails" :key="index" class="email-item">
        <input 
          v-model="emails[index]"
          type="email"
          placeholder="Enter email address"
          class="email-input"
        />
        <button 
          v-if="emails.length > 1"
          @click="removeEmail(index)"
          class="btn-remove"
        >
          Remove
        </button>
      </div>
      
      <button @click="addEmail" class="btn-add-email">
        + Add Another Email
      </button>
    </div>

    <div class="modal-actions">
      <button 
        @click="showModal = false"
        class="btn-cancel"
      >
        Cancel
      </button>
      <button 
        @click="submitEmails"
        class="btn-submit"
      >
        Send
      </button>
    </div>
  </div>
</div>
    </div>
<div class="table-container">
      <table class="results-table">
        <thead class="table-header">
          <tr>
            <th>STT</th>
            <th>Target Sequence</th>
            <th>Location</th>
            <th>Strand</th>
            <th>GC Content (%)</th>
            <th>
              <div class="header-with-tooltip">
                <span>Self-complementary</span>
                <span class="info-icon" data-tooltip="MFE (Minimum Free Energy) score of the secondary structure crRNA:tracrRNA (kcal/mol), predicted by RNAfold. Detailed secondary structure (dot-bracket notation) and complex analysis are available via the 'View' button" style="margin-left: 8px;">i</span>
              </div>
            </th>
            <th>
              <div class="header-with-tooltip">
                <span>Mismatch (0-1-2-3)</span>
                <span class="info-icon" data-tooltip="The number of predicted off-target sites for each sgRNA, ordered and displayed by mismatch level (0, 1, 2, 3 mismatches), in the format a–b–c–d. Detail location and results for each sgRNA can be viewed by clicking the View button">i</span>
              </div>
            </th>
            <th>Chi tiết</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in sortedResultData" :key="index" class="table-row">
            <td>{{ index + 1 }}</td>
            <td class="sequence-cell">{{ item.sequence }}</td>
            <td>{{ item.location }}</td>
            <td>{{ item.strand }}</td>
            <td>{{ (item['GC Content'] || 0).toFixed(2) }}%</td>
            <td>{{ item['Secondary structure with scaffold'].split('(').at(-1)?.split(' ')[0] }}</td>
            
            <td class="text-center font-mono">
              <template v-if="item.mm0 === -1 || item.mm0 === undefined">
                <span class="text-gray-400 italic">Computing...</span>
              </template>
              <template v-else>
                {{ formatMismatch(item.mm0) }}-
                {{ formatMismatch(item.mm1) }}-
                {{ formatMismatch(item.mm2) }}-
                {{ formatMismatch(item.mm3) }}
              </template>
            </td>

            <td class="action-cell">
              <button @click="goToDetails(item.originalindex)" class="btn-detail">View</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useRouter } from 'vue-router'
import { submitSendMail } from "../../api/api"
import { toast } from 'vue3-toastify'
import LiveVisualAll from "../Visualize/LiveVisualAll.vue"

const props = defineProps<{
  resultData: any[]
  status: string
  log: string
  idNamefile: string
  tableData: any[]
  exoIntroData: any[]
  visStrand: any[]
  fullTemplate: string
  mn: any
}>()

const router = useRouter()
const full_template = ref(null)
const downloadOption = ref('')
const showModal = ref(false)
const emails = ref<string[]>([''])

const goToDetails = (idRow: number) => {
  router.push({ 
    name: 'result_detail', 
    params: { id: props.idNamefile, itemId: idRow } 
  })
}

const formatMismatch = (value) => {
  if (value == null) return 0
  const num = Number(value)
  if (isNaN(num)) return value
  return num < 0 ? `>=${Math.abs(num)}` : num
}

const sortedResultData = computed(() => {
  return props.resultData
    .map((item, originalindex) => ({ ...item, originalindex: originalindex }))
    .sort((a, b) => {
      if (a.mm0 !== b.mm0) return a.mm0 - b.mm0;
      if (a.mm1 !== b.mm1) return a.mm1 - b.mm1;
      if (a.mm2 !== b.mm2) return a.mm2 - b.mm2;
      return a.mm3 - b.mm3;
    });
})

const addEmail = () => {
  emails.value.push('')
}

const removeEmail = (index: number) => {
  if (emails.value.length > 1) {
    emails.value.splice(index, 1)
  }
}

const submitEmails = async () => {
  if (emails.value.some((email) => !email)) {
    toast.error('Please enter all emails')
    return
  }
  
  await submitSendMail(props.idNamefile, emails.value)
  toast.success('OK')
  showModal.value = false
}

watch(downloadOption, (newVal) => {
  if (!(newVal === 'json' || newVal === 'csv')) return

  const data = props.resultData
  let content = ''
  let mimeType = ''
  let filename = `sgRNA_results.${newVal}`

  if (newVal === 'json') {
    content = JSON.stringify(data, null, 2)
    mimeType = 'application/json'
  } else if (newVal === 'csv') {
    const headers = Object.keys(data[0]).join(',')
    const rows = data.map(obj =>
      Object.values(obj).map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')
    ).join('\n')
    content = `${headers}\n${rows}`
    mimeType = 'text/csv'
  }

  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)

  downloadOption.value = ''
})
</script>

<style scoped>
/* Status Notices */
.status-notice {
  margin: 1.5rem;
  padding: 1rem;
  border-left: 4px solid;
}

.status-notice.amber {
  background-color: #fef3c7;
  border-left-color: #f59e0b;
}

.status-notice.green {
  background-color: #dcfce7;
  border-left-color: #22c55e;
}

.notice-content {
  margin: 0;
}

.notice-title {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 8px 0;
}

.notice-text {
  font-size: 12px;
  color: #374151;
  margin: 6px 0 0 0;
  line-height: 1.4;
}

.notice-bold {
  font-weight: 600;
}

/* Process Info Box */
.process-info-box {
  margin: 1.5rem;
  padding: 1rem 1.5rem;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

/* Control Buttons Panel */
.control-buttons-panel {
  margin: 1rem 1.5rem 1.5rem 1.5rem;
  padding: 1.25rem 1.5rem;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.info-item {
  display: flex;
  gap: 0.5rem;
  font-size: 14px;
}

.info-label {
  font-weight: 600;
  color: #6b7280;
  min-width: 120px;
}

.info-value {
  color: #1f2937;
}

.info-value.mono {
  font-family: 'Courier New', monospace;
  color: #2563eb;
  word-break: break-all;
  max-width: 300px;
}

.control-buttons {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.download-group {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.group-label {
  font-weight: 600;
  color: #374151;
  font-size: 14px;
  white-space: nowrap;
}

.select-input {
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background-color: #ffffff;
  color: #1f2937;
  cursor: pointer;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.select-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.btn-send-mail {
  padding: 0.5rem 1rem;
  background-color: #dda15e;
  color: #000000;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
  white-space: nowrap;
}

.btn-send-mail:hover {
  background-color: #cc8844;
}

.btn-send-mail:active {
  background-color: #bb7733;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
}

.modal-content {
  background: #ffffff;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  max-width: 500px;
  width: 90%;
}

.modal-title {
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 1.5rem 0;
}

.email-list {
  margin-bottom: 1.5rem;
}

.email-item {
  margin-bottom: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.email-input {
  width: 100%;
  padding: 0.625rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  box-sizing: border-box;
  transition: border-color 0.2s;
}

.email-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.btn-remove {
  align-self: flex-start;
  padding: 0;
  background: none;
  border: none;
  color: #ef4444;
  font-size: 13px;
  cursor: pointer;
  transition: color 0.2s;
}

.btn-remove:hover {
  color: #dc2626;
}

.btn-add-email {
  background: none;
  border: none;
  color: #3b82f6;
  font-size: 13px;
  cursor: pointer;
  padding: 0;
  transition: color 0.2s;
}

.btn-add-email:hover {
  color: #2563eb;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

.btn-cancel {
  padding: 0.625rem 1rem;
  background-color: #f3f4f6;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-cancel:hover {
  background-color: #e5e7eb;
}

.btn-submit {
  padding: 0.625rem 1rem;
  background-color: #3b82f6;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-submit:hover {
  background-color: #2563eb;
}

/* Table Styles */
.table-container {
  overflow-x: auto;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  margin: 1.5rem;
}

.results-table {
  min-width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.table-header {
  position: sticky;
  top: 0;
  background-color: #f3f4f6;
  z-index: 10;
}

.table-header th {
  border: 1px solid #d1d5db;
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  color: #374151;
}

.table-row {
  border-bottom: 1px solid #e5e7eb;
  transition: background-color 0.2s;
}

.table-row:hover {
  background-color: #f0f9ff;
}

.results-table td {
  border: 1px solid #d1d5db;
  padding: 12px 16px;
  color: #1f2937;
}

.sequence-cell {
  font-family: 'Courier New', monospace;
  color: #1e40af;
  font-weight: 500;
  word-break: break-all;
}

.text-center {
  text-align: center;
}

.font-mono {
  font-family: 'Courier New', monospace;
}

.computing-text {
  color: #9ca3af;
  font-style: italic;
}

.action-cell {
  text-align: center;
}

.btn-detail {
  background-color: #dda15e;
  color: #000000;
  padding: 6px 12px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 700;
  transition: background-color 0.2s;
}

.btn-detail:hover {
  background-color: #cc8844;
}

.btn-detail:active {
  background-color: #bb7733;
}

/* Responsive */
@media (max-width: 768px) {
  .control-buttons-panel {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .download-group {
    width: 100%;
    flex-direction: column;
    align-items: stretch;
  }

  .select-input {
    width: 100%;
  }

  .btn-send-mail {
    width: 100%;
    text-align: center;
  }

  .process-info-box {
    margin: 1.5rem;
  }
}


.header-with-tooltip {
      display: flex;
      align-items: center;
      gap: 6px;
      cursor: help;
    }

    .info-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background-color: #d1d5db;
      color: #4b5563;
      font-size: 12px;
      font-weight: 700;
      position: relative;
      flex-shrink: 0;
    }

    .info-icon:hover::after {
      content: attr(data-tooltip);
      position: absolute;
      top: 100%;
      left: 50%;
      transform: translateX(-50%);
      background-color: #1f2937;
      color: #ffffff;
      padding: 8px 12px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 400;
      white-space: normal;
      width: max-content;
      max-width: 150px;
      line-height: 1.4;
      margin-top: 8px;
      z-index: 1000;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      pointer-events: none;
      animation: fadeIn 0.2s ease-in-out;
    }
</style>