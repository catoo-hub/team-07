import { apiFetch, isDemoMode } from './client'
import { demoApi } from './demo'
import type { Meeting, MeetingImport, TaskDraft } from '@/types/api'

export function getMeetings(): Promise<Meeting[]> {
  return isDemoMode ? demoApi.listMeetings() : apiFetch<Meeting[]>('/meetings')
}

export function getImports(): Promise<MeetingImport[]> {
  return isDemoMode ? demoApi.listImports() : apiFetch<MeetingImport[]>('/meeting-imports')
}

export function uploadProtocol(file: File): Promise<MeetingImport> {
  if (isDemoMode) return demoApi.uploadProtocol(file)
  const body = new FormData()
  body.append('file', file)
  return apiFetch<MeetingImport>('/meeting-imports', { method: 'POST', body })
}

export function getImportDrafts(importId: string): Promise<TaskDraft[]> {
  return isDemoMode ? demoApi.getDrafts(importId) : apiFetch<TaskDraft[]>(`/meeting-imports/${importId}/drafts`)
}

export function updateImportDraft(id: string, payload: Partial<TaskDraft>): Promise<TaskDraft> {
  return isDemoMode ? demoApi.updateDraft(id, payload) : apiFetch<TaskDraft>(`/task-drafts/${id}`, { method: 'PATCH', body: JSON.stringify(payload) })
}

export function publishImport(importId: string): Promise<void> {
  return isDemoMode ? demoApi.publishImport(importId) : apiFetch<void>(`/meeting-imports/${importId}/publish`, { method: 'POST' })
}

export function retryImport(importId: string): Promise<MeetingImport> {
  if (isDemoMode) return Promise.reject(new Error('Повтор анализа доступен при подключении к Backend'))
  return apiFetch<MeetingImport>(`/meeting-imports/${importId}/retry`, { method: 'POST' })
}
