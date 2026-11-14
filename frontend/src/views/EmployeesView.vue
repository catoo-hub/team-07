<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import BaseModal from '@/components/BaseModal.vue'
import UiIcon from '@/components/UiIcon.vue'
import { createEmployee, getEmployees, updateEmployee } from '@/api/employees'
import { useAuthStore } from '@/stores/auth'
import type { Employee } from '@/types/api'

const auth = useAuthStore()
const employees = ref<Employee[]>([])
const search = ref('')
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const modalOpen = ref(false)
const editingId = ref<string | null>(null)
const form = reactive({ full_name: '', position: '', active: true })
const filtered = computed(() => employees.value.filter((employee) => `${employee.full_name} ${employee.position}`.toLocaleLowerCase('ru').includes(search.value.toLocaleLowerCase('ru'))))
const activeCount = computed(() => employees.value.filter((employee) => employee.active).length)

function initials(name: string): string {
  return name.split(' ').map((part) => part[0]).slice(0, 2).join('')
}

async function load(): Promise<void> {
  loading.value = true
  error.value = ''
  try {
    employees.value = await getEmployees()
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Не удалось загрузить сотрудников'
  } finally {
    loading.value = false
  }
}

function openCreate(): void {
  editingId.value = null
  Object.assign(form, { full_name: '', position: '', active: true })
  modalOpen.value = true
}

function openEdit(employee: Employee): void {
  editingId.value = employee.id
  Object.assign(form, { full_name: employee.full_name, position: employee.position, active: employee.active })
  modalOpen.value = true
}

async function save(): Promise<void> {
  if (!form.full_name.trim() || !form.position.trim()) return
  saving.value = true
  error.value = ''
  try {
    if (editingId.value) {
      const updated = await updateEmployee(editingId.value, { ...form })
      const index = employees.value.findIndex((item) => item.id === editingId.value)
      if (index >= 0) employees.value[index] = updated
    } else {
      employees.value.push(await createEmployee({ full_name: form.full_name.trim(), position: form.position.trim() }))
    }
    modalOpen.value = false
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Не удалось сохранить сотрудника'
  } finally {
    saving.value = false
  }
}

async function toggleActive(employee: Employee): Promise<void> {
  try {
    const updated = await updateEmployee(employee.id, { active: !employee.active })
    Object.assign(employee, updated)
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Не удалось изменить активность'
  }
}

onMounted(load)
</script>

<template>
  <div class="employees-page">
    <section class="page-intro page-intro--compact"><div><span class="eyebrow">Справочник</span><h2>Сотрудники компании</h2><p>ФИО и должности используются для сопоставления ответственных при анализе протоколов.</p></div><button v-if="auth.isAdmin" class="button button--primary" @click="openCreate"><UiIcon name="plus" :size="17" /> Добавить сотрудника</button></section>
    <div v-if="error" class="inline-alert inline-alert--error">{{ error }}</div>
    <section class="employee-summary"><div><strong>{{ employees.length }}</strong><span>всего в справочнике</span></div><div><strong>{{ activeCount }}</strong><span>активных сотрудников</span></div><div><strong>{{ employees.length - activeCount }}</strong><span>неактивных</span></div></section>
    <section class="card registry-card">
      <header class="registry-card__header"><div><h3>Список сотрудников</h3><span>{{ filtered.length }} записей</span></div><label class="table-search"><UiIcon name="search" :size="18" /><input v-model="search" type="search" placeholder="Поиск по ФИО или должности" /></label></header>
      <div v-if="loading" class="list-loading"><span v-for="index in 4" :key="index" class="skeleton" /></div>
      <div v-else-if="filtered.length" class="table-wrap"><table class="data-table"><thead><tr><th>Сотрудник</th><th>Должность</th><th>Состояние</th><th v-if="auth.isAdmin"><span class="sr-only">Действия</span></th></tr></thead><tbody><tr v-for="employee in filtered" :key="employee.id"><td><div class="employee-name"><span class="avatar">{{ initials(employee.full_name) }}</span><div><strong>{{ employee.full_name }}</strong><span>ID {{ employee.id }}</span></div></div></td><td>{{ employee.position }}</td><td><button class="status-badge" :class="employee.active ? 'status-badge--completed' : 'status-badge--neutral'" :disabled="!auth.isAdmin" @click="auth.isAdmin && toggleActive(employee)"><i />{{ employee.active ? 'Активен' : 'Неактивен' }}</button></td><td v-if="auth.isAdmin"><button class="icon-button" aria-label="Редактировать" @click="openEdit(employee)"><UiIcon name="edit" :size="17" /></button></td></tr></tbody></table></div>
      <div v-else class="empty-state"><UiIcon name="employees" :size="30" /><strong>Сотрудники не найдены</strong><span>Попробуйте изменить поисковый запрос</span></div>
    </section>

    <BaseModal :open="modalOpen" :title="editingId ? 'Редактировать сотрудника' : 'Новый сотрудник'" description="Данные попадут в справочник сопоставления ответственных" @close="modalOpen = false">
      <div class="form-grid"><label class="field"><span>ФИО <b>*</b></span><input v-model="form.full_name" type="text" placeholder="Иванов Иван Иванович" /></label><label class="field"><span>Должность <b>*</b></span><input v-model="form.position" type="text" placeholder="Специалист" /></label><label class="checkbox-field"><input v-model="form.active" type="checkbox" /><span>Сотрудник активен и доступен для назначения</span></label></div>
      <template #footer><button class="button button--ghost" @click="modalOpen = false">Отмена</button><button class="button button--primary" :disabled="saving || !form.full_name.trim() || !form.position.trim()" @click="save">{{ saving ? 'Сохранение…' : 'Сохранить' }}</button></template>
    </BaseModal>
  </div>
</template>
