import { createApp } from 'vue'
import './style.css'
import App from './main/App.vue'
import router from '../router'
import { createPinia } from 'pinia'


import Vue3Toastify from 'vue3-toastify'
import 'vue3-toastify/dist/index.css'



const app = createApp(App)

app.use(router)
app.use(Vue3Toastify, {
  autoClose: 3000,
  position: 'top-right',
})
app.use(createPinia());

app.mount('#app')