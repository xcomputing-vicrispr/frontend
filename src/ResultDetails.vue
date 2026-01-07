<template>
  <div class="p-4">
    <h2 class="font-semibold mb-2">Target Sequence</h2>
    <h1 class="sequence-display">{{ bowtie_seq || 'Computing...' }}</h1>
  </div>
  <h3>Note: You can reload to update the score if they are computing</h3>
  <div class="p-4">
    
    <div class="score-card">
      <span class="score-label">CFD Score:</span>
      <span class="score-value">{{ typeof microScore === 'number' ? cfd.toFixed(3) : 'Computing...' }}</span>
    </div>

    <!-- <div class="score-card">
      <span class="score-label">Micro-homology (Bae et al. 2014):</span>
      <span class="score-value">
        {{ microScore === -999999 ? 'Not enough flank data to compute' : typeof microScore === 'number' ? microScore.toFixed(3) : 'Computing...' }}
      </span>
    </div> -->

    <Microhomology 
    :microScore="microScore"
    :idFile="idnamefile"
    :idRow="idRow"
    :onFetchDetails="fetchMicroDetails"
  />

    <div class="score-card">
      <span class="score-label">Rule Set 2 (Doench et al. 2022):</span>
      <span class="score-value">
        {{ 
          microScore === -999999 
            ? 'Not enough flank data to compute' 
            : rs3 === 'N/S' 
              ? 'Only for NGG PAM' 
              : typeof rs3 === 'number' 
                ? rs2.toFixed(3) 
                : 'Computing...' 
        }}
      </span>
    </div>

    <div class="score-card">
      <span class="score-label">Rule Set 3 (Doench 2022):</span>
      <span class="score-value">
        {{ 
          microScore === -999999 
            ? 'Not enough flank data to compute' 
            : rs3 === 'N/S' 
              ? 'Only for NGG PAM' 
              : typeof rs3 === 'number' 
                ? rs3.toFixed(3) 
                : 'Computing...' 
        }}
      </span>
    </div>

    <div v-if="structure" class="score-card col-span-2">
      <span class="score-label">Secondary Structure:</span>
      <pre class="text-xs mt-1">{{ structure }}</pre>
    </div>

    <!-- Primer Table -->
    <LiveVisualDetail v-if="resultPrimer && re"
      :template_seq="template_seq"
      :start_tem="start_tem"
      :end_tem="end_tem"
      :resultPrimer="resultPrimer"
      :re="re"
    />

    <!-- Primers Section -->
    <div class="section-header">
      <button @click="toggleSection('primers')" class="toggle-btn">
        <span class="triangle" :class="{ open: sections.primers }">▶</span>
      </button>
      <h2 class="font-semibold">Primers</h2>
    </div>
    <div v-if="sections.primers" class="section-content">
      <table class="primer-table">
        <thead>
          <tr>
            <th v-for="col in primerColumns" :key="col">
              {{ col }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="!resultPrimer">
            <td :colspan="primerColumns.length">
              Computing primer candidates...
            </td>
          </tr>
          <tr v-else-if="resultPrimer.length === 0">
            <td :colspan="primerColumns.length">
              No primer pairs found.
              Please check your primer design parameters and try again. If your target sequence is too close to the sequence boundaries, it might not have enough buffer sequence on either side to select appropriate primers
            </td>
          </tr>
          <tr v-else v-for="(pair, index) in resultPrimer" :key="index">
            <td>{{ index + 1 }}</td>
            <td>{{ pair['left_sequence'] }}</td>
            <td>{{ pair['left_position'] }}</td>
            <td>{{ pair['left_tm'] }}</td>
            <td>{{ pair['right_sequence'] }}</td>
            <td>{{ pair['right_position'] }}</td>
            <td>{{ pair['right_tm'] }}</td>
            <td>{{ pair['product_size'] }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mismatches Section -->
    <div class="section-header">
      <button @click="toggleSection('mismatches')" class="toggle-btn">
        <span class="triangle" :class="{ open: sections.mismatches }">▶</span>
      </button>
      <h2 class="font-semibold">Mismatches</h2>
    </div>
    <div v-if="sections.mismatches" class="section-content">
      <table class="primer-table">
        <thead>
          <tr>
            <th v-for="col in bowtieColumns" :key="col">
              {{ col }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="mm === null">
            <td :colspan="bowtieColumns.length">Computing...</td>
          </tr>
          <tr v-else-if="mm.length === 0">
            <td :colspan="bowtieColumns.length">No off-targets found</td>
          </tr>
          <tr v-else v-for="(item, index) in mm" :key="index">
            <td>{{ index + 1 }}</td>
            <td>{{ item.location }}</td>
            <td>{{ mmseq[index] }}</td>
            <td>{{ item.mismatches }}</td>
            <td>{{ mmdt[index] }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Lindel Prediction Section -->
    <div class="section-header">
      <button @click="toggleSection('lindel')" class="toggle-btn">
        <span class="triangle" :class="{ open: sections.lindel }">▶</span>
      </button>
      <h2 class="font-semibold">Lindel Prediction Results</h2>
    </div>
    <div v-if="sections.lindel" class="section-content">
      <LindelTable v-if="lindel && microScore"
        :lindel="lindel"
        :microScore="microScore"/>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue"
import { getPrimer, getSingleBowtie, getSingleBowtieDetails, getLindelPre, getREData, getScoreDetails, getMMEJDetails } from "./api.ts"
import { useRoute } from 'vue-router'
import { usePrimerConfigStore } from './globalVar'
import LiveVisualDetail from "./components/LiveVisualDetail.vue" 
import LindelTable from "./components/MetricsDetail/LindelTable.vue" 
import Microhomology from "./components/MetricsDetail/Microhomology.vue" 

const bowtie_seq = ref('')
const xx = ref('')
const lindel = ref(null)
const re = ref(null)
const mm = ref(null)
const mmdt = ref(null)
const mmseq = ref(null)
const idnamefile = ref(0)
const idRow = ref(0)

const template_seq = ref('')
const start_tem = ref('')
const end_tem = ref('')

const microScore = ref(null)
const rs2 = ref(null)
const rs3 = ref(null)
const structure = ref(null)
const cfd = ref(null)

const route = useRoute()
const resultPrimer = ref(null)

const mmej = ref(null)


const sections = ref({
  primers: true,
  mismatches: true,
  lindel: true
})

const primerColumns = [
  'STT',
  'Left primer',
  'Left location',
  'Left TM',
  'Right primer',
  'Right location',
  'Right TM',
  'Product size'
]

const bowtieColumns = [
  'STT',
  'Location',
  'Sequence',
  'Mismatches',
  'Region'
]

const toggleSection = (section: 'primers' | 'mismatches' | 'lindel') => {
  sections.value[section] = !sections.value[section]
}

onMounted(async () => {
  idnamefile.value = route.params.id
  idRow.value = route.params.itemId

  const primerCS = usePrimerConfigStore()
  try {
    xx.value = await getPrimer(idnamefile.value, idRow.value, primerCS.min_product_size, primerCS.max_product_size, 
                              primerCS.min_primer_size, primerCS.max_primer_size, primerCS.optimal_primer_size, 
                              primerCS.min_tm, primerCS.max_tm, primerCS.optimal_tm)
  } catch (error) {
    console.error("Error fetching primer data:", error)
  }
  bowtie_seq.value = xx.value.second
  start_tem.value = xx.value.start_tem
  end_tem.value = xx.value.end_tem
  template_seq.value = xx.value.fourth
  resultPrimer.value = xx.value.first

  try {
    re.value = await getREData(idnamefile.value, idRow.value)
  } catch (error) {
    console.error("Error fetching restriction enzyme data:", error)
  }

  try {
    lindel.value = await getLindelPre(idnamefile.value, idRow.value)
  } catch (error) {
    console.error("Error fetching lindel data:", error)
  }


  try {
    const effData = await getScoreDetails(idnamefile.value, idRow.value)
    microScore.value = effData.micro_score
    rs2.value = effData.ml_score
    rs3.value = effData.rs3
    structure.value = effData.structure
    cfd.value = effData.cfd_score
  } catch (error) {
    console.error("Error fetching efficiency data:", error)
  }

  try {
    const bowtieResult = await getSingleBowtieDetails(idnamefile.value, idRow.value)
    
    if (bowtieResult.data && typeof bowtieResult.data === 'string') {
      const locations = bowtieResult.data.split(';').filter(loc => loc.trim())
      mm.value = locations.map(loc => {
        const parts = loc.trim().split(',,')
        const position = parts[0]
        const mutations = parts[1] || ''
        const mismatchCount = mutations ? mutations.split(',').length : 0
        return {
          location: position,
          mismatches: mismatchCount
        }
      })
    } else {
      mm.value = []
    }
    
    if (bowtieResult.mismatch_region && typeof bowtieResult.mismatch_region === 'string') {
      mmdt.value = bowtieResult.mismatch_region.split(';').map(r => r.trim())
    } else {
      mmdt.value = []
    }
    
    mmseq.value = bowtieResult.mm_sequence || []
  } catch (error) {
    console.error("Error fetching bowtie result data:", error)
  }

  console.log(rs2.value)
  console.log(rs3.value)
})

const fetchMicroDetails = async (idFile, idRow) => {
  const effData = await getMMEJDetails(idFile, idRow)
  return effData
}

onUnmounted(() => {
})
</script>

<style scoped>
select:focus {
  outline: none;
  border-color: #3b82f6;
}

/* Section Headers */
.section-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1.5rem;
  margin-bottom: 0.5rem;
}

.toggle-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  color: #333;
}

.toggle-btn:hover {
  color: #2563eb;
}

.triangle {
  display: inline-block;
  transition: transform 0.3s ease;
  font-size: 0.75rem;
}

.triangle.open {
  transform: rotate(90deg);
}

.section-content {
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

.primer-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  margin: 20px 0;
  font-size: 14px;
  text-align: center;
  border: 2px solid #000;
  border-radius: 8px;
  overflow: hidden;
}

.primer-table th, .primer-table td {
  padding: 10px 12px;
  border-bottom: 1px solid #ddd;
}

.primer-table th {
  background-color: #f2f2f2;
  font-weight: bold;
}

.primer-table tbody tr:nth-child(even) {
  background-color: #f9f9f9;
}

.primer-table tbody tr:hover {
  background-color: #e6f7ff;
}

.primer-table th:first-child {
  border-top-left-radius: 8px;
}

.primer-table th:last-child {
  border-top-right-radius: 8px;
}

.primer-table tbody tr:last-child td:first-child {
  border-bottom-left-radius: 8px;
}

.primer-table tbody tr:last-child td:last-child {
  border-bottom-right-radius: 8px;
}

.score-card {
  background: white;
  padding: 12px;
  border-radius: 6px;
  border: 1px solid #ddd;
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 0.5rem;
}

.score-label {
  font-size: 12px;
  color: #666;
  font-weight: 600;
}

.score-value {
  font-size: 18px;
  color: #333;
  font-weight: bold;
}

.sequence-display {
  font-family: 'Courier New', monospace;
  font-size: 16px;
  font-weight: 600;
  background-color: #f5f5f5;
  padding: 12px;
  border-radius: 6px;
  word-break: break-all;
}
</style>