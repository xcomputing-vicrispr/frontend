<template>
  <div>
    <div class="p-6 bg-white shadow-md rounded-xl overflow-x-auto">
      <div class="flex justify-between items-center mb-4">
        <label for="download" class="font-semibold text-gray-700">Download results:</label>
        <select
          id="download"
          v-model="downloadOption"
          class="border border-gray-300 p-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none text-white bg-black"
        >
          <option v-if="downloadOption === ''" :value="''" disabled selected>Choose type file</option>
          <option value="csv">CSV</option>
          <option value="json">JSON</option>
        </select>
      </div>
    </div>

    <button 
      @click="showModal = true" 
      class="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
    >
      Send to mail
    </button>

    <!-- Modal -->
    <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-lg shadow-xl max-w-md w-full">
        <h2 class="text-xl font-bold mb-4">Enter emails</h2>

        <div class="mb-4">
          <div v-for="(_email, index) in emails" :key="index" class="mb-3">
            <input
              v-model="emails[index]"
              type="email"
              placeholder="example@example.com"
              class="w-full p-2 border border-gray-300 rounded"
            />
            <button
              v-if="emails.length > 1"
              @click="removeEmail(index)"
              class="mt-1 text-red-500 text-sm hover:text-red-700"
            >
              Remove
            </button>
          </div>

          <button 
            @click="addEmail" 
            class="text-blue-500 text-sm hover:text-blue-700"
          >
            + Add another email
          </button>
        </div>

        <div class="flex justify-end gap-2">
          <button
            @click="showModal = false"
            class="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            @click="submitEmails"
            class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
        <!-- Progress Info -->
    <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm font-semibold text-gray-700">Task ID: </span>
        <span class="text-sm text-blue-600 font-mono">{{ idNamefile || 'N/A' }}</span>
      </div>
      
      <div class="flex items-center justify-between">
        <span class="text-sm font-semibold text-gray-700">Status: </span>
        <span class="text-sm text-green-600 font-semibold">{{ status || 'N/A' }}</span>
      </div>

        <div class="flex items-center justify-between">
          <span class="text-sm font-semibold text-gray-700">Processing Log: </span>
          <span class="text-sm text-green-600 font-semibold">{{ log || 'N/A' }}</span>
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
     <!-- Status Notice -->
    <div v-if="status === 'calculating-index_processing'" class="mx-6 mb-4 bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-lg">
      <div class="flex items-start">
        <div class="flex-1">
          <p class="text-sm font-medium text-amber-800">
            sgRNA candidates found! Calculating scores...
          </p>
          <p class="text-xs text-amber-700 mt-1">
            Some metrics are ready for viewing (*) and some metrics are not (**). Click "Xem" to check individual candidates. All scores will be complete when status changes to "success".
          </p>
          <p class="text-xs text-amber-700 mt-2">
            <span class="font-medium">(*)</span> Primer Design, Lindel Prediction, Restriction Sites, CFD Score, Secondary Structure
          </p>
          <p class="text-xs text-amber-700 mt-1">
            <span class="font-medium">(**)</span> Efficiency Score, Off-target Analysis
          </p>
        </div>
      </div>
    </div>

    <div v-else-if="status === 'success'" class="mx-6 mb-4 bg-green-50 border-l-4 border-green-400 p-4 rounded-r-lg">
      <div class="flex items-start">
        <div class="flex-1">
          <p class="text-sm font-medium text-green-800">
            All sgRNA scores calculated successfully!
          </p>
          <p class="text-xs text-green-700 mt-1">
            Complete results are ready.
          </p>
        </div>
      </div>
    </div>
    <div class="overflow-x-auto p-6">
      <table class="min-w-full table-auto border-collapse border border-gray-300 text-sm">
        <thead class="bg-gray-100">
          <tr>
            <th class="border px-4 py-2">STT</th>
            <th class="border px-4 py-2">Target Sequence</th>
            <th class="border px-4 py-2">Location</th>
            <th class="border px-4 py-2">Strand</th>
            <th class="border px-4 py-2">GC Content (%)</th>
            <th class="border px-4 py-2">Self-complementary</th>
            <th class="border px-4 py-2">Chi tiết</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in resultData" :key="index" class="hover:bg-blue-50">
            <td class="border px-4 py-2">{{ index + 1 }}</td>
            <td class="border px-4 py-2 font-mono text-blue-800">{{ item.sequence }}</td>
            <td class="border px-4 py-2">{{ item.location }}</td>
            <td class="border px-4 py-2">{{ item.strand }}</td>
            <td class="border px-4 py-2">{{ (item['GC Content'] || 0).toFixed(2) }}%</td>
            <td class="border px-4 py-2">{{ item['Self-complementary'] }}</td>
            <td class="border px-4 py-2">
              <button
                @click="goToDetails(index)"
                class="bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
              >
                Xem
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { submitSendMail } from "../../api.ts"
import { toast } from 'vue3-toastify'
import LiveVisualAll from "../LiveVisualAll.vue"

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
select:focus {
  outline: none;
  border-color: #3b82f6;
}
</style>