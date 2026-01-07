<template>
  <div class="lindel-container">
    <p v-if="microScore === -999999" class="info-msg error">
      Not enough flank data to compute
    </p>
    <p v-else-if="!lindel || !lindel.data" class="info-msg">
      Computing...
    </p>

    <div v-else-if="parsedLinedelData.length <= 1" class="info-msg warning">
      Only Available for NGG PAM
    </div>

    <div v-else class="table-wrapper">
      <table class="lindel-table">
        <thead>
          <tr>
            <th class="text-left">Type</th>
            <th class="text-center">Size</th>
            <th class="text-center">Pos</th>
            <th class="text-right">Freq (%)</th>
            <th class="text-left">Description</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <template v-for="(row, index) in parsedLinedelData" :key="index">
            <tr class="main-row">
              <td class="text-left">
                <span :class="['type-badge', row.indel_type]">
                  {{ row.indel_type }}
                </span>
              </td>
              <td class="text-center font-mono">{{ row.size }}</td>
              <td class="text-center">{{ row.position !== null ? row.position : '—' }}</td>
              <td class="text-right font-mono bold">{{ row.frequency.toFixed(2) }}</td>
              <td class="text-left truncate">{{ row.description }}</td>
              <td class="text-center">
                <button @click="toggleRow(index)" class="btn-action">
                  {{ expandedRows[index] ? 'Hide' : 'View' }}
                </button>
              </td>
            </tr>

            <tr v-if="expandedRows[index]" class="expanded-row">
              <td colspan="6">
                <div class="expanded-content">
                  <div class="data-block">
                    <label>Full sequence</label>
                    <div class="sequence-display">{{ row.sequence }}</div>
                  </div>
                  <div class="data-block">
                    <label>Indel visualization</label>
                    <div class="visual-display">{{ formatVisual(row.visual) }}</div>
                  </div>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue"

const props = defineProps({
  lindel: {
    type: Object,
    default: null
  },
  microScore: {
    type: Number,
    default: null
  }
})

const expandedRows = ref<Record<number, boolean>>({})

const formatVisual = (visual: string) => {
  if (!visual) return ''
  return visual.trim();
}

const parsedLinedelData = computed(() => {
  if (!props.lindel) {
    console.log('No lindel data provided')
    return []
  }

  if (!props.lindel.data) {
    console.log('No lindel.data')
    return []
  }

  let dataString = props.lindel.data
  
  if (typeof dataString !== 'string') {
    if (dataString.toString) {
      dataString = dataString.toString()
    } else {
      console.error('Cannot convert lindel.data to string')
      return []
    }
  }

  try {
    const lines = dataString.split('\n').filter((line: string) => line.trim())
    
    const dataLines = lines.filter((line: string) => {
      const parts = line.split('\t')
      return parts.length === 9 && line.includes('seq_')
    })
    
    console.log('Data lines parsed:', dataLines.length)

    return dataLines.map((line: string) => {
      const parts = line.split('\t').map((p: string) => p.trim())
      
      return {
        name: parts[0] || 'seq_1',
        sequence: parts[1] || '',
        frameshift_ratio: parseFloat(parts[2]) || 0,
        indel_type: parts[3]?.toLowerCase() || 'deletion',
        size: parts[4] ? (isNaN(parseInt(parts[4])) ? parts[4] : parseInt(parts[4])) : 0,
        position: parts[5] ? (parts[5] === '' ? null : parseInt(parts[5])) : null,
        frequency: parseFloat(parts[6]) || 0,
        description: parts[7] || '',
        visual: parts[8] || ''
      }
    })
  } catch (error) {
    console.error('Error parsing lindel data:', error)
    return []
  }
})

const toggleRow = (index: number) => {
  expandedRows.value[index] = !expandedRows.value[index]
}
</script>



<style scoped>

.section-title {
  font-weight: 600;
  margin-bottom: 0.5rem;
  font-size: 1.25rem;
}

.lindel-table {
  width: 100%;
  margin-top: 1.25rem;
  border-collapse: separate;
  border-spacing: 0;
  margin: 20px 0;
  font-size: 14px;
  border: 2px solid #000; 
  text-align: center;
  border-radius: 8px;
  overflow: hidden;
}

.lindel-table th, .lindel-table td {
  padding: 10px 12px;
  text-align: center;
  border-bottom: 1px solid #ddd;
}

.lindel-table th {
  background-color: #f2f2f2;
  font-weight: bold;
  color: #333;
}

.lindel-table tbody tr:nth-child(even) {
  background-color: #f9f9f9;
}

.lindel-table tbody tr:hover {
  background-color: #e6f7ff;
}

/* Badge cho Deletion/Insertion */
.type-badge {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: bold;
  text-transform: uppercase;
  border: 1px solid transparent;
}

.type-badge.deletion {
  background-color: #fee2e2;
  color: #dc2626;
  border-color: #fca5a5;
}

.type-badge.insertion {
  background-color: #dcfce7;
  color: #16a34a;
  border-color: #86efac;
}

/* Helpers */
.text-left { text-align: left; }
.text-center { text-align: center; }
.text-right { text-align: right; }
.font-mono { font-family: 'Courier New', monospace; }
.bold { font-weight: bold; }

.truncate {
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Button action */
.btn-action {
  color: #2563eb;
  font-weight: 600;
  background: none;
  border: none;
  cursor: pointer;
  text-decoration: underline;
}

.btn-action:hover {
  color: #1d4ed8;
}

/* Expanded Section - Đồng bộ với sequence-display của bạn */
.expanded-row {
  background-color: #fff !important;
}

.expanded-content {
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: left;
}

.data-block label {
  font-size: 12px;
  color: #666;
  font-weight: 600;
  display: block;
  margin-bottom: 4px;
}

.sequence-display, .visual-display {
  font-family: 'Courier New', monospace;
  font-size: 13px;
  background-color: #f5f5f5; /* Giống màu sequence-display của bạn */
  padding: 10px;
  border-radius: 6px;
  border: 1px solid #ddd;
  word-break: break-all;
  white-space: pre-wrap;
  color: #333;
}

.info-msg {
  color: #666;
  font-style: italic;
  padding: 10px;
}

.info-msg.error {
  color: #dc2626;
}
</style>