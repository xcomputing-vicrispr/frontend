<template>
  <div class="management-container">
    <div class="management-card">
      <div class="management-header">
        <div class="header-content">
          <svg
            class="header-icon"
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
            <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"></path>
            <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"></path>
          </svg>
          <h1 class="management-title">Genome Management</h1>
        </div>
        <p class="management-subtitle">Total: {{ data_non_genome.length }}</p>
      </div>
      <!-- Search and Filter Bar -->
      <div class="search-section">
        <div class="search-wrapper">
          <svg
            class="search-icon"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
          <input
            v-model="searchTerm"
            type="text"
            placeholder="Search..."
            class="search-input"
          />
        </div>
        <router-link to='/upload_non_model' style="text-decoration: none;">
            <button class="add-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 5v14M5 12h14"></path>
            </svg>
            Add more genome
            </button>
        </router-link>
      </div>

      <!-- Data Table -->
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Display ID</th>
              <th>Name</th>
              <th>Size</th>
              <th>Status</th>
              <th>Dedup</th>
              <th>More</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in filteredData" :key="item.id">
              <td class="name-cell">{{ item.id }}</td>
              <td class="name-cell" style="font-size: 11px; font-family: monospace;">{{ item.display_id || '-' }}</td>
              <td class="name-cell">{{ item.gname }}</td>
              <td class="name-cell">{{ item.kbstorage }} MB</td>
              <td class="name-cell">
                {{ item.status }}<span v-if="item.log">, {{ item.log }}</span>
              </td>
              <td class="name-cell">
                <span v-if="item.fasta_shared" class="status-badge status-completed" title="Files are shared with another genome">Shared</span>
                <span v-else-if="item.status === 'success'" class="status-badge status-processing">Unique</span>
                <span v-else>-</span>
              </td>
              <!-- <td>
                <div class="action-buttons">
                  <button 
                    v-if="item.status === 'success' && item.gw_state === 'available' && item.kbstorage < 50"
                    class="add-btn" 
                    title="genomewide" 
                    @click="openRequestForm(item.id, item.gname)">
                      Request
                  </button>
                  <button 
                    v-else
                    class="add-btn disabled-btn" 
                    title="Genome not ready" 
                    disabled>
                      Not Available
                  </button>
                </div>
              </td> -->
              <td>
                <div class="action-buttons">
                  <button 
                    v-if="item.status === 'Cancelled' || item.status === 'success' || item.status === 'Failed'"
                    class="add-btn" 
                    title="Remove Genome" 
                    @click="removeGenomeIQ(item.upload_id, item.gname)">
                    Remove
                  </button>
                  <button 
                    v-else
                    class="add-btn cancel-btn" 
                    title="Cancel Task" 
                    @click="deleteTaskIQ(item.upload_id, item.task_queue_id, item.gname)">
                    Cancel
                  </button>
                </div>
              </td> 
            </tr>
          </tbody>
        </table>
        <RequestGenomeWideForm 
            v-if="showRequestForm" 
            :genomeId="selectedGenomeId"
            :genomeName="selectedGenomeName?.split('.')[0]"
            @close="closeRequestForm"
            @submit="handleRequestSubmit"
        />

        <div v-if="filteredData.length === 0" class="empty-state">
          No genome found.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../utils/globalVar'
import {toast} from "vue3-toastify";
import { getAllGenomeForUser, runFaissPipeline, deleteTask, removeGenome } from '../api/api'
import RequestGenomeWideForm from '../components/RequestGenomeWideForm.vue'




interface GenomeData {
  id: int
  gname: string
  filesize: int
  status: string
}

const data_non_genome = ref<GenomeData[]>([])
const searchTerm = ref('')
const selectedFilter = ref('all')
const showRequestForm = ref(false)
const auth = useAuthStore()
const router = useRouter()
const selectedGenomeId = ref<number | null>(null)
const selectedGenomeName = ref<string | null>(null)
const UID = ref<number | null>(null)

const filteredData = computed(() => {
  return data_non_genome.value.filter((item) => {
    const matchesSearch = item.gname.toLowerCase().includes(searchTerm.value.toLowerCase())
    const matchesFilter = selectedFilter.value === 'all' || item.status === selectedFilter.value
    return matchesSearch && matchesFilter
  })
})


onMounted(async () => {
  try {
    UID.value = 0
    console.log(23232323)
    const result = await getAllGenomeForUser(0)
    console.log(111111111)
    data_non_genome.value = result.map((item: any, index: number) => ({
      id: item.id || index + 1,
      gname: item.gname || `Unknown`,
      kbstorage: (item.kbstorage / (1024 * 1024)).toFixed(2) || '-1',
      status: item.status || 'Pending',
      log: item.log || '',
      task_queue_id: item.task_queue_id || '',
      gw_state: item.gw_state || 'unknown',
      upload_id: item.upload_id || -1,
      display_id: item.id_for_user_display || '',
      fasta_shared: item.id_use_for_us_fasta ? true : false,
    }))
  } catch (e) {
    console.error('loi roi loi roi', e)
    // Dữ liệu mẫu khi lỗi
    data_non_genome.value = [
      {
        id: 1,
        name: 'Genome Sample A',
        type: 'DNA Sequence',
        size: '2.4 GB',
        status: 'Completed'
      }
    ]
  }
  console.log(data_non_genome.value.length)
  console.log(data_non_genome.value[0])
})

const handleRequestSubmit = async (data: any) => {
  console.log('dâta', data.genomeId, data.genomeName, data.PAM, data.sgRNAlength,
   data.seedRegion, data.hammingDistance, data.flankUp, data.flankDown, data.emails)
  
  try {
    const xx = await runFaissPipeline(UID.value, data.genomeName, data.PAM, data.sgRNAlength,
    data.seedRegion, data.hammingDistance, data.flankUp, data.flankDown, data.emails);
    console.log(data)
    toast.info("Request sent successfully, please check your mail after some minutes.")
  } catch (error) {
    console.error('Error:', error)
    alert('Fail, unknown error')
  }
}

const closeRequestForm = () => {
  showRequestForm.value = false
  selectedGenomeId.value = null
  selectedGenomeName.value = null
}

const openRequestForm = (genomeId: number, genomeName: string) => {
  selectedGenomeId.value = genomeId
  selectedGenomeName.value = genomeName
  showRequestForm.value = true
}

const deleteTaskIQ = async (upload_id: string, task_queue_id: string, faname: string) => {
  console.log("bam dc nut delete roi");
  console.log(UID.value)
  const kk = await deleteTask(upload_id, task_queue_id, 0, faname);
  if (kk.code == "done"){
    toast.warning("Task can not be canceled, please reload the page to update status");
    setTimeout(() => window.location.reload(), 1000);
    return
  }
  console.log("ok");
  toast.success("Task canceled successfully");
  setTimeout(() => window.location.reload(), 1000);
}

const removeGenomeIQ = async (session_id: string, genomeName: string) => {
  console.log(`Removing genome with ID: ${UID.value} and Name: ${genomeName}`);
  console.log(UID.value)
  await removeGenome(session_id, UID.value, genomeName);
  toast.success("Genome removed successfully");
  setTimeout(() => window.location.reload(), 1000);
}
</script>

<style scoped>
.management-container {
  min-height: 85vh;
  background: #FEFAE0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.management-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 40px;
  width: 100%;
  max-width: 1200px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(254, 250, 224, 0.2);
}

.management-header {
  margin-bottom: 32px;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.header-icon {
  color: #283618;
}

.management-title {
  font-size: 32px;
  font-weight: 900;
  color: #283618;
  letter-spacing: 1px;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
  margin: 0;
}

.management-subtitle {
  color: #606C38;
  font-size: 14px;
  margin: 0;
  font-weight: 500;
}

.search-section {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.search-wrapper {
  flex: 1;
  min-width: 250px;
  position: relative;
}

.search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: #606C38;
  opacity: 0.5;
}

.search-input {
  width: 100%;
  padding: 14px 14px 14px 44px;
  border: 2px solid #e0e5e0;
  border-radius: 10px;
  font-size: 15px;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.9);
  box-sizing: border-box;
  color: #283618;
}

.search-input:focus {
  outline: none;
  border-color: #606C38;
  background: white;
  box-shadow: 0 0 0 3px rgba(96, 108, 56, 0.1);
}

.filter-actions {
  display: flex;
  gap: 8px;
}

.filter-select {
  padding: 14px 16px;
  border: 2px solid #e0e5e0;
  border-radius: 10px;
  font-size: 15px;
  background: rgba(255, 255, 255, 0.9);
  color: #283618;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
}

.filter-select:focus {
  outline: none;
  border-color: #606C38;
  box-shadow: 0 0 0 3px rgba(96, 108, 56, 0.1);
}

.add-btn {
  padding: 14px 20px;
  background: linear-gradient(135deg, #DDA15E 0%, #BC6C25 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}

.add-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(221, 161, 94, 0.4);
  background: linear-gradient(135deg, #BC6C25 0%, #DDA15E 100%);
}

.disabled-btn {
  background: linear-gradient(135deg, #9ca3af 0%, #6b7280 100%);
  cursor: not-allowed;
  opacity: 0.6;
}

.disabled-btn:hover {
  transform: none;
  box-shadow: none;
  background: linear-gradient(135deg, #9ca3af 0%, #6b7280 100%);
}

.cancel-btn {
  padding: 14px 20px;
  font-size: 15px;
}

.remove-btn {
  padding: 10px 16px;
  font-size: 13px;
  background: linear-gradient(135deg, #BC6C25 0%, #8B4513 100%);
}

.remove-btn:hover {
  background: linear-gradient(135deg, #8B4513 0%, #BC6C25 100%);
  box-shadow: 0 8px 20px rgba(188, 108, 37, 0.4);
}

.table-container {
  overflow-x: auto;
  border-radius: 12px;
  border: 1px solid #e0e5e0;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
}

.data-table thead {
  background: linear-gradient(135deg, #283618 0%, #2f4f2f 100%);
}

.data-table th {
  padding: 16px;
  text-align: center;
  color: #FEFAE0;
  font-weight: 700;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.data-table tbody tr {
  border-bottom: 1px solid #e0e5e0;
  transition: background 0.2s ease;
}

.data-table tbody tr:hover {
  background: rgba(96, 108, 56, 0.05);
}

.data-table tbody tr:last-child {
  border-bottom: none;
}

.data-table td {
  padding: 16px;
  color: #283618;
  font-size: 14px;
}

.name-cell {
  font-weight: 600;
  color: #2f4f2f;
  text-align: center
}

.status-badge {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.status-completed {
  background: rgba(96, 108, 56, 0.15);
  color: #606C38;
}

.status-processing {
  background: rgba(221, 161, 94, 0.15);
  color: #DDA15E;
}

.status-pending {
  background: rgba(188, 108, 37, 0.15);
  color: #BC6C25;
}

.action-buttons {
  display: flex;
  gap: 8px;
  justify-content: center;
  align-items: center
}

.action-btn {
  padding: 8px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.view-btn {
  background: rgba(254, 250, 224, 0.8);
  color: #283618;
}

.view-btn:hover {
  background: #FEFAE0;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(254, 250, 224, 0.4);
}

.delete-btn {
  background: rgba(188, 108, 37, 0.1);
  color: #BC6C25;
}

.delete-btn:hover {
  background: rgba(188, 108, 37, 0.2);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(188, 108, 37, 0.3);
}

.empty-state {
  padding: 60px 20px;
  text-align: center;
  color: #606C38;
  font-size: 16px;
  font-weight: 500;
}

@media (max-width: 768px) {
  .management-card {
    padding: 24px;
  }

  .management-title {
    font-size: 24px;
  }

  .search-section {
    flex-direction: column;
  }

  .filter-actions {
    flex-direction: column;
  }

  .filter-select,
  .add-btn {
    width: 100%;
  }

  .table-container {
    font-size: 12px;
  }

  .data-table th,
  .data-table td {
    padding: 12px 8px;
    text-align: center;
    vertical-align: middle
  }
}
</style>