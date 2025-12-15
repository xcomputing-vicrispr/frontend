<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import {toast} from "vue3-toastify";
import {createDataForNonModel, cleanTmp, API_URL} from "./api.ts";
import { uploadChunk, mergeChunks, checkDuplicateFiles, getUserID, addNewGenomeToDB, getAllGenomeForUser } from "./api.ts";
import { useRouter } from 'vue-router'
import { useAuthStore } from './globalVar'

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
    toast.success("dang up fasta tu tu tung chunk…");
    const fastaPromise = await uploadOneFile(
      xx.id, fastaFile.value, "fasta", (p) => (fastaProgress.value = p)
    );
    fastaUploaded.value = true 
  } catch (err: any) {
    console.error(err)
    toast.error(`Lỗi upload FASTA: ${err?.message || err}`)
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
    toast.error("ten file phai giong nhau")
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
    toast.success("dang up annotation tu tu tung chunk…");
    const annoPromise = await uploadOneFile(
      xx.id, annotationFile.value, "annotation", (p) => (annoProgress.value = p)
    );
    annoUploaded.value = true
  } catch (err: any) {
    console.error(err)
    toast.error(`Lỗi upload Annotation: ${err?.message || err}`)
    // Reset input TRƯỚC khi set null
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
    toast.success("tai thanh cong");
  } catch (err: any) {
    toast.error(`fail: ${err.message}`);
  }
}

async function uploadOneFile(id: number, file: File, fileType: "fasta" | "annotation", showTienDo: (n:number)=>void) {
  const fileId = `${crypto.randomUUID()}_${file.name}_${file.size}`;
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

  // nếu chưa có session → thôi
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
    <h1>Upload fna fa va gff o day</h1>
    <h1>{{fastaSize}}</h1>
    <h1>{{annotationSize}}</h1>
    <h1>{{fastaFile}}</h1>
    <div>
        <div style="display: flex; gap: 30px; align-items: flex-start;">
            <div class="form-group" style="display: flex; flex-direction: column;">
                <p class="subtext">fna or fa</p>
                <input 
                  ref="fastaInputRef"
                  type="file" 
                  accept=".fna,.fa" 
                  @change="handleFastaChange" 
                />
                <p v-if="fastaSize">Kích thước: {{ (fastaSize/1024/1024/1024).toFixed(2) }} GB</p>
                <div style="height: 10px; background:#eee; border-radius:6px; overflow:hidden; width: 320px;">
                    <div :style="{
                      width: fastaProgress + '%', 
                      height: '100%', 
                      backgroundColor: '#4CAF50',
                      transition: 'width 0.3s ease'
                    }"></div>
                </div>
                <small>{{ fastaProgress }}% - {{ totalFastaChunks }} chunks</small>
            </div>

            <div class="form-group" style="display: flex; flex-direction: column;">
                <p class="subtext">gff, gff3 or gtf</p>
                <input 
                  ref="annotationInputRef"
                  type="file" 
                  accept=".gff,.gff3,.gtf" 
                  @change="handleAnnoChange" 
                />
                <p v-if="annotationSize">Kích thước: {{ (annotationSize/1024/1024/1024).toFixed(2) }} GB</p>
                <div style="height: 10px; background:#eee; border-radius:6px; overflow:hidden; width: 320px;">
                    <div :style="{
                      width: annoProgress + '%', 
                      height: '100%', 
                      backgroundColor: '#2196F3',
                      transition: 'width 0.3s ease'
                    }"></div>
                </div>
                <small>{{ annoProgress }}% - {{ totalAnnoChunks }} chunks</small>
            </div>
        </div>
        <button 
          type="submit" 
          @click="handleUploadProcess"
          :disabled="!canSubmit"
          :style="{
            opacity: canSubmit ? 1 : 0.5,
            cursor: canSubmit ? 'pointer' : 'not-allowed'
          }"
        >
          Upload
        </button>
    </div>
</template>

<style scoped>
</style>