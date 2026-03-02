<script setup lang="ts">
import {computed, ref} from "vue";
import {toast} from "vue3-toastify";
import Plot from "../components/Visualize/Plot.vue";

const file = ref<File | null>(null)
const fileName = computed(() => file.value?.name || "Chưa chọn file")
const columns = ref<string[]>([])
const tableData = ref<any[]>([])
const metadata = ref<Record<string, string>>({})

const isUploaded = ref(false)

const handleFileChange = async (e: Event) => {
  const obj = e.target as HTMLInputElement
  file.value = obj.files[0]
}

const handleUpload = async () => {
   try {
    const text = await file.value.text()
    const lines = text.split(/\r?\n/).filter(Boolean)

    const meta: Record<string, string> = {}
    const dataLines: string[] = []

    for (const line of lines) {
      if (line.startsWith("#")) {
        const parts = line.replace(/^#\s*/, "").split(":")
        if (parts.length === 2) {
          meta[parts[0].trim()] = parts[1].trim()
        }
      } else {
        dataLines.push(line)
      }
    }

    const headers = dataLines[0].split("\t")
    const rows = dataLines.slice(1).map(line => {
      const values = line.split("\t")
      const row: Record<string, string> = {}
      headers.forEach((h, i) => {
        row[h] = values[i] ?? ""
      })
      return row
    })

    metadata.value = meta
    columns.value = headers
    tableData.value = rows

     isUploaded.value = true

    toast.success("ok xong r")
  } catch (err) {
    toast.error(err)
  }
}
</script>
<template>
 <h1>{{fileName}}</h1>
  <div v-if="!isUploaded">
    <h2>Upload TSV File</h2>
    <div style="display: flex; gap: 20px; align-items: flex-start;">
            <form ref="uploadForm" class="form-group" @submit.prevent="handleUpload" style="display: flex;">
              <p class="subtext">.tsv</p>
              <input type="file" @change="handleFileChange" accept=".tsv"/>
            </form>
          <div class="form-group" style="display: flex; flex-direction: column;">
                <p class="subtext">Species</p>
                <select v-model="selectedSpeciesOption" class="dropdown">
                  <option value="Sugarcane R570 (Saccharum officinarum x spontaneum)">Sugarcane R570 (Saccharum officinarum x spontaneum)</option>
                  <option value="Other">Other</option>
                </select>
            </div>
    </div>
    <button type="submit" @click="$refs.uploadForm.requestSubmit()">
          Upload
    </button>
  </div>
  <div v-else>
    <Plot :rows="tableData" :columns="columns" :metadata="metadata" />
    <p><strong>Gene:</strong> {{ metadata.genename }}</p>
    <p><strong>Species:</strong> {{ metadata.spec }}</p>

    <table>
      <thead>
        <tr>
          <th>STT</th>
          <th v-for="col in columns" :key="col">{{ col }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, i) in tableData" :key="i">
          <td>{{i + 1}}</td>
          <td v-for="col in columns" :key="col">{{ row[col] }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>

</style>