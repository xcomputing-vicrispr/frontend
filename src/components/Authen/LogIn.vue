<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1 class="login-title">Sign In</h1>
      </div>

      <form class="login-form" @submit.prevent="handleLogin">
        <div class="input-group">
          <label for="username" class="input-label">Username</label>
          <input 
            type="text" 
            id="username" 
            v-model="username" 
            class="input-field"
            placeholder="Username"
            required
          >
        </div>

        <div class="input-group">
          <label for="password" class="input-label">Password</label>
          <input 
            type="password" 
            id="password" 
            v-model="password" 
            class="input-field"
            placeholder="Password"
            required
          >
        </div>

        <button type="submit" class="login-btn" :disabled="isLoading">
          <span v-if="!isLoading">Sign In</span>
          <span v-else>Signing In...</span>
        </button>
      </form>

      <div class="signup-section">
        <p class="signup-text">
          Don't have an account? 
          <router-link to="/signup" class="signup-link">Sign up</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { logIn } from "../../api/api";
import {toast} from "vue3-toastify";


const router = useRouter();

const username = ref<string>('');
const password = ref<string>('');
const isLoading = ref<boolean>(false);

import { useAuthStore } from '../../utils/globalVar'

const auth = useAuthStore()

const handleLogin = async (): Promise<void> => {
  isLoading.value = true;
  //goi toi API login o day
  try {
    const x = await logIn(username.value, password.value)
    console.log(x.access_token)
    auth.setToken(x.access_token)
    toast.success('Log in successfully, hello ${username.value}');
    router.push('/')

  } catch (error) {
    const msg = error.response?.data?.message || 'Login failed. Please try again.';
    toast.error(msg);
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
.login-container {
  min-height: 85vh;
  background: #FEFAE0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 40px;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(254, 250, 224, 0.2);
}

.login-header {
  text-align: center;
  margin-bottom: 20px;
}

.login-title {
  font-size: 32px;
  font-weight: 900;
  color: #283618;
  letter-spacing: 1px;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
}

.login-form {
  margin-bottom: 24px;
}

.input-group {
  margin-bottom: 24px;
}

.input-label {
  display: block;
  margin-bottom: 6px;
  color: #283618;
  font-weight: 600;
  font-size: 14px;
}

.input-field {
  width: 100%;
  padding: 14px 16px;
  border: 2px solid #e0e5e0;
  border-radius: 10px;
  font-size: 16px;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.9);
  box-sizing: border-box;
}

.input-field:focus {
  outline: none;
  border-color: #2f4f2f;
  background: white;
  box-shadow: 0 0 0 3px rgba(47, 79, 47, 0.1);
}

.login-btn {
  width: 100%;
  padding: 16px;
  background: linear-gradient(135deg, #283618 0%, #2f4f2f 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.login-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(40, 54, 24, 0.4);
  background: linear-gradient(135deg, #2f4f2f 0%, #1e3a1e 100%);
}

.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.signup-section {
  text-align: center;
}

.signup-text {
  color: #2f4f2f;
  font-size: 14px;
  margin: 0;
}

.signup-link {
  color: #BC6C25;
  text-decoration: none;
  font-weight: 700;
  transition: color 0.3s ease;
}

.signup-link:hover {
  color: #DDA15E;
  text-decoration: underline;
}

@media (max-width: 480px) {
  .login-card {
    padding: 14px;
    margin: 10px;
  }
  
  .login-title {
    font-size: 28px;
  }
}
</style>