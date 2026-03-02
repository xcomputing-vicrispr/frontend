import { defineStore } from 'pinia'

export const useTaskStore = defineStore('task', {
  state: () => ({
    taskId: localStorage.getItem("taskId") as string | null,
  }),
  actions: {
    setTask(id: string) {
      this.taskId = id
      localStorage.setItem("taskId", id)
    },
    clearTask() {
      this.taskId = null
      localStorage.removeItem("taskId")
    }
  }
})

export const usePrimerConfigStore = defineStore('primerConfig', {
  state: () => ({
    min_product_size: localStorage.getItem("min_product_size") || '150',
    max_product_size: localStorage.getItem("max_product_size") || '290',
    min_primer_size: localStorage.getItem("min_primer_size") || '18',
    max_primer_size: localStorage.getItem("max_primer_size") || '25',
    optimal_primer_size: localStorage.getItem("optimal_primer_size") || '22',
    min_tm: localStorage.getItem("min_tm") || '57',
    max_tm: localStorage.getItem("max_tm") || '63',
    optimal_tm: localStorage.getItem("optimal_tm") || '60',
  }),
  actions: {
    setMinProductSize(value: string) {
      this.min_product_size = value
      localStorage.setItem("min_product_size", value)
    },
    setMaxProductSize(value: string) {
      this.max_product_size = value
      localStorage.setItem("max_product_size", value)
    },
    setMinPrimerSize(value: string) {
      this.min_primer_size = value
      localStorage.setItem("min_primer_size", value)
    },
    setMaxPrimerSize(value: string) {
      this.max_primer_size = value
      localStorage.setItem("max_primer_size", value)
    },
    setOptimalPrimerSize(value: string) {
      this.optimal_primer_size = value
      localStorage.setItem("optimal_primer_size", value)
    },
    setMinTm(value: string) {
      this.min_tm = value
      localStorage.setItem("min_tm", value)
    },
    setMaxTm(value: string) {
      this.max_tm = value
      localStorage.setItem("max_tm", value)
    },
    setOptimalTm(value: string) {
      this.optimal_tm = value
      localStorage.setItem("optimal_tm", value)
    },
    clearPrimerConfig() {
      const keys = [
        "min_product_size","max_product_size","min_primer_size","max_primer_size",
        "optimal_primer_size","min_tm","max_tm","optimal_tm"
      ]
      keys.forEach(key => {
        localStorage.removeItem(key);
        (this as any)[key] = ''
      })
    },
    resetPrimerConfig() {
      const defaults = {
        min_product_size: '150',
        max_product_size: '290',
        min_primer_size: '18',
        max_primer_size: '25',
        optimal_primer_size: '22',
        min_tm: '57',
        max_tm: '63',
        optimal_tm: '60',
      }

      Object.keys(defaults).forEach(key => {
        const k = key as keyof typeof defaults
        this[k] = defaults[k]
        localStorage.setItem(key, defaults[k])
      })
    }
  }
})


export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || null,
    user: null
  }),
  actions: {
    setToken(t) {
      this.token = t
      localStorage.setItem('token', t)
    },
    logout() {
      this.token = null
      this.user = null
      localStorage.removeItem('token')
    }
  },
  getters: {
    isLoggedIn: (state) => !!state.token
  }
})