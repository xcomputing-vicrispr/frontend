<template>
  <div>
    <!-- Score Card với Dropdown -->
    <div class="score-card">
      <div>
        <span class="score-label">Out-of-frame </span>
        <a href="https://www.nature.com/articles/nmeth.3015" class="score-label" target="_blank">(Bae et al. 2014)</a>
        <span class="info-icon" data-tooltip="Range: (0-1). Probability of frameshift mutations when the cleavage site is repaired, only for deletions. Detail like mh-Score from Bae et al. 2014 or sequences,.. can be accessed via the button on the right" style="margin-left: 8px;"> i</span>
      </div>
      <div class="score-value-container">
        <span class="score-value">
          {{ microScore === -999999 ? 'Not enough flank data to compute' : typeof microScore === 'number' ? microScore.toFixed(3) : 'Computing...' }}
        </span>

        <button 
          v-if="typeof microScore === 'number' && microScore !== -999999"
          class="dropdown-toggle"
          @click="isDropdownOpen = !isDropdownOpen"
          :aria-expanded="isDropdownOpen"
          title="Xem chi tiết"
        >
          <span class="triangle" :class="{ open: isDropdownOpen }">▶</span>
        </button>
      </div>

      <div v-if="isDropdownOpen && (typeof microScore === 'number' && microScore !== -999999)" class="dropdown-menu">
        <div v-if="isLoadingDetails" class="dropdown-loading">
          Đang tải dữ liệu...
        </div>
        <div v-else-if="dropdownError" class="dropdown-error">
          {{ dropdownError }}
        </div>
        <div v-else class="dropdown-content">
            {{dropdownData.wild_seq}}
          <table class="microhomology-table">
            <thead>
              <tr>
                <th>mh-Score</th>
                <th>Sequence</th>
                <th>Frameshift</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in dropdownData.data" :key="index">
                <td class="score-cell">{{ Number(item.score).toFixed(1) }}</td>
                                <td class="sequence-cell">
                  <div class="sequence-row">
                    <span class="seq-content">{{ generateSeq1(dropdownData.clea1, item.seq1_idx) }}{{generateSeq2(dropdownData.clea2, item.seq2_idx) }}
                    </span>
                  </div>
                </td>
                <td frameshift-cell>
                  <span :class="{ frameshift: item.delta % 3 === 0, 'no-frameshift': item.delta % 3 !== 0 }">
                    {{ item.delta }} bp - {{ item.delta % 3 === 0 ? 'frameshift' : 'no frameshift' }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="!dropdownData.data || dropdownData.data.length === 0" class="no-data-message">
            No MMEJ found
          </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue"

interface Props {
  microScore?: number | null;
  idFile: string | number;
  idRow: string | number; 
  onFetchDetails?: (idFile: string | number, idRow: string | number) => Promise<any>;
}

const props = withDefaults(defineProps<Props>(), {
  microScore: null,
  idFile: '',
  idRow: 0
})

const isDropdownOpen = ref(false)
const dropdownData = ref({
  data: [],
  wild_seq: '',
  clea1: '',
  clea2: ''
})
const isLoadingDetails = ref(false)
const dropdownError = ref(null)

watch(isDropdownOpen, async (newVal) => {
  if (newVal && !isLoadingDetails.value) {
    await fetchDropdownData()
  }
})

const fetchDropdownData = async () => {
  isLoadingDetails.value = true
  dropdownError.value = null
  
  try {
    let data = ""
    if (props.onFetchDetails) {
      data = await props.onFetchDetails(String(props.idFile), String(props.idRow))
    }
    dropdownData.value = data
  } catch (error) {
    dropdownError.value = error instanceof Error ? error.message : 'Không thể tải dữ liệu chi tiết'
    console.error('Dropdown data error:', error)
  } finally {
    isLoadingDetails.value = false
  }
}

const generateSeq1 = (ori_seq: string, seq1_idx: number): string => {
  const prefix = ori_seq.slice(0, seq1_idx + 1);
  
  const gapLength = ori_seq.length - prefix.length;
  
  return prefix + "-".repeat(gapLength);
}

const generateSeq2 = (ori_seq: string, seq2_idx: number): string => {
  const dashes = "-".repeat(seq2_idx + 1);
  
  const suffix = ori_seq.slice(seq2_idx + 1);
  
  return dashes + suffix;
}

const formatLabel = (key: string) => {
  return key
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

const formatValue = (value: any) => {
  if (typeof value === 'number') {
    return value.toFixed(3)
  }
  return value
}
</script>

<style scoped>
.score-card {
  background: white;
  padding: 12px;
  border-radius: 6px;
  border: 1px solid #ddd;
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 0.5rem;
  position: relative;
}

.score-label {
  font-size: 12px;
  color: #666;
  font-weight: 600;
}

.score-value-container {
  display: flex;
  align-items: center;
  gap: 8px;
}

.score-value {
  font-size: 18px;
  color: #333;
  font-weight: bold;
  flex: 1;
}

.dropdown-toggle {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
  display: flex;
  align-items: center;
  color: #DDA15E;
  font-size: 12px;
  transition: color 0.2s ease;
}

.dropdown-toggle:hover {
  color: #DDA15E;
}

.triangle {
  display: inline-block;
  transition: transform 0.3s ease;
  font-size: 0.75rem;
  margin-right: 2px;
}

.triangle.open {
  transform: rotate(90deg);
}

.dropdown-menu {
  margin-top: 8px;
  padding: 12px;
  background-color: #f9f9f9;
  border: 1px solid #ddd;
  border-radius: 4px;
  border-top: 3px solid #DDA15E;
  animation: slideDown 0.3s ease;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.dropdown-loading {
  padding: 12px;
  text-align: center;
  font-size: 14px;
  color: #666;
}

.dropdown-error {
  padding: 12px;
  text-align: center;
  font-size: 14px;
  color: #dc2626;
  background-color: #fee2e2;
  border-radius: 4px;
}

.dropdown-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dropdown-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px;
  background-color: white;
  border-radius: 4px;
  border: 1px solid #ddd;
  font-size: 14px;
}

.item-label {
  font-weight: 600;
  color: #666;
}

.item-value {
  color: #DDA15E;
  font-weight: bold;
  word-break: break-word;
  text-align: right;
  margin-left: 12px;
}
.micro-item {
  border-bottom: 1px solid #e5e7eb;
  padding: 8px 0;
}

.micro-title {
  font-weight: 600;
  margin-bottom: 4px;
  color: #374151;
}

.micro-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
}

.item-label {
  color: #6b7280;
}

.item-value {
  font-weight: 500;
}

.item-value.mono {
  font-family: monospace;
}

.item-value.score {
  color: #DDA15E;
}

.micro-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* Bảng Microhomology */
.microhomology-table {
  width: 100%;
  border-collapse: collapse;
  background-color: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  font-size: 13px;
}

.microhomology-table thead {
  background: linear-gradient(135deg, #DDA15E 0%, #d4941f 100%);
  color: white;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.microhomology-table thead th {
  padding: 14px 12px;
  text-align: left;
  font-weight: 700;
  border: none;
}

.microhomology-table thead th:first-child {
  padding-left: 16px;
}

.microhomology-table thead th:last-child {
  padding-right: 16px;
}

.microhomology-table tbody tr {
  border-bottom: 1px solid #e5e7eb;
  transition: all 0.2s ease;
}

.microhomology-table tbody tr:hover {
  background-color: #faf7f2;
  box-shadow: inset 0 0 8px rgba(221, 161, 94, 0.1);
}

.microhomology-table tbody tr:last-child {
  border-bottom: none;
}

.microhomology-table td {
  padding: 12px;
  color: #374151;
}

.microhomology-table td:first-child {
  padding-left: 16px;
}

.microhomology-table td:last-child {
  padding-right: 16px;
}

/* Score Cell */
.score-cell {
  font-weight: 700;
  color: #DDA15E;
  font-size: 15px;
  min-width: 60px;
}

/* Sequence Cell */
.sequence-cell {
  font-family: 'Courier New', monospace;
  background-color: #f9f9f9;
  color: #1f2937;
  word-break: break-all;
  letter-spacing: 0.5px;
  font-size: 15px;
  padding: 10px 12px !important;
  border-radius: 4px;
  max-width: 300px;
  overflow-x: auto;
}

.sequence-row {
  display: flex;
  font-size: 15px;
  align-items: center;
}

.seq-content {
  white-space: nowrap;
  display: inline-block;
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
      max-width: 300px;
      line-height: 1.4;
      margin-top: 8px;
      z-index: 1000;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      pointer-events: none;
      animation: fadeIn 0.2s ease-in-out;
    }
    .no-data-message {
      padding: 20px;
      text-align: center;
      color: #666;
      font-style: italic;
      background-color: white;
      border-radius: 4px;
      border: 1px dashed #ccc;
    }

  

</style>