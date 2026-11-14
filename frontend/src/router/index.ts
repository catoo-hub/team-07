import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', redirect: '/dashboard' },
    { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue'), meta: { requiresAuth: false, title: 'Вход' } },
    { path: '/dashboard', name: 'dashboard', component: () => import('@/views/DashboardView.vue'), meta: { title: 'Обзор' } },
    { path: '/tasks', name: 'tasks', component: () => import('@/views/TasksView.vue'), meta: { title: 'Реестр задач' } },
    { path: '/tasks/:id', name: 'task-detail', component: () => import('@/views/TaskDetailView.vue'), meta: { title: 'Карточка задачи' } },
    { path: '/imports', name: 'imports', component: () => import('@/views/ImportsView.vue'), meta: { title: 'Протоколы', managerOnly: true } },
    { path: '/imports/:id/review', name: 'import-review', component: () => import('@/views/ImportReviewView.vue'), meta: { title: 'Проверка импорта', managerOnly: true } },
    { path: '/employees', name: 'employees', component: () => import('@/views/EmployeesView.vue'), meta: { title: 'Сотрудники', managerOnly: true } },
    { path: '/analytics', name: 'analytics', component: () => import('@/views/AnalyticsView.vue'), meta: { title: 'Аналитика', managerOnly: true } },
    { path: '/:pathMatch(.*)*', redirect: '/dashboard' },
  ],
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  await auth.initialize()
  if (to.meta.requiresAuth !== false && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.meta.managerOnly && !auth.isManager) return { name: 'tasks' }
  if (to.name === 'login' && auth.isAuthenticated) return { name: 'dashboard' }
  document.title = `${String(to.meta.title || 'Протокол')} — Протокол`
})

export default router
