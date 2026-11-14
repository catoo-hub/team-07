<script setup lang="ts">
import { ref, watch } from 'vue'
import UiIcon from '@/components/UiIcon.vue'
import type { Task } from '@/types/api'

const props = defineProps<{ task: Task; busy?: boolean }>()
const emit = defineEmits<{ submit: [result: string] }>()
const result = ref(props.task.result || '')
const error = ref('')
watch(() => props.task.id, () => { result.value = props.task.result || ''; error.value = '' })

function submit(): void {
  if (!result.value.trim()) {
    error.value = 'Опишите результат или добавьте ссылку на него'
    return
  }
  error.value = ''
  emit('submit', result.value.trim())
}
</script>

<template>
  <form class="result-form" @submit.prevent="submit">
    <label class="field">
      <span>Результат работы <b>*</b></span>
      <textarea v-model="result" rows="5" placeholder="Что сделано? Добавьте ссылку на документ или кратко опишите результат" @input="error = ''" />
      <small v-if="error" class="field-error">{{ error }}</small>
      <small v-else-if="task.acceptance_status === 'returned'" class="field-hint">Обновите результат с учётом замечаний и отправьте повторно.</small>
    </label>
    <button class="button button--primary" type="submit" :disabled="busy">
      <UiIcon name="check" :size="18" /> {{ busy ? 'Отправка…' : 'Отправить на приёмку' }}
    </button>
  </form>
</template>
