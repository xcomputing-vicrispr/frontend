<template>
  <div class="gw-container">
    <div class="gw-card">
      <div class="gw-header">
        <div class="header-content">
          <svg
            class="header-icon"
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
            <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
            <line x1="12" y1="22.08" x2="12" y2="12"></line>
          </svg>
          <h1 class="gw-title">Genome-Wide Configuration</h1>
        </div>
        <p class="gw-subtitle">Configure and submit your genome-wide CRISPR analysis</p>
      </div>

      <form @submit.prevent="handleSubmit" class="gw-body">
        <div class="form-grid">
          <!-- Display ID Input -->
          <div class="form-group full-width">
            <label for="genomeDisplayId" class="form-label">Genome Display ID</label>
            <div class="id-input-group">
              <input
                id="genomeDisplayId"
                v-model="formData.displayId"
                type="text"
                class="form-input"
                :readonly="isIdFromQuery"
                placeholder="Enter genome display ID (e.g., UUID)..."
                @blur="checkGenomeExists"
              />
              <button 
                v-if="!isIdFromQuery"
                type="button" 
                class="check-btn" 
                @click="checkGenomeExists"
                :disabled="isChecking"
              >
                {{ isChecking ? 'Checking...' : 'Check' }}
              </button>
            </div>
            
            <!-- Genome info feedback -->
            <div v-if="genomeCheckResult === 'found'" class="feedback-msg found">
              ✓ {{ resolvedGenomeName }} — Ready for analysis
            </div>
            <div v-else-if="genomeCheckResult === 'not_found'" class="feedback-msg error">
              ✗ Genome ID not found in system
            </div>
            <div v-else-if="genomeCheckResult === 'not_ready'" class="feedback-msg warning">
              ⚠ Genome exists but processing is not complete (Status: {{ resolvedGenomeStatus }})
            </div>
          </div>

          <!-- PAM -->
          <div class="form-group">
            <label for="genomePam" class="form-label">PAM Sequence</label>
            <input
              id="genomePam"
              v-model="formData.PAM"
              type="text"
              class="form-input"
              maxlength="8"
              pattern="[ACGTWRMYSKBDHVN]{3,8}"
              placeholder="e.g., NGG"
              required
            />
          </div>

          <!-- sgRNA Length -->
          <div class="form-group">
            <label for="genomesgRNALength" class="form-label">sgRNA Length</label>
            <div class="number-input-group">
              <input
                id="genomesgRNALength"
                v-model="formData.sgRNAlength"
                type="number"
                class="form-input-number"
                min="17"
                max="22"
                required
              />
              <button type="button" class="number-btn" @click="decrementValue('sgRNAlength', 17, 22)">-</button>
              <button type="button" class="number-btn" @click="incrementValue('sgRNAlength', 17, 22)">+</button>
            </div>
          </div>

          <!-- Seed Region -->
          <div class="form-group">
            <label for="genomeSeedRegion" class="form-label">Seed Region (bp)</label>
            <div class="number-input-group">
              <input
                id="genomeSeedRegion"
                v-model="formData.seedRegion"
                type="number"
                class="form-input-number"
                min="6"
                max="11"
                required
              />
              <button type="button" class="number-btn" @click="decrementValue('seedRegion', 6, 11)">-</button>
              <button type="button" class="number-btn" @click="incrementValue('seedRegion', 6, 11)">+</button>
            </div>
          </div>

          <!-- Hamming Distance -->
          <div class="form-group">
            <label for="genomeHamming" class="form-label">Max Mismatches</label>
            <div class="number-input-group">
              <input
                id="genomeHamming"
                v-model="formData.hammingDistance"
                type="number"
                class="form-input-number"
                min="2"
                max="10"
                required
              />
              <button type="button" class="number-btn" @click="decrementValue('hammingDistance', 2, 10)">-</button>
              <button type="button" class="number-btn" @click="incrementValue('hammingDistance', 2, 10)">+</button>
            </div>
          </div>

          <!-- Flank Region -->
          <div class="form-group full-width">
            <label class="form-label">Flanking Region (bp)</label>
            <div class="flank-input-group">
              <span class="flank-label">Upstream:</span>
              <input
                v-model="formData.flankUp"
                type="number"
                class="form-input-number large"
                min="0"
                max="500"
                required
              />
              <span class="flank-label">Downstream:</span>
              <input
                v-model="formData.flankDown"
                type="number"
                class="form-input-number large"
                min="0"
                max="500"
                required
              />
            </div>
          </div>

          <!-- Emails (Optional) -->
          <div class="form-group full-width">
            <label class="form-label">Notification Emails <span class="optional-tag">(Optional)</span></label>
            <div v-for="(email, index) in formData.emails" :key="index" class="email-row">
              <input
                type="email"
                class="form-input"
                v-model="formData.emails[index]"
                placeholder="Enter email address (optional)..."
              />
              <div class="email-actions">
                <button type="button" class="action-btn add" @click="addEmail" title="Add email">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 5v14M5 12h14"></path>
                  </svg>
                </button>
                <button 
                  v-if="formData.emails.length > 1"
                  type="button" 
                  class="action-btn remove" 
                  @click="removeEmail(index)"
                  title="Remove email"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M5 12h14"></path>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="gw-footer">
          <button type="submit" class="submit-btn" :disabled="isSubmitting || !canSubmit">
            <span v-if="!isSubmitting">Submit Analysis Request</span>
            <span v-else>Submitting Request...</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getGenomeMetadata, submitGWTask } from '../api/api'
import { toast } from 'vue3-toastify'

const route = useRoute()
const router = useRouter()

const isIdFromQuery = computed(() => !!route.query.displayId)

const formData = ref({
  displayId: (route.query.displayId as string) || '',
  PAM: 'NGG',
  sgRNAlength: 20,
  seedRegion: 9,
  hammingDistance: 3,
  flankUp: 100,
  flankDown: 100,
  emails: [''] as string[],
})

const isSubmitting = ref(false)
const isChecking = ref(false)
const genomeCheckResult = ref<'found' | 'not_found' | 'not_ready' | null>(null)
const resolvedGenomeName = ref('')
const resolvedGenomeStatus = ref('')

const canSubmit = computed(() => {
  return genomeCheckResult.value === 'found' && formData.value.displayId.trim() !== ''
})

const checkGenomeExists = async () => {
  const id = formData.value.displayId.trim()
  if (!id) {
    genomeCheckResult.value = null
    return
  }

  isChecking.value = true
  try {
    const meta = await getGenomeMetadata(id)
    resolvedGenomeName.value = meta.gname
    resolvedGenomeStatus.value = meta.status
    
    if (meta.status === 'success') {
      genomeCheckResult.value = 'found'
    } else {
      genomeCheckResult.value = 'not_ready'
    }
  } catch (e: any) {
    genomeCheckResult.value = 'not_found'
    resolvedGenomeName.value = ''
    resolvedGenomeStatus.value = ''
  } finally {
    isChecking.value = false
  }
}

onMounted(() => {
  if (formData.value.displayId) {
    checkGenomeExists()
  }
})

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateEmails = () => {
  const nonEmpty = formData.value.emails.filter(e => e.trim());
  if (nonEmpty.length === 0) return true;  // optional — no emails is valid
  return nonEmpty.every(email => emailRegex.test(email.trim()));
}

const incrementValue = (field: keyof typeof formData.value, min: number, max: number) => {
  const value = formData.value[field] as number
  if (value < max) {
    formData.value[field] = (value + 1) as any
  } else {
    formData.value[field] = min as any
  }
}

const decrementValue = (field: keyof typeof formData.value, min: number, max: number) => {
  const value = formData.value[field] as number
  if (value > min) {
    formData.value[field] = (value - 1) as any
  } else {
    formData.value[field] = max as any
  }
}

const addEmail = () => {
  formData.value.emails.push('')
}

const removeEmail = (index: number) => {
  if (formData.value.emails.length > 1) {
    formData.value.emails.splice(index, 1)
  }
}

const handleSubmit = async () => {
  if (!validateEmails()) {
    toast.error('Please enter valid email addresses')
    return
  }
  if (!canSubmit.value) {
    toast.error('Please verify the genome ID first')
    return
  }
  
  isSubmitting.value = true
  try {
    // Filter out empty emails
    const validEmails = formData.value.emails.filter(e => e.trim())
    
    const result = await submitGWTask(
      formData.value.displayId, 
      formData.value.PAM, 
      formData.value.sgRNAlength,
      formData.value.seedRegion, 
      formData.value.hammingDistance, 
      formData.value.flankUp, 
      formData.value.flankDown, 
      validEmails
    )
    
    if (result.cached && result.state === 'success') {
      toast.success('Results found from cache!')
    } else if (result.cached) {
      toast.info('Task already in progress, redirecting to results...')
    } else {
      toast.success('Request submitted successfully!')
    }
    
    // Navigate to result page using hashing_code
    router.push({ name: 'gw-result', params: { hashCode: result.hashing_code } })
  } catch (error: any) {
    console.error('Error submitting request:', error)
    const detail = error?.response?.data?.detail || error?.message || 'Internal Server Error'
    toast.error(`Submission failed: ${detail}`)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped>
.gw-container {
  min-height: 85vh;
  background: #FEFAE0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.gw-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 24px;
  padding: 48px;
  width: 100%;
  max-width: 800px;
  box-shadow: 0 20px 60px rgba(40, 54, 24, 0.15);
  border: 1px solid rgba(96, 108, 56, 0.1);
}

.gw-header {
  margin-bottom: 40px;
  text-align: left;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 8px;
}

.header-icon {
  color: #283618;
}

.gw-title {
  font-size: 32px;
  font-weight: 900;
  color: #283618;
  margin: 0;
  letter-spacing: -0.5px;
}

.gw-subtitle {
  color: #606C38;
  font-size: 16px;
  margin: 0;
  font-weight: 500;
  opacity: 0.8;
}

.gw-body {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.full-width {
  grid-column: 1 / -1;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 14px;
  font-weight: 700;
  color: #283618;
  letter-spacing: 0.2px;
}

.form-input {
  padding: 12px 16px;
  border: 2px solid #e0e5e0;
  border-radius: 12px;
  font-size: 15px;
  transition: all 0.3s ease;
  background: white;
  color: #283618;
  width: 100%;
  box-sizing: border-box;
}

.form-input:focus {
  outline: none;
  border-color: #606C38;
  box-shadow: 0 0 0 4px rgba(96, 108, 56, 0.1);
}

.form-input:read-only {
  background: #f9f9f9;
  cursor: not-allowed;
  border-color: #e0e5e0;
}

.id-input-group {
  display: flex;
  gap: 12px;
}

.check-btn {
  padding: 0 24px;
  background: #BC6C25;
  color: white;
  border: none;
  border-radius: 12px;
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.check-btn:hover:not(:disabled) {
  background: #DDA15E;
  transform: translateY(-1px);
}


.check-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.feedback-msg {
  font-size: 13px;
  font-weight: 600;
  margin-top: 4px;
  padding: 8px 12px;
  border-radius: 8px;
}

.feedback-msg.found { background: #d3f9d8; color: #2b8a3e; }
.feedback-msg.error { background: #fff5f5; color: #c92a2a; }
.feedback-msg.warning { background: #fff9db; color: #e67700; }

.number-input-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.form-input-number {
  width: 70px;
  padding: 12px;
  border: 2px solid #e0e5e0;
  border-radius: 12px;
  text-align: center;
  font-weight: 700;
}

.form-input-number.large {
  width: 100px;
}

.number-btn {
  width: 40px;
  height: 40px;
  border: 2px solid #e0e5e0;
  border-radius: 10px;
  background: white;
  color: #BC6C25;

  font-size: 20px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.number-btn:hover {
  border-color: #BC6C25;
  background: #BC6C25;
  color: white;
}


.flank-input-group {
  display: flex;
  align-items: center;
  gap: 16px;
  background: #f9f9f9;
  padding: 16px;
  border-radius: 14px;
  border: 1px dashed #BC6C25;
}

.flank-label {
  font-size: 14px;
  color: #BC6C25;
  font-weight: 600;
}


.email-row {
  display: flex;
  gap: 12px;
  margin-bottom: 8px;
}

.email-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.action-btn.add { background: #BC6C25; color: white; }
.action-btn.add:hover { background: #DDA15E; }

.action-btn.remove { background: #fff5f5; color: #c92a2a; border: 1px solid #ffc9c9; }
.action-btn.remove:hover { background: #ffc9c9; }

.gw-footer {
  margin-top: 16px;
}

.submit-btn {
  width: 100%;
  padding: 18px;
  background: linear-gradient(135deg, #BC6C25 0%, #DDA15E 100%);
  color: white;
  border: none;
  border-radius: 14px;
  font-size: 18px;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 10px 20px rgba(188, 108, 37, 0.2);
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 15px 30px rgba(188, 108, 37, 0.3);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  filter: grayscale(1);
}

@media (max-width: 640px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
  .gw-card {
    padding: 24px;
  }
  .gw-title {
    font-size: 24px;
  }
}

.optional-tag {
  font-weight: 400;
  color: #6c757d;
  font-size: 12px;
  font-style: italic;
}
</style>
