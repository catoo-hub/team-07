<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DraftTaskForm from '@/components/imports/DraftTaskForm.vue'
import UiIcon from '@/components/UiIcon.vue'
import { getEmployees } from '@/api/employees'
import { getImportDrafts, getImports, publishImport, updateImportDraft } from '@/api/meetings'
import type { Employee, MeetingImport, TaskDraft } from '@/types/api'

const route = useRoute()
const router = useRouter()
const importId = String(route.params.id)
const currentImport = ref<MeetingImport | null>(null)
const drafts = ref<TaskDraft[]>([])
const employees = ref<Employee[]>([])
const loading = ref(true)
const publishing = ref(false)
const savingId = ref<string | null>(null)
const error = ref('')
const success = ref('')
const checkedCount = computed(() => drafts.value.filter((draft) => !draft.needs_clarification).length)
const canPublish = computed(() => drafts.value.length > 0 && checkedCount.value === drafts.value.length)

async function load(): Promise<void> {
  loading.value = true
  error.value = ''
  try {
    const [draftData, employeeData, importData] = await Promise.all([getImportDrafts(importId), getEmployees(), getImports()])
    drafts.value = draftData
    employees.value = employeeData
    currentImport.value = importData.find((item) => item.id === importId) || null
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Не удалось загрузить черновики'
  } finally {
    loading.value = false
  }
}

async function saveDraft(draft: TaskDraft, payload: Partial<TaskDraft>): Promise<void> {
  savingId.value = draft.id
  error.value = ''
  success.value = ''
  try {
    const updated = await updateImportDraft(draft.id, payload)
    const index = drafts.value.findIndex((item) => item.id === draft.id)
    if (index >= 0) drafts.value[index] = updated
    success.value = 'Изменения черновика сохранены'
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Не удалось сохранить черновик'
  } finally {
    savingId.value = null
  }
}

async function publish(): Promise<void> {
  if (!canPublish.value) return
  publishing.value = true
  error.value = ''
  try {
    await publishImport(importId)
    await router.push({ name: 'tasks', query: { meeting_id: currentImport.value?.meeting_id || undefined } })
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Не удалось опубликовать задачи'
  } finally {
    publishing.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="review-page">
    <RouterLink class="back-link" :to="{ name: 'imports' }"><UiIcon name="back" :size="17" /> К списку протоколов</RouterLink>
    <div v-if="loading" class="detail-loading"><span class="skeleton skeleton--title" /><span class="skeleton skeleton--panel" /></div>
    <template v-else>
      <section class="review-header"><div><span class="eyebrow">Проверка результата анализа</span><h2>{{ currentImport?.file_name || 'Импорт протокола' }}</h2><p v-if="currentImport?.meeting_number">Совещание № {{ currentImport.meeting_number }}<span v-if="currentImport.meeting_date"> · {{ currentImport.meeting_date.split('-').reverse().join('.') }}</span></p></div><div class="review-progress"><span><strong>{{ checkedCount }}</strong> из {{ drafts.length }} проверено</span><div><i :style="{ width: `${drafts.length ? checkedCount / drafts.length * 100 : 0}%` }" /></div></div></section>
      <div class="inline-alert inline-alert--info"><UiIcon name="alert" :size="18" /><span>Сверьте формулировки, ответственных и сроки с исходными фрагментами. В общий реестр попадут только проверенные поручения.</span></div>
      <div v-if="error" class="inline-alert inline-alert--error">{{ error }}</div>
      <div v-if="success" class="inline-alert inline-alert--success">{{ success }}</div>
      <div class="draft-list"><DraftTaskForm v-for="draft in drafts" :key="draft.id" :draft="draft" :employees="employees" :number="draft.source_number" :busy="savingId === draft.id" @save="saveDraft(draft, $event)" /></div>
      <div v-if="!drafts.length" class="empty-state"><UiIcon name="empty" :size="30" /><strong>Черновики не найдены</strong><span>Возможно, импорт уже опубликован</span></div>
      <footer v-if="drafts.length" class="review-footer"><div><UiIcon :name="canPublish ? 'check' : 'alert'" :size="19" /><span>{{ canPublish ? 'Все обязательные поля заполнены. Задачи готовы к публикации.' : 'Сохраните каждый черновик и устраните все уточнения.' }}</span></div><button class="button button--primary button--large" :disabled="!canPublish || publishing" @click="publish">{{ publishing ? 'Публикация…' : `Опубликовать ${drafts.length} поручения` }} <UiIcon v-if="!publishing" name="arrow" :size="18" /></button></footer>
    </template>
  </div>
</template>
