<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="modal-container">
      <div class="modal-header">
        <h2 class="modal-title">chinh tham so cho genome wide</h2>
        <button class="close-btn" @click="closeModal" type="button">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 6L6 18M6 6l12 12"></path>
          </svg>
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="modal-body">
        <div class="form-group">
          <div class="form-row">
            <label for="genomeId" class="form-label-inline">ID</label>
            <input
              id="genomeId"
              v-model="formData.genomeId"
              type="text"
              class="form-input-compact"
              readonly
            />
          </div>

          <div class="form-row">
            <label for="genomeName" class="form-label-inline">Name</label>
            <input
              id="genomeName"
              v-model="formData.genomeName"
              type="text"
              class="form-input-compact"
              readonly
            />
          </div>

          <div class="form-row">
            <label for="genomePam" class="form-label-inline">PAM</label>
            <input
              id="genomePam"
              v-model="formData.PAM"
              type="text"
              class="form-input-compact"
              maxlength="8"
              pattern="[ACGTWRMYSKBDHVN]{3,8}"
              placeholder="e.g., NGG"
              required
            />
          </div>

          <div class="form-row">
            <label for="genomesgRNALength" class="form-label-inline">sgRNA Length</label>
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

          <div class="form-row">
            <label for="genomeSeedRegion" class="form-label-inline">Seed Region</label>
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

          <div class="form-row">
            <label for="genomeHamming" class="form-label-inline">Hamming Distance</label>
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

          <div class="form-row">
            <label for="genomeFlank" class="form-label-inline">Flank Region</label>
            <div class="flank-input-group">
              <span class="flank-label">From</span>
              <input
                v-model="formData.flankUp"
                type="number"
                class="form-input-number"
                min="0"
                max="500"
                required
              />
              <span class="flank-label">to</span>
              <input
                v-model="formData.flankDown"
                type="number"
                class="form-input-number"
                min="0"
                max="500"
                required
              />
            </div>
          </div>
          <div v-for="(email, index) in formData.emails" :key="index" class="form-row">
              <label class="form-label-inline">Email {{ index + 1 }}</label>
              <div class="number-input-group">
                <input
                  type="email"
                  class="form-input-compact"
                  v-model="formData.emails[index]"
                  required
                />
                <button type="button" class="number-btn" @click="addEmail">+</button>
                <button 
                  type="button" 
                  class="number-btn" 
                  @click="removeEmail(index)"
                  v-if="formData.emails.length > 1"
                >-</button>
              </div>
            </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-cancel" @click="closeModal">
            Cancel
          </button>
          <button type="submit" class="btn btn-submit" :disabled="isSubmitting">
            <span v-if="!isSubmitting">Submit Request</span>
            <span v-else>Submitting...</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface Props {
  genomeId: number,
  genomeName: string,
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
  submit: [data: any]
}>()

const formData = ref({
  genomeId: props.genomeId,
  genomeName: props.genomeName || '',
  PAM: 'NGG',
  sgRNAlength: 20,
  seedRegion: 9,
  hammingDistance: 3,
  flankUp: 100,
  flankDown: 100,
  emails: [''] as string[],
})

const isSubmitting = ref(false)

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateEmails = () => {
  return formData.value.emails.every(email => emailRegex.test(email.trim()));
}

const incrementValue = (field: keyof typeof formData.value, min: number, max: number) => {
  const value = formData.value[field] as number
  if (value < max) {
    formData.value[field] = value + 1 as any
  } else {
    formData.value[field] = min as any
  }
}

const decrementValue = (field: keyof typeof formData.value, min: number, max: number) => {
  const value = formData.value[field] as number
  if (value > min) {
    formData.value[field] = value - 1 as any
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

const closeModal = () => {
  emit('close')
}

const handleSubmit = async () => {
  if (!validateEmails()) {
    alert('sai r')
    return
  }
  isSubmitting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    console.log('Form data:', formData.value)
    
    emit('submit', formData.value)
    
    closeModal()
    setTimeout(() => window.location.reload(), 1000);
  } catch (error) {
    console.error('Error submitting request:', error)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-container {
  background: white;
  border-radius: 16px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px 28px;
  border-bottom: 1px solid #e0e5e0;
}

.modal-title {
  font-size: 22px;
  font-weight: 700;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  color: #4A7C59;
  transition: all 0.2s ease;
  border-radius: 6px;
}

.close-btn:hover {
  background: rgba(74, 124, 89, 0.1);
  transform: rotate(90deg);
}

.modal-body {
  padding: 28px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.form-row {
  display: grid;
  grid-template-columns: 140px 1fr;
  align-items: center;
  gap: 16px;
}

.form-label-inline {
  font-size: 14px;
  font-weight: 600;
  color: #2C5F2D;
  text-align: left;
}

.form-input-compact {
  padding: 10px 14px;
  border: 2px solid #D4E7D4;
  border-radius: 10px;
  font-size: 15px;
  transition: all 0.3s ease;
  background: rgba(244, 251, 244, 0.5);
  color: #2C5F2D;
  box-sizing: border-box;
  width: 100%;
}

.form-input-compact:focus {
  outline: none;
  border-color: #4A7C59;
  background: white;
  box-shadow: 0 0 0 3px rgba(74, 124, 89, 0.1);
}

.form-input-compact:read-only {
  background: rgba(74, 124, 89, 0.05);
  cursor: not-allowed;
}

.number-input-group {
  display: flex;
  align-items: center;
  gap: 5px;
}

.form-input-number {
  width: 80px;
  padding: 10px 14px;
  border: 2px solid #D4E7D4;
  border-radius: 10px;
  font-size: 15px;
  transition: all 0.3s ease;
  background: rgba(244, 251, 244, 0.5);
  color: #2C5F2D;
  box-sizing: border-box;
  text-align: center;
}

.form-input-number:focus {
  outline: none;
  border-color: #4A7C59;
  background: white;
  box-shadow: 0 0 0 3px rgba(74, 124, 89, 0.1);
}

.number-btn {
  width: 36px;
  height: 36px;
  border: 2px solid #D4E7D4;
  border-radius: 8px;
  background: white;
  color: #4A7C59;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.number-btn:hover {
  background: #4A7C59;
  color: white;
  border-color: #4A7C59;
  box-shadow: 0 2px 8px rgba(74, 124, 89, 0.2);
}

.number-btn:active {
  transform: scale(0.95);
}

.flank-input-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.flank-label {
  color: #4A7C59;
  font-weight: 600;
  font-size: 14px;
  white-space: nowrap;
}

.modal-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding-top: 20px;
  margin-top: 20px;
  border-top: 1px solid #e0e5e0;
}

.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-cancel {
  background: rgba(74, 124, 89, 0.1);
  color: #4A7C59;
}

.btn-cancel:hover {
  background: rgba(74, 124, 89, 0.2);
  transform: translateY(-2px);
}

.btn-submit {
  background: linear-gradient(135deg, #4A7C59 0%, #2C5F2D 100%);
  color: white;
}

.btn-submit:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(74, 124, 89, 0.3);
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 576px) {
  .modal-container {
    margin: 0 16px;
  }

  .modal-header,
  .modal-body {
    padding: 20px;
  }

  .modal-title {
    font-size: 18px;
  }

  .form-row {
    grid-template-columns: 100px 1fr;
    gap: 12px;
  }

  .modal-footer {
    flex-direction: column;
  }

  .btn {
    width: 100%;
  }
}
</style>