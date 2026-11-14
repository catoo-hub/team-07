<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import UiIcon from '@/components/UiIcon.vue'
import { isDemoMode } from '@/api/client'
import { useAuthStore } from '@/stores/auth'

const emit = defineEmits<{ menu: [] }>()
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const dateLabel = computed(() => isDemoMode
  ? '25 ноября 2026'
  : new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()))
</script>

<template>
  <header class="app-header">
    <div class="app-header__title">
      <button class="icon-button app-header__menu" type="button" aria-label="Открыть меню" @click="emit('menu')"><UiIcon name="menu" /></button>
      <div>
        <h1>{{ route.meta.title }}</h1>
        <span>{{ dateLabel }}</span>
      </div>
    </div>
    <div class="app-header__actions">
      <span v-if="isDemoMode" class="demo-label">Демо-режим</span>
      <button v-if="auth.isManager" class="icon-button notification-button" type="button" aria-label="Задачи, требующие внимания" @click="router.push({ name: 'tasks', query: { attention: 'true' } })">
        <UiIcon name="bell" />
      </button>
      <button v-if="auth.isManager && route.name !== 'imports'" class="button button--primary app-header__upload" type="button" @click="router.push({ name: 'imports', query: { upload: 'true' } })">
        <UiIcon name="plus" :size="18" /> <span>Загрузить протокол</span>
      </button>
    </div>
  </header>
</template>
