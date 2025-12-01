<template>
  <div class="error-container">
    <div class="error-content">
      <div class="error-icon">⚠️</div>
      <h1 class="error-title">{{ status }}</h1>
      <p class="error-detail">{{ detail }}</p>
      <button @click="goHome" class="home-button">
        Quay lại trang chính
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from 'vue-router'
const status = ref('500');
const detail = ref('Đã xảy ra lỗi không xác định');

const router = useRouter();

onMounted(() => {
  const historyState = window.history.state;
  
  if (historyState?.errorStatus) {
    status.value = historyState.errorStatus;
  }
  
  if (historyState?.errorDetail) {
    detail.value = historyState.errorDetail;
  }
});

function goHome() {
  router.push("/");
}
</script>

<style scoped>
.error-container {
  background-color: #f5f5f5;
  min-height: 90vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  font-family: Arial, sans-serif;
}

.error-content {
  background-color: white;
  border-radius: 16px;
  padding: 60px 40px;
  box-shadow: 0 8px 32px rgba(40, 54, 24, 0.1);
  border: 2px solid #BC6C25;
  text-align: center;
  max-width: 600px;
  width: 100%;
}

.error-icon {
  font-size: 80px;
  margin-bottom: 20px;
  animation: shake 0.5s ease-in-out;
}

@keyframes shake {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-10deg); }
  75% { transform: rotate(10deg); }
}

.error-title {
  font-size: 36px;
  font-weight: 700;
  color: #BC6C25;
  margin: 0 0 16px 0;
  letter-spacing: 0.5px;
}

.error-detail {
  font-size: 18px;
  color: #666;
  margin: 0 0 32px 0;
  line-height: 1.6;
}

.home-button {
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

.home-button:hover {
  background-color: #283618;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(96, 108, 56, 0.3);
}

@media (max-width: 768px) {
  .error-content {
    padding: 40px 24px;
  }
  
  .error-title {
    font-size: 28px;
  }
  
  .error-detail {
    font-size: 16px;
  }
}
</style>