<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { toast } from "vue3-toastify";
import { createDataForNonModel, cleanTmp, API_URL } from "../api/api.ts";
import { uploadChunk, mergeChunks, addNewGenomeToDB } from "../api/api";
import { useRouter } from 'vue-router'

type UploadFileType = "fasta" | "annotation"

const fastaFile = ref<File | null>(null)
const annotationFile = ref<File | null>(null)

const fastaInputRef = ref<HTMLInputElement | null>(null)
const annotationInputRef = ref<HTMLInputElement | null>(null)

const tabSessionId = ref<string>("")

const fastaUploaded = ref(false)
const annoUploaded = ref(false)
const canSubmit = computed(() => fastaUploaded.value && annoUploaded.value)

const router = useRouter()
const fastaSize = ref<number | null>(null)
const annotationSize = ref<number | null>(null)
const hasSubmitted = ref(false);

const isUnmounted = ref(false);
const DEFAULT_FILE_NAME = "3_-#4_-$*(_6";

const CHUNK_SIZE = 1024 * 1024;
const fastaProgress = ref(0);
const annoProgress = ref(0);

const fafa = ref(DEFAULT_FILE_NAME);
const anno = ref(DEFAULT_FILE_NAME);

const stripKnownExtension = (filename: string, fileType: UploadFileType): string => {
  let base = filename.split(/[\\/]/).pop() || filename;

  if (fileType === "fasta") {
    if (base.toLowerCase().endsWith(".gz")) {
      base = base.slice(0, -3);
    }

    for (const ext of [".fasta", ".fna", ".fa"]) {
      if (base.toLowerCase().endsWith(ext)) {
        return base.slice(0, -ext.length);
      }
    }
    return base;
  }

  for (const ext of [".gff3", ".gtf", ".gff"]) {
    if (base.toLowerCase().endsWith(ext)) {
      return base.slice(0, -ext.length);
    }
  }
  return base;
}

const totalFastaChunks = computed(() =>
  fastaFile.value ? Math.ceil(fastaFile.value.size / CHUNK_SIZE) : 0
);
const totalAnnoChunks = computed(() =>
  annotationFile.value ? Math.ceil(annotationFile.value.size / CHUNK_SIZE) : 0
);

const resetFastaSelection = () => {
  if (fastaInputRef.value) fastaInputRef.value.value = '';
  fastaFile.value = null;
  fastaSize.value = null;
  fastaProgress.value = 0;
  fastaUploaded.value = false;
  fafa.value = DEFAULT_FILE_NAME;
}

const resetAnnotationSelection = () => {
  if (annotationInputRef.value) annotationInputRef.value.value = '';
  annotationFile.value = null;
  annotationSize.value = null;
  annoProgress.value = 0;
  annoUploaded.value = false;
  anno.value = DEFAULT_FILE_NAME;
}

const handleFastaChange = async (e: Event) => {
  const target = e.target as HTMLInputElement
  const selected = target.files?.[0]
  if (!selected) return

  fastaFile.value = selected
  fastaSize.value = selected.size
  fafa.value = selected.name

  if (annotationFile.value != null && stripKnownExtension(selected.name, "fasta") !== stripKnownExtension(annotationFile.value.name, "annotation")) {
    toast.error("Filename must be same")
    resetFastaSelection()
    return
  }

  try {
    fastaUploaded.value = false
    await cleanTmp(tabSessionId.value, 0, "fasta", selected.name);
    toast.success("Fasta uploading...");
    await uploadOneFile(
      0, selected, "fasta", (p) => (fastaProgress.value = p)
    );
    fastaUploaded.value = true
  } catch (err: any) {
    console.error(err)
    toast.error(`Upload FASTA Error: ${err?.message || err}`)
    resetFastaSelection()
  }
}

const handleAnnoChange = async (e: Event) => {
  const target = e.target as HTMLInputElement
  const selected = target.files?.[0]
  if (!selected) return

  annotationFile.value = selected
  annotationSize.value = selected.size
  anno.value = selected.name

  if (fastaFile.value != null && stripKnownExtension(fastaFile.value.name, "fasta") !== stripKnownExtension(selected.name, "annotation")) {
    toast.error("Filename must be same")
    resetAnnotationSelection()
    return
  }

  try {
    annoUploaded.value = false
    await cleanTmp(tabSessionId.value, 0, "annotation", selected.name);
    toast.success("Annotation uploading");
    await uploadOneFile(
      0, selected, "annotation", (p) => (annoProgress.value = p)
    );
    annoUploaded.value = true
  } catch (err: any) {
    console.error(err)
    toast.error(`Upload Annotation error: ${err?.message || err}`)
    resetAnnotationSelection()
  }
}

const SetUpFileCanThiet = async (id: number, display_id: string) => {
  if (!fastaFile.value || !annotationFile.value) return;

  try {
    await createDataForNonModel(tabSessionId.value, id, fastaFile.value.name, annotationFile.value.name, display_id);
    toast.success("Successfully upload, please wait some minutes to processing");
  } catch (err: any) {
    toast.error(`fail: ${err.message}`);
    throw err;
  }
}

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substring(2, 10)}`
}

async function uploadOneFile(id: number, file: File, fileType: UploadFileType, showTienDo: (n:number)=>void) {
  const fileId = `${generateId()}_${file.name}_${file.size}`;
  const total = Math.ceil(file.size / CHUNK_SIZE);

  for (let index = 0; index < total; index++) {
    if (isUnmounted.value) return;
    const start = index * CHUNK_SIZE;
    const end = Math.min(file.size, start + CHUNK_SIZE);
    const chunk = file.slice(start, end);

    await uploadChunk(tabSessionId.value, id, chunk, fileId, file.name, index, total, fileType);
    showTienDo(Math.round(((index + 1) / total) * 100));
  }

  try {
    return await mergeChunks(tabSessionId.value, id, fileId, file.name, total, fileType);
  } catch (err: any){
    throw new Error(err.message || err || "Merge failed");
  }
};

const handleUploadProcess = async () => {
  console.time("handleUploadProcess")
  if (!fastaFile.value || !annotationFile.value) {
    toast.error("Vui long chon ca 2 file.");
    return;
  }

  hasSubmitted.value = true;
  try {
    const genomeName = stripKnownExtension(fastaFile.value.name, "fasta");
    const addDB = await addNewGenomeToDB(tabSessionId.value, genomeName, 0, fastaFile.value.size, "pending", "");
    await SetUpFileCanThiet(0, addDB.display_id);
    console.timeEnd("handleUploadProcess");
    router.push({ name: 'genome-tracking', params: { id_display: addDB.display_id } })
  } catch (error: any) {
    hasSubmitted.value = false;
    cleanTempFiles();
    console.error("Loi:", error);
    router.push({
      name: 'error',
      state: {
        errorStatus: error.response?.status || 500,
        errorDetail: error.response?.data?.detail || "Da xay ra loi khong xac dinh"
      }
    });
  }
};

const cleanTempFiles = () => {
  if (!tabSessionId.value || hasSubmitted.value) return;

  try {
    const payloads = [
      { owner_id: 0, file_type: "fasta", file_name: fafa.value, session_id: tabSessionId.value },
      { owner_id: 0, file_type: "annotation", file_name: anno.value, session_id: tabSessionId.value }
    ];

    for (const data of payloads) {
      const json = JSON.stringify(data);
      const blob = new Blob([json], { type: "application/json" });
      navigator.sendBeacon(`${API_URL}/non_model/cleanTmplea`, blob);
    }
  } catch (err) {
    console.error("Failed to send cleanup beacon:", err);
  }
}

onMounted(() => {
  tabSessionId.value = `${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
  window.addEventListener('beforeunload', cleanTempFiles);
});

onUnmounted(() => {
  isUnmounted.value = true;
  if (!hasSubmitted.value) {
    cleanTempFiles();
  }
  window.removeEventListener('beforeunload', cleanTempFiles);
})

</script>

<template>
  <div class="upload-container">
    <div class="upload-box">
      <h1 class="upload-title">Upload Genome</h1>

      <div class="upload-group">
        <div class="upload-item">
          <label class="upload-label">Sequence File (.fa, .fna, .fasta, optional .gz)</label>
          <input 
            ref="fastaInputRef"
            type="file" 
            accept=".fa,.fna,.fasta,.fa.gz,.fna.gz,.fasta.gz" 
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