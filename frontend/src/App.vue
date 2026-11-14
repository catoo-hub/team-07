<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppLayout from '@/components/layout/AppLayout.vue'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const isPublicPage = computed(() => route.meta.requiresAuth === false)

function handleUnauthorized(): void {
  auth.clearSession()
  if (route.name !== 'login') router.push({ name: 'login', query: { redirect: route.fullPath } })
}

onMounted(() => window.addEventListener('auth:unauthorized', handleUnauthorized))
onBeforeUnmount(() => window.removeEventListener('auth:unauthorized', handleUnauthorized))
</script>

<template>
  <RouterView v-if="isPublicPage" />
  <AppLayout v-else>
    <RouterView />
  </AppLayout>
</template>
