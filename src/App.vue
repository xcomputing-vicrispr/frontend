<script setup lang="ts">
import HelloWorld from './components/HelloWorld.vue'
import TinhTrang from "./components/TinhTrang.vue";
import SideBar from "./components/SideBar.vue"
import SideBarLogged from "./components/SideBarLogged.vue"

import { useAuthStore } from './globalVar'
const auth = useAuthStore()
</script>

<template>
  <div class="app-container">
    <SideBarLogged class="sidebar" v-if="auth.isLoggedIn" />
    <SideBar class="sidebar" v-else/>

    <!-- Nội dung chính bên phải -->
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<style>
html, body, #app {
  height: 100%;
  margin: 0;
}

.app-container {
  display: flex;
  height: 100vh; /* Cố định chiều cao container */
  overflow: hidden; /* Ngăn container tự giãn */
}

.sidebar {
  width: 224px; 
  background-color: #283618; 
  color: white;
  flex-shrink: 0;
  height: 100vh; /* Cố định chiều cao sidebar */
  overflow-y: auto; /* Cho phép cuộn nội dung sidebar nếu cần */
}

.main-content {
  flex: 1;
  padding: 32px;
  background-color: #f9fafb;
  height: 100vh; /* Cố định chiều cao main content */
  overflow-y: auto; /* Cho phép cuộn main content */
  box-sizing: border-box; /* Đảm bảo padding không làm tăng kích thước */
}
</style>