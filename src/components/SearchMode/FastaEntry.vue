<script setup lang="ts">
import {ref, onMounted, computed} from "vue";
import {getData, getDNAfromFasta, getGenomeStatus} from "../../api/api.ts";
import {selectedSpeciesOption} from "../../api/api.ts";
import {useRouter} from "vue-router";
import PrimerSettings from "../PrimerSettings.vue";
import { useAuthStore, useTaskStore, usePrimerConfigStore } from '../../utils/globalVar';
import {toast} from "vue3-toastify";

const generalSetting = ref(false);
const enzimSetting = ref(false);
const primerSetting = ref(false);
const advanceSearch = ref(false);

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

const dnaSeq = ref("");
const nmdList = ref("");
const uList = ref("");
const task_id = ref("");

const taskStore = useTaskStore()
const UID = ref<number>(0)

const list = ref([])
const router = useRouter()
const data = ref(null)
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

onMounted(async () => {
  UID.value = 0
  let x = await getData(String(0));
  nmdList.value = x.first;
  uList.value = x.users;

  if (UID.value !== "0") {
    nmdList.value = x.first.map(item => ({
      ...item,
      gname: `nmd_${UID.value}_${item.gname}` 
    }));
  }
});


const validateFasta = (fastaString) => {
    if (!fastaString || fastaString.trim() === "") {
        return { valid: false, message: "Not valid fasta entry" };
    }

    const lines = fastaString.trim().split('\n');
    
    if (!lines[0].startsWith('>')) {
        return { valid: false, message: "Not valid fasta entry, need \">\" before DNA sequences" };
    }

    if (lines.length < 2 || lines[1].trim() === "") {
        return { valid: false, message: "Not valid fasta entry" };
    }

    const sequence = lines.slice(1).join('').replace(/\s/g, '');
    const dnaRegex = /^[ATGCNRYKMSWBDHV\s]+$/i;
    if (!dnaRegex.test(sequence)) {
        return { valid: false, message: "Not valid fasta entry, only IUPAC allowed" };
    }

    return { valid: true };
};

const handleFastaEntrySubmit = async () => {

  const check = validateFasta(dnaSeq.value);
    
  if (!check.valid) {
      toast.error(check.message);
      return; 
  }

  if (!selectedSpeciesOption.value) {
    toast.error("Please choose your genome");
    return;
  }

  if (freeMode.value) {
    try {
      const userId = 0;
      const response = await getGenomeStatus(selectedSpeciesOption.value, userId);
      if (response.status !== "success" && response.status !== "successful") {
        toast.error(`Genome "${selectedSpeciesOption.value}" is not ready. Please check tracker.`);
        return; 
      }
    } catch (error) {
      toast.error("Failed to verify genome status.");
      return;
    }
  }

  if (pam.value === "custom") {
    const x = customPam.value.trim()
    if (!x) {
      toast.error("Please enter a custom PAM sequence");
      return;
    }
    if (x.length < 3 || x.length > 8) {
      toast.error("Chua support custom pam co do dai > 8");
      return;
    }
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


    const primerCS = usePrimerConfigStore()
  try {
    data.value = await getDNAfromFasta(dnaSeq.value ,selectedSpeciesOption.value, sgRNA_len.value,
    targetRegion.value, generalFlank.value, isoformUnion.value, promoterLeft.value, promoterRight.value, mingc.value, maxgc.value,
    scaffoldSeq.value, // general settings
    pam.value, requi5.value, offTargetMethod.value, x, //enzyme settings
    primerCS.min_product_size, primerCS.max_product_size, 
    primerCS.min_primer_size, primerCS.max_primer_size, primerCS.optimal_primer_size, 
    primerCS.min_tm, primerCS.max_tm, primerCS.optimal_tm
  );
  task_id.value = data.value.task_id
  router.push({ name: 'result', params: { id: data.value.first } })
  }   catch (error: any) {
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

async function checkGenomeQuick() {
  if (!selectedSpeciesOption.value) {
    toast.error("Please enter a genome name to check");
    return;
  }
  inlineGenomeCheckLoading.value = true;
  inlineGenomeCheckError.value = "";
  inlineGenomeCheckResult.value = null;
  try {
    const userId = 0;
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
    inlineGenomeCheckError.value = error.message || "Error checking genome status";
    toast.error("Error checking genome status");
  } finally {
    inlineGenomeCheckLoading.value = false;
  }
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
</script>

<template>
  <div class="form-container">
    <div class="form-header">
      <h1 class="form-title">Fasta Entry</h1>
    </div>

    <form @submit.prevent="handleFastaEntrySubmit" class="main-form">
      <!-- Main Input Section -->
      <div class="input-section">
        <!-- Target Input -->
        <div class="input-group">
          <label class="input-label">Target</label>
          <textarea
            v-model="dnaSeq"
            class="main-input"
            placeholder=">example
ATGCGTACGTAGCTAGCTAGCTAGCTAGCTAGCTAG...."
            ></textarea>
          <p class="input-hint">Fasta entry here</p>
        </div>

        <!-- Genome Selection -->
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
            <div v-if="targetRegion === 'promoter'" class="promoter-inputs">
              <input type="number" v-model="promoterLeft" class="number-input" placeholder="Left"/>
              <input type="number" v-model="promoterRight" class="number-input" placeholder="Right"/>
            </div>
          </div>

          <div class="setting-group">
            <h3 class="setting-title">Restrict targeting</h3>
            <div class="radio-group">
              <label class="radio-label">
                <input type="radio" :value=1 v-model="generalFlank" class="radio-input" />
                <span class="radio-text">Include Flanking regions</span>
              </label>
              <label class="radio-label">
                <input type="radio" :value=0 v-model="generalFlank" class="radio-input" />
                <span class="radio-text">No include Flanking regions</span>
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
                    min="0" max="10" 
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
                    min="0" max="10" 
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
</style>