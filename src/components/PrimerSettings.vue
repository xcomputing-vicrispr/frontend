<script setup lang="ts">

import { computed } from 'vue'
import { usePrimerConfigStore } from '../utils/globalVar'

const primerStore = usePrimerConfigStore()

// Computed bindings cho từng input
const minprosi = computed({
  get: () => primerStore.min_product_size,
  set: (val: number) => primerStore.setMinProductSize(String(val))
})

const maxprosi = computed({
  get: () => primerStore.max_product_size,
  set: (val: number) => primerStore.setMaxProductSize(String(val))
})

const minprimsi = computed({
  get: () => primerStore.min_primer_size,
  set: (val: number) => primerStore.setMinPrimerSize(String(val))
})

const maxprimsi = computed({
  get: () => primerStore.max_primer_size,
  set: (val: number) => primerStore.setMaxPrimerSize(String(val))
})

const opprimsi = computed({
  get: () => primerStore.optimal_primer_size,
  set: (val: number) => primerStore.setOptimalPrimerSize(String(val))
})

const minprimtm = computed({
  get: () => primerStore.min_tm,
  set: (val: number) => primerStore.setMinTm(String(val))
})

const maxprimtm = computed({
  get: () => primerStore.max_tm,
  set: (val: number) => primerStore.setMaxTm(String(val))
})

const opprimtm = computed({
  get: () => primerStore.optimal_tm,
  set: (val: number) => primerStore.setOptimalTm(String(val))
})

</script>

<template>
  <div>
    <h3>Primer</h3>

    <label>
      Product size: 
      <input type="number" v-model="minprosi" min="10" max="900" class="w-16 border px-1 text-center" /> 
      to: 
      <input type="number" v-model="maxprosi" min="10" max="900" class="w-16 border px-1 text-center" />
    </label>

    <label>
      Primer size: 
      <input type="number" v-model="minprimsi" min="10" max="900" class="w-16 border px-1 text-center" /> 
      to: 
      <input type="number" v-model="maxprimsi" min="10" max="900" class="w-16 border px-1 text-center" />
      Optimal: 
      <input type="number" v-model="opprimsi" min="10" max="900" class="w-16 border px-1 text-center" />
    </label>

    <label>
      Primer Tm: 
      <input type="number" v-model="minprimtm" min="10" max="900" class="w-16 border px-1 text-center" /> 
      to: 
      <input type="number" v-model="maxprimtm"  min="10" max="900" class="w-16 border px-1 text-center" />
      Optimal: 
      <input type="number" v-model="opprimtm" min="10" max="900" class="w-16 border px-1 text-center" />
    </label>
  </div>
</template>
