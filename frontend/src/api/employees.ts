import { apiFetch, isDemoMode } from './client'
import { demoApi } from './demo'
import type { Employee } from '@/types/api'

export function getEmployees(): Promise<Employee[]> {
  return isDemoMode ? demoApi.listEmployees() : apiFetch<Employee[]>('/employees')
}

export function createEmployee(payload: Pick<Employee, 'full_name' | 'position'>): Promise<Employee> {
  return isDemoMode ? demoApi.createEmployee(payload) : apiFetch<Employee>('/employees', { method: 'POST', body: JSON.stringify(payload) })
}

export function updateEmployee(id: string, payload: Partial<Employee>): Promise<Employee> {
  return isDemoMode ? demoApi.updateEmployee(id, payload) : apiFetch<Employee>(`/employees/${id}`, { method: 'PATCH', body: JSON.stringify(payload) })
}
