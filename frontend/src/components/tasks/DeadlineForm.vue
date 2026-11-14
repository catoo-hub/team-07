<script setup lang="ts">
import { ref } from 'vue'
import type { Task } from '@/types/api'

const props = defineProps<{ task: Task; busy?: boolean }>()
const emit = defineEmits<{ submit: [date: string, reason: string] }>()
const date = ref(props.task.current_due_date || '')
const reason = ref('')
const error = ref('')

function submit(): void {
  if (!date.value || !reason.value.trim()) {
    error.value = 'Укажите новую дату и причину переноса'
    return
  }
  error.value = ''
  emit('submit', date.value, reason.value.trim())
  reason.value = ''
}
</script>

<template>
  <form class="deadline-form" @submit.prevent="submit">
    <div class="form-grid form-grid--two">
      <label class="field"><span>Новый срок <b>*</b></span><input v-model="date" type="date" /></label>
      <label class="field"><span>Причина переноса <b>*</b></span><input v-model="reason" type="text" placeholder="Например, ожидание поставщика" /></label>
    </div>
    <small v-if="error" class="field-error">{{ error }}</small>
    <button class="button button--secondary" type="submit" :disabled="busy">{{ busy ? 'Сохранение…' : 'Перенести срок' }}</button>
  </form>
</template>
