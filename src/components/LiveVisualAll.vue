<script setup lang="ts">
import { ref, onMounted } from "vue"
import igv from "igv"

const CHROMOSOME_ID = "MyGene";
const sgRNAs = ref([]);

function createFakeFasta(chrId, real_seq) {
  const sequence = real_seq;
  let fastaContent = `>${chrId}\n`;
  
  for (let i = 0; i < sequence.length; i += 80) {
    fastaContent += sequence.substring(i, i + 80) + '\n';
  }
  
  const blob = new Blob([fastaContent], { type: 'text/plain' });
  return URL.createObjectURL(blob);
}

const igvDiv = ref(null);

const props = defineProps<{
  rows: string[]
  exo_intro: any
  vis_strand: string[]
  fullTemplate: string
  mn: number
}>()

// Parse location từ string dạng "NC_000013.11:32325151"
function parseLocationFromRow(locationStr: string) {
  try {
    const parts = locationStr.split(':');
    if (parts.length !== 2) throw new Error("Invalid format");
    
    const position = parseInt(parts[1], 10);
    return position;
  } catch (e) {
    console.error("Lỗi khi parse location:", locationStr, e);
    return null;
  }
}

function addSgRNAsToTracks() {
  if (!props.rows || !Array.isArray(props.rows)) return;
  
  const offset = props.mn;
  
  props.rows.forEach((locationStr, index) => {
    const position = parseLocationFromRow(locationStr);
    
    if (position !== null && position >= offset) {
      const relativeStart = position - offset;
      const relativeEnd = relativeStart + 23;
      
      const strand = props.vis_strand[index] || '+';
      
      sgRNAs.value.push({
        chr: CHROMOSOME_ID, start: relativeStart,
        end: relativeEnd,
        name: `no${index + 1}`,
        strand: strand,
        color: strand === '+' ? "#FF6B6B" : "#4ECDC4", // Đỏ cho +, xanh cho -
      });
    }
  });
}

onMounted(() => {
  if (!igvDiv.value) return;
  console.log(props.vis_strand)
  addSgRNAsToTracks();
  
  console.log("Total sgRNAs:", sgRNAs.value.length);
  console.log("Template start (mn):", props.mn);
  
  const fastaUrl = createFakeFasta(CHROMOSOME_ID, props.fullTemplate);
  
  const options = {
    reference: {
      id: "customRef",
      name: "Custom Sequence",
      fastaURL: fastaUrl,
      indexed: false
    },
    locus: `${CHROMOSOME_ID}:1-1000`,
    tracks: [
      {
        name: "sgRNA Targets",
        type: "annotation",
        features: sgRNAs.value,
        displayMode: "EXPANDED",
        height: 250,
      }
    ]
  };

  igv.createBrowser(igvDiv.value, options)
    .then(browser => {
      console.log("IGV browser đã được khởi tạo thành công!");
    })
    .catch(error => {
      console.error("Lỗi khi khởi tạo IGV:", error);
    });
});
</script>

<template>
  <div class="plot-area">
    <h4>Offset: {{ props.mn - 1 }}</h4>
    <div class="igv-container">
      <div ref="igvDiv" style="width: 100%; height: 400px; border: 1px solid #ccc; box-sizing: border-box;"></div>
    </div>
  </div>
</template>

<style>
.igv-container {
  padding: 20px;
}
h3 {
  color: #333;
}
</style>