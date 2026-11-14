<script setup lang="ts">
import type { Task } from '@/types/api'

withDefaults(defineProps<{ task: Task; compact?: boolean }>(), { compact: false })
const statusLabels = { queued: 'В очереди', in_progress: 'В работе', completed: 'Выполнена' }
</script>

<template>
  <div class="status-list" :class="{ 'status-list--compact': compact }">
    <span class="status-badge" :class="`status-badge--${task.status}`"><i />{{ statusLabels[task.status] }}</span>
    <span v-if="task.is_overdue" class="status-badge status-badge--overdue">Просрочено</span>
    <span v-else-if="task.is_due_soon" class="status-badge status-badge--soon">Срок близко</span>
    <span v-if="task.acceptance_status === 'pending'" class="status-badge status-badge--pending">На приёмке</span>
    <span v-if="task.acceptance_status === 'returned'" class="status-badge status-badge--returned">На доработке</span>
    <span v-if="task.is_late" class="status-badge status-badge--overdue">С опозданием</span>
    <span v-if="task.needs_clarification" class="status-badge status-badge--clarification">Требует уточнения</span>
  </div>
</template>
