<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import ProtocolUpload from '@/components/imports/ProtocolUpload.vue'
import UiIcon from '@/components/UiIcon.vue'
import { getImports, uploadProtocol, retryImport } from '@/api/meetings'
import type { ImportStatus, MeetingImport } from '@/types/api'

const router = useRouter()
const imports = ref<MeetingImport[]>([])
const loading = ref(true)
const uploading = ref(false)
const error = ref('')
const success = ref('')
const statusLabels: Record<ImportStatus, string> = { uploaded: 'Загружен', processing: 'Анализируется', needs_review: 'Нужна проверка', published: 'Опубликован', failed: 'Ошибка' }
const publishedCount = computed(() => imports.value.filter((item) => item.status === 'published').length)
const reviewCount = computed(() => imports.value.filter((item) => item.status === 'needs_review').length)

async function load(): Promise<void> {
  loading.value = true
  error.value = ''
  try {
    imports.value = await getImports()
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Не удалось загрузить протоколы'
  } finally {
    loading.value = false
  }
}

async function upload(file: File): Promise<void> {
  uploading.value = true
  error.value = ''
  try {
    const item = await uploadProtocol(file)
    await handleImport(item)
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Не удалось загрузить файл'
  } finally {
    uploading.value = false
  }
}

async function handleImport(item: MeetingImport): Promise<void> {
  await load()
  if (item.status === 'needs_review') {
    await router.push({ name: 'import-review', params: { id: item.id } })
  } else if (item.status === 'failed') {
    error.value = item.error || 'Анализ завершился ошибкой. Можно повторить обработку.'
  } else if (item.status === 'published') {
    success.value = 'Этот документ уже опубликован. Его задачи доступны в реестре.'
  } else {
    success.value = 'Документ обрабатывается. Статус обновится автоматически.'
  }
}

async function retry(item: MeetingImport): Promise<void> {
  uploading.value = true
  error.value = ''
  success.value = ''
  try {
    await handleImport(await retryImport(item.id))
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Повтор обработки не удался'
  } finally {
    uploading.value = false
  }
}

let poll: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  poll = setInterval(async () => {
    if (imports.value.some((item) => item.status === 'processing')) {
      try { imports.value = await getImports() } catch { /* Кнопка обновления доступна. */ }
    }
  }, 5000)
})
onUnmounted(() => { if (poll) clearInterval(poll) })

function formatDate(date: string): string {
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(date))
}

onMounted(load)
</script>

<template>
  <div class="imports-page">
    <section class="page-intro page-intro--compact"><div><span class="eyebrow">Источники поручений</span><h2>Протоколы совещаний</h2><p>Загрузите документ — GigaChat извлечёт задачи, а вы проверите их перед публикацией.</p></div></section>
    <div v-if="error" class="inline-alert inline-alert--error">{{ error }}</div>
    <div v-if="success" class="inline-alert inline-alert--success">{{ success }}</div>
    <section class="card upload-card"><div class="upload-card__heading"><span><UiIcon name="upload" :size="23" /></span><div><h3>Новый протокол</h3><p>Поддерживаются документы DOCX с параграфами и таблицами</p></div></div><ProtocolUpload :busy="uploading" @upload="upload" /></section>
    <section class="import-stats"><div><span class="import-stats__icon"><UiIcon name="file" /></span><div><strong>{{ publishedCount }}</strong><span>опубликовано</span></div></div><div><span class="import-stats__icon import-stats__icon--amber"><UiIcon name="clock" /></span><div><strong>{{ reviewCount }}</strong><span>ожидают проверки</span></div></div><div><span class="import-stats__icon import-stats__icon--blue"><UiIcon name="tasks" /></span><div><strong>{{ imports.reduce((sum, item) => sum + (item.status === 'published' ? item.drafts_count : 0), 0) }}</strong><span>поручений извлечено</span></div></div></section>
    <section class="card registry-card">
      <header class="card__header"><div><h3>История загрузок</h3><p>Состояние анализа и публикации документов</p></div><button class="icon-button" aria-label="Обновить" @click="load"><UiIcon name="refresh" :size="17" /></button></header>
      <div v-if="loading" class="list-loading"><span v-for="index in 3" :key="index" class="skeleton" /></div>
      <div v-else-if="imports.length" class="table-wrap"><table class="data-table"><thead><tr><th>Документ</th><th>Совещание</th><th>Загружен</th><th>Поручений</th><th>Статус</th><th /></tr></thead><tbody><tr v-for="item in imports" :key="item.id"><td><div class="file-cell"><span><UiIcon name="file" :size="19" /></span><div><strong>{{ item.file_name }}</strong><small v-if="item.error" class="text-danger">{{ item.error }}</small></div></div></td><td><span v-if="item.meeting_number">№ {{ item.meeting_number }}</span><span v-else class="muted">Не определён</span></td><td>{{ formatDate(item.created_at) }}</td><td>{{ item.drafts_count }}</td><td><span class="status-badge" :class="`status-badge--import-${item.status}`">{{ statusLabels[item.status] }}</span></td><td><button v-if="item.status === 'failed'" class="button button--small button--secondary" :disabled="uploading" @click="retry(item)">Повторить</button><RouterLink v-else-if="item.status === 'needs_review'" class="button button--small button--secondary" :to="{ name: 'import-review', params: { id: item.id } }">Проверить <UiIcon name="arrow" :size="15" /></RouterLink><RouterLink v-else-if="item.status === 'published' && item.meeting_id" class="text-link" :to="{ name: 'tasks', query: { meeting_id: item.meeting_id } }">Задачи <UiIcon name="arrow" :size="14" /></RouterLink></td></tr></tbody></table></div>
      <div v-else class="empty-state"><UiIcon name="file" :size="30" /><strong>Протоколов пока нет</strong><span>Загрузите первый DOCX-файл</span></div>
    </section>
  </div>
</template>
