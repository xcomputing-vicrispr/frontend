import { createApp } from 'vue'
import './style.css'
import App from './main/App.vue'
import router from '../router'
import { createPinia } from 'pinia'


import Vue3Toastify from 'vue3-toastify'
import 'vue3-toastify/dist/index.css'



if (typeof window.crypto.randomUUID !== 'function') {
  window.crypto.randomUUID = function() {
    return ([1e7]+-1e3+-4e3+-8e3+-11e1).replace(/[018]/g, c =>
      (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)
    );
  };
}


const app = createApp(App)

app.use(router)
app.use(Vue3Toastify, {
  autoClose: 3000,
  position: 'top-right',
})
app.use(createPinia());

app.mount('#app')