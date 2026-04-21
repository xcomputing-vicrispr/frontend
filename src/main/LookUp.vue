<script setup lang="ts">
import GeneNameEntry from "../components/SearchMode/GeneNameEntry.vue";
import { ref } from 'vue'
import FastaEntry from "../components/SearchMode/FastaEntry.vue";
import CoordinateEntry from "../components/SearchMode/CoordinateEntry.vue";
import { useRouter } from 'vue-router'

const router = useRouter()
const fastaMode = ref(false)
const coordinateMode = ref(false)
const geneNameMode = ref(true)


const toggleFastaMode = () => {
  try {
    coordinateMode.value = false
    fastaMode.value = true
    geneNameMode.value = false
  } catch(e) {
    console.error("toggleFastaMode error:", e)
  }
}
const toggleCoordinateMode = () => {
  try {
    coordinateMode.value = true
    fastaMode.value = false
    geneNameMode.value = false
  } catch(e) {
    console.error("toggleCoordinateMode error:", e)
  }
}

const toggleGeneNameMode = () => {
  try {
    geneNameMode.value = true 
    fastaMode.value = false
    coordinateMode.value = false
  } catch(e) {
    console.error("toggleGeneNameMode error:", e)
  }
}

const goToTracker = () => {
  router.push({ name: 'track-genome' })
}

</script>

<template>
  <div class="mode-selector-container">
    <div class="mode-buttons">
      <button 
        @click="toggleGeneNameMode"
        :class="['mode-btn', { active: geneNameMode }]"
      >
        Gene ID
      </button>
      <button 
        @click="toggleFastaMode"
        :class="['mode-btn', { active: fastaMode }]"
      >
        Fasta Entry
      </button>
      <button 
        @click="toggleCoordinateMode"
        :class="['mode-btn', { active: coordinateMode }]"
      >
        Coordinate
      </button>
    </div>
  </div>

  <div class="content-container">
    <CoordinateEntry v-if="coordinateMode"/>
    <FastaEntry v-if="fastaMode"/>
    <GeneNameEntry v-if="geneNameMode"/>
  </div>
</template>

<style scoped>
.mode-selector-container {
  padding: 40px;
  background-color: #f5f5f5;
  text-align: center;
}

.mode-buttons {
  display: flex;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
  max-width: 800px;
  margin: 0 auto;
}

.mode-btn {
  padding: 14px 32px;
  border: 2px solid #DDA15E;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background-color: white;
  color: #DDA15E;
}

.mode-btn:hover {
  background-color: #DDA15E;
  color: #ffffff;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(221, 161, 94, 0.3);
}

.mode-btn.active {
  background-color: #DDA15E;
  color: #ffffff;
  border-color: #DDA15E;
  box-shadow: 0 6px 16px rgba(221, 161, 94, 0.3);
}

.mode-btn.active:hover {
  background-color: #cc8844;
  border-color: #cc8844;
  box-shadow: 0 6px 16px rgba(204, 136, 68, 0.3);
}

.tracker-btn {
  border-color: #606C38;
  color: #606C38;
}

.tracker-btn:hover {
  background-color: #606C38;
  color: #ffffff;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(96, 108, 56, 0.3);
}

.content-container {
  min-height: calc(100vh - 200px);
}

@media (max-width: 768px) {
  .mode-selector-container {
    padding: 24px;
  }

  .mode-buttons {
    gap: 12px;
  }

  .mode-btn {
    padding: 12px 20px;
    font-size: 14px;
  }
}
</style>