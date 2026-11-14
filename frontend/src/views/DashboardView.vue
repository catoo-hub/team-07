<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import MetricCard from '@/components/MetricCard.vue'
import TaskStatus from '@/components/tasks/TaskStatus.vue'
import UiIcon from '@/components/UiIcon.vue'
import { getAnalytics } from '@/api/analytics'
import { getTasks } from '@/api/tasks'
import { useAuthStore } from '@/stores/auth'
import type { AnalyticsData, Task } from '@/types/api'

const auth = useAuthStore()
const data = ref<AnalyticsData | null>(null)
const attention = ref<Task[]>([])
const loading = ref(true)
const error = ref('')
const firstName = computed(() => auth.user?.name.split(' ')[1] || auth.user?.name.split(' ')[0] || '')
const maxWorkload = computed(() => Math.max(1, ...(data.value?.employees.map((item) => item.active) || [1])))

async function load(): Promise<void> {
  loading.value = true
  error.value = ''
  try {
    const [analytics, tasks] = await Promise.all([getAnalytics(), getTasks({ attention: true, per_page: 5 })])
    data.value = analytics
    attention.value = tasks.items
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Не удалось загрузить сводку'
  } finally {
    loading.value = false
  }
}

function formatDate(date: string | null): string {
  return date ? new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' }).format(new Date(`${date}T00:00:00`)) : 'Без срока'
}

onMounted(load)
</script>

<template>
  <div class="dashboard-page">
    <section class="page-intro">
      <div><span class="eyebrow">Рабочий центр</span><h2>Добрый день, {{ firstName }}!</h2><p>{{ auth.isManager ? 'Вот что происходит с поручениями сегодня.' : 'Ваши назначенные задачи и ближайшие сроки.' }}</p></div>
      <RouterLink class="button button--secondary" :to="{ name: 'tasks' }">Все задачи <UiIcon name="arrow" :size="17" /></RouterLink>
    </section>

    <div v-if="error" class="inline-alert inline-alert--error"><span>{{ error }}</span><button class="button button--small button--secondary" @click="load">Повторить</button></div>
    <div v-if="loading" class="metrics-grid"><span v-for="index in 4" :key="index" class="skeleton skeleton--metric" /></div>

    <template v-else-if="data">
      <section class="metrics-grid" aria-label="Основные показатели">
        <MetricCard label="Активные задачи" :value="data.summary.active" :caption="`Всего поручений: ${data.summary.total}`" icon="tasks" tone="blue" />
        <MetricCard label="Просрочено" :value="data.summary.overdue" caption="Требуют вмешательства" icon="alert" tone="red" />
        <MetricCard label="Ожидают приёмки" :value="data.summary.pending_acceptance" caption="Результат отправлен" icon="clock" tone="amber" />
        <MetricCard label="Выполнено" :value="data.summary.completed" :caption="`${data.summary.completed_on_time} вовремя · ${data.summary.completed_late} с опозданием`" icon="check" tone="green" />
      </section>

      <div class="dashboard-grid">
        <section class="card attention-card">
          <header class="card__header"><div><h3>Требуют внимания</h3><p>Просрочки, приёмка и незаполненные поля</p></div><RouterLink :to="{ name: 'tasks', query: { attention: 'true' } }" class="text-link">Весь список <UiIcon name="arrow" :size="15" /></RouterLink></header>
          <div v-if="attention.length" class="attention-list">
            <RouterLink v-for="task in attention" :key="task.id" :to="{ name: 'task-detail', params: { id: task.id } }" class="attention-item">
              <span class="attention-item__icon" :class="{ 'attention-item__icon--red': task.is_overdue }"><UiIcon :name="task.is_overdue ? 'alert' : 'clock'" :size="18" /></span>
              <div class="attention-item__content"><strong>{{ task.title }}</strong><span>{{ task.assignees.map((item) => item.full_name).join(', ') }}</span><TaskStatus :task="task" compact /></div>
              <time>{{ formatDate(task.current_due_date) }}</time>
              <UiIcon name="arrow" :size="17" />
            </RouterLink>
          </div>
          <div v-else class="empty-state empty-state--small"><UiIcon name="check" :size="28" /><strong>Всё под контролем</strong><span>Задач, требующих внимания, нет</span></div>
        </section>

        <section class="card status-card">
          <header class="card__header"><div><h3>Состояние реестра</h3><p>Распределение по статусам</p></div></header>
          <div class="status-chart">
            <div class="status-donut" :style="{ '--completed': `${data.summary.total ? data.summary.completed / data.summary.total * 100 : 0}%`, '--progress': `${data.summary.total ? data.summary.in_progress / data.summary.total * 100 : 0}%` }"><div><strong>{{ data.summary.total }}</strong><span>всего</span></div></div>
            <div class="status-legend">
              <div><span><i class="legend-dot legend-dot--green" />Выполнены</span><strong>{{ data.summary.completed }}</strong></div>
              <div><span><i class="legend-dot legend-dot--blue" />В работе</span><strong>{{ data.summary.in_progress }}</strong></div>
              <div><span><i class="legend-dot legend-dot--gray" />В очереди</span><strong>{{ data.summary.queued }}</strong></div>
            </div>
          </div>
          <div class="status-card__footer"><span><UiIcon name="calendar" :size="17" /> Ближайшие сроки</span><strong>{{ data.summary.due_soon }}</strong></div>
        </section>
      </div>

      <section v-if="auth.isManager" class="card workload-preview">
        <header class="card__header"><div><h3>Предварительная загрузка команды</h3><p>Активные поручения без учёта трудоёмкости</p></div><RouterLink :to="{ name: 'analytics' }" class="text-link">Подробнее <UiIcon name="arrow" :size="15" /></RouterLink></header>
        <div class="workload-list">
          <div v-for="item in data.employees.slice(0, 5)" :key="item.employee.id" class="workload-row">
            <div class="employee-name"><span class="avatar avatar--small">{{ item.employee.full_name.split(' ').map((part) => part[0]).slice(0, 2).join('') }}</span><div><strong>{{ item.employee.full_name }}</strong><span>{{ item.employee.position }}</span></div></div>
            <div class="workload-bar"><span><i :style="{ width: `${item.active / maxWorkload * 100}%` }" /></span><small>{{ item.active }} активных</small></div>
            <span class="workload-overdue" :class="{ 'workload-overdue--active': item.overdue }">{{ item.overdue }} просрочено</span>
          </div>
        </div>
        <footer class="card-note"><UiIcon name="alert" :size="15" /> Оценка предварительная: трудоёмкость и приоритет задач пока не учитываются.</footer>
      </section>
    </template>
  </div>
</template>
