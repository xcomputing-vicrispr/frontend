<template>
  <div>
    <div v-if="!status">
      Loading...
      Please reload your page to get your job!
    </div>
    <sgRNAFounding v-else-if="status === 'queued' || status === 'Finding' || status ==='pending'" 
                   :idnamefile="idnamefile"
                   :status="status"
                   :log="logQuery" />
    <sgRNA0Res v-else-if="status === 'no_result'"
                :status="status"
                :log="logQuery"
                :id-namefile="idnamefile"
                :metadata="metadata" />
    <!-- Status: Success/Completed -->
    <sgRNAFounded 
    v-else-if="resultData != null && mn != null && full_template != null && 
    (status === 'success' || status === 'calculating-index_processing')"
    :result-data="resultData"
    :status="status"
    :log="logQuery"
    :id-namefile="idnamefile"
    :table-data="tableData"
    :exo-intro-data="exo_introData"
    :vis-strand="vis_strand" 
    :full-template="full_template"
    :mn="mn"/>
    
    <!-- Status: Error/Failed -->
    <sgRNAError v-else-if="status==='failed'"
                :status="status"
                :log="logQuery"
                :id-namefile="idnamefile" />
    
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getsgRNAListFromFile, getFastaData } from "../api/api"
import sgRNAFounding from '../components/ResultHandle/sgRNAFounding.vue'
import sgRNAFounded from '../components/ResultHandle/sgRNAFounded.vue'
import sgRNAError from '../components/ResultHandle/sgRNAError.vue'
import sgRNA0Res from '../components/ResultHandle/sgRNA0Res.vue'

const route = useRoute()
const resultData = ref(null)
const metadata = ref(null)
const status = ref('')
const task_type = ref('')
const logQuery = ref('')
const idnamefile = ref("")
const queue_task_id = ref('')
const tableData = ref<any[]>([])
const vis_strand = ref<any[]>([])
const exo_introData = ref<any[]>([])

const full_template = ref(null)
const mn = ref(null)

onMounted(async () => {
  idnamefile.value = route.params.id
  const rawData = await getsgRNAListFromFile(idnamefile.value)
    
  // Lấy header (dòng đầu tiên)
  const headerData = rawData[0]
  metadata.value = headerData
  status.value = headerData['status']
  task_type.value = headerData['type_task']
  console.log(status.value)
  queue_task_id.value = headerData['queue_task_id']
  logQuery.value = headerData['log']

  const twobitfile = headerData['spec'].split(":")[1] + ".2bit"
  
  console.log(status.value)
  console.log(mn.value)
  console.log(full_template.value)
  // Nếu status là success/completed, xử lý data

  console.log(task_type.value)
  if (status.value === 'success' || status.value === 'calculating-index_processing') {
    resultData.value = rawData.slice(1)
    exo_introData.value = rawData[rawData.length - 1]
      
    tableData.value = resultData.value.map(item => item.location)
    vis_strand.value = resultData.value.map(item => item.strand)

    if (task_type.value === 'fasta') {
        mn.value = 0
        full_template.value = headerData['name']
        console.log("da vao dc day")
    }
    else if (task_type.value === 'coordinate') {
      //neu no la coordinate
      console.log("da o trong coordinate")
      const calling_fasta = headerData['name']
      const loca = calling_fasta.split(':')[0]
      const part = calling_fasta.split(':')[1]
      const mnn = parseInt(part.split('-')[0])
      const mxx = parseInt(part.split('-')[1])

      console.log("loca:", loca);

      console.log(typeof(twobitfile))
      console.log(typeof(loca))
      console.log(typeof(mnn))
      console.log(typeof(mxx))

      const res = await getFastaData(twobitfile, loca, mnn - 1000, mxx + 1000);
      full_template.value = res.real_seq
      mn.value = mnn - 1000

      console.log(mn)
      console.log(full_template)
    }
    else {
      //TRUONG HOP REQUEST LA GENE_NAME
      console.log("da o trong nay")
      console.log(rawData)

      let loca = null;
      if (resultData.value.length > 0 && resultData.value[0].location) {
          loca = resultData.value[0].location.split(':')[0];
      }
      console.log("loca:", loca);
      
      const locationsToCompare = resultData.value.map(item => {
        const parts = item.location ? item.location.split(':') : []
        return parseInt(parts[1], 10)
      }).filter(value => !isNaN(value)); 

      const mnn = Math.min(...locationsToCompare)
      const mx = Math.max(...locationsToCompare)
      
      console.log(mnn, mx)

      console.log(mnn, mx)
      console.log(typeof(twobitfile))
      console.log(typeof(loca))
      console.log(typeof(mnn))
      console.log(typeof(mx))
      mn.value = Math.max(1, mnn - 1000)
      const res = await getFastaData(twobitfile, loca, Math.max(1, mnn - 1000), mx + 1000);
      full_template.value = res.real_seq

      console.log(twobitfile)


      console.log(mn.value)
      console.log(full_template.value)
  }
  }
})
</script>