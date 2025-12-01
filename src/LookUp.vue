<script setup lang="ts">
import HelloWorld from './components/HelloWorld.vue'
import GeneNameEntry from "./components/GeneNameEntry.vue";
import TinhTrang from "./components/TinhTrang.vue";
import { ref } from 'vue'
import FastaEntry from "./components/FastaEntry.vue";
import CoordinateEntry from "./components/CoordinateEntry.vue";

const showTinhTrang = ref(false)
const fastaMode = ref(false)
const coordinateMode = ref(false)
const geneNameMode = ref(true)

const toggleTinhTrang = () => {
  showTinhTrang.value = !showTinhTrang.value
}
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

</script>

<template>
  <!-- <button @click="toggleTinhTrang">
  {{ showTinhTrang ? 'Ẩn chức năng' : 'Gợi ý traits'}}
  </button>
    <TinhTrang v-if="showTinhTrang" />
  <br> -->
  <br>
  <button @click="toggleFastaMode">
  Fasta mode
  </button>
  <button @click="toggleGeneNameMode">
  geneNameMode
  </button>
  <button @click="toggleCoordinateMode">
  coordinateMode
  </button>
  <br>
  <CoordinateEntry v-if="coordinateMode"/>
  <FastaEntry v-if="fastaMode"/>
  <GeneNameEntry v-if="geneNameMode"/>
</template>

<style scoped>
.logo {
  height: 6em;
  padding: 1.5em;
  will-change: filter;
  transition: filter 300ms;
}
.logo:hover {
  filter: drop-shadow(0 0 2em #646cffaa);
}
.logo.vue:hover {
  filter: drop-shadow(0 0 2em #42b883aa);
}
</style>
