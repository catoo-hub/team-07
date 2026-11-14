<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppHeader from './AppHeader.vue'
import UiIcon from '@/components/UiIcon.vue'
import { isDemoMode } from '@/api/client'
import { demoApi } from '@/api/demo'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const menuOpen = ref(false)
const initials = computed(() => auth.user?.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase() || '—')
const roleLabel = computed(() => auth.user?.role === 'employee' ? 'Сотрудник' : auth.user?.role === 'admin' ? 'Администратор' : 'Руководитель')
const navigation = computed(() => [
  { name: 'dashboard', label: 'Обзор', icon: 'dashboard', visible: true },
  { name: 'tasks', label: 'Реестр задач', icon: 'tasks', visible: true },
  { name: 'imports', label: 'Протоколы', icon: 'file', visible: auth.isManager },
  { name: 'analytics', label: 'Аналитика', icon: 'analytics', visible: auth.isManager },
  { name: 'employees', label: 'Сотрудники', icon: 'employees', visible: auth.isManager },
].filter((item) => item.visible))

function isActive(name: string): boolean {
  if (name === 'tasks') return route.name === 'tasks' || route.name === 'task-detail'
  if (name === 'imports') return route.name === 'imports' || route.name === 'import-review'
  return route.name === name
}

async function logout(): Promise<void> {
  await auth.logout()
  await router.push({ name: 'login' })
}

async function resetDemo(): Promise<void> {
  if (!window.confirm('Сбросить все изменения демонстрационных данных?')) return
  await demoApi.reset()
  window.location.reload()
}
</script>

<template>
  <div class="app-shell">
    <button v-if="menuOpen" class="sidebar-overlay" aria-label="Закрыть меню" @click="menuOpen = false" />
    <aside class="sidebar" :class="{ 'sidebar--open': menuOpen }">
      <div class="brand">
        <span class="brand__mark"><i /><i /><i /></span>
        <div><strong>Протокол</strong><span>контроль поручений</span></div>
        <button class="icon-button sidebar__close" aria-label="Закрыть меню" @click="menuOpen = false"><UiIcon name="close" /></button>
      </div>

      <nav class="sidebar__nav" aria-label="Основная навигация">
        <span class="sidebar__section">Рабочее пространство</span>
        <RouterLink v-for="item in navigation" :key="item.name" :to="{ name: item.name }" class="sidebar__link" :class="{ 'sidebar__link--active': isActive(item.name) }" @click="menuOpen = false">
          <UiIcon :name="item.icon" />
          <span>{{ item.label }}</span>
          <span v-if="isActive(item.name)" class="sidebar__active-dot" />
        </RouterLink>
      </nav>

      <div class="sidebar__bottom">
        <div v-if="isDemoMode" class="sidebar-demo">
          <span>Локальные данные кейса</span>
          <button type="button" @click="resetDemo"><UiIcon name="refresh" :size="15" /> Сбросить демо</button>
        </div>
        <div class="sidebar-user">
          <span class="avatar">{{ initials }}</span>
          <div class="sidebar-user__info"><strong>{{ auth.user?.name }}</strong><span>{{ roleLabel }}</span></div>
          <button class="icon-button" type="button" aria-label="Выйти" @click="logout"><UiIcon name="logout" :size="18" /></button>
        </div>
      </div>
    </aside>

    <div class="app-main">
      <AppHeader @menu="menuOpen = true" />
      <main class="page-content"><slot /></main>
    </div>
  </div>
</template>
