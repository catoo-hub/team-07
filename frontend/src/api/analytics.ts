import { apiFetch, isDemoMode } from './client'
import { demoApi } from './demo'
import type { AnalyticsData } from '@/types/api'

export function getAnalytics(): Promise<AnalyticsData> {
  return isDemoMode ? demoApi.getAnalytics() : apiFetch<AnalyticsData>('/analytics')
}
