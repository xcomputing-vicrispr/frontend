<script setup lang="ts">
import {ref, onMounted, computed} from "vue";
import {getData, getDNAfromGeneName, getSeq, getGenomeStatus} from "../../api/api.ts";
import {selectedSpeciesOption} from "../../api/api.ts";
import {useRouter} from "vue-router";
import PrimerSettings from "../PrimerSettings.vue";
import { useAuthStore, useTaskStore, usePrimerConfigStore } from '../../utils/globalVar';
import {toast} from "vue3-toastify";


const generalSetting = ref(false);
const enzimSetting = ref(false);
const primerSetting = ref(false);
const advanceSearch = ref(false);
const auth = useAuthStore()
const freeMode = ref(false)

// Genome status checking
const genomeStatusModal = ref(false);
const genomeStatusCheckingLoading = ref(false);
const genomeStatusCheckResult = ref<{status: string; log: string; gw_state: string} | null>(null);
const genomeStatusCheckError = ref("");

// Inline genome check for custom mode
const inlineGenomeCheckLoading = ref(false);
const inlineGenomeCheckResult = ref<{status: string; log: string; gw_state: string} | null>(null);
const inlineGenomeCheckError = ref("");


//general setting
const sgRNA_len = ref(20)
const targetRegion = ref("CDS");
const promoterLeft = ref(200);
const promoterRight = ref(200);
const isoformUnion = ref("yes");
const generalFlank = ref(0);
const mingc = ref(10);
const maxgc = ref(90);
const scaffoldSeq = ref("GUUUUAGAGCUAGAAAUAGCAAGUUAAAAUAAGGCUAGUCCGUUAUCAACUUGAAAAAGUGGCACCGAGUCGGUGCUUUU");

//enzim setting
const customPam = ref("");
const pam = ref("NGG");
const offTargetMethod = ref("mismatch-protospacer");
const protospacerMismatch = ref(3);
const seedMismatch = ref(0);
const requi5 = ref("none");


const message = ref("");
const dnaSeq = ref("");
const nmdList = ref("");
const uList = ref("");
const dnaBE = ref("default");
const task_id = ref("");
const chrstart = ref(0);
const chrstop = ref(1);
const cnt = ref(0);

const taskStore = useTaskStore()

const router = useRouter()
const data = ref(null)
const UID = ref<number>(0)



onMounted(async () => {
  let xx = { id: "0" };
  console.log(auth.token)
  UID.value = 0
  console.log("Type of xx.id:", typeof xx.id); // <--- đây
  console.log("Type of UID.value:", typeof UID.value); // <--- đây
  let x = await getData(String(UID.value));
  nmdList.value = x.first;
  uList.value = x.users;
  
    if (UID.value !== "0") {
    nmdList.value = x.first.map(item => ({
      ...item,
      gname: `nmd_${UID.value}_${item.gname}` 
    }));
  }


});


const handleGeneNameEntrySubmit = async () => {

  if (!dnaSeq.value) {
    toast.error("Please type your gene ID");
    return;
  }

  if (!selectedSpeciesOption.value) {
    toast.error("Please choose your genome");
    return;
  }

  if (freeMode.value) {
    try {
      await checkCustomGenomeStatus();
      const userId = 0;
      const response = await getGenomeStatus(selectedSpeciesOption.value, userId);
      
      if (response.status !== "success" && response.status !== "successful") {
        toast.error(`Genome "${selectedSpeciesOption.value}" is not ready (Status: ${response.status}). Please check tracker.`);
        return; 
      }
    } catch (error) {
      toast.error("Failed to verify genome status. Please try again later.");
      return;
    }
  }

  if (pam.value === "custom") {
    console.log(363636)
    console.log("pam", pam.value)
    console.log("pam", customPam.value)
    const x = customPam.value
    console.log(x)
    if (!x) {
      toast.error("Please enter a custom PAM sequence");
      return;
    }
    if (x.length < 3 || x.length > 8) {
      console.log("init")
      toast.error("Chua support custom pam co do dai > 8");
      return;
    }
    console.log(111)
    const iupacRegex = /^[ACGTRYKMSWBDHVN]+$/i
    if (!iupacRegex.test(x)) {
      toast.error('ko đúng định dnag')
      return
    }
    pam.value = customPam.value;
  }
  let x = -1
  if (offTargetMethod.value === "mismatch-protospacer") {
    offTargetMethod.value = 0, x = protospacerMismatch.value
  } else offTargetMethod.value = 1, x = seedMismatch.value
  console.log(111212)


  const primerCS = usePrimerConfigStore()

  try {
    data.value = await getDNAfromGeneName(sgRNA_len.value, dnaSeq.value ,selectedSpeciesOption.value,
      targetRegion.value, generalFlank.value, isoformUnion.value, promoterLeft.value, promoterRight.value, mingc.value, maxgc.value,
      scaffoldSeq.value, // general settings
      pam.value, requi5.value, offTargetMethod.value, x, //enzyme settings
      primerCS.min_product_size, primerCS.max_product_size, 
      primerCS.min_primer_size, primerCS.max_primer_size, primerCS.optimal_primer_size, 
      primerCS.min_tm, primerCS.max_tm, primerCS.optimal_tm
    );
    console.log(data.value)
    task_id.value = data.value.task_id
    console.log(data.value.first)
    router.push({ name: 'result', params: { id: data.value.first } })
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
}

function reformat(filename: string): string {
  filename = filename.charAt(3).toUpperCase() + "." + filename.slice(4);
  return filename;
}

function showSetting(type) {
  if (type === "general") {
    generalSetting.value = !generalSetting.value;    enzimSetting.value = false;    primerSetting.value = false;
    advanceSearch.value = false;
  }
  if (type === "enzim") {
    enzimSetting.value = !enzimSetting.value;    generalSetting.value = false;    primerSetting.value = false;
    advanceSearch.value = false;
  }
  if (type === "primer") {
    primerSetting.value = !primerSetting.value;    generalSetting.value = false;    enzimSetting.value = false;
    advanceSearch.value = false;
  }
  if (type === "advance") {
    primerSetting.value = false;    generalSetting.value = false;    enzimSetting.value = false;
    advanceSearch.value = !advanceSearch.value;
  }
}

function resetSetting() {
  const primerStore = usePrimerConfigStore()
  primerStore.resetPrimerConfig()
}

async function checkGenomeQuick() {
  if (!selectedSpeciesOption.value) {
    toast.error("Please enter a genome name to check");
    return;
  }

  inlineGenomeCheckLoading.value = true;
  inlineGenomeCheckError.value = "";
  inlineGenomeCheckResult.value = null;

  try {
    const userId = UID.value || 0;
    const response = await getGenomeStatus(selectedSpeciesOption.value, userId);
    
    inlineGenomeCheckResult.value = {
      status: response.status,
      log: response.log,
      gw_state: response.gw_state
    };

    if (response.status === "not_found") {
      inlineGenomeCheckError.value = "Genome not found";
      toast.error("Genome not found");
    } else {
      toast.success("Genome exists!");
    }
  } catch (error: any) {
    console.error("Error checking genome status:", error);
    inlineGenomeCheckError.value = error.message || "Error checking genome status";
    toast.error("Error checking genome status");
  } finally {
    inlineGenomeCheckLoading.value = false;
  }
}

async function checkCustomGenomeStatus() {
  if (!selectedSpeciesOption.value) {
    toast.error("Vui lòng nhập tên genome");
    return;
  }

  genomeStatusCheckingLoading.value = true;
  genomeStatusCheckError.value = "";
  genomeStatusCheckResult.value = null;

  try {
    const userId = UID.value || 0;
    const response = await getGenomeStatus(selectedSpeciesOption.value, userId);
    
    genomeStatusCheckResult.value = {
      status: response.status,
      log: response.log,
      gw_state: response.gw_state
    };

    if (response.status === "success" || response.status === "successful") {
      toast.success(`Genome "${selectedSpeciesOption.value}" is ready!`);
    } else if (response.status === "not_found") {
      genomeStatusCheckError.value = "Genome not found.";
      genomeStatusModal.value = true;
      toast.error("Genome not found. Please check the genome name and try again.");
    } else {
      genomeStatusModal.value = true;
      toast.warning("Genome is being processed. Please monitor the progress.");
    }
  } catch (error: any) {
    console.error("Error checking genome status:", error);
    genomeStatusCheckError.value = `Error: ${error.message}`;
    genomeStatusModal.value = true;
    toast.error("Error checking genome status");
  } finally {
    genomeStatusCheckingLoading.value = false;
  }
}

async function proceedWithSearch() {
  if (pam.value === "custom") {
    const x = customPam.value;
    if (!x) {
      toast.error("Please enter a custom PAM sequence");
      return;
    }
    if (x.length < 3 || x.length > 8) {
      toast.error("Chua support custom pam co do dai > 8");
      return;
    }
    const iupacRegex = /^[ACGTRYKMSWBDHVN]+$/i;
    if (!iupacRegex.test(x)) {
      toast.error("ko đúng định dnag");
      return;
    }
    pam.value = customPam.value;
  }

  let x = -1;
  if (offTargetMethod.value === "mismatch-protospacer") {
    offTargetMethod.value = 0;
    x = protospacerMismatch.value;
  } else {
    offTargetMethod.value = 1;
    x = seedMismatch.value;
  }

  const primerCS = usePrimerConfigStore();

  try {
    data.value = await getDNAfromGeneName(
      sgRNA_len.value,
      dnaSeq.value,
      selectedSpeciesOption.value,
      targetRegion.value,
      generalFlank.value,
      isoformUnion.value,
      promoterLeft.value,
      promoterRight.value,
      mingc.value,
      maxgc.value,
      scaffoldSeq.value,
      pam.value,
      requi5.value,
      offTargetMethod.value,
      x,
      primerCS.min_product_size,
      primerCS.max_product_size,
      primerCS.min_primer_size,
      primerCS.max_primer_size,
      primerCS.optimal_primer_size,
      primerCS.min_tm,
      primerCS.max_tm,
      primerCS.optimal_tm
    );
    console.log(data.value);
    task_id.value = data.value.task_id;
    console.log(data.value.first);
    genomeStatusModal.value = false; // Close modal on success
    router.push({ name: "result", params: { id: data.value.first } });
  } catch (error: any) {
    console.error("Lỗi:", error);
    router.push({
      name: "error",
      state: {
        errorStatus: error.response?.status || 500,
        errorDetail:
          error.response?.data?.detail || "An unknown error occurred"
      }
    });
  }
}

function goToTracker() {
  router.push({
    name: "track-genome",
    query: { genome: selectedSpeciesOption.value }
  });
}
</script>

<template>
  <div class="form-container">
    <div class="form-header">
      <h1 class="form-title">Gene ID</h1>
    </div>

    <form @submit.prevent="handleGeneNameEntrySubmit" class="main-form">
      <!-- Main Input Section -->
      <div class="input-section">
        <!-- Target Input -->
        <div class="input-group">
          <label class="input-label">Target</label>
          <input
            v-model="dnaSeq"
            class="main-input"
            placeholder="Gene ID in your annotation file"
          >
          <p class="input-hint">eg. EXT1</p>
        </div>

        <div class="input-group">
          <label class="input-label">Genome</label>
          <div style="display: flex; gap: 8px; align-items: center;">
            
            <div v-if="!freeMode" class="select-wrapper" style="flex: 1;">
              <select v-model="selectedSpeciesOption" class="form-select">
                <option value="" disabled hidden>Choose your genome</option>
                <optgroup label="Your Genome">
                  <option v-for="item in nmdList" :key="item.gname" :value="item.gname">
                    {{ item.gname.split('_').slice(-1)[0] }}
                  </option>
                </optgroup>
                <optgroup label="General Genome">
                  <option value="hg38">Homo sapiens (hg38)</option>
                </optgroup>
              </select>
            </div>

            <input
              v-else
              v-model="selectedSpeciesOption"
              class="main-input"
              style="flex: 1;"
              placeholder="Type genome name..."
            />

            <button
              type="button"
              @click="freeMode ? (freeMode = false, selectedSpeciesOption = 'hg38') : (freeMode = true, selectedSpeciesOption = '')"
              class="mode-toggle-btn"
              :title="freeMode ? 'Switch to select mode' : 'Switch to free input mode'"
            >
              {{ freeMode ? 'Custom' : 'Reference' }}
            </button>

            <button
              v-if="freeMode && selectedSpeciesOption"
              type="button"
              @click="checkGenomeQuick"
              :disabled="inlineGenomeCheckLoading"
              class="check-genome-btn"
              :title="inlineGenomeCheckLoading ? 'Checking...' : 'Check if genome exists'"
            >
              {{ inlineGenomeCheckLoading ? 'Checking...' : 'Check' }}
            </button>
          </div>

          <!-- Inline Genome Check Result -->
          <div v-if="freeMode && (inlineGenomeCheckResult || inlineGenomeCheckError)" class="genome-check-result">
            <div v-if="inlineGenomeCheckLoading" class="check-loading">
              <span class="spinner"></span>
              Checking genome...
            </div>
            <div v-else-if="inlineGenomeCheckError" class="check-error">
              <div class="error-details">
                <span class="status">{{ selectedSpeciesOption }} - {{ inlineGenomeCheckError }}</span>
              </div>
            </div>
            <div v-else-if="inlineGenomeCheckResult" class="check-success">
              <span v-if="inlineGenomeCheckResult.status === 'successful' || inlineGenomeCheckResult.status === 'success'" class="success-icon">✓</span>
              <span v-else class="warning-icon">Loading...</span>
              <div class="success-details">
                <span class="genome-name">{{ selectedSpeciesOption }}</span>
                <span class="status-badge" :class="inlineGenomeCheckResult.status">{{ inlineGenomeCheckResult.status }}</span>
                <span v-if="inlineGenomeCheckResult.log" class="status-log">{{ inlineGenomeCheckResult.log }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="input-group">
          <label class="input-label">RNA Scaffold</label>
          <input
            v-model="scaffoldSeq"
            class="main-input"
            placeholder="RNA Scaffold Sequence"
          >
          <p class="input-hint">Use to predict structure of sgRNA and trancrRNA</p>
          </div>

          <div class="input-group">
            <label class="input-label">sgRNA length</label>
            <div class="select-wrapper">
              <select v-model="sgRNA_len" class="form-select">
                <option value="16">16</option>
                <option value="17">17</option>
                <option value="18">18</option>
                <option value="19">19</option>
                <option value="20">20</option>
                <option value="21">21</option>
                <option value="22">22</option>
                <option value="23">23</option>
              </select>
            </div>
        </div>

        <div class="input-group">
          <label class="input-label">PAM</label>
          <div class="select-wrapper">
            <select v-model="pam" class="form-select">
              <option value="NGG">NGG (SpCas9 from Streptococcus pyogenes)</option>
              <option value="NNAGAAW">NNAGAAW (StCas9 from Streptococcus thermophilus)</option>
              <option value="NNNNGMTT">NNNNGMTT (NmCas9 from Neisseria meningitidis)</option>
              <option value="NNGRRT">NNGRRT (SaCas9 from Staphylococcus aureus)</option>
              <option value="TTTV">TTTV (AsCpf1 from Acidaminococcus or LbCpf1 from Lachnospiraceae)</option>
              <option value="TTN">TTN (FnCpf1 from Francisella)</option>
              <option value="custom">Use custom PAM</option>
            </select>
          </div>
          
          <input
            v-if="pam === 'custom'"
            v-model="customPam"
            class="form-input mt-2"
            type="text"
            placeholder="Type your custom PAM here...."
          />
        </div>

      </div>

      <!-- Settings Content -->
      <div class="settings-content">
        <div v-if="advanceSearch" class="settings-panel">
          <div class="setting-group">
            <h3 class="setting-title">Target vaclwawd</h3>
            <div class="radio-group">
              <label class="radio-label">
                <input type="radio" value="CDS" v-model="targetRegion" class="radio-input" />
                <span class="radio-text">Coding region</span>
              </label>
              <label class="radio-label">
                <input type="radio" value="exon" v-model="targetRegion" class="radio-input" />
                <span class="radio-text">All exons (inc. UTRs)</span>
              </label>
              <label class="radio-label">
                <input type="radio" value="5utr" v-model="targetRegion" class="radio-input" />
                <span class="radio-text">5' UTR</span>
              </label>
              <label class="radio-label">
                <input type="radio" value="3utr" v-model="targetRegion" class="radio-input" />
                <span class="radio-text">3' UTR</span>
              </label>
              <label class="radio-label">
                <input type="radio" value="promoter" v-model="targetRegion" class="radio-input" />
                <span class="radio-text">Promoter</span>
              </label>
            </div>
            
            <div v-if="targetRegion === 'promoter'" class="promoter-inputs">
              <input type="number" v-model="promoterLeft" class="number-input" placeholder="Left"/>
              <input type="number" v-model="promoterRight" class="number-input" placeholder="Right"/>
            </div>
          </div>

          <div class="setting-group">
            <h3 class="setting-title">Restrict targeting</h3>
            <div class="radio-group">
              <label class="radio-label">
                <input type="radio" value=1 v-model="generalFlank" class="radio-input" />
                <span class="radio-text">Include Flanking regions</span>
              </label>
              <label class="radio-label">
                <input type="radio" value=0 v-model="generalFlank" class="radio-input" />
                <span class="radio-text">No include Flanking regions</span>
              </label>
            </div>
          </div>

          <div class="setting-group">
            <h3 class="setting-title">Isoform consensus</h3>
            <div class="radio-group">
              <label class="radio-label">
                <input type="radio" value="yes" v-model="isoformUnion" class="radio-input" />
                <span class="radio-text">Intersection</span>
              </label>
              <label class="radio-label">
                <input type="radio" value="no" v-model="isoformUnion" class="radio-input" />
                <span class="radio-text">Union</span>
              </label>
            </div>
          </div>

          <div class="setting-group">
            <h3 class="setting-title">DNA BE</h3>
            <div class="gc-content">
              <span class="gc-label">Minimum required GC content has to be between</span>
              <div class="gc-inputs">
                <span>min:</span>
                <input type="number" v-model="mingc" value="10" min="10" max="90" class="gc-input" />
                <span>and max:</span>
                <input type="number" v-model="maxgc" value="90" min="10" max="90" class="gc-input" />
              </div>
            </div>
          </div>
          <div class="setting-group">
            <h4 class="subsetting-title">Off-target using bowtie</h4>
            <div class="radio-group">
              <label class="radio-label off-target">
                <input type="radio" value="mismatch-protospacer" v-model="offTargetMethod" class="radio-input" />
                <span class="radio-text">
                  Off-targets with up to 
                  <input
                    type="number" 
                    v-model="protospacerMismatch" 
                    min="0" max="3" 
                    class="inline-number-input"
                  /> mismatches in protospacer 
                </span>
              </label>
              <label class="radio-label off-target">
                <input type="radio" value="mismatch-seed" v-model="offTargetMethod" class="radio-input" />
                <span class="radio-text">
                  Off-targets with up to 
                  <input 
                    type="number" 
                    v-model="seedMismatch" 
                    min="0" max="3" 
                    class="inline-number-input"
                  /> mismatches in the distal region
                </span>
              </label>
            </div>
          </div>
          <PrimerSettings />
        </div>
      </div>
      
      <button 
        type="button" 
        @click="resetSetting()" 
        class="nav-btn reset-btn"
      >
        Reset Primer Settings
      </button>

      <!-- Action Buttons -->
      <div class="action-buttons">
        <button type="button" @click="showSetting('advance')" class="options-btn">ADVANCE</button>
        <button type="submit" class="submit-btn">FIND TARGET SITES</button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.form-container {
  background-color: #f5f5f5;
  min-height: 100vh;
  padding: 40px;
  font-family: Arial, sans-serif;
}

.form-header {
  text-align: center;
  margin-bottom: 40px;
}

.form-title {
  font-size: 28px;
  font-weight: 700;
  color: #283618;
  margin: 0;
  letter-spacing: 0.5px;
}

.main-form {
  max-width: 800px;
  margin: 0 auto;
  background-color: white;
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 8px 32px rgba(40, 54, 24, 0.1);
  border: 2px solid #606C38;
}

/* Input Section */
.input-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-bottom: 40px;
}

.input-group {
  display: flex;
  flex-direction: column;
}

.input-label {
  font-size: 14px;
  font-weight: 700;
  color: #283618;
  margin-bottom: 8px;
  letter-spacing: 0.5px;
}

.main-input {
  padding: 14px 16px;
  border: 2px solid #606C38;
  border-radius: 8px;
  font-size: 16px;
  color: #283618;
  background-color: white;
  transition: all 0.3s ease;
}

.main-input:focus {
  outline: none;
  border-color: #606C38;
  background-color: #f9f9f9;
  box-shadow: 0 0 0 4px rgba(96, 108, 56, 0.1);
}

.main-input::placeholder {
  color: #666;
}

.input-hint {
  font-size: 12px;
  color: #666;
  margin-top: 4px;
  margin-bottom: 0;
}

.select-wrapper {
  position: relative;
}

.form-select {
  width: 100%;
  padding: 14px 40px 14px 16px;
  border: 2px solid #606C38;
  border-radius: 8px;
  font-size: 16px;
  color: #283618;
  background-color: white;
  appearance: none;
  cursor: pointer;
  transition: all 0.3s ease;
}

.form-select:focus {
  outline: none;
  border-color: #606C38;
  background-color: #f9f9f9;
  box-shadow: 0 0 0 4px rgba(96, 108, 56, 0.1);
}

.select-icon {
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%) rotate(45deg);
  color: #606C38;
  font-weight: 700;
  pointer-events: none;
}

/* Settings Navigation */
.settings-nav {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 32px;
}

.nav-btn {
  padding: 12px 24px;
  border: 2px solid #606C38;
  border-radius: 8px;
  background-color: white;
  color: #606C38;
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  width: 100%;
  text-align: center;
}

.nav-btn:hover,
.nav-btn.active {
  background-color: #606C38;
  color: white;
  border-color: #606C38;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(96, 108, 56, 0.3);
}

.reset-btn {
  border-color: #283618;
  color: #283618;
  background-color: white;
}

.reset-btn:hover {
  background-color: #283618;
  color: white;
  border-color: #283618;
}

/* Settings Content */
.settings-content {
  margin-bottom: 40px;
}

.settings-panel {
  background-color: #f9f9f9;
  border-radius: 12px;
  padding: 32px;
  border: 1px solid #606C38;
}

.setting-group {
  margin-bottom: 32px;
}

.setting-group:last-child {
  margin-bottom: 0;
}

.setting-title {
  font-size: 20px;
  font-weight: 700;
  color: #283618;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 2px solid #606C38;
}

.subsetting-title {
  font-size: 16px;
  font-weight: 700;
  color: #606C38;
  margin: 24px 0 12px 0;
}

.radio-group {
  display: flex;
  flex-direction: row;
  gap: 20px;
  flex-wrap: wrap;
}

.radio-label {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.radio-label:hover {
  background-color: rgba(96, 108, 56, 0.05);
}

.radio-input {
  margin-right: 12px;
  accent-color: #606C38;
}

.radio-text {
  font-size: 15px;
  color: #283618;
  font-weight: 500;
}

.custom-pam,
.off-target {
  align-items: flex-start;
}

.custom-input,
.inline-number-input {
  margin-left: 8px;
  padding: 4px 8px;
  border: 1px solid #606C38;
  border-radius: 4px;
  font-size: 14px;
  width: 80px;
  color: #283618;
}

.promoter-inputs {
  display: flex;
  gap: 16px;
  margin-top: 16px;
}

.number-input {
  padding: 8px 12px;
  border: 1px solid #606C38;
  border-radius: 6px;
  font-size: 14px;
  width: 100px;
  color: #283618;
}

.gc-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.gc-label {
  font-size: 15px;
  color: #283618;
  font-weight: 500;
}

.gc-inputs {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.gc-input {
  width: 60px;
  padding: 6px 8px;
  border: 1px solid #606C38;
  border-radius: 4px;
  text-align: center;
  font-size: 14px;
  color: #283618;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 20px;
  justify-content: center;
  margin-top: 15px;
}

.options-btn {
  padding: 16px 32px;
  background-color: #606C38;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.options-btn:hover {
  background-color: #283618;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(96, 108, 56, 0.3);
}

.submit-btn {
  padding: 16px 32px;
  background-color: #BC6C25;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.submit-btn:hover {
  background-color: #DDA15E;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(188, 108, 37, 0.3);
}

/* Responsive Design */
@media (max-width: 768px) {
  .input-section {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .settings-nav {
    flex-direction: column;
  }
  
  .nav-btn {
    width: 100%;
    text-align: center;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .options-btn,
  .submit-btn {
    width: 100%;
  }
}

.mode-toggle-btn {
  padding: 10px 14px;
  border: 2px solid #DDA15E;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  font-size: 16px;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.mode-toggle-btn:hover {
  background: #ff9100;
}

.check-genome-btn {
  padding: 10px 18px;
  border: 2px solid #f39c12;
  border-radius: 8px;
  background: white;
  color: #f39c12;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.check-genome-btn:hover:not(:disabled) {
  background: #f39c12;
  color: white;
}

.check-genome-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Genome Check Result Styles */
.genome-check-result {
  margin-top: 12px;
  padding: 14px 16px;
  border-radius: 8px;
  background: #f5f5f5;
  border-left: 4px solid #606C38;
}

.check-loading {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #f39c12;
  font-size: 14px;
  font-weight: 600;
}

.spinner {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 2px solid #f39c12;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.check-success {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 0;
}

.check-error {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 0;
}

.success-icon {
  color: #2ecc71;
  font-size: 20px;
  font-weight: bold;
  flex-shrink: 0;
  margin-top: 2px;
}

.warning-icon {
  color: #f39c12;
  font-size: 20px;
  flex-shrink: 0;
  margin-top: 2px;
}


.success-details {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.error-details {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.genome-name {
  font-weight: 600;
  color: #283618;
  font-size: 14px;
}

.status {
  color: #e74c3c;
  font-size: 13px;
  font-weight: 500;
}

.status-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  width: fit-content;
}

.status-badge.successful,
.status-badge.success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.status-badge.processing,
.status-badge.pending,
.status-badge.bowtie_indexing,
.status-badge.calculating-index_processing {
  background: #fff3cd;
  color: #856404;
  border: 1px solid #ffeebf;
}

.status-badge.failed,
.status-badge.no_result {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.status-log {
  color: #666;
  font-size: 12px;
  font-style: italic;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal-content {
  background: white;
  border-radius: 16px;
  width: 90%;
  max-width: 500px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal-header {
  padding: 24px;
  border-bottom: 2px solid #606C38;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h2 {
  margin: 0;
  font-size: 20px;
  color: #283618;
  font-weight: 700;
}

.close-btn {
  background: none;
  border: none;
  font-size: 28px;
  color: #606C38;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s ease;
}

.close-btn:hover {
  color: #283618;
}

.modal-body {
  padding: 24px;
  text-align: center;
}

.modal-body.error {
  background: #ffebee;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f0f0f0;
  border-top-color: #606C38;
  border-radius: 50%;
  margin: 0 auto 16px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}


.error-message {
  color: #d32f2f;
  font-size: 14px;
  line-height: 1.6;
}

.status-info {
  background: #f9f9f9;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  text-align: left;
}

.status-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #e0e0e0;
  font-size: 14px;
}

.status-row:last-child {
  border-bottom: none;
}

.status-row .label {
  font-weight: 700;
  color: #606C38;
}

.status-row .value {
  color: #333;
  word-break: break-word;
  max-width: 60%;
  text-align: right;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-weight: 700;
  font-size: 12px;
  text-transform: uppercase;
}

.status-badge.success {
  background: #d4edda;
  color: #155724;
}

.status-badge.processing {
  background: #fff3cd;
  color: #856404;
}

.modal-actions {
  display: flex;
  gap: 12px;
  flex-direction: column;
}

.btn-action {
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.btn-proceed {
  background: #4CAF50;
  color: white;
}

.btn-proceed:hover {
  background: #45a049;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
}

.btn-tracker {
  background: #2196F3;
  color: white;
}

.btn-tracker:hover {
  background: #0b7dda;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.3);
}

.btn-close {
  background: #e0e0e0;
  color: #333;
}

.btn-close:hover {
  background: #bdbdbd;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}
</style>