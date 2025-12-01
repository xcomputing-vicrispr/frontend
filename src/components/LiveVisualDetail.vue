<script setup lang="ts">
import { ref, onMounted, watch, watchEffect} from "vue"
import igv from "igv"
const SEQUENCE_LENGTH = 20000;
const CHROMOSOME_ID = "MyGene";

const sgRNAs = [];
const reCutSites = []; // Mảng mới cho restriction enzyme cut sites

function createFakeFasta(chrId, length, real_seq) {
  const sequence = real_seq;
  console.log(real_seq)
  let fastaContent = `>${chrId}\n`;
  
  for (let i = 0; i < sequence.length; i += 80) {
    fastaContent += sequence.substring(i, i + 80) + '\n';
  }
  
  const blob = new Blob([fastaContent], { type: 'text/plain' });
  return URL.createObjectURL(blob);
}

const igvDiv = ref(null);

const props = defineProps<{
  template_seq: any
  start_tem: any
  end_tem: any
  resultPrimer: any
  re: any
}>()

const svgRef = ref<SVGSVGElement | null>(null)

// tách start/end từ chuỗi dạng "awdawdawd:123-222"
function parseLocation(locationStr: string) {
  try {
    const rangePart = locationStr.split(':')[1]; 
    if (!rangePart) throw new Error("Invalid format");

    const [startStr, endStr] = rangePart.split('-');
    
    return {
      start: parseInt(startStr, 10),
      end: parseInt(endStr, 10)
    };
  } catch (e) {
    console.error("Lỗi khi parse location:", locationStr, e);
    return { start: 0, end: 0 }; 
  }
}

function addPrimersToTracks(primerData: any[], templateStart: number) {
  if (!primerData || !Array.isArray(primerData)) return;

  const offset = Number(templateStart);

  primerData.forEach((item, index) => {
    const leftLoc = parseLocation(item.left_position);
    const rightLoc = parseLocation(item.right_position);

    if (leftLoc.start > 0 && rightLoc.start > 0) {
      
      const lStart = leftLoc.start - offset;
      const lEnd = leftLoc.end - offset;
      const rStart = rightLoc.start - offset;
      const rEnd = rightLoc.end - offset;

      sgRNAs.push({
        chr: CHROMOSOME_ID,
        start: lStart,       
        end: rEnd,           
        name: `Pair ${item.pair_index + 1}`, 
        color: "#555555",    
        
        exons: [
          { start: lStart, end: lEnd }, 
          { start: rStart, end: rEnd }  
        ]
      });
    }
  });
}

function addRECutSitesToTracks(reData: any) {
  if (!reData || !reData.data) return;
  const data = reData.data;
  
  const MIN_DISTANCE = 2;
  const addedPositions: number[] = []; 
  
  // Iterate through each enzyme
  for (const [enzymeName, enzymeData] of Object.entries(data)) {
    if (Array.isArray(enzymeData)) {
      enzymeData.forEach((site: any) => {
        if (site.cut5 !== undefined) {
          const adjustedPos = site.cut5;
          
          const tooClose = addedPositions.some(pos => Math.abs(pos - adjustedPos) < MIN_DISTANCE);
          
          if (!tooClose) {
            reCutSites.push({
              chr: CHROMOSOME_ID,
              start: adjustedPos,
              end: adjustedPos + 0.5,  
              name: `${enzymeName}`,
              color: "#e74c3c",  
              motif: site.motif,
              cutType: 'cut5'
            });
            addedPositions.push(adjustedPos);
          }
        }
        
        // Add cut3 position nếu khác cut5
        if (site.cut3 !== undefined && site.cut3 !== site.cut5) {
          const adjustedPos = site.cut3;
          
          const tooClose = addedPositions.some(pos => Math.abs(pos - adjustedPos) < MIN_DISTANCE);
          
          if (!tooClose) {
            reCutSites.push({
              chr: CHROMOSOME_ID,
              start: adjustedPos,
              end: adjustedPos + 0.5,
              name: `${enzymeName}`,
              color: "#3498db",
              motif: site.motif,
              cutType: 'cut3'
            });
            addedPositions.push(adjustedPos);
          }
        }
      });
    }
  }
  
  console.log(`Added ${reCutSites.length} RE cut sites to track`);
}

onMounted(() => {
  if (!igvDiv.value) return;
  const fastaUrl = createFakeFasta(CHROMOSOME_ID, SEQUENCE_LENGTH, props.template_seq);
  
  console.log('RE Data:', props.re);
  
  // Xóa dữ liệu cũ trước khi thêm mới
  sgRNAs.length = 0;
  reCutSites.length = 0;
  
  // Thêm RE cut sites TRƯỚC
  addRECutSitesToTracks(props.re);
  console.log('RE Cut Sites:', reCutSites);
  
  // Thêm primers SAU
  addPrimersToTracks(props.resultPrimer, props.start_tem);
  console.log('Primers:', sgRNAs);
  
  const options = {
    reference: {
      id: "customRef",
      name: "20 kbp Custom Sequence",
      fastaURL: fastaUrl,
      indexed: false
    },
    locus:`${CHROMOSOME_ID}:1-700`,
    tracks: [
      // Track 0: RE Cut Sites - ĐẶT TRƯỚC
      {
        name: "RE Cut Sites",
        type: "annotation",
        features: reCutSites,
        height: 100,
        displayMode: "COLLAPSED",
      },
      // Track 1: Primers
      {
        name: "Primers",
        type: "annotation",
        features: sgRNAs,
        height: 130,
        displayMode: "EXPANDED",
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
    <div class="igv-container">
      <div ref="igvDiv" style="width: 100%; height: 500px; border: 1px solid #ccc; box-sizing: border-box;"></div>
    </div>
  </div>
</template>

<style>
.igv-container {
  padding: 20px;
}
h2 {
  color: #333;
}
</style>