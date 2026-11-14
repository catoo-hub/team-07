import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { getCurrentUser, login as loginRequest, logout as logoutRequest } from '@/api/auth'
import type { LoginPayload, User } from '@/types/api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const initialized = ref(false)
  const loading = ref(false)

  const isAuthenticated = computed(() => Boolean(user.value))
  const isManager = computed(() => user.value?.role === 'manager' || user.value?.role === 'admin')
  const isAdmin = computed(() => user.value?.role === 'admin')

  async function initialize(): Promise<void> {
    if (initialized.value) return
    try {
      user.value = await getCurrentUser()
    } catch {
      user.value = null
    } finally {
      initialized.value = true
    }
  }

  async function login(payload: LoginPayload): Promise<void> {
    loading.value = true
    try {
      user.value = await loginRequest(payload)
      initialized.value = true
    } finally {
      loading.value = false
    }
  }

  async function logout(): Promise<void> {
    try {
      await logoutRequest()
    } finally {
      user.value = null
    }
  }

  function clearSession(): void {
    user.value = null
  }

  return { user, initialized, loading, isAuthenticated, isManager, isAdmin, initialize, login, logout, clearSession }
})
