<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import {toast} from "vue3-toastify";
import {createDataForNonModel, cleanTmp, API_URL} from "../api/api.ts";
import { uploadChunk, mergeChunks, checkDuplicateFiles, getUserID, addNewGenomeToDB, getAllGenomeForUser } from "../api/api";
import { useRouter } from 'vue-router'
import { useAuthStore } from '../utils/globalVar'

const auth = useAuthStore()

const fastaFile = ref<File | null>(null)
const annotationFile = ref<File | null>(null)

const fastaInputRef = ref<HTMLInputElement | null>(null)
const annotationInputRef = ref<HTMLInputElement | null>(null)

const tabSessionId = ref<string>("")

const fastaUploaded = ref(false)
const annoUploaded = ref(false)
const UID = ref("" as any)
const canSubmit = computed(() => fastaUploaded.value && annoUploaded.value)

const router = useRouter()
const fastaSize = ref<number | null>(null)
const annotationSize = ref<number | null>(null)
const hasSubmitted = ref(false);

const existGenome = ref(null)

const isUnmounted = ref(false);
const defaultName = ref("3_-#4_-$*(_6");

const CHUNK_SIZE = 1024 * 1024; 
const fastaProgress = ref(0);
const annoProgress = ref(0);   

const checkDuplicateName = (namefile: string): 0 | 1 => {
  for (const x of existGenome.value) { 
    if (namefile === x) {
      return 1; 
    }
  }
  return 0; 
};

const getUniqueFileName = (originalName: string) => {
  return `${tabSessionId.value}_${originalName}`
}

const totalFastaChunks = computed(() =>
  fastaFile.value ? Math.ceil(fastaFile.value.size / CHUNK_SIZE) : 0
);
const totalAnnoChunks = computed(() =>
  annotationFile.value ? Math.ceil(annotationFile.value.size / CHUNK_SIZE) : 0
);

const handleFastaChange = async (e: Event) => {
  if (fastaUploaded.value == null) {
    return;
  }
  const target = e.target as HTMLInputElement
  if (target.files?.length) {
    fastaFile.value = target.files[0]
    fastaSize.value = target.files[0].size
  }

  if (annotationFile.value != null && fastaFile.value.name.split('.')[0] !== annotationFile.value.name.split('.')[0]) {
    console.log(fastaFile.value)
    console.log(annotationFile.value)
    toast.error("ten file phai giong nhau")
    fastaFile.value = null
    fastaSize.value = null
    fastaProgress.value = 0
    // Reset input
    if (fastaInputRef.value) {
      fastaInputRef.value.value = ''
    }
    return
  }

  const checkDup = checkDuplicateName(fastaFile.value.name.split('.')[0])
  if (checkDup) {
    toast.error("The genome you uploaded has a name that conflicts with one you already have")
    if (fastaInputRef.value) {
      fastaInputRef.value.value = ''
    }
    fastaFile.value = null
    fastaSize.value = null
    fastaProgress.value = 0
    return
  }

  const xx = await getUserID(auth.token)
  try {
    fastaUploaded.value = false
    const fileName = fastaFile.value?.name || "3_-#4_-$*(_6"
    const xxx = await cleanTmp(tabSessionId.value, xx.id, "fasta", fileName);
    toast.success("Fasta uploading...");
    const fastaPromise = await uploadOneFile(
      xx.id, fastaFile.value, "fasta", (p) => (fastaProgress.value = p)
    );
    fastaUploaded.value = true 
  } catch (err: any) {
    console.error(err)
    toast.error(`Upload FASTA Error: ${err?.message || err}`)
    // Reset input TRƯỚC khi set null
    if (fastaInputRef.value) {
      fastaInputRef.value.value = ''
    }
    fastaFile.value = null
    fastaSize.value = null
    fastaProgress.value = 0
    fastaUploaded.value = false
  }
}

const handleAnnoChange = async (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files?.length) {
    annotationFile.value = target.files[0]
    annotationSize.value = target.files[0].size
  }

  if(fastaFile.value != null && fastaFile.value.name.split('.')[0] !== annotationFile.value.name.split('.')[0]) {
    toast.error("Filename must be same")
    // Reset input TRƯỚC khi set null
    if (annotationInputRef.value) {
      annotationInputRef.value.value = ''
    }
    annotationFile.value = null
    annotationSize.value = null
    return
  }

  const checkDup = checkDuplicateName(annotationFile.value.name.split('.')[0])
  if (checkDup) {  
    toast.error("The genome you uploaded has a name that conflicts with one you already have")

    if (annotationInputRef.value) {
      annotationInputRef.value.value = ''
    }
    annotationFile.value = null
    annotationSize.value = null  
    return
  }

  const xx = await getUserID(auth.token)
  try {
    annoUploaded.value = false
    const fileName = annotationFile.value?.name || "3_-#4_-$*(_6"
    const xxx = await cleanTmp(tabSessionId.value, xx.id, "annotation", fileName);
    toast.success("Annotation uploading");
    const annoPromise = await uploadOneFile(
      xx.id, annotationFile.value, "annotation", (p) => (annoProgress.value = p)
    );
    annoUploaded.value = true
  } catch (err: any) {
    console.error(err)
    toast.error(`Upload Annotation error: ${err?.message || err}`)
    // Reset input before set null
    if (annotationInputRef.value) {
      annotationInputRef.value.value = ''
    }
    annotationFile.value = null
    annotationSize.value = null
    annoProgress.value = 0
    annoUploaded.value = false
  }
}

const SetUpFileCanThiet = async (id: number) => {
  try {
    await createDataForNonModel(tabSessionId.value, id, fastaFile.value.name, annotationFile.value.name);
    toast.success("Successfully upload, please wait some minutes to processing");
  } catch (err: any) {
    toast.error(`fail: ${err.message}`);
  }
}

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substring(2, 10)}`
}

async function uploadOneFile(id: number, file: File, fileType: "fasta" | "annotation", showTienDo: (n:number)=>void) {
  const fileId = `${generateId()}_${file.name}_${file.size}`;
  const total = Math.ceil(file.size / CHUNK_SIZE);

  for (let index = 0; index < total; index++) {
    if (isUnmounted.value) return;
    console.log("index", index);
    console.log("total", total);
    const start = index * CHUNK_SIZE;
    const end = Math.min(file.size, start + CHUNK_SIZE);
    const chunk = file.slice(start, end);

    console.log("chunk", 11111111111);
    let x = await uploadChunk(tabSessionId.value, id, chunk, fileId, file.name, index, total, fileType);
    console.log("chunk", 2222222222);

    let percent = Math.round(((index + 1) / total) * 100)
    console.log(percent);
    showTienDo(percent);
    console.log(index);
  }
  try {
    const mergeRes = await mergeChunks(tabSessionId.value, id, fileId, file.name, total, fileType);
    return mergeRes;
  } catch (err: any){
    throw new Error(err.message || "loi");
  }
};

const handleUploadProcess = async () => {
  console.time("handleUploadProcess")
  if (!fastaFile.value || !annotationFile.value) {
    toast.error("Vui lòng chọn cả 2 file.");
    return;
  }
  console.log("fastaFile", fastaFile.value);
  hasSubmitted.value = true;
  try {
    const addDB = await addNewGenomeToDB(tabSessionId.value, fastaFile.value.name.split('.')[0], UID.value.id, fastaFile.value.size, "pending", "");
    SetUpFileCanThiet(UID.value.id);
    console.timeEnd("handleUploadProcess");
    router.push({ name: 'genome_management'})
  } catch (error: any) {
    console.error("Lỗi:", error);
    router.push({
      name: 'error',
      state: {
        errorStatus: error.response?.status || 500,
        errorDetail: error.response?.data?.detail || "Đã xảy ra lỗi không xác định"
      }
    });
  }
};

const fafa = ref("3_-#4_-$*(_6");
const anno = ref("3_-#4_-$*(_6)");

const cleanTempFiles = () => {

   if (!UID.value || !UID.value.id) return;

  if (!tabSessionId.value) return;

  try {
    const payloads = [
      { owner_id: UID.value.id, file_type: "fasta", file_name: fafa.value, session_id: tabSessionId.value },
      { owner_id: UID.value.id, file_type: "annotation", file_name: anno.value, session_id: tabSessionId.value }
    ];

    for (const data of payloads) {
      const json = JSON.stringify(data);
      const blob = new Blob([json], { type: "application/json" });
      navigator.sendBeacon(`${API_URL}/non_model/cleanTmplea`, blob);
    }
  } catch (err) {
    console.error("❌ Failed to send beacon:", err);
    toast.error("Failed to clean temp files");
  }
}

onMounted(async () => {
  const xx = await getUserID(auth.token)
  const result = await getAllGenomeForUser(xx.id)
  existGenome.value = result.map(item => item.gname)

  console.log(existGenome.value)

  tabSessionId.value = `${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
  UID.value = await getUserID(auth.token);
  fafa.value = fastaFile.value?.name || "3_-#4_-$*(_6";
  anno.value = annotationFile.value?.name || "3_-#4_-$*(_6";
  window.addEventListener('beforeunload', cleanTempFiles);
});

onUnmounted(() => {
  isUnmounted.value = true;
  if (!hasSubmitted.value) {
    fafa.value = fastaFile.value?.name || "3_-#4_-$*(_6";
    anno.value = annotationFile.value?.name || "3_-#4_-$*(_6";
    cleanTempFiles();
  }
  window.removeEventListener('beforeunload', cleanTempFiles);
})

</script>

<template>
  <div class="upload-container">
    <div class="upload-box">
      <h1 class="upload-title">Upload Custom Genome</h1>

      <div class="upload-group">
        <div class="upload-item">
          <label class="upload-label">Sequence File (.fna or .fa)</label>
          <input 
            ref="fastaInputRef"
            type="file" 
            accept=".fna,.fa" 
            @change="handleFastaChange"
            class="file-input"
          />
          <div v-if="fastaSize" class="file-info">
            <div>{{ fastaFile?.name }}</div>
            <div class="file-size">{{ (fastaSize/1024/1024/1024).toFixed(2) }} GB</div>
          </div>
          <div v-if="fastaFile" class="progress-bar">
            <div class="progress-fill" :style="{ width: fastaProgress + '%' }"></div>
          </div>
          <div v-if="fastaFile" class="progress-text">{{ fastaProgress }}% ({{ totalFastaChunks }} chunks)</div>
        </div>

        <div class="upload-item">
          <label class="upload-label">Annotation File (.gff, .gff3 or .gtf)</label>
          <input 
            ref="annotationInputRef"
            type="file" 
            accept=".gff,.gff3,.gtf" 
            @change="handleAnnoChange"
            class="file-input"
          />
          <div v-if="annotationSize" class="file-info">
            <div>{{ annotationFile?.name }}</div>
            <div class="file-size">{{ (annotationSize/1024/1024/1024).toFixed(2) }} GB</div>
          </div>
          <div v-if="annotationFile" class="progress-bar anno">
            <div class="progress-fill anno" :style="{ width: annoProgress + '%' }"></div>
          </div>
          <div v-if="annotationFile" class="progress-text">{{ annoProgress }}% ({{ totalAnnoChunks }} chunks)</div>
        </div>
      </div>

      <button 
        @click="handleUploadProcess"
        :disabled="!canSubmit"
        class="submit-btn"
      >
        Upload Genome
      </button>
    </div>
  </div>
</template>

<style scoped>
.upload-container {
  background-color: #f5f5f5;
  min-height: 85vh;
  padding: 40px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.upload-box {
  background: white;
  border-radius: 12px;
  padding: 40px;
  max-width: 600px;
  width: 100%;
  box-shadow: 0 4px 16px rgba(40, 54, 24, 0.1);
  border: 2px solid #606C38;
}

.upload-title {
  font-size: 24px;
  font-weight: 700;
  color: #283618;
  margin: 0 0 32px 0;
  text-align: center;
}

.upload-group {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-bottom: 32px;
}

.upload-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.upload-label {
  font-size: 14px;
  font-weight: 700;
  color: #283618;
}

.file-input {
  padding: 10px 12px;
  border: 2px solid #606C38;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.file-input:focus {
  outline: none;
  border-color: #DDA15E;
  box-shadow: 0 0 0 3px rgba(221, 161, 94, 0.1);
}

.file-info {
  font-size: 12px;
  color: #666;
  padding: 8px;
  background-color: #f9f9f9;
  border-radius: 4px;
  border-left: 3px solid #DDA15E;
}

.file-size {
  font-size: 11px;
  color: #999;
  margin-top: 2px;
}

.progress-bar {
  height: 6px;
  background-color: #e5e7eb;
  border-radius: 3px;
  overflow: hidden;
}

.progress-bar.anno {
  background-color: #e0f2fe;
}

.progress-fill {
  height: 100%;
  background-color: #DDA15E;
  transition: width 0.3s ease;
}

.progress-fill.anno {
  background-color: #2563eb;
}

.progress-text {
  font-size: 11px;
  color: #999;
}

.submit-btn {
  width: 100%;
  padding: 12px 24px;
  background-color: #DDA15E;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.submit-btn:hover:not(:disabled) {
  background-color: #cc8844;
  box-shadow: 0 4px 12px rgba(221, 161, 94, 0.3);
  transform: translateY(-1px);
}

.submit-btn:active:not(:disabled) {
  background-color: #bb7733;
}

.submit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 600px) {
  .upload-box {
    padding: 24px;
  }

  .upload-title {
    font-size: 20px;
  }
}
</style>