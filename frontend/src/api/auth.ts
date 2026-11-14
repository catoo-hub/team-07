import { apiFetch, isDemoMode } from './client'
import { demoApi } from './demo'
import type { LoginPayload, User } from '@/types/api'

export function login(payload: LoginPayload): Promise<User> {
  return isDemoMode ? demoApi.login(payload) : apiFetch<User>('/auth/login', { method: 'POST', body: JSON.stringify(payload) })
}

export function logout(): Promise<void> {
  return isDemoMode ? demoApi.logout() : apiFetch<void>('/auth/logout', { method: 'POST' })
}

export function getCurrentUser(): Promise<User> {
  return isDemoMode ? demoApi.me() : apiFetch<User>('/auth/me')
}
