<template>
  <div class="signup-container">
    <div class="signup-card">
      <div class="signup-header">
        <h1 class="signup-title">Sign Up</h1>
      </div>

      <form class="signup-form" @submit.prevent="handleSignup">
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
          <label for="email" class="input-label">Email</label>
          <input 
            type="email" 
            id="email" 
            v-model="email" 
            class="input-field"
            placeholder="Email"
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

        <div class="input-group">
          <label for="confirmPassword" class="input-label">Confirm Password</label>
          <input 
            type="password" 
            id="confirmPassword" 
            v-model="confirmPassword" 
            class="input-field"
            placeholder="Confirm Password"
            required
          >
        </div>

        <!-- Signup Button -->
        <button type="submit" class="signup-btn" :disabled="isLoading">
          <span v-if="!isLoading">Sign Up</span>
          <span v-else>Creating Account...</span>
        </button>
      </form>

      <div class="login-section">
        <p class="login-text">
          Already have an account? 
          <router-link to="/login" class="login-link">Sign in</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { signUp } from "../../api/api";
import {toast} from "vue3-toastify";


const router = useRouter();

const username = ref<string>('');
const email = ref<string>('');
const password = ref<string>('');
const confirmPassword = ref<string>('');
const isLoading = ref<boolean>(false);

const handleSignup = async (): Promise<void> => {
  isLoading.value = true;
  //goi toi API signup o day
  try {
    // Validate passwords match
    if (password.value !== confirmPassword.value) {
      toast.error('Passwords do not match!');
      isLoading.value = false;
      return;
    }

    const x = await signUp(username.value, password.value, email.value)
    if (x.msg == "User created") {
        toast.success("Sign up successfully")
    }
    setTimeout(() => {
        router.push('/login')
    }, 2500)
    
  } catch (err) {
    if (err.response && err.response.data) {
      toast.error(err.response.data.detail)
    } else {
      toast.error("Network error")
    }
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
.signup-container {
  min-height: 85vh;
  background: #FEFAE0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.signup-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 40px;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(254, 250, 224, 0.2);
}

.signup-header {
  text-align: center;
  margin-bottom: 20px;
}

.signup-title {
  font-size: 32px;
  font-weight: 900;
  color: #283618;
  letter-spacing: 1px;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
}

.signup-form {
  margin-bottom: 24px;
}

.input-group {
  margin-bottom: 20px;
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

.signup-btn {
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

.signup-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(40, 54, 24, 0.4);
  background: linear-gradient(135deg, #2f4f2f 0%, #1e3a1e 100%);
}

.signup-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.login-section {
  text-align: center;
}

.login-text {
  color: #2f4f2f;
  font-size: 14px;
  margin: 0;
}

.login-link {
  color: #BC6C25;
  text-decoration: none;
  font-weight: 700;
  transition: color 0.3s ease;
}

.login-link:hover {
  color: #DDA15E;
  text-decoration: underline;
}

@media (max-width: 480px) {
  .signup-card {
    padding: 14px;
    margin: 10px;
  }
  
  .signup-title {
    font-size: 28px;
  }
}
</style>