export type Role = 'manager' | 'employee' | 'admin'
export type TaskStatus = 'queued' | 'in_progress' | 'completed'
export type AcceptanceStatus = 'not_submitted' | 'pending' | 'accepted' | 'returned'
export type ImportStatus = 'uploaded' | 'processing' | 'needs_review' | 'published' | 'failed'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  employee_id: string | null
}

export interface Employee {
  id: string
  full_name: string
  position: string
  active: boolean
}

export interface Meeting {
  id: string
  number: number | string | null
  date: string
  topic: string
  file_name: string
  file_url: string | null
  tasks_count: number
}

export interface Task {
  id: string
  meeting_id: string
  meeting_number: number | string | null
  meeting_topic: string
  source_number: number | string | null
  title: string
  description: string
  status: TaskStatus
  acceptance_status: AcceptanceStatus
  initial_due_date: string | null
  current_due_date: string | null
  result: string | null
  submitted_at: string | null
  completed_at: string | null
  needs_clarification: boolean
  clarification_reason: string | null
  is_overdue: boolean
  is_due_soon: boolean
  is_late: boolean
  source_excerpt: string
  source_file_url: string | null
  assignees: Employee[]
  version: number
  created_at: string
}

export interface TaskEvent {
  id: string
  task_id: string
  event_type: string
  message: string
  author_name: string
  created_at: string
}

export interface TaskDraft {
  id: string
  import_id: string
  source_number: number | string | null
  title: string
  raw_assignees: string
  raw_due_date: string
  current_due_date: string | null
  assignee_ids: string[]
  candidate_assignees: Employee[]
  needs_clarification: boolean
  clarification_reason: string | null
  source_excerpt: string
}

export interface MeetingImport {
  id: string
  meeting_id: string | null
  file_name: string
  status: ImportStatus
  meeting_number: number | string | null
  meeting_date: string | null
  meeting_topic: string | null
  created_at: string
  error: string | null
  drafts_count: number
}

export interface TaskFilters {
  q?: string
  status?: TaskStatus | ''
  employee_id?: string
  meeting_id?: string
  due_from?: string
  due_to?: string
  attention?: boolean
  page?: number
  per_page?: number
}

export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  per_page: number
  pages: number
}

export interface AnalyticsSummary {
  total: number
  active: number
  completed: number
  queued: number
  in_progress: number
  overdue: number
  due_soon: number
  pending_acceptance: number
  needs_clarification: number
  completed_on_time: number
  completed_late: number
  average_acceptance_hours: number
}

export interface EmployeeWorkload {
  employee: Employee
  total: number
  active: number
  completed: number
  overdue: number
  pending_acceptance: number
  workload_confidence: 'preliminary' | 'estimated'
}

export interface MeetingStat {
  meeting_id: string
  meeting_number: number | string | null
  topic: string
  total: number
  completed: number
  overdue: number
}

export interface DynamicsPoint {
  period: string
  created: number
  completed: number
}

export interface AnalyticsData {
  summary: AnalyticsSummary
  employees: EmployeeWorkload[]
  meetings: MeetingStat[]
  dynamics: DynamicsPoint[]
}

export interface LoginPayload {
  email: string
  password: string
}

export interface ResultPayload {
  result: string
  version: number
}

export interface DeadlinePayload {
  new_due_date: string
  reason: string
  version: number
}
