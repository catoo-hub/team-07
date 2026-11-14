<script setup lang="ts">
import { ref } from 'vue'
import UiIcon from '@/components/UiIcon.vue'

const emit = defineEmits<{ upload: [file: File] }>()
defineProps<{ busy?: boolean }>()
const file = ref<File | null>(null)
const error = ref('')
const dragging = ref(false)
const input = ref<HTMLInputElement | null>(null)

function choose(selected: File | null): void {
  if (!selected) return
  if (!selected.name.toLowerCase().endsWith('.docx')) {
    error.value = 'Выберите файл в формате DOCX'
    file.value = null
    return
  }
  if (selected.size > 10 * 1024 * 1024) {
    error.value = 'Размер файла не должен превышать 10 МБ'
    file.value = null
    return
  }
  file.value = selected
  error.value = ''
}

function submit(): void {
  if (!file.value) {
    error.value = 'Сначала выберите протокол'
    return
  }
  emit('upload', file.value)
}

function onDrop(event: DragEvent): void {
  dragging.value = false
  choose(event.dataTransfer?.files[0] || null)
}
</script>

<template>
  <form class="upload-form" @submit.prevent="submit">
    <label class="upload-zone" :class="{ 'upload-zone--dragging': dragging, 'upload-zone--selected': file }" @dragover.prevent="dragging = true" @dragleave.prevent="dragging = false" @drop.prevent="onDrop">
      <input ref="input" class="sr-only" type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" @change="choose(($event.target as HTMLInputElement).files?.[0] || null)" />
      <span class="upload-zone__icon"><UiIcon :name="file ? 'file' : 'upload'" :size="26" /></span>
      <span v-if="file" class="upload-zone__text"><strong>{{ file.name }}</strong><small>{{ (file.size / 1024).toFixed(0) }} КБ · нажмите, чтобы выбрать другой файл</small></span>
      <span v-else class="upload-zone__text"><strong>Перетащите протокол сюда</strong><small>или нажмите для выбора · DOCX до 10 МБ</small></span>
    </label>
    <div class="upload-form__bottom">
      <span class="field-hint">После анализа вы проверите поручения перед публикацией</span>
      <button class="button button--primary" type="submit" :disabled="busy || !file"><UiIcon name="upload" :size="17" /> {{ busy ? 'Загрузка…' : 'Анализировать' }}</button>
    </div>
    <small v-if="error" class="field-error">{{ error }}</small>
  </form>
</template>
