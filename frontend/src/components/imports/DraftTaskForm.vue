<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Employee, TaskDraft } from '@/types/api'

const props = defineProps<{ draft: TaskDraft; employees: Employee[]; busy?: boolean; number: number | string | null }>()
const emit = defineEmits<{ save: [payload: Partial<TaskDraft>] }>()
const title = ref(props.draft.title)
const dueDate = ref(props.draft.current_due_date || '')
const assigneeIds = ref<string[]>([...props.draft.assignee_ids])
const error = ref('')
const selectedNames = computed(() => props.employees.filter((employee) => assigneeIds.value.includes(employee.id)).map((employee) => employee.full_name).join(', '))

watch(() => props.draft.id, () => {
  title.value = props.draft.title
  dueDate.value = props.draft.current_due_date || ''
  assigneeIds.value = [...props.draft.assignee_ids]
})

function toggleEmployee(id: string): void {
  assigneeIds.value = assigneeIds.value.includes(id) ? assigneeIds.value.filter((item) => item !== id) : [...assigneeIds.value, id]
}

function save(): void {
  if (!title.value.trim() || !dueDate.value || !assigneeIds.value.length) {
    error.value = 'Заполните формулировку, срок и хотя бы одного ответственного'
    return
  }
  error.value = ''
  emit('save', { title: title.value.trim(), current_due_date: dueDate.value, assignee_ids: assigneeIds.value })
}
</script>

<template>
  <article class="draft-card" :class="{ 'draft-card--warning': draft.needs_clarification }">
    <header class="draft-card__header">
      <div><span class="draft-number">Поручение {{ number ?? '—' }}</span><span v-if="draft.needs_clarification" class="status-badge status-badge--clarification">Нужна проверка</span><span v-else class="status-badge status-badge--completed">Проверено</span></div>
      <button class="button button--secondary button--small" type="button" :disabled="busy" @click="save">Сохранить</button>
    </header>
    <div v-if="draft.needs_clarification" class="inline-alert inline-alert--warning">{{ draft.clarification_reason }}</div>
    <div class="draft-card__grid">
      <div class="draft-card__fields">
        <label class="field"><span>Формулировка задачи <b>*</b></span><textarea v-model="title" rows="3" /></label>
        <div class="form-grid form-grid--two">
          <label class="field"><span>Срок исполнения <b>*</b></span><input v-model="dueDate" type="date" /></label>
          <div class="field">
            <span>Ответственные <b>*</b></span>
            <details class="assignee-select">
              <summary>{{ selectedNames || 'Выберите сотрудников' }}</summary>
              <div class="assignee-select__menu">
                <label v-for="employee in employees.filter((item) => item.active)" :key="employee.id"><input type="checkbox" :checked="assigneeIds.includes(employee.id)" @change="toggleEmployee(employee.id)" /><span>{{ employee.full_name }}<small>{{ employee.position }}</small></span></label>
              </div>
            </details>
          </div>
        </div>
        <small v-if="error" class="field-error">{{ error }}</small>
      </div>
      <aside class="source-fragment">
        <span>Исходный фрагмент</span>
        <blockquote>{{ draft.source_excerpt }}</blockquote>
        <small>Распознано: {{ draft.raw_assignees }} · {{ draft.raw_due_date }}</small>
      </aside>
    </div>
  </article>
</template>
