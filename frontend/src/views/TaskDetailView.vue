<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import BaseModal from '@/components/BaseModal.vue'
import DeadlineForm from '@/components/tasks/DeadlineForm.vue'
import TaskResultForm from '@/components/tasks/TaskResultForm.vue'
import TaskStatus from '@/components/tasks/TaskStatus.vue'
import UiIcon from '@/components/UiIcon.vue'
import { acceptTask, changeTaskDeadline, getTask, getTaskEvents, returnTask, startTask, submitTaskResult } from '@/api/tasks'
import { useAuthStore } from '@/stores/auth'
import { ApiError } from '@/api/client'
import type { Task, TaskEvent } from '@/types/api'

const route = useRoute()
const auth = useAuthStore()
const task = ref<Task | null>(null)
const events = ref<TaskEvent[]>([])
const loading = ref(true)
const actionBusy = ref(false)
const error = ref('')
const success = ref('')
const returnOpen = ref(false)
const returnComment = ref('')
const taskId = String(route.params.id)
const canWork = computed(() => Boolean(task.value && auth.user?.role === 'employee' && task.value.assignees.some((item) => item.id === auth.user?.employee_id)))
const canSubmit = computed(() => Boolean(canWork.value && task.value?.status === 'in_progress' && task.value?.acceptance_status !== 'pending'))
const canReview = computed(() => Boolean(auth.isManager && task.value?.acceptance_status === 'pending'))

function formatDate(date: string | null): string {
  return date ? new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${date}T00:00:00`)) : 'Не указан'
}

function formatDateTime(date: string): string {
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(date))
}

function initials(name: string): string {
  return name.split(' ').map((part) => part[0]).slice(0, 2).join('')
}

async function load(): Promise<void> {
  loading.value = true
  error.value = ''
  try {
    const [taskData, eventData] = await Promise.all([getTask(taskId), getTaskEvents(taskId)])
    task.value = taskData
    events.value = eventData
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Не удалось загрузить задачу'
  } finally {
    loading.value = false
  }
}

async function perform(action: () => Promise<Task>, message: string): Promise<void> {
  if (!task.value) return
  actionBusy.value = true
  error.value = ''
  success.value = ''
  try {
    task.value = await action()
    events.value = await getTaskEvents(taskId)
    success.value = message
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Действие не выполнено'
    if (reason instanceof ApiError && reason.status === 409) {
      try {
        const [freshTask, freshEvents] = await Promise.all([getTask(taskId), getTaskEvents(taskId)])
        task.value = freshTask
        events.value = freshEvents
      } catch { /* Исходная ошибка остаётся видимой. */ }
    }
  } finally {
    actionBusy.value = false
  }
}

async function submitResult(result: string): Promise<void> {
  if (task.value) await perform(() => submitTaskResult(taskId, { result, version: task.value!.version }), 'Результат отправлен на приёмку')
}

async function submitDeadline(date: string, reason: string): Promise<void> {
  if (task.value) await perform(() => changeTaskDeadline(taskId, { new_due_date: date, reason, version: task.value!.version }), 'Новый срок сохранён в истории задачи')
}

async function confirmReturn(): Promise<void> {
  if (!returnComment.value.trim() || !task.value) return
  await perform(() => returnTask(taskId, task.value!.version, returnComment.value.trim()), 'Задача возвращена на доработку')
  returnComment.value = ''
  returnOpen.value = false
}

onMounted(load)
</script>

<template>
  <div class="task-detail-page">
    <RouterLink class="back-link" :to="{ name: 'tasks' }"><UiIcon name="back" :size="17" /> Вернуться к реестру</RouterLink>
    <div v-if="loading" class="detail-loading"><span class="skeleton skeleton--title" /><span class="skeleton skeleton--panel" /></div>
    <div v-else-if="error && !task" class="empty-state"><UiIcon name="alert" :size="30" /><strong>Не удалось открыть задачу</strong><span>{{ error }}</span><button class="button button--secondary" @click="load">Повторить</button></div>
    <template v-else-if="task">
      <div v-if="success" class="inline-alert inline-alert--success"><UiIcon name="check" :size="18" />{{ success }}</div>
      <div v-if="error" class="inline-alert inline-alert--error">{{ error }}</div>
      <header class="task-detail-header">
        <div><div class="task-detail-header__meta"><span class="meeting-number">Протокол № {{ task.meeting_number }}</span><span>Поручение {{ task.source_number }}</span></div><h2>{{ task.title }}</h2><TaskStatus :task="task" /></div>
        <button v-if="canWork && task.status === 'queued'" class="button button--primary" :disabled="actionBusy" @click="perform(() => startTask(taskId, task!.version), 'Задача переведена в работу')">Взять в работу <UiIcon name="arrow" :size="17" /></button>
      </header>

      <div class="task-detail-grid">
        <div class="task-detail-main">
          <section class="card detail-section">
            <h3>Описание поручения</h3><p class="task-description">{{ task.description }}</p>
            <div class="source-quote"><div><UiIcon name="file" :size="18" /><span>Фрагмент исходного протокола</span></div><blockquote>{{ task.source_excerpt }}</blockquote><footer><span>Протокол № {{ task.meeting_number }} · {{ task.meeting_topic }}</span><a v-if="task.source_file_url" :href="task.source_file_url" target="_blank" rel="noopener">Открыть файл <UiIcon name="arrow" :size="14" /></a><span v-else class="muted">Исходный файл недоступен</span></footer></div>
          </section>

          <section v-if="canSubmit" class="card detail-section"><div class="section-heading"><div><h3>Отчёт о выполнении</h3><p>Добавьте результат — остальные атрибуты менять не нужно</p></div></div><TaskResultForm :task="task" :busy="actionBusy" @submit="submitResult" /></section>

          <section v-if="task.result" class="card detail-section result-section">
            <div class="section-heading"><div><h3>Текущий результат</h3><p v-if="task.submitted_at">Отправлен {{ formatDateTime(task.submitted_at) }}</p></div><span v-if="task.acceptance_status === 'accepted'" class="status-badge status-badge--completed">Принят</span></div>
            <p class="result-text">{{ task.result }}</p>
            <div v-if="canReview" class="review-actions"><button class="button button--primary" :disabled="actionBusy" @click="perform(() => acceptTask(taskId, task!.version), 'Результат принят, задача выполнена')"><UiIcon name="check" :size="17" /> Принять результат</button><button class="button button--secondary" :disabled="actionBusy" @click="returnOpen = true">Вернуть на доработку</button></div>
          </section>

          <section class="card detail-section history-section"><div class="section-heading"><div><h3>История изменений</h3><p>Все действия сохраняются в хронологическом порядке</p></div></div><div class="timeline"><div v-for="event in events" :key="event.id" class="timeline-item"><span class="timeline-item__dot" /><div><strong>{{ event.message }}</strong><span>{{ event.author_name }} · {{ formatDateTime(event.created_at) }}</span></div></div><div v-if="!events.length" class="muted">Событий пока нет</div></div></section>
        </div>

        <aside class="task-detail-sidebar">
          <section class="card detail-section"><h3>Ответственные</h3><div class="task-assignees"><div v-for="assignee in task.assignees" :key="assignee.id"><span class="avatar">{{ initials(assignee.full_name) }}</span><div><strong>{{ assignee.full_name }}</strong><span>{{ assignee.position }}</span></div></div><span v-if="!task.assignees.length" class="muted">Не назначены</span></div></section>
          <section class="card detail-section"><h3>Сроки исполнения</h3><dl class="task-facts"><div><dt>Первоначальный срок</dt><dd>{{ formatDate(task.initial_due_date) }}</dd></div><div><dt>Актуальный срок</dt><dd :class="{ 'text-danger': task.is_overdue }">{{ formatDate(task.current_due_date) }}</dd></div><div v-if="task.completed_at"><dt>Фактически выполнена</dt><dd>{{ formatDateTime(task.completed_at) }}</dd></div></dl><details v-if="auth.isManager && task.status !== 'completed'" class="deadline-details"><summary>Перенести срок</summary><DeadlineForm :task="task" :busy="actionBusy" @submit="submitDeadline" /></details></section>
          <section v-if="task.needs_clarification" class="card detail-section clarification-card"><UiIcon name="alert" /><h3>Требуется уточнение</h3><p>{{ task.clarification_reason }}</p></section>
        </aside>
      </div>
    </template>

    <BaseModal :open="returnOpen" title="Вернуть на доработку" description="Комментарий будет сохранён в истории задачи" @close="returnOpen = false">
      <label class="field"><span>Что нужно доработать? <b>*</b></span><textarea v-model="returnComment" rows="4" placeholder="Опишите замечания к результату" /></label>
      <template #footer><button class="button button--ghost" @click="returnOpen = false">Отмена</button><button class="button button--primary" :disabled="!returnComment.trim() || actionBusy" @click="confirmReturn">Вернуть сотруднику</button></template>
    </BaseModal>
  </div>
</template>
