<script setup lang="ts">
import TaskStatus from './TaskStatus.vue'
import UiIcon from '@/components/UiIcon.vue'
import type { Task } from '@/types/api'

defineProps<{ tasks: Task[]; loading?: boolean }>()

function formatDate(date: string | null): string {
  if (!date) return 'Не указан'
  return new Intl.DateTimeFormat('ru-RU').format(new Date(`${date}T00:00:00`))
}

function shortName(name: string): string {
  const [last, first, middle] = name.split(' ')
  return `${last} ${first?.[0] || ''}.${middle?.[0] || ''}.`
}
</script>

<template>
  <div class="table-wrap">
    <table class="data-table task-table">
      <thead><tr><th>Задача</th><th>Ответственный</th><th>Срок</th><th>Протокол</th><th>Статус</th><th><span class="sr-only">Открыть</span></th></tr></thead>
      <tbody v-if="loading">
        <tr v-for="index in 5" :key="index" class="skeleton-row"><td colspan="6"><span class="skeleton" /></td></tr>
      </tbody>
      <tbody v-else>
        <tr v-for="task in tasks" :key="task.id">
          <td>
            <RouterLink class="task-title-link" :to="{ name: 'task-detail', params: { id: task.id } }">{{ task.title }}</RouterLink>
            <span class="table-subtitle">№ {{ task.source_number }} · создана {{ new Intl.DateTimeFormat('ru-RU').format(new Date(task.created_at)) }}</span>
          </td>
          <td><div class="assignee-cell"><span v-for="assignee in task.assignees" :key="assignee.id">{{ shortName(assignee.full_name) }}</span></div></td>
          <td><span class="date-cell" :class="{ 'date-cell--overdue': task.is_overdue }">{{ formatDate(task.current_due_date) }}</span></td>
          <td><span class="meeting-number">№ {{ task.meeting_number }}</span></td>
          <td><TaskStatus :task="task" compact /></td>
          <td><RouterLink class="table-arrow" :to="{ name: 'task-detail', params: { id: task.id } }" aria-label="Открыть задачу"><UiIcon name="arrow" :size="18" /></RouterLink></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
