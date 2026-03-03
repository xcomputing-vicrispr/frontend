<template>
  <nav class="sidebar">
    <!-- Tên app ở trên cùng - click về Home -->
    <div class="app-title">
      <router-link to="/" class="logo-link">
        <h1>VICRISPR</h1>
      </router-link>
    </div>

    <div class="user-greeting">
      <p class="greeting-text">Hello, {{ userName }}</p>
    </div>

    <div class="menu-section">
      <ul class="menu-list">
        <li class="menu-item">
          <router-link to="/" class="menu-link">Home</router-link>
        </li>
        <li class="menu-item">
          <router-link to="/lookUp" class="menu-link"> Design</router-link>
        </li>
        <li class="menu-item">
          <router-link to="/upload_non_model" class="menu-link">Upload custom genome</router-link>
        </li>
        <li class="menu-item">
          <router-link to="/genome_management" class="menu-link">My genome</router-link>
        </li>
        <li class="menu-item">
          <router-link to="/" class="menu-link">Help</router-link>
        </li>
      </ul>
    </div>

    <div class="auth-section">
      <button class="auth-btn" @click="signout">
        Sign Out
      </button>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '../utils/globalVar'
import { getUserID } from '../api/api'
import { ref, onMounted } from "vue"

const userName = ref<string>('unknown')
const auth = useAuthStore()
const router = useRouter()

onMounted(async () => {
  try {
    if(auth.token != null) {
      const user = await getUserID(auth.token)
      userName.value = user.name || 'unknown'
    }
  } catch (error) {
    console.error('Error fetching user:', error)
    userName.value = 'unknown'
  }
})

const signout = async () => {
  auth.logout()
  router.push('/') 
}
</script>

<style scoped>
.sidebar {
  width: 220px;
  background-color: #283618;
  color: white;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem 1.2rem;
  flex-shrink: 0;
}

.app-title {
  padding: 20px 18px;
  border-bottom: 2px solid #FEFAE0;
  width: 100%;
  text-align: center;
  margin-bottom: 16px;
}

.logo-link {
  text-decoration: none;
  color: inherit;
  transition: all 0.3s ease;
}

.logo-link:hover {
  transform: scale(1.05);
}

.app-title h1 {
  font-size: 26px;
  font-weight: 900;
  color: #FEFAE0;
  margin: 0;
  letter-spacing: 0.8px;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}

/* User greeting */
.user-greeting {
  width: 100%;
  text-align: center;
}

.greeting-text {
  font-size: 14px;
  font-weight: 600;
  color: #DDA15E;
}

/* Menu section */
.menu-section {
  flex: 1;
  width: 100%;
}

.menu-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.menu-item {
  margin-bottom: 12px;
}

.menu-link {
  display: block;
  padding: 14px 18px;
  color: #FEFAE0;
  text-decoration: none;
  font-size: 17px;
  font-weight: 700;
  transition: all 0.3s ease;
  border-radius: 10px;
  text-align: center;
  background-color: rgba(254, 250, 224, 0.1);
  border: 2px solid transparent;
}

.menu-link:hover {
  background-color: #DDA15E;
  color: #283618;
  transform: translateY(-2px);
  border: 2px solid #FEFAE0;
  box-shadow: 0 4px 12px rgba(221, 161, 94, 0.3);
}

/* Active route styling */
.menu-link.router-link-active {
  background-color: #BC6C25;
  color: #FEFAE0;
  border: 2px solid #FEFAE0;
}

/* Auth section ở cuối */
.auth-section {
  padding: 18px;
  border-top: 2px solid #FEFAE0;
  width: 100%;
}

.auth-btn {
  display: block;
  width: 100%;
  padding: 13px 16px;
  margin-bottom: 12px;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  text-decoration: none;
  text-align: center;
  box-sizing: border-box;
  background-color: transparent;
  color: #DDA15E;
  border: 2px solid #DDA15E;
}

.auth-btn:hover {
  background-color: #DDA15E;
  color: #283618;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(221, 161, 94, 0.4);
}

.auth-btn.router-link-active {
  background-color: #BC6C25;
  color: #FEFAE0;
  border: 2px solid #FEFAE0;
}

.auth-btn:last-child {
  margin-bottom: 12px; 
}
</style>