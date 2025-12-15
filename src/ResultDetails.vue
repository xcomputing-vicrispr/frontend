<script setup lang="ts">
import {onUnmounted, onMounted, ref} from 'vue'
import {getPrimer, getSingleBowtie, getSingleBowtieDetails, indexComputingResult, getLindelPre, getREData, getScoreDetails} from "./api.ts";
import { useRoute, useRouter } from 'vue-router'
import { useTaskStore, usePrimerConfigStore } from './globalVar'
import LiveVisualDetail from "./components/LiveVisualDetail.vue" 

const downloadOption = ref('')
const bowtie_seq = ref('')
const spe_name = ref('')
const pam = ref('')
const xx = ref('')
const lindel = ref(null)
const re = ref(null)
const mm = ref(null)
const mmdt = ref(null)
const mmseq = ref(null)
const idnamefile = ref(0)
const idRow = ref(0)
const router = useRouter()


const template_seq = ref('')
const start_tem = ref('')
const end_tem = ref('')

const microScore = ref(null)
const rs2 = ref(null)
const rs3 = ref(null)
const structure = ref(null)
const cfd = ref(null)

let interval: any = null;

const route = useRoute()

const resultPrimer = ref(null)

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

const offTargets = [
  { location: 'chr12:893808184', mismatches: 3 }
]

onMounted(async () => {
  idnamefile.value = route.params.id
  idRow.value = route.params.itemId

  const primerCS = usePrimerConfigStore()
  try {
  xx.value = await getPrimer(idnamefile.value, idRow.value, primerCS.min_product_size, primerCS.max_product_size, 
                            primerCS.min_primer_size, primerCS.max_primer_size, primerCS.optimal_primer_size, 
                            primerCS.min_tm, primerCS.max_tm, primerCS.optimal_tm)
  } catch (error) {
    console.error("Error fetching primer data:", error);
  }
  bowtie_seq.value = xx.value.second
  spe_name.value = xx.value.third


  start_tem.value = xx.value.start_tem
  end_tem.value = xx.value.end_tem
  template_seq.value = xx.value.fourth
  resultPrimer.value = xx.value.first



  try {
    re.value = await getREData(idnamefile.value, idRow.value);
  } catch (error) {
    console.error("Error fetching restriction enzyme data:", error);
  }
  console.log("---------------------")
  console.log(re.value)
  console.log(xx)
  console.log(bowtie_seq.value)
  console.log("---------------------")
  console.log("---------------------")


  try {
    lindel.value = await getLindelPre(idnamefile.value, idRow.value);
    console.log(lindel)
  } catch (error) {
    console.error("Error fetching lindel data:", error);
  }


  try {
    const effData = await getScoreDetails(idnamefile.value, idRow.value)
    microScore.value = effData.micro_score
    rs2.value = effData.ml_score
    rs3.value = effData.rs3
    structure.value = effData.structure
    cfd.value = effData.cfd_score
    console.log("Efficiency Data:", effData)
  } catch (error) {
    console.error("Error fetching efficiency data:", error);
  }



  try {
    const bowtieResult = await getSingleBowtieDetails(idnamefile.value, idRow.value);
    
    // Parse the data string into array of objects
    if (bowtieResult.data && typeof bowtieResult.data === 'string') {
      const locations = bowtieResult.data.split(';').filter(loc => loc.trim());
      mm.value = locations.map(loc => {
        const parts = loc.trim().split(',,');
        const position = parts[0];
        const mutations = parts[1] || '';
        const mismatchCount = mutations ? mutations.split(',').length : 0;
        return {
          location: position,
          mismatches: mismatchCount
        };
      });
    } else {
      mm.value = [];
    }
    
    // Parse mismatch_region string into array
    if (bowtieResult.mismatch_region && typeof bowtieResult.mismatch_region === 'string') {
      mmdt.value = bowtieResult.mismatch_region.split(';').map(r => r.trim());
    } else {
      mmdt.value = [];
    }
    
    mmseq.value = bowtieResult.mm_sequence || [];
    console.log(bowtieResult)
  } catch (error) {
    console.error("Error fetching bowtie result data:", error);
  }

})

onUnmounted(() => {
  clearInterval(interval)
})
</script>

<template>
  <div class="p-4">
    <h2 class="font-semibold mb-2">Target Sequence</h2>
    <h1 class="sequence-display">{{ bowtie_seq || 'Computing...' }}</h1>
  </div>

  <div class="p-4">
    <div class="score-card">
      <span class="score-label">CFD Score:</span>
      <span class="score-value">{{ cfd?.toFixed(3) || 'Computing...' }}</span>
    </div>

    <div class="score-card">
      <span class="score-label">Micro-homology:</span>
      <span class="score-value">
        {{ microScore === -999999 ? 'Not enough flank data to compute' : microScore?.toFixed(3) || 'Computing...' }}
      </span>
    </div>

    <div class="score-card">
      <span class="score-label">Rule Set 2 (Doench 2016):</span>
      <span class="score-value">
        {{ microScore === -999999 ? 'Not enough flank data to compute' : rs2?.toFixed(3) || 'Computing...' }}
      </span>
    </div>

    <div class="score-card">
      <span class="score-label">Rule Set 3 (Doench 2022):</span>
      <span class="score-value">
        {{ microScore === -999999 ? 'Not enough flank data to compute' : rs3?.toFixed(3) || 'Computing...' }}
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
    <h2 class="font-semibold mb-2">Primers</h2>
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

    <!-- Off-target Table -->
    <h2 class="font-semibold mb-2">Mismatches</h2>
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
    
  
  <div class="p-4">
    <h2 class="font-semibold mb-2">Lindel Prediction</h2>

    <p v-if="microScore === -999999" class="text-gray-500">Not enough flank data to compute</p>

    <!-- Nếu đang tính -->
    <p v-else-if="!lindel || !lindel.data" class="text-gray-500">Computing...</p>

    <!-- Nếu có dữ liệu -->
    <pre v-else class="prediction-box">{{ lindel.data }}</pre>
  </div>
</template>

<style scoped>
select:focus {
  outline: none;
  border-color: #3b82f6;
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

/* Thêm các class CSS cho phần còn lại */
.scores-section {
  background-color: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  border: 2px solid #e0e0e0;
}

.score-card {
  background: white;
  padding: 12px;
  border-radius: 6px;
  border: 1px solid #ddd;
  display: flex;
  flex-direction: column;
  gap: 4px;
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

.prediction-box {
  background-color: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 12px;
  overflow-x: auto;
  font-size: 13px;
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