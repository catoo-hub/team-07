import { apiFetch, isDemoMode, queryString } from './client'
import { demoApi } from './demo'
import type { DeadlinePayload, Paginated, ResultPayload, Task, TaskEvent, TaskFilters } from '@/types/api'

export function getTasks(filters: TaskFilters = {}): Promise<Paginated<Task>> {
  return isDemoMode ? demoApi.listTasks(filters) : apiFetch<Paginated<Task>>(`/tasks${queryString(filters)}`)
}

export function getTask(id: string): Promise<Task> {
  return isDemoMode ? demoApi.getTask(id) : apiFetch<Task>(`/tasks/${id}`)
}

export function getTaskEvents(id: string): Promise<TaskEvent[]> {
  return isDemoMode ? demoApi.getTaskEvents(id) : apiFetch<TaskEvent[]>(`/tasks/${id}/events`)
}

export function startTask(id: string, version: number): Promise<Task> {
  return isDemoMode ? demoApi.startTask(id, version) : apiFetch<Task>(`/tasks/${id}/start`, { method: 'POST', body: JSON.stringify({ version }) })
}

export function submitTaskResult(id: string, payload: ResultPayload): Promise<Task> {
  return isDemoMode ? demoApi.submitResult(id, payload) : apiFetch<Task>(`/tasks/${id}/result`, { method: 'POST', body: JSON.stringify(payload) })
}

export function acceptTask(id: string, version: number): Promise<Task> {
  return isDemoMode ? demoApi.acceptTask(id, version) : apiFetch<Task>(`/tasks/${id}/accept`, { method: 'POST', body: JSON.stringify({ version }) })
}

export function returnTask(id: string, version: number, comment: string): Promise<Task> {
  return isDemoMode ? demoApi.returnTask(id, version, comment) : apiFetch<Task>(`/tasks/${id}/return`, { method: 'POST', body: JSON.stringify({ version, comment }) })
}

export function changeTaskDeadline(id: string, payload: DeadlinePayload): Promise<Task> {
  return isDemoMode ? demoApi.changeDeadline(id, payload) : apiFetch<Task>(`/tasks/${id}/deadline-changes`, { method: 'POST', body: JSON.stringify(payload) })
}
