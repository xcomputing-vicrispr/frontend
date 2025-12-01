<script setup lang="ts">
import { ref } from "vue";
import {gene_id_theo_tt, selectedOption, selectedSpecies, selectedTraits} from "../api.ts";

const speciesOptions = ref([
  { value: "Arachis hypogaea", traits: ["Seed", "Size", "Aspergillus", "9-cis-epoxycarotenoid dioxygenase"] },
  { value: "Triticum aestivum", traits: ["leaf rust", "agglutinin isolectin", "fatty acid desaturase"] },
  { value: "Homo sapiens", traits: ["Blood type", "Eye color", "exostoses", "hereditary", "osteochondromas",
                  "tumor suppressor genes", "apoptosis", "cellular stress response", "Li-Fraumeni"] },
]);

const options = ref([
  { value: "Arachis hypogaea"},
  { value: "Triticum aestivum"},
  { value: "Homo sapiens"}
]);

const danhsach = ref("");
const filteredTraits = ref<string[]>([]);


const handleSelection = () => {
  console.log("Bạn đã chọn:", selectedSpecies.value + " va keyword " + selectedTraits.value);
};

const fitlerTT = async () => {
  console.log("Đã pick", selectedOption.value);
  const data = await gene_id_theo_tt(selectedTraits.value, selectedSpecies.value);
  danhsach.value = data.first;
}

const updateTraits  = async () => {
  console.log("Đã pick loài", selectedSpecies.value);
    const selected = speciesOptions.value.find((species) => {
    return species.value === selectedSpecies.value;
  });
  if (selected) {
    filteredTraits.value = selected.traits;
  }
}
</script>

<template>
  <div class="container">
    <div>
    <label for="dropdown">Chọn loài:</label>
    <select id="dropdown" v-model="selectedSpecies" @change="updateTraits">
      <option v-for="option in options">
        {{ option.value }}
      </option>
    </select>
    </div>

    <div>
    <label for="dropdown">Chọn keywords:</label>
    <select id="dropdown" v-model="selectedTraits" @change="handleSelection">
      <option v-for="option in filteredTraits">
        {{ option }}
      </option>
    </select>
    </div>
  </div>
      <p>{{ danhsach }}</p>
  <button @click="fitlerTT()">Submit</button>
</template>

<style scoped>
.container {
  display: flex;
  flex-direction: row;
  gap: 10px;
  max-width: 300px;
  margin: auto;
  align-items: center;
}

select {
  padding: 8px;
  border-radius: 4px;
  border: 1px solid black; /* từ white → black */
  color: black;            /* từ white → black */
  background-color: white; /* thêm dòng này nếu đang bị nền tối */
}
button[type="submit"]:hover {
  background-color: #aaaaaa;
}
</style>
