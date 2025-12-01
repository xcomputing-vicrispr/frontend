<script setup lang="ts">
import { ref, computed } from "vue";
import { toast } from "vue3-toastify";
import { uploadChunk, mergeChunks } from "./api";

const fastaFile = ref<File | null>(null);
const annotationFile = ref<File | null>(null);

const fastaSize = ref<number | null>(null);
const annotationSize = ref<number | null>(null);

const CHUNK_SIZE = 10 * 1024 * 1024; // 10MB/chunk. Có thể tăng 16–32MB nếu mạng ổn

const fastaProgress = ref(0);      // 0..100
const annoProgress = ref(0);       // 0..100

const totalFastaChunks = computed(() =>
  fastaFile.value ? Math.ceil(fastaFile.value.size / CHUNK_SIZE) : 0
);
const totalAnnoChunks = computed(() =>
  annotationFile.value ? Math.ceil(annotationFile.value.size / CHUNK_SIZE) : 0
);

async function uploadOneFile(file: File, fileType: "fasta" | "annotation", showTienDo: (n:number)=>void) {
  const fileId = `${crypto.randomUUID()}_${file.name}_${file.size}`;
  const total = Math.ceil(file.size / CHUNK_SIZE);

  for (let index = 0; index < total; index++) {
    const start = index * CHUNK_SIZE;
    const end = Math.min(file.size, start + CHUNK_SIZE);
    const chunk = file.slice(start, end);
    console(1111);
    x = await uploadChunk(chunk, fileId, file.name, index, total, fileType);
    console(2222);

    let percent = Math.round(((index + 1) / total) * 100)
    showTienDo(percent);
  }
  try {
        const mergeRes = await mergeChunks(fileId, filename, total, fileType);
        return mergeRes;
  } catch (err: any){
    throw new Error(err.message || "loi");
  }
}

const handleUpload = async () => {
  if (!fastaFile.value || !annotationFile.value) {
    toast.error("Vui lòng chọn cả 2 file.");
    return;
  }
  try {
    toast.info("Đang upload FASTA theo từng chunk…");
    const fastaPromise = uploadOneFile(
      fastaFile.value, "fasta", (p) => (fastaProgress.value = p)
    );

    toast.info("Đang upload Annotation theo từng chunk…");
    const annoPromise = uploadOneFile(
      annotationFile.value, "annotation", (p) => (annoProgress.value = p)
    );

    // Upload song song 2 file
    const [fastaDone, annoDone] = await Promise.all([fastaPromise, annoPromise]);

    toast.success("Upload & merge thành công!");
    console.log("FASTA output:", fastaDone.output);
    console.log("ANNO output:", annoDone.output);
  } catch (err: any) {
    console.error(err);
    toast.error(`Lỗi: ${err?.message || err}`);
  }
};
</script>

<template>
  <div>
    <h1>Upload fna/fa và gff/gtf (chunked, siêu lớn)</h1>

    <div style="display:flex; gap: 30px; align-items: flex-start;">
      <div class="form-group" style="display:flex;flex-direction:column;">
        <p class="subtext">fna or fa</p>
        <input type="file" accept=".fna,.fa,.fasta" @change="handleFastaChange" />
        <p v-if="fastaSize">Kích thước: {{ (fastaSize/1024/1024/1024).toFixed(2) }} GB</p>
        <div style="height: 10px; background:#eee; border-radius:6px; overflow:hidden; width: 320px;">
          <div :style="{width: fastaProgress + '%', height: '100%'}"></div>
        </div>
        <small>{{ totalFastaChunks }} chunks</small>
      </div>

      <div class="form-group" style="display:flex;flex-direction:column;">
        <p class="subtext">gff, gff3 or gtf</p>
        <input type="file" accept=".gff,.gff3,.gtf" @change="handleAnnoChange" />
        <p v-if="annotationSize">Kích thước: {{ (annotationSize/1024/1024/1024).toFixed(2) }} GB</p>
        <div style="height: 10px; background:#eee; border-radius:6px; overflow:hidden; width: 320px;">
          <div :style="{width: annoProgress + '%', height: '100%'}"></div>
        </div>
        <small>{{ totalAnnoChunks }} chunks</small>
      </div>
    </div>

    <button type="button" @click="handleUpload" style="margin-top:16px;">
      Upload (Chunked)
    </button>
  </div>
</template>

<style scoped>
/* Thanh progress dùng màu mặc định của trình duyệt (không ép màu) */
</style>
