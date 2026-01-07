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
  <div class="igv-meta">
    <span class="igv-label">Reference offset:</span>
    <span class="igv-value">{{ props.mn - 1 }}</span>
  </div>

  <div ref="igvDiv" class="igv-frame"></div>
</div>

</template>

<style>
.igv-container {
}
h3 {
  color: #333;
}
.plot-area {
  margin-top: 50px;
}

/* IGV metadata bar */
.igv-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #4b5563;
  margin-bottom: 4px;
  padding-left: 2px;
}

.igv-label {
  font-weight: 500;
}

.igv-value {
  font-family: monospace;
  color: #111827;
}

.igv-frame {
  width: 100%;
  height: 400px;
  border: 1px solid #d1d5db;
  box-sizing: border-box;
}

</style>