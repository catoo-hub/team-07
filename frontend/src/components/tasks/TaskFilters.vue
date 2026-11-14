<script setup lang="ts">
import { ref, watch } from 'vue'
import UiIcon from '@/components/UiIcon.vue'
import type { Employee, Meeting, TaskFilters } from '@/types/api'

const props = defineProps<{ filters: TaskFilters; employees: Employee[]; meetings: Meeting[]; loading?: boolean }>()
const emit = defineEmits<{ update: [filters: Partial<TaskFilters>]; reset: [] }>()
const search = ref(props.filters.q || '')
watch(() => props.filters.q, (value) => { search.value = value || '' })

function update(filters: Partial<TaskFilters>): void {
  emit('update', filters)
}
</script>

<template>
  <section class="filters-card" aria-label="Фильтры задач">
    <form class="filters-search" @submit.prevent="update({ q: search, page: 1 })">
      <UiIcon name="search" :size="19" />
      <input v-model="search" type="search" placeholder="Поиск по названию или описанию задачи" aria-label="Поиск задач" />
      <button class="button button--secondary" type="submit">Найти</button>
    </form>
    <div class="filters-grid">
      <label class="field field--inline">
        <span>Статус</span>
        <select :value="filters.status" @change="update({ status: ($event.target as HTMLSelectElement).value as TaskFilters['status'], page: 1 })">
          <option value="">Все статусы</option>
          <option value="queued">В очереди</option>
          <option value="in_progress">В работе</option>
          <option value="completed">Выполнена</option>
        </select>
      </label>
      <label class="field field--inline">
        <span>Сотрудник</span>
        <select :value="filters.employee_id" @change="update({ employee_id: ($event.target as HTMLSelectElement).value, page: 1 })">
          <option value="">Все сотрудники</option>
          <option v-for="employee in employees" :key="employee.id" :value="employee.id">{{ employee.full_name }}</option>
        </select>
      </label>
      <label class="field field--inline">
        <span>Протокол</span>
        <select :value="filters.meeting_id" @change="update({ meeting_id: ($event.target as HTMLSelectElement).value, page: 1 })">
          <option value="">Все протоколы</option>
          <option v-for="meeting in meetings" :key="meeting.id" :value="meeting.id">№ {{ meeting.number }} от {{ meeting.date.split('-').reverse().join('.') }}</option>
        </select>
      </label>
      <label class="field field--inline">
        <span>Срок с</span>
        <input type="date" :value="filters.due_from" @change="update({ due_from: ($event.target as HTMLInputElement).value, page: 1 })" />
      </label>
      <label class="field field--inline">
        <span>Срок по</span>
        <input type="date" :value="filters.due_to" @change="update({ due_to: ($event.target as HTMLInputElement).value, page: 1 })" />
      </label>
      <button class="button button--ghost filters-reset" type="button" @click="emit('reset')"><UiIcon name="refresh" :size="16" /> Сбросить</button>
    </div>
  </section>
</template>
