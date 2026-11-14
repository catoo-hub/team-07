<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import TaskFiltersPanel from '@/components/tasks/TaskFilters.vue'
import TaskTable from '@/components/tasks/TaskTable.vue'
import UiIcon from '@/components/UiIcon.vue'
import { getEmployees } from '@/api/employees'
import { getMeetings } from '@/api/meetings'
import { getTasks } from '@/api/tasks'
import { useAuthStore } from '@/stores/auth'
import type { Employee, Meeting, Paginated, Task, TaskFilters, TaskStatus } from '@/types/api'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const employees = ref<Employee[]>([])
const meetings = ref<Meeting[]>([])
const result = ref<Paginated<Task>>({ items: [], total: 0, page: 1, per_page: 8, pages: 1 })
const filters = ref<TaskFilters>({ page: 1, per_page: 8 })
const loading = ref(true)
const error = ref('')
let requestId = 0

function readFilters(): TaskFilters {
  const query = route.query
  return {
    q: typeof query.q === 'string' ? query.q : '',
    status: ['queued', 'in_progress', 'completed'].includes(String(query.status)) ? String(query.status) as TaskStatus : '',
    employee_id: typeof query.employee_id === 'string' ? query.employee_id : '',
    meeting_id: typeof query.meeting_id === 'string' ? query.meeting_id : '',
    due_from: typeof query.due_from === 'string' ? query.due_from : '',
    due_to: typeof query.due_to === 'string' ? query.due_to : '',
    attention: query.attention === 'true',
    page: Math.max(1, Number(query.page) || 1),
    per_page: 8,
  }
}

async function loadTasks(): Promise<void> {
  const currentRequest = ++requestId
  loading.value = true
  error.value = ''
  try {
    const response = await getTasks(filters.value)
    if (currentRequest === requestId) result.value = response
  } catch (reason) {
    if (currentRequest === requestId) error.value = reason instanceof Error ? reason.message : 'Не удалось загрузить задачи'
  } finally {
    if (currentRequest === requestId) loading.value = false
  }
}

function updateFilters(patch: Partial<TaskFilters>): void {
  const next = { ...filters.value, ...patch }
  const query: Record<string, string> = {}
  Object.entries(next).forEach(([key, value]) => {
    if (key !== 'per_page' && value !== '' && value !== false && value !== undefined && !(key === 'page' && value === 1)) query[key] = String(value)
  })
  void router.replace({ name: 'tasks', query })
}

function resetFilters(): void {
  void router.replace({ name: 'tasks' })
}

function pageItems(): number[] {
  return Array.from({ length: result.value.pages }, (_, index) => index + 1).filter((page) => result.value.pages <= 7 || Math.abs(page - result.value.page) <= 2)
}

watch(() => route.query, () => {
  filters.value = readFilters()
  void loadTasks()
}, { immediate: true })

onMounted(async () => {
  try {
    const [employeeData, meetingData] = await Promise.all([auth.isManager ? getEmployees() : Promise.resolve([]), getMeetings()])
    employees.value = employeeData
    meetings.value = meetingData
  } catch {
    // Основной список остаётся доступным, даже если справочники фильтров не загрузились.
  }
})
</script>

<template>
  <div class="tasks-page">
    <section class="page-intro page-intro--compact">
      <div><span class="eyebrow">Единый реестр</span><h2>Поручения из всех протоколов</h2><p>Находите задачи, проверяйте сроки и отслеживайте результат.</p></div>
    </section>
    <TaskFiltersPanel :filters="filters" :employees="employees" :meetings="meetings" :loading="loading" @update="updateFilters" @reset="resetFilters" />
    <div v-if="filters.attention" class="active-filter"><UiIcon name="filter" :size="16" /><span>Показаны только задачи, требующие внимания</span><button @click="updateFilters({ attention: false, page: 1 })"><UiIcon name="close" :size="15" /></button></div>
    <section class="card registry-card">
      <header class="registry-card__header"><div><h3>{{ filters.attention ? 'Требуют внимания' : 'Все задачи' }}</h3><span>{{ result.total }} {{ result.total === 1 ? 'поручение' : 'поручений' }}</span></div></header>
      <div v-if="error" class="inline-alert inline-alert--error"><span>{{ error }}</span><button class="button button--small button--secondary" @click="loadTasks">Повторить</button></div>
      <TaskTable :tasks="result.items" :loading="loading" />
      <div v-if="!loading && !error && result.items.length === 0" class="empty-state"><span class="empty-state__icon"><UiIcon name="empty" :size="30" /></span><strong>Задачи не найдены</strong><span>Измените условия поиска или сбросьте фильтры</span><button class="button button--secondary" @click="resetFilters">Сбросить фильтры</button></div>
      <footer v-if="result.total > 0" class="pagination">
        <span>Показано {{ Math.min(result.total, (result.page - 1) * result.per_page + 1) }}–{{ Math.min(result.total, result.page * result.per_page) }} из {{ result.total }}</span>
        <div><button class="icon-button" :disabled="result.page <= 1" aria-label="Предыдущая страница" @click="updateFilters({ page: result.page - 1 })"><UiIcon name="back" :size="17" /></button><button v-for="page in pageItems()" :key="page" class="page-button" :class="{ 'page-button--active': page === result.page }" @click="updateFilters({ page })">{{ page }}</button><button class="icon-button" :disabled="result.page >= result.pages" aria-label="Следующая страница" @click="updateFilters({ page: result.page + 1 })"><UiIcon name="arrow" :size="17" /></button></div>
      </footer>
    </section>
  </div>
</template>
